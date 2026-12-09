import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { apply, cityState, createWorld, erase, rollCity, snapshot } from '../src/game.mjs';
import { backgrounds, skins, outfits, aspirations, dailyKey, dayIndex, recipes, names, surnames, fictionalName, validFictionalName } from '../src/map.mjs';
import { decodeWorld } from '../src/persistence.mjs';
import { STORY_PARTS } from '../src/fake-stories.mjs';

const opening = Date.parse('2026-12-04T12:00:00Z');
const day = 86400000;
function play() {
  const world = createWorld();
  let now = opening;
  const act = (id, type, props = {}) => apply(world, id, { type, key: randomUUID(), ...props }, now += 1000);
  const create = (id, background = 0) => act(id, 'create', { name: 'Ari', skin: skins[0], hair: 0, outfit: outfits[0], aspiration: aspirations[0], background: backgrounds[background] });
  const enter = (id, site) => act(id, 'enter', { site });
  const leave = id => act(id, 'leave');
  return { world, act, create, enter, leave, time: () => now, advance: offset => now += offset };
}

test('expanded curated identities remain bounded and a wardrobe change preserves an old save', () => {
  const game = play();
  game.create('ari');
  const saved = game.world.players.ari;
  delete saved.face;
  delete saved.accessory;
  const valid = { skin: skins[0], outfit: outfits.at(-1), hair: 4, face: 2, accessory: 1 };
  assert.throws(() => game.act('ari', 'wardrobe', valid), /Visit/);
  game.enter('ari', 'home');
  assert.throws(() => game.act('ari', 'wardrobe', { ...valid, face: null }), /valid wardrobe/);
  assert.throws(() => game.act('ari', 'wardrobe', { ...valid, accessory: 3 }), /Earn 30/);
  const newName = fictionalName(names.at(-1), surnames.at(-1));
  assert.equal(new Set(names).size * new Set(surnames).size, 6144);
  assert.equal(validFictionalName(newName), true);
  assert.equal(validFictionalName('Ari '), false);
  game.act('ari', 'rename', { name: newName });
  game.act('ari', 'wardrobe', valid);
  const restored = decodeWorld(JSON.stringify(game.world)).players.ari;
  assert.equal(restored.name, newName);
  assert.equal(restored.cash, 32);
  assert.equal(restored.hair, 4);
  assert.equal(restored.face, 2);
  assert.equal(restored.accessory, 1);
  saved.xp = 30;
  assert.equal(game.act('ari', 'wardrobe', { ...valid, accessory: 3 }).player.accessory, 3);
});

test('sign-in and version checks protect saves', () => {
  const game = play();
  assert.throws(() => game.create(null), /Sign in/);
  assert.throws(() => game.create('unknown', 99), /Choose/);
  const state = game.create('ari');
  assert.equal(state.player.cash, 32);
  assert.equal(Object.hasOwn(state.player, 'requests'), false);
  assert.equal(snapshot(game.world, 'other', game.time()).player, null);
  assert.equal(decodeWorld(JSON.stringify(game.world)).players.ari.name, 'Ari');
  assert.equal(decodeWorld('{"players":{},"days":{}}').version, 1);
  assert.throws(() => decodeWorld('{"version":999,"players":{},"days":{}}'));
});

test('fictional catalogue supports varied identities and rename preserves the save', () => {
  const game = play();
  const created = game.create('ari');
  const originalCash = created.player.cash;
  const newName = fictionalName(names.at(-1), surnames.at(-1));
  assert.ok(names.length * surnames.length > 1000);
  assert.throws(() => game.act('ari', 'rename', { name: 'A real-world impersonation' }), /catalogue/);
  const renamed = game.act('ari', 'rename', { name: newName });
  assert.equal(renamed.player.name, newName);
  assert.equal(renamed.player.cash, originalCash);
  assert.equal(game.world.players.ari.name, newName);
  assert.equal(decodeWorld(JSON.stringify(game.world)).players.ari.name, newName);
  assert.throws(() => game.act('ari', 'rename', { name: newName }), /already/);
});

