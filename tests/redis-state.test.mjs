import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { apply, createWorld } from '../src/game.mjs';
import { backgrounds, skins, outfits, aspirations } from '../src/map.mjs';
import { createRedisState } from '../src/redis-state.mjs';

function redisFixture() {
  const values = new Map();
  const revisions = new Map();
  const calls = { builderGets: 0, reads: 0, watches: 0, conflicts: 0, unwatches: 0 };
  const rev = key => revisions.get(key) ?? 0;
  const put = (key, value) => { values.set(key, value); revisions.set(key, rev(key) + 1); };
  let forceConflict = false;
  const redis = {
    async get(key) { calls.reads++; return values.get(key); },
    async watch(...keys) {
      calls.watches++;
      const observed = new Map(keys.map(key => [key, rev(key)]));
      const pending = [];
      return {
        // Faithful Devvit 0.15.4 behavior: this is a builder, not a value.
        async get() { calls.builderGets++; return this; },
        async multi() {},
        async set(key, value) { pending.push(() => put(key, value)); return this; },
        async expire() { pending.push(() => {}); return this; },
        async exec() {
          if (forceConflict) { forceConflict = false; calls.conflicts++; return null; }
          if (keys.some(key => rev(key) !== observed.get(key))) { calls.conflicts++; return null; }
          pending.forEach(write => write());
          return pending.map(() => 1);
        },
        async discard() { pending.length = 0; },
        async unwatch() { calls.unwatches++; },
      };
    },
  };
  return { redis, values, calls, put, conflict: () => { forceConflict = true; } };
}

const now = Date.parse('2026-12-08T12:00:00Z');
const creation = { type: 'create', key: randomUUID(), name: 'Ari', skin: skins[0], hair: 0, outfit: outfits[0], aspiration: aspirations[0], background: backgrounds[0] };

test('watched normal reads create and reload the player with builder-style transaction getters', async () => {
  const fixture = redisFixture();
  const { update } = createRedisState(fixture.redis, 'switchyard:world', 'switchyard:presence:v1');
  const created = await update(world => apply(world, 't2_ari', creation, now));
  assert.equal(created.player.name, 'Ari');
  assert.equal(JSON.parse(await fixture.redis.get('switchyard:world')).players.t2_ari.name, 'Ari');
  assert.equal((await update(world => world.players.t2_ari.name)), 'Ari');
  assert.equal(fixture.calls.builderGets, 0);
  assert.ok(fixture.calls.reads >= 3);
});

test('world and presence retry watched conflicts without duplicating state', async () => {
  const fixture = redisFixture();
  const { update, changePresence } = createRedisState(fixture.redis, 'world', 'presence');
  fixture.conflict();
  await update(world => { world.players.ari = { name: 'Ari' }; });
  assert.equal(JSON.parse(fixture.values.get('world')).players.ari.name, 'Ari');
  fixture.conflict();
  const result = await changePresence((state, world) => {
    assert.equal(world.players.ari.name, 'Ari');
    state.active.ari = { zone: 'street' };
    return { status: 200 };
  }, true);
  assert.equal(result.status, 200);
  assert.equal(JSON.parse(fixture.values.get('presence')).active.ari.zone, 'street');
  assert.equal(fixture.calls.conflicts, 2);
  assert.equal(fixture.calls.builderGets, 0);
});

test('corrupt and unexpected saved values abort without overwriting either key', async () => {
  const fixture = redisFixture();
  const { update, changePresence } = createRedisState(fixture.redis, 'world', 'presence');
  fixture.put('world', '{broken');
  await assert.rejects(update(() => {}), SyntaxError);
  assert.equal(fixture.values.get('world'), '{broken');
  fixture.put('world', JSON.stringify(createWorld()));
  fixture.put('presence', '');
  await assert.rejects(changePresence(() => ({ status: 200 }), true), SyntaxError);
  assert.equal(fixture.values.get('presence'), '');
  fixture.put('presence', JSON.stringify({ active: {}, sentAt: [] }));
  fixture.put('world', { unexpected: true });
  await assert.rejects(changePresence(() => ({ status: 200 }), true), SyntaxError);
  assert.equal(fixture.values.get('world').unexpected, true);
  assert.ok(fixture.calls.unwatches >= 3);
});
