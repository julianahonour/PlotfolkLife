import assert from 'node:assert/strict';
import { test } from 'node:test';
import { experienceArchive } from '../src/archive.mjs';

test('archive includes only completed fictional outcomes, with clearly authored related paths', () => {
  assert.deepEqual(experienceArchive(null), []);
  const player = { story: null, routeStory: { stage: 'investigating' }, ledger: [] };
  assert.deepEqual(experienceArchive(player), []);
  player.story = 'resolved';
  player.routeStory = { stage: 'sent', resolution: 'publish' };
  player.ledger = [{ day: '2026-12-08', label: 'Café shift', amount: 16 }];
  const entries = experienceArchive(player);
  assert.equal(entries.length, 3);
  assert.match(entries[0].outcome, /returned the rented jacket/);
  assert.match(entries[1].outcome, /compared two physical records/);
  assert.ok(entries.every(entry => entry.id.startsWith('own:')));
  assert.ok(entries.flatMap(entry => entry.related).every(item => item.label === 'Authored fictional possibility'));
  assert.equal(JSON.stringify(entries).includes('another player'), false);
});

test('private unfinished events do not become fabricated public experiences', () => {
  const entries = experienceArchive({ story: 'overdue', routeStory: { stage: 'investigating' },
    persona: { current: { status: 'unverified' } }, ledger: [{ day: '2026-12-08', label: 'Market meal', amount: -7 }] });
  assert.deepEqual(entries, []);
});
