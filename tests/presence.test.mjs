import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { createPresenceBuffer, createPresenceClient } from '../src/presence-client.mjs';
import { PRESENCE_TTL, ZONE_CAPACITY } from '../src/presence-protocol.mjs';
import { PRESENCE_BUDGET, readPresence, updatePresence } from '../src/presence-server.mjs';

const avatar = {
  name: 'Ari',
  skin: '#f2bd8b',
  outfit: '#316b59',
  hair: 1,
  inside: null,
  savings: 2000,
  bike: false,
};
const start = 10_000;
const moves = zone => {
  const session = randomUUID();
  return (seq = 1, fields = {}) => ({
    session, seq, zone, x: 1, z: 2, angle: 0, snapshot: true, ...fields,
  });
};
const update = (state, player, id, message, at = start) => updatePresence(state, player, id, message, at, randomUUID);

test('presence snapshots disclose only fictional appearances and the current public zone', () => {
  const state = readPresence();
  const first = update(state, avatar, 't2_foo', moves('street')());
  assert.equal(first.status, 200);
  const second = update(state, avatar, 't2_bar', moves('street')());
  assert.equal(second.status, 200);
  assert.deepEqual(second.players, [first.position]);
  assert.notEqual(first.position.id, 't2_foo');
  assert.equal(first.position.appearance.name, avatar.name);
  for (const forbidden of ['session', 'savings', 'inside', 't2_foo']) {
    assert.equal(JSON.stringify(second.players).includes(forbidden), false);
  }
  assert.equal(update(state, avatar, 't2_foo', moves('market')()).status, 403);
  assert.equal(update(state, { ...avatar, inside: 'home' }, 't2_foo', moves('home')()).status, 400);
  assert.equal(update(state, null, 't2_missing', moves('street')()).status, 403);
  const market = update(state, { ...avatar, inside: 'market' }, 't2_foo', moves('market')());
  assert.equal(market.status, 200);
  assert.deepEqual(market.players, []);
  assert.notEqual(market.position.id, first.position.id);
});

test('curated renamed characters can still join public presence', () => {
  const state = readPresence();
  const result = update(state, { ...avatar, name: 'Bex Ash' }, 't2_renamed', moves('street')());
  assert.equal(result.status, 200);
  assert.equal(result.position.appearance.name, 'Bex Ash');
  assert.equal(update(readPresence(), { ...avatar, name: 'Real User <script>' }, 't2_unsafe', moves('street')()).status, 403);
});

test('movement guards sequence, current session, cadence and plausible displacement', () => {
  const state = readPresence();
  const move = moves('street');
  assert.equal(update(state, avatar, 't2_foo', move()).status, 200);
  assert.equal(update(state, avatar, 't2_foo', move(2), start + 50).status, 429);
  assert.equal(update(state, avatar, 't2_foo', move(1), start + 250).status, 429);
  assert.equal(update(state, avatar, 't2_foo', moves('street')(), start + 250).status, 409);
  assert.equal(update(state, avatar, 't2_foo', move(2, { x: 400 }), start + 250).status, 400);
  assert.equal(update(state, avatar, 't2_foo', move(2, { x: 15 }), start + 250).status, 409);
  assert.equal(update(state, avatar, 't2_foo', move(2, { x: 2.2 }), start + 250).status, 200);
});

test('zones cap active avatars and reclaim expired slots', () => {
  const state = readPresence();
  for (let i = 0; i < ZONE_CAPACITY; i++) {
    assert.equal(update(state, avatar, 't2_' + i, moves('street')()).status, 200);
  }
  const overflow = moves('street');
  assert.equal(update(state, avatar, 't2_extra', overflow()).status, 429);
  const expiredZone = update(state, avatar, 't2_extra', overflow(2), start + PRESENCE_TTL);
  assert.equal(expiredZone.status, 200);
  assert.deepEqual(expiredZone.players, []);
  assert.deepEqual(Object.keys(state.active), ['t2_extra']);
});

