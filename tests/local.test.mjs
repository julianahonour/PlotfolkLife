import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createLocalHandler } from '../src/local.mjs';
import { backgrounds, outfits, aspirations, skins } from '../src/map.mjs';

test('local HTTP API isolates profiles, serializes spending, and persists through restart', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'switchyard-test-'));
  const base = 'http://localhost';
  const time = Date.parse('2026-12-04T12:00:00Z');
  const options = { path: join(folder, 'state.json'), clock: () => time };
  let handle = await createLocalHandler(options);
  const fetch = (url, init) => handle(new Request(url, init));
  try {
    assert.match(await (await fetch(base)).text(), /Enter the city/);
    assert.match(await (await fetch(base + '/game.html')).text(), /canvas id="world"/);
    assert.equal((await fetch(base + '/src/devvit.mjs')).status, 404);
    const first = await fetch(base + '/api/init');
    const second = await fetch(base + '/api/init');
    const a = first.headers.get('set-cookie').split(';')[0];
    const b = second.headers.get('set-cookie').split(';')[0];
    assert.notEqual(a, b);
    const act = (type, details = {}, cookie = a) => fetch(base + '/api/action', {
      method: 'POST',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ type, key: randomUUID(), ...details }),
    });
    const profile = { name: 'Ari', background: backgrounds[0], skin: skins[0], outfit: outfits[0], hair: 0, aspiration: aspirations[0] };
    assert.equal((await act('create', profile)).status, 200);
    assert.equal((await act('create', { ...profile, name: 'Bex' }, b)).status, 200);
    assert.equal((await act('enter', { site: 'market' })).status, 200);
    const results = await Promise.all([act('buy', { item: 'chair' }), act('buy', { item: 'showpiece' })]);
    assert.deepEqual(results.map(result => result.status).sort(), [200, 409]);
    const read = cookie => fetch(base + '/api/init', { headers: { cookie } }).then(response => response.json());
    handle = await createLocalHandler(options);
    const [alice, bob] = await Promise.all([read(a), read(b)]);
    assert.ok([16, 10].includes(alice.player.cash));
    assert.equal(bob.player.name, 'Bex');
    assert.equal(bob.player.cash, 32);
    assert.equal((await fetch(base + '/api/player', { method: 'DELETE', headers: { cookie: a } })).status, 200);
    assert.equal((await read(a)).player, null);
    assert.equal((await read(b)).player.name, 'Bex');
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