test('the Chronicle workshop publishes safe fiction, keeps player IDs private and supports response and deletion', () => {
  const game = play();
  game.create('t2_ari');
  game.create('t2_bex');
  const selection = Object.fromEntries(Object.entries(STORY_PARTS).map(([part, options]) => [part, Object.keys(options)[0]]));
  assert.throws(() => game.act('t2_ari', 'publish-story', { selection, framing: 'fiction' }), /Visit/);
  game.enter('t2_ari', 'press');
  const published = game.act('t2_ari', 'publish-story', { selection, framing: 'fiction', anonymous: true, evidence: ['private:forged'] });
  assert.equal(published.stories.length, 1);
  assert.equal(published.stories[0].mine, true);
  assert.equal(published.stories[0].authorName, 'Anonymous fictional neighbor');
  assert.equal(published.stories[0].claimStatus, 'open-fiction');
  assert.equal(game.world.storyFeed.entries[0].evidence.length, 0);
  assert.equal(JSON.stringify(published.stories).includes('t2_ari'), false);
  const storyId = published.stories[0].id;
  const answered = game.act('t2_bex', 'respond-story', { storyId, responseType: 'advice', choice: 'listen' });
  assert.equal(answered.stories[0].responses.advice.listen, 1);
  assert.equal(answered.player.trust, 12);
  assert.throws(() => game.act('t2_bex', 'respond-story', { storyId, responseType: 'advice', choice: 'space' }), /already/);
  game.act('t2_ari', 'story-followup', { storyId, twist: 'helper' });
  assert.ok(game.world.storyFeed.entries[0].followup);
  erase(game.world, 't2_ari', game.time());
  assert.equal(game.world.storyFeed.entries.length, 0);
});

test('Fake Life checks a public jacket claim against private game evidence and permits admission', () => {
  const game = play();
  game.create('t2_ari');
  game.create('t2_neighbor');
  game.enter('t2_ari', 'market');
  const publicClaim = game.act('t2_ari', 'persona-present', { claim: 'jacket_owner', framing: 'factual', evidence: ['forged'] });
  assert.equal(publicClaim.player.persona.current.status, 'unverified');
  assert.equal(publicClaim.personas[0].claim, 'I own the gold jacket I wear around town');
  assert.equal(JSON.stringify(publicClaim.personas).includes('t2_ari'), false);
  assert.equal(JSON.stringify(publicClaim.personas).includes('cash'), false);
  const neighbor = snapshot(game.world, 't2_neighbor', game.time());
  assert.equal(neighbor.personas[0].status, 'unverified');
  assert.equal(neighbor.privateReality.cash, game.world.players.t2_neighbor.cash);
  assert.notEqual(neighbor.privateReality.cash, game.world.players.t2_ari.cash + 1000);
  game.leave('t2_ari');
  game.enter('t2_ari', 'press');
  const checked = game.act('t2_ari', 'persona-check');
  assert.equal(checked.player.persona.current.status, 'contradicted');
  assert.ok(checked.player.credibility < publicClaim.player.credibility);
  game.leave('t2_ari');
  game.enter('t2_ari', 'cafe');
  const admitted = game.act('t2_ari', 'persona-reconcile', { choice: 'admit' });
  assert.equal(admitted.player.persona.current.status, 'admitted');
  assert.ok(admitted.player.credibility > checked.player.credibility);
});

test('all backgrounds create and can complete a café shift', () => {
  for (const [background] of backgrounds.entries()) {
    const game = play();
    const { player } = game.create('ari', background);
    game.enter('ari', 'cafe');
    game.act('ari', 'job', { kind: 'cafe' });
    const recipe = recipes[dayIndex(dailyKey(game.time())) % recipes.length];
    const bad = ['bread', 'tomato', 'cheese'].find(item => item !== recipe[0]);
    assert.throws(() => game.act('ari', 'work', { item: bad }), /Check the order/);
    for (const item of recipe) game.act('ari', 'work', { item });
    assert.equal(game.world.players.ari.cash, player.cash + 16);
    assert.equal(game.world.players.ari.xp, 10);
    assert.equal(game.world.players.ari.skills.cafe, 1);
    assert.throws(() => game.act('ari', 'job', { kind: 'cafe' }), /unavailable/);
  }
});

test('sorting and delivery use distinct validation and stable payout', () => {
  const game = play();
  game.create('ari');
  game.enter('ari', 'depot');
  game.act('ari', 'job', { kind: 'sorting' });
  for (let i = 0; i < 3; i++) game.act('ari', 'work', { item: game.world.players.ari.job.target });
  const delivery = game.act('ari', 'job', { kind: 'delivery' }).player.job;
  assert.throws(() => game.act('ari', 'work'), /Visit/);
  game.leave('ari');
  game.enter('ari', delivery.target);
  game.act('ari', 'work');
  assert.equal(game.world.players.ari.cash, 63);
  assert.equal(cityState(game.world, game.time()).shifts, 2);
});

