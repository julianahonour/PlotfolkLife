import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ROLE_DEFINITIONS, RoleActivityError, ensureRoleState, selectRole,
  roleChallenge, performRoleActivity, roleView,
} from '../src/role-activities.mjs';

const now = Date.parse('2026-12-08T12:00:00Z');
const player = () => ({
  name: 'Ari', inside: 'hall', cash: 32, chair: true, bike: true, showpiece: true,
  routeStory: { stage: 'investigating', evidence: ['depot', 'hall'] },
});
let sequence = 0;
const key = () => `role-action-${String(++sequence).padStart(5, '0')}`;
const move = (person, role) => { person.inside = ROLE_DEFINITIONS[role].venue === 'street' ? null : ROLE_DEFINITIONS[role].venue; };

function answer(role, challenge) {
  switch (role) {
    case 'moderator': return challenge.caseId === 'route-rumor'
      ? { rule: 'unsupported-accusation', evidence: 'approved-map', decision: 'request-correction' }
      : { rule: 'credit-original-work', evidence: 'signed-draft', decision: 'restore-credit' };
    case 'investigator': return { conclusion: 'map-update' };
    case 'memelord': return { template: 'noticeboard', caption: 'gentle' };
    case 'debater': return { source: 'posted-record', tone: 'constructive', position: 'compromise' };
    case 'advisor': return { choice: challenge.caseId === 'quiet-friend' ? 'respect-space' : 'ask-before-judging' };
    case 'gamer': return { sequence: challenge.sequence };
    case 'organizer': return { contribution: 'prepare' };
    case 'collector': return { item: 'reading-chair' };
    case 'lurker': return { observation: challenge.caseId === 'two-dates' ? 'notice-date' : 'tool-signature' };
    case 'factchecker': return { record: 'rental-agreement', verdict: 'contradicted' };
    case 'storyteller': return { project: 'tale' };
    case 'confessor': return { project: 'secret', choice: 'make-amends' };
    case 'theorist': return { project: 'evidence-case', choice: 'compare-the-two-sources' };
    case 'journalist': return { project: 'route-12' };
  }
}

test('old saves acquire role state without changing money, and every role has a different structured loop', () => {
  const person = player();
  const state = ensureRoleState(person);
  assert.equal(state.active, null);
  assert.equal(person.cash, 32);
  assert.equal(Object.keys(ROLE_DEFINITIONS).length, 14);
  assert.equal(new Set(Object.values(ROLE_DEFINITIONS).map(role => role.loop)).size, 14);
  assert.equal(roleChallenge('advisor', now).answer, undefined);
  assert.equal(roleChallenge('lurker', now).answer, undefined);
  assert.throws(() => roleChallenge('actual-reddit-moderation', now), RoleActivityError);
});

test('all fourteen role activities require physical locations and reward non-currency progression', () => {
  const person = player();
  const world = { storyFeed: { entries: [
    { id: 'tale', title: 'Fictional revision', authorId: 'actor', day: '2026-12-08', framing: 'fiction', followup: {} },
    { id: 'secret', title: 'Anonymous fiction', authorId: 'actor', day: '2026-12-08', framing: 'fiction', anonymous: true, selection: { category: 'confession' } },
  ] } };
  person.storyEngine = { history: [{ storyId: 'evidence-case', title: 'Evidence case', day: '2026-12-08', evidence: ['first', 'second'] }] };
  Object.assign(person.routeStory, { stage: 'sent', resolution: 'publish', resolvedDay: '2026-12-08' });
  for (const role of Object.keys(ROLE_DEFINITIONS)) {
    person.inside = 'hall';
    selectRole(person, { role, key: key() }, now);
    const challenge = roleChallenge(role, now);
    const action = { role, response: answer(role, challenge), key: key(), actorId: 'actor' };
    const wrongSite = challenge.venue === 'hall' ? 'cafe' : 'hall';
    person.inside = wrongSite;
    assert.throws(() => performRoleActivity(person, world, action, now), /Visit/);
    move(person, role);
    const result = performRoleActivity(person, world, action, now);
    assert.equal(result.role, role);
    assert.equal(performRoleActivity(person, world, action, now), result);
    assert.equal(person.cash, 32);
    assert.equal(person.roles.skills[role], 1);
    assert.equal(person.roles.metrics[ROLE_DEFINITIONS[role].metric] >= 3, true);
    assert.throws(() => performRoleActivity(person, world, { ...action, key: key() }, now), /completed/);
  }
  assert.equal(person.roles.collection.includes('reading-chair'), true);
  assert.equal(roleView(person, world, now).completedToday.length, 14);
  assert.equal(world.roleCommunity.gardenGathering['2026-12-08'].contributions, 1);
});

test('role actions validate evidence, supported components and independent shared contributions', () => {
  const person = player();
  const world = {};
  selectRole(person, { role: 'investigator', key: key() }, now);
  person.inside = 'depot';
  person.routeStory.evidence = ['depot'];
  assert.throws(() => performRoleActivity(person, world, { role: 'investigator', response: { conclusion: 'map-update' }, key: key() }, now), /Collect/);
  person.routeStory.evidence.push('hall');
  performRoleActivity(person, world, { role: 'investigator', response: { conclusion: 'map-update' }, key: key() }, now);
  person.inside = 'hall';
  selectRole(person, { role: 'memelord', key: key() }, now);
  person.inside = 'arcade';
  assert.throws(() => performRoleActivity(person, world, { role: 'memelord', response: { template: '<script>', caption: 'gentle' }, key: key() }, now), RoleActivityError);
  performRoleActivity(person, world, { role: 'memelord', response: { template: 'parcel', caption: 'gentle' }, key: key() }, now);

  const other = player();
  for (const [member, contribution] of [[person, 'prepare'], [other, 'invite']]) {
    member.inside = 'hall';
    selectRole(member, { role: 'organizer', key: key() }, now);
    member.inside = 'commons';
    performRoleActivity(member, world, { role: 'organizer', response: { contribution }, key: key() }, now);
  }
  assert.equal(roleView(person, world, now).sharedGarden.contributions, 2);
  assert.equal(JSON.stringify(roleView(other, world, now)).includes('Ari'), false);
});

test('role switching and duplicate keys cannot bypass per-day completion or grant forged items', () => {
  const person = player();
  const world = {};
  const selected = { role: 'collector', key: key() };
  selectRole(person, selected, now);
  assert.equal(selectRole(person, selected, now).role, 'collector');
  person.inside = 'market';
  assert.throws(() => performRoleActivity(person, world, { role: 'collector', response: { item: 'nonexistent' }, key: key() }, now), /Earn/);
  person.chair = false;
  assert.throws(() => performRoleActivity(person, world, { role: 'collector', response: { item: 'reading-chair' }, key: key() }, now), /Earn/);
  person.chair = true;
  performRoleActivity(person, world, { role: 'collector', response: { item: 'reading-chair' }, key: key() }, now);
  person.inside = 'hall';
  selectRole(person, { role: 'lurker', key: key() }, now);
  selectRole(person, { role: 'collector', key: key() }, now);
  person.inside = 'market';
  assert.throws(() => performRoleActivity(person, world, { role: 'collector', response: { item: 'city-bike' }, key: key() }, now), /completed/);
});
