import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, createWorld, snapshot, rollCity, erase } from '../src/game.mjs';
import { roleChallenge } from '../src/role-activities.mjs';
import { canVisitHome } from '../src/communities.mjs';
import { neighborhoodAt } from '../src/neighbors.mjs';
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
  assert.match(finished.neighbors.find(npc => npc.id === 'imani').greeting, /clocktower note/i);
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

function* storyPaths(story, stageId = story.start, path = []) {
  const stage = story.stages.find(item => item.id === stageId);
  for (const choice of stage.choices) {
    const next = [...path, { stage, choice }];
    if (choice.ending) yield next;
    else yield* storyPaths(story, choice.next, next);
  }
}

test('every recovered story path finishes through game actions and survives save round-trip', () => {
  let paths = 0;
  for (const story of STORY_DEFINITIONS.filter(item => item.implementation === 'manifest-only')) {
    const endings = new Set();
    for (const path of storyPaths(story)) {
      let world = createWorld();
      const id = 't2_one';
      create(world, id);
      // Seed established game prerequisites. Traversal, evidence, choices and
      // outcomes below use the same game actions as the client.
      Object.assign(world.players[id], {
        story: 'overdue', showpiece: true, completed: ['cafe', 'delivery'],
        voted: '2026-12-08', clout: 20, trust: 30, credibility: 60,
      });
      rollCity(world, now - 86400000);
      let time = now;
      const act = (type, details) => action(world, id, type, details, time += 1100);
      const travel = destination => {
        const current = world.players[id].inside ?? 'street';
        if (current === destination) return;
        if (current !== 'street') act('leave');
        if (destination !== 'street') act('enter', { site: destination });
      };
      travel(story.trigger.location);
      assert.ok(snapshot(world, id, time).storyOffers.some(offer => offer.id === story.id), story.id);
      act('story-start', { storyId: story.id, event: story.trigger.event });
      for (const clue of story.evidence) {
        travel(clue.location);
        act('story-evidence', { storyId: story.id, evidenceId: clue.id });
      }
      world = JSON.parse(JSON.stringify(world));
      for (const { stage, choice } of path) {
        travel(stage.location);
        act('story-choice', { storyId: story.id, choiceId: choice.id });
      }
      const final = snapshot(JSON.parse(JSON.stringify(world)), id, time);
      const ending = path.at(-1).choice.ending;
      assert.equal(final.player.storyEngine.history[0]?.endingId, ending, story.id);
      assert.ok(final.archive.some(entry => entry.outcome === story.endings.find(item => item.id === ending).text), story.id);
      assert.equal(final.player.storyEngine.active[story.id], undefined);
      endings.add(ending);
      paths++;
    }
    assert.deepEqual([...endings].sort(), story.endings.map(item => item.id).sort(), story.id);
  }
  assert.equal(paths, 136);
});

test('a completed story creates a location-based follow-up on the next day', () => {
  const world = createWorld();
  create(world, 't2_one');
  action(world, 't2_one', 'enter', { site: 'market' }, now + 1100);
  action(world, 't2_one', 'story-start', { storyId: 'market-mentor', event: 'daily' }, now + 2200);
  const clue = STORY_DEFINITIONS.find(item => item.id === 'market-mentor').evidence[0];
  action(world, 't2_one', 'story-evidence', { storyId: 'market-mentor', evidenceId: clue.id }, now + 3300);
  action(world, 't2_one', 'story-choice', { storyId: 'market-mentor', choiceId: 'first' }, now + 4400);
  const target = STORY_DEFINITIONS.find(item => item.id === 'market-mentor').links[0];
  const venue = STORY_DEFINITIONS.find(item => item.id === target).trigger.location;
  action(world, 't2_one', 'leave', {}, now + 5500);
  if (venue !== 'street') action(world, 't2_one', 'enter', { site: venue }, now + 6600);
  assert.throws(() => action(world, 't2_one', 'story-start', { storyId: target, event: 'follow-up' }, now + 7700), /trigger/);
  const tomorrow = now + 86400000;
  const offers = snapshot(world, 't2_one', tomorrow).storyOffers.filter(offer => offer.id === target);
  assert.equal(offers.length, 1);
  assert.equal(offers[0].event, 'follow-up');
  assert.ok(offers[0].follows);
  assert.ok(action(world, 't2_one', 'story-start', { storyId: target, event: 'follow-up' }, tomorrow).player.storyEngine.active[target]);
});