test('housing, food, savings and possessions affect a persistent life', () => {
  const game = play();
  game.create('ari', 2);
  game.enter('ari', 'market');
  game.act('ari', 'food');
  game.act('ari', 'buy', { item: 'chair' });
  assert.equal(game.world.players.ari.needs.hunger, 100);
  game.leave('ari');
  game.enter('ari', 'home');
  assert.throws(() => game.act('ari', 'rent'), /more LifeCoins/);
  game.act('ari', 'relax');
  game.act('ari', 'rest');
  game.act('ari', 'wash');
  assert.equal(game.world.players.ari.needs.happiness, 100);
  assert.equal(game.world.players.ari.needs.energy, 100);
  game.leave('ari');
  game.enter('ari', 'hall');
  game.act('ari', 'bank', { direction: 'save', amount: 5 });
  assert.equal(game.world.players.ari.savings, 5);
  assert.throws(() => game.act('ari', 'bank', { direction: 'withdraw', amount: 6 }));
  game.act('ari', 'bank', { direction: 'withdraw', amount: 5 });
  assert.equal(game.world.players.ari.cash, 17);
  assert.equal(decodeWorld(JSON.stringify(game.world)).players.ari.chair, true);
});

test('unaffordable jacket renewals trigger a branching story based on server clock', () => {
  for (const choice of ['return', 'keep']) {
    const game = play();
    game.create('ari');
    game.enter('ari', 'market');
    game.act('ari', 'buy', { item: 'showpiece' });
    const before = snapshot(game.world, 'ari', game.time()).player;
    assert.equal(before.story, 'attention');
    game.leave('ari');
    game.enter('ari', 'cafe');
    assert.throws(() => game.act('ari', 'story', { choice }), /no overdue/);
    game.advance(day);
    assert.equal(snapshot(game.world, 'ari', game.time()).player.story, 'overdue');
    const after = game.act('ari', 'story', { choice }).player;
    assert.equal(after.credibility, before.credibility + (choice === 'return' ? 12 : -10));
    assert.equal(after.showpiece, choice === 'keep');
  }
});

test('two separate players vote and the next-day decision changes the game economy', () => {
  const game = play();
  for (const user of ['ari', 'bex', 'cass']) {
    game.create(user);
    game.enter(user, 'hall');
    game.act(user, 'vote', { choice: user === 'cass' ? 'transit' : 'meals' });
    assert.throws(() => game.act(user, 'vote', { choice: 'transit' }), /already voted/);
  }
  assert.equal(cityState(game.world, game.time()).foodPrice, 7);
  game.advance(day);
  rollCity(game.world, game.time());
  const scheduled = structuredClone(game.world);
  rollCity(game.world, game.time());
  assert.deepEqual(game.world, scheduled);
  assert.equal(cityState(game.world, game.time()).foodPrice, 3);
  assert.equal(cityState(game.world, game.time()).votes.meals, 0);
  game.leave('ari');
  game.enter('ari', 'market');
  assert.equal(game.act('ari', 'food').player.cash, 29);
});

test('long absences have bounded need loss and do not multiply rent', () => {
  for (const length of [1, 7, 30]) {
    const game = play();
    game.create('ari');
    game.enter('ari', 'home');
    game.act('ari', 'rent');
    game.advance(day * length);
    const projected = snapshot(game.world, 'ari', game.time()).player;
    assert.equal(projected.cash, 0);
    assert.equal(projected.rented, true);
    assert.equal(projected.ledger.filter(entry => entry.label === 'Apartment rent').length, 1);
    assert.ok(Object.values(projected.needs).every(need => need >= 35));
  }
});

test('repeated requests do not spend twice and deleting a save removes personal ballots', () => {
  const game = play();
  game.create('ari');
  game.enter('ari', 'market');
  const action = { type: 'buy', item: 'showpiece', key: randomUUID() };
  apply(game.world, 'ari', action, game.time());
  apply(game.world, 'ari', action, game.time());
  assert.equal(game.world.players.ari.cash, 10);
  game.leave('ari');
  game.enter('ari', 'hall');
  game.act('ari', 'vote', { choice: 'meals' });
  erase(game.world, 'ari', game.time());
  assert.equal(snapshot(game.world, 'ari', game.time()).player, null);
  assert.equal(cityState(game.world, game.time()).votes.meals, 0);
  assert.deepEqual(Object.keys(game.world.days[dailyKey(game.time())].ballot), []);
});

