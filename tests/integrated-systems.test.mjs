import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, createWorld, snapshot, rollCity, erase } from '../src/game.mjs';
import { roleChallenge } from '../src/role-activities.mjs';

const now = Date.parse('2026-12-08T12:00:00Z');
const action = (world, id, type, details = {}, at = now) => apply(world, id,
  { type, key: `request-${crypto.randomUUID()}`, ...details }, at);
const create = (world, id) => action(world, id, 'create', {
  name: 'Ari', background: 'Lurker', aspiration: 'A name people trust',
  skin: '#f2bd8b', outfit: '#316b59', hair: 0,
});

test('story choices travel through the authoritative game action and persist in the archive', () => {
  const world = createWorld();
  create(world, 't2_one');
  const opening = snapshot(world, 't2_one', now);
  const offer = opening.storyOffers.find(item => item.id === 'clocktower-note');
  assert.ok(offer);
  action(world, 't2_one', 'story-start', { storyId: offer.id, event: offer.event });
  action(world, 't2_one', 'story-evidence', { storyId: offer.id, evidenceId: 'clock-note' });
  action(world, 't2_one', 'story-choice', { storyId: offer.id, choiceId: 'notice-0' });
  action(world, 't2_one', 'enter', { site: 'cafe' });
  action(world, 't2_one', 'story-evidence', { storyId: offer.id, evidenceId: 'cafe-clock' });
  action(world, 't2_one', 'story-choice', { storyId: offer.id, choiceId: 'compare-0' });
  action(world, 't2_one', 'leave');
  const finished = action(world, 't2_one', 'story-choice', { storyId: offer.id, choiceId: 'decide-0' }, now + 1100);
  assert.equal(finished.player.storyEngine.history[0].storyId, offer.id);
  assert.ok(finished.player.knowledge > 0);
  assert.ok(finished.archive.some(entry => entry.id.startsWith(`own:story:${offer.id}:`)));
  assert.equal(snapshot(JSON.parse(JSON.stringify(world)), 't2_one', now).player.storyEngine.history.length, 1);
});

test('role and club progress use persisted player evidence and reject unsupported contributions', () => {
  const world = createWorld();
  create(world, 't2_one');
  create(world, 't2_two');
  action(world, 't2_one', 'enter', { site: 'hall' });
  action(world, 't2_one', 'role-select', { role: 'moderator' });
  const created = action(world, 't2_one', 'club-create', { topic: 'stories' });
  const clubId = created.communities.clubs[0].id;
  assert.equal(created.communities.clubs[0].myRole, 'organizer');
  const challenge = roleChallenge('moderator', now);
  action(world, 't2_one', 'role-activity', { role: 'moderator', response: {
    rule: challenge.rules.find(rule => rule === (challenge.caseId === 'route-rumor' ? 'unsupported-accusation' : 'credit-original-work')),
    evidence: challenge.evidence, decision: challenge.decisions.find(choice => choice === (challenge.caseId === 'route-rumor' ? 'request-correction' : 'restore-credit')),
  } });
  assert.equal(world.players.t2_one.xp, 5);
  assert.equal(world.players.t2_one.roles.skills.moderator, 1);
  assert.throws(() => action(world, 't2_one', 'club-contribute', { clubId }), /Complete the matching/);
  action(world, 't2_two', 'club-join', { clubId });
  assert.equal(snapshot(world, 't2_two', now).communities.clubs[0].memberCount, 2);
  erase(world, 't2_one', now);
  assert.ok(world.players.t2_two);
  assert.equal(world.communities.clubs[0].myRole, undefined);
  assert.equal(world.communities.clubs[0].members[0].role, 'organizer');
});

test('scheduled story effects are applied once by the existing city rollover', () => {
  const world = createWorld();
  world.storyEffects = { pending: [{ id: `${now}:garden-vote:open-garden:community-next-day`, dueDay: '2026-12-09',
    storyId: 'garden-vote', endingId: 'open-garden', type: 'community-next-day' }], applied: [] };
  rollCity(world, Date.parse('2026-12-09T12:00:00Z'));
  rollCity(world, Date.parse('2026-12-09T12:00:00Z'));
  assert.deepEqual(world.days['2026-12-09'].communityStories, ['garden-vote']);
});
