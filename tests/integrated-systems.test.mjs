import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, createWorld, snapshot, rollCity, erase } from '../src/game.mjs';
import { roleChallenge } from '../src/role-activities.mjs';
import { canVisitHome } from '../src/communities.mjs';
import { city } from '../src/map.mjs';
import { buildScene } from '../src/scene.mjs';
import { STORY_DEFINITIONS } from '../src/story-manifest.mjs';
import { storyOpportunities } from '../src/story-engine.mjs';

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

test('opt-in discovery, invitations, visits, blocking and club reports stay authorized', () => {
  const world = createWorld();
  let clock = now;
  const doAction = (id, type, details = {}) => action(world, id, type, details, clock += 1100);
  create(world, 't2_one');
  create(world, 't2_two');
  doAction('t2_one', 'enter', { site: 'hall' });
  const clubId = doAction('t2_one', 'club-create', { topic: 'research' }).communities.clubs[0].id;
  doAction('t2_two', 'club-privacy', { field: 'discoverable', enabled: true });
  const targetHandle = snapshot(world, 't2_one', clock).communities.directory[0].handle;
  assert.ok(targetHandle);
  assert.equal(snapshot(world, 't2_two', clock).communities.directory.length, 0);
  doAction('t2_one', 'friend-request', { targetHandle });
  const invite = snapshot(world, 't2_two', clock).communities.friendInvites[0];
  assert.equal(invite.from, 'Ari');
  doAction('t2_two', 'friend-answer', { invitationId: invite.id, accept: true });
  doAction('t2_one', 'club-privacy', { field: 'homeInvites', enabled: true });
  doAction('t2_one', 'visit-invite', { targetHandle });
  const visit = snapshot(world, 't2_two', clock).communities.visitInvites[0];
  doAction('t2_two', 'visit-answer', { visitId: visit.id, accept: true });
  assert.equal(canVisitHome(world, 't2_two', 't2_one', clock), true);
  doAction('t2_two', 'club-join', { clubId });
  doAction('t2_two', 'club-report', { clubId, reason: 'misleading' });
  const report = snapshot(world, 't2_one', clock).communities.clubs[0].reports[0];
  assert.equal(report.reason, 'misleading');
  assert.deepEqual(snapshot(world, 't2_two', clock).communities.clubs[0].reports, []);
  doAction('t2_one', 'club-resolve-report', { reportId: report.id, resolution: 'reviewed' });
  assert.deepEqual(snapshot(world, 't2_one', clock).communities.clubs[0].reports, []);
  doAction('t2_one', 'character-block', { targetHandle });
  assert.equal(canVisitHome(world, 't2_two', 't2_one', clock), false);
  assert.equal(snapshot(world, 't2_one', clock).communities.friends.length, 0);
  assert.throws(() => doAction('t2_one', 'friend-request', { targetHandle }), /unavailable/);
});

test('old saves initialize a stable virtual community profile before discovery', () => {
  const world = createWorld();
  create(world, 't2_one');
  delete world.communities;
  const oldView = snapshot(world, 't2_one', now);
  assert.equal(oldView.communitiesInitialized, false);
  const saved = JSON.parse(JSON.stringify(world));
  assert.equal(saved.communities, undefined);
  const initialized = action(saved, 't2_one', 'community-init', {}, now + 1100);
  assert.equal(initialized.communitiesInitialized, true);
  assert.equal(snapshot(JSON.parse(JSON.stringify(saved)), 't2_one', now + 1100).communities.myHandle,
    initialized.communities.myHandle);
});

test('eight named district venues render distinct usable 3D interiors', () => {
  assert.equal(city.length, 8);
  assert.equal(new Set(city.map(site => site.district)).size, 8);
  const world = createWorld();
  create(world, 't2_one');
  for (const site of city) {
    const entered = action(world, 't2_one', 'enter', { site: site.id }, now + 1100 * (city.indexOf(site) + 1) * 2);
    assert.equal(entered.player.inside, site.id);
    const scene = buildScene(entered.player);
    assert.ok(scene.objects.length > 18, `${site.name} has an actual room`);
    assert.ok(scene.labels.some(label => label.label === (site.id === 'home' ? 'Bed' : site.object)), `${site.name} has a usable object`);
    action(world, 't2_one', 'leave', {}, now + 1100 * (city.indexOf(site) + 1) * 2 + 1100);
  }
});

test('each recovered story definition can become a real location-based opportunity', () => {
  const world = { days: { '2026-12-07': {} }, players: {} };
  const player = { inside: null, story: 'overdue', routeStory: { stage: 'investigating' },
    showpiece: true, completed: ['cafe', 'delivery'], voted: '2026-12-08', journal: ['Moved in'],
    clout: 20, trust: 30, credibility: 60, storyEngine: { active: {}, history: [], requests: [] } };
  const recovered = STORY_DEFINITIONS.filter(story => story.implementation === 'manifest-only');
  assert.equal(recovered.length, 38);
  for (const definition of recovered) {
    player.inside = definition.trigger.location === 'street' ? null : definition.trigger.location;
    const offered = storyOpportunities(player, world, now, definition.trigger.event, Infinity);
    assert.ok(offered.some(story => story.id === definition.id), `${definition.id} is reachable at its venue`);
  }
});