test('server-time rate limit caps bursts of valid actions', () => {
  const game = play();
  game.create('ari');
  game.enter('ari', 'home');
  for (let i = 0; i < 7; i++) apply(game.world, 'ari', { type: 'rest', key: randomUUID() }, game.time());
  assert.throws(() => apply(game.world, 'ari', { type: 'rest', key: randomUUID() }, game.time()), /moment/);
});

test('daily goals rotate and badges reflect completed activities only', () => {
  const game = play();
  const initial = game.create('ari').player.progression;
  assert.equal(initial.daysInLastWeek, 0);
  assert.deepEqual(initial.badges, []);
  game.enter('ari', 'cafe');
  game.act('ari', 'job', { kind: 'cafe' });
  assert.deepEqual(snapshot(game.world, 'ari', game.time()).player.progression.badges, []);
  const order = recipes[dayIndex(dailyKey(game.time())) % recipes.length];
  for (const item of order) game.act('ari', 'work', { item });
  const played = snapshot(game.world, 'ari', game.time()).player.progression;
  assert.equal(played.daysInLastWeek, 1);
  assert.deepEqual(played.badges, ['First Paycheque']);
  game.advance(day);
  const next = snapshot(game.world, 'ari', game.time()).player.progression;
  assert.notEqual(next.objective, initial.objective);
  assert.equal(next.done, false);
  game.advance(day * 7);
  const absent = snapshot(game.world, 'ari', game.time()).player.progression;
  assert.equal(absent.daysInLastWeek, 0);
  assert.deepEqual(absent.badges, played.badges);
});

for (const resolution of ['publish', 'internal']) test(`a paid delivery resolves with ${resolution} after collecting both physical records`, () => {
  const game = play();
  game.create('ari');
  game.enter('ari', 'press');
  assert.throws(() => game.act('ari', 'route-story', { option: 'publish' }), /records/);
  game.leave('ari');
  game.enter('ari', 'depot');
  const job = game.act('ari', 'job', { kind: 'delivery' }).player.job;
  game.leave('ari');
  game.enter('ari', job.target);
  const afterDelivery = game.act('ari', 'work').player;
  assert.equal(afterDelivery.routeStory.stage, 'investigating');
  game.leave('ari');
  game.enter('ari', 'depot');
  game.act('ari', 'route-story', { option: 'read' });
  assert.throws(() => game.act('ari', 'route-story', { option: 'read' }), /records/);
  game.leave('ari');
  game.enter('ari', 'hall');
  if (resolution === 'publish') game.act('ari', 'role-select', { role: 'journalist' });
  game.act('ari', 'route-story', { option: 'read' });
  game.leave('ari');
  game.enter('ari', 'press');
  const published = game.act('ari', 'route-story', { option: resolution });
  assert.equal(published.player.routeStory.resolution, resolution);
  assert.equal(published.player.credibility, afterDelivery.credibility + (resolution === 'publish' ? 6 : 3));
  assert.equal(published.city.routeCorrection, false);
  assert.throws(() => game.act('ari', 'route-story', { option: 'internal' }), /records/);
  if (resolution === 'publish') {
    assert.equal(published.roleTask.projects[0].id, 'route-12');
    assert.equal(game.act('ari', 'role-activity', { role: 'journalist', response: { project: 'route-12' } }).city.routeDispatch, false);
  }
  game.advance(day);
  const neighbor = game.create('bex');
  assert.equal(neighbor.city.routeCorrection, resolution === 'publish');
  assert.equal(neighbor.city.routeDispatch, resolution === 'publish');
  assert.equal(neighbor.player.routeStory, undefined);
});