test('cross-zone movements share an installation-wide rolling reservation budget', () => {
  const state = readPresence();
  const zones = ['street', 'cafe', 'depot', 'market', 'hall', 'press'];
  for (let i = 0; i < PRESENCE_BUDGET; i++) {
    const zone = zones[i % zones.length];
    const player = { ...avatar, inside: zone === 'street' ? null : zone };
    assert.equal(update(state, player, 't2_' + i, moves(zone)(), start + i).status, 200);
  }
  const last = moves('street');
  assert.equal(update(state, avatar, 't2_extra', last(), start + 999).status, 429);
  assert.equal(update(state, avatar, 't2_extra', last(2), start + 1000).status, 200);
  assert.equal(state.sentAt.length, PRESENCE_BUDGET);
});

test('the interpolation buffer rejects reorders, wraps angles and expires stale players', () => {
  const buffer = createPresenceBuffer();
  const id = randomUUID();
  const first = { id, seq: 5, x: 1, z: 2, angle: 3.1, at: start };
  const second = { ...first, seq: 6, x: 3, angle: -3.1, at: start + 250 };
  buffer.receive(first, 1000);
  buffer.receive(second, 1250);
  buffer.receive({ ...first, x: 20 }, 1300);
  const [halfway] = buffer.sample(1375);
  assert.equal(halfway.x, 2);
  assert.ok(Math.abs(halfway.angle - Math.PI) < .001);
  assert.equal(halfway.moving, true);
  assert.deepEqual(buffer.sample(1400, id), []);
  assert.deepEqual(buffer.sample(1250 + PRESENCE_TTL), []);
});


test('client joins, reconciles, ignores other zones, and leaves before switching', async () => {
  const neighbor = {
    id: randomUUID(), seq: 1, at: start, x: 2, z: 2, angle: 0,
    appearance: { name: 'Ari', skin: '#f2bd8b', outfit: '#316b59', hair: 1, showpiece: false },
  };
  const calls = [];
  let receive;
  let connectCount = 0;
  let disconnectCount = 0;
  async function until(check) {
    const expires = Date.now() + 1000;
    while (!check()) {
      if (Date.now() >= expires) assert.fail('Expected transport state was not observed.');
      await new Promise(resolve => setTimeout(resolve, 5));
    }
  }

  const transport = createPresenceClient({
    getPosition: () => ({ x: 1, z: 2, angle: 0 }),
    load: async () => ({
      async connectRealtime(options) {
        connectCount++;
        receive = options.onMessage;
        options.onConnect();
        return { async disconnect() { disconnectCount++; } };
      },
    }),
    request: async (method, body) => {
      calls.push({ method, body });
      return new Response(JSON.stringify({
        id: randomUUID(),
        now: start,
        players: method === 'POST' && body.zone === 'street' ? [neighbor] : [],
      }));
    },
  });
  try {
    transport.start('street');
    await until(() => transport.sample().length === 1 && receive);
    receive({ type: 'move', zone: 'cafe', player: { ...neighbor, id: randomUUID() } });
    assert.equal(transport.sample().length, 1);
    receive({ type: 'move', zone: 'street', player: { ...neighbor, id: randomUUID() } });
    assert.equal(transport.sample().length, 2);

    transport.start('cafe');
    assert.deepEqual(transport.sample(), []);
    await until(() => calls.some(call => call.method === 'POST' && call.body.zone === 'cafe'));
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[1].method, 'DELETE');
    assert.equal(calls[1].body.session, calls[0].body.session);
    await until(() => connectCount === 2);

    transport.start('home');
    assert.deepEqual(transport.sample(), []);
    await until(() => calls.some(call => call.method === 'DELETE' && call.body.session === calls[2].body.session));
    assert.equal(disconnectCount, 2);
    assert.equal(calls.some(call => call.body.zone === 'home'), false);
  } finally {
    transport.stop();
  }
});