test('invite-only clubs enforce opt-in, private invitations and leadership permissions', () => {
  const world = createWorld();
  let clock = now;
  const act = (id, type, details) => action(world, id, type, details, clock += 1100);
  for (const id of ['t2_host', 't2_guest', 't2_other']) create(world, id);
  act('t2_host', 'enter', { site: 'hall' });
  const club = act('t2_host', 'club-create', { topic: 'gaming', access: 'invite' }).communities.clubs[0];
  const clubId = club.id;
  const guest = snapshot(world, 't2_guest', clock).communities.myHandle;
  assert.equal(club.access, 'invite');
  assert.deepEqual(club.inviteCandidates, []);
  assert.throws(() => act('t2_guest', 'club-join', { clubId }), /invitation is required/);
  assert.throws(() => act('t2_host', 'club-invite', { clubId, targetHandle: guest }), /not available/);
  act('t2_guest', 'club-privacy', { field: 'discoverable', enabled: true });
  assert.equal(snapshot(world, 't2_host', clock).communities.clubs[0].inviteCandidates[0].handle, guest);
  act('t2_host', 'club-invite', { clubId, targetHandle: guest });
  const invitationId = snapshot(world, 't2_guest', clock).communities.clubInvites[0].id;
  assert.deepEqual(snapshot(world, 't2_other', clock).communities.clubInvites, []);
  assert.throws(() => act('t2_other', 'club-decline', { clubId, invitationId }), /unavailable/);
  act('t2_guest', 'club-decline', { clubId, invitationId });
  assert.throws(() => act('t2_guest', 'club-join', { clubId }), /invitation is required/);
  act('t2_host', 'club-invite', { clubId, targetHandle: guest });
  act('t2_guest', 'club-privacy', { field: 'clubInvites', enabled: false });
  assert.deepEqual(snapshot(world, 't2_guest', clock).communities.clubInvites, []);
  assert.throws(() => act('t2_guest', 'club-join', { clubId }), /invitation is required/);
  act('t2_guest', 'club-privacy', { field: 'clubInvites', enabled: true });
  act('t2_guest', 'club-join', { clubId });
  const host = snapshot(world, 't2_host', clock).communities.myHandle;
  assert.throws(() => act('t2_guest', 'club-role', { clubId, targetHandle: host, role: 'steward' }), /Only/);
  act('t2_host', 'club-role', { clubId, targetHandle: guest, role: 'steward' });
  assert.equal(snapshot(world, 't2_guest', clock).communities.clubs[0].myRole, 'steward');
  act('t2_host', 'club-role', { clubId, targetHandle: guest, role: 'organizer' });
  assert.equal(snapshot(world, 't2_host', clock).communities.clubs[0].myRole, 'steward');
  assert.equal(snapshot(world, 't2_guest', clock).communities.clubs[0].myRole, 'organizer');
});

test('scheduled NPCs stay fictional, remember choices privately, and respond to missed promises', () => {
  const world = createWorld();
  const id = 't2_one';
  const other = 't2_two';
  create(world, id);
  create(world, other);
  const day = 86_400_000;
  assert.equal(neighborhoodAt('depot', now)[0].npcId, 'tomo');
  assert.equal(neighborhoodAt('market', now + 7 * 3_600_000)[0].npcId, 'tomo');
  assert.deepEqual(neighborhoodAt('home', now), []);
  assert.ok(neighborhoodAt('cafe', now, true).every(npc => !npc.moving && npc.id.startsWith('npc:')));
  const talk = (choice, at) => action(world, id, 'npc-talk', { npcId: 'nia', choice }, at);
  const note = current => current.neighbors.find(npc => npc.id === 'nia');
  assert.throws(() => talk('listen', now + 1100), /current venue/);
  action(world, id, 'enter', { site: 'cafe' }, now + 2200);
  assert.equal(note(talk('listen', now + 3300)).trust, 6);
  assert.throws(() => talk('listen', now + 4400), /unavailable today/);
  assert.equal(note(talk('listen', now + day)).trust, 12);
  assert.equal(note(talk('befriend', now + 2 * day)).friendship, true);
  talk('promise', now + 3 * day);
  assert.equal(note(snapshot(world, id, now + 4 * day)).choices[0].id, 'keep-promise');
  assert.equal(note(snapshot(world, id, now + 5 * day)).choices[0].id, 'apologize');
  const repaired = note(talk('apologize', now + 5 * day));
  assert.match(repaired.memories[0].label, /apologized/);
  assert.equal(repaired.trust, 12);
  assert.deepEqual(note(snapshot(world, other, now + 5 * day)).memories, []);
  assert.deepEqual(note(snapshot(JSON.parse(JSON.stringify(world)), id, now + 5 * day)), repaired);
});