test('private credit agreements enforce the venue, replay protection, fixed debt and repayment', () => {
  const game = play();
  game.create('ari');
  game.create('bex');
  assert.throws(() => game.act('ari', 'loan-open', { principal: 20 }), /Visit/);
  game.enter('ari', 'hall');
  assert.throws(() => game.act('ari', 'loan-open', { principal: 1000 }), /agreement/);
  const opened = game.act('ari', 'loan-open', { principal: 20 });
  assert.equal(opened.player.cash, 52);
  assert.equal(opened.privateReality.loan.remaining, 22);
  assert.equal(opened.privateReality.loan.dueDay, '2026-12-07');
  assert.equal(opened.archive.length, 0, 'Borrowing is not a completed shift');
  assert.throws(() => game.act('ari', 'loan-open', { principal: 20 }), /current agreement/);
  const detail = { openedDay: opened.privateReality.loan.openedDay };
  assert.throws(() => game.act('ari', 'loan-repay', { ...detail, amount: 23 }), /remaining balance/);
  assert.throws(() => game.act('ari', 'loan-repay', { ...detail, openedDay: '2026-12-03', amount: 5 }), /no longer/);
  const repayment = { ...detail, amount: 5, key: 'repayment-0001' };
  const partial = game.act('ari', 'loan-repay', repayment);
  assert.equal(partial.privateReality.loan.remaining, 17);
  assert.equal(game.act('ari', 'loan-repay', repayment).player.cash, 47);
  assert.equal(snapshot(game.world, 'bex', game.time()).privateReality.loan, null);
  assert.equal(Object.hasOwn(partial.player.loan, 'payments'), false);
  game.advance(day * 4);
  const late = game.act('ari', 'bank', { direction: 'save', amount: 1 });
  assert.equal(late.privateReality.loan.status, 'overdue');
  assert.equal(late.privateReality.loan.remaining, 17);
  assert.equal(late.player.journal.filter(line => line.includes('credit agreement is overdue')).length, 1);
  assert.equal(game.act('ari', 'loan-repay', { ...detail, amount: 17 }).privateReality.loan.status, 'repaid');
  assert.throws(() => game.act('ari', 'loan-open', { principal: 40 }), /seven UTC days/);
  game.advance(day * 3);
  assert.equal(game.act('ari', 'loan-open', { principal: 40 }).privateReality.loan.remaining, 44);
});

test('borrowed cash does not verify a wealthy persona claim', () => {
  const game = play();
  game.create('ari');
  const character = game.world.players.ari;
  // A saved balance represents prior play without simulating unrelated shifts.
  character.cash = 90;
  game.enter('ari', 'hall');
  game.act('ari', 'loan-open', { principal: 20 });
  assert.equal(character.cash, 110);
  game.leave('ari');
  game.enter('ari', 'market');
  const profile = game.act('ari', 'persona-present', { claim: 'wealthy', framing: 'factual' });
  assert.equal(profile.player.persona.current.status, 'unverified');
  const publicCard = profile.personas.find(persona => persona.name === character.name);
  assert.equal(Object.hasOwn(publicCard, 'loan'), false);
  assert.equal(Object.hasOwn(publicCard, 'cash'), false);
});

test('weekly progress counts different completed actions once and rolls over without losing badges', () => {
  const game = play();
  game.create('ari');
  game.advance(day * 17); // Monday, December 21: Neighborhood correspondent.
  game.enter('ari', 'press');
  const selection = Object.fromEntries(Object.entries(STORY_PARTS).map(([part, choices]) => [part, Object.keys(choices)[0]]));
  const publish = { selection, framing: 'fiction', key: 'weekly-story-publish' };
  game.act('ari', 'publish-story', publish);
  game.act('ari', 'publish-story', publish);
  game.leave('ari');
  game.enter('ari', 'market');
  game.act('ari', 'story-start', { storyId: 'window-display', event: 'daily' });
  let weekly = snapshot(game.world, 'ari', game.time()).player.progression.weekly;
  assert.equal(weekly.criteria.filter(item => item.done).length, 1);
  game.act('ari', 'story-evidence', { storyId: 'window-display', evidenceId: 'window-display-clue' });
  game.act('ari', 'story-choice', { storyId: 'window-display', choiceId: 'first' });
  game.leave('ari');
  game.enter('ari', 'cafe');
  const result = game.act('ari', 'npc-talk', { npcId: 'nia', choice: 'listen' });
  weekly = result.player.progression.weekly;
  assert.equal(weekly.complete, true);
  assert.equal(result.player.xp, 5);
  assert.equal(game.act('ari', 'visit').player.xp, 5);
  game.advance(day * 7);
  const following = snapshot(game.world, 'ari', game.time());
  assert.equal(following.player.progression.weekly.complete, false);
  assert.ok(following.player.progression.badges.includes(weekly.title));
  assert.equal(following.previousEditions[0].storiesToday, 1);
  assert.deepEqual(following.previousEditions[0].votes, { meals: 0, transit: 0 });
  assert.equal(Object.hasOwn(following.previousEditions[0], 'ballot'), false);
});
