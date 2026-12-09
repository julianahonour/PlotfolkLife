import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STORY_DEFINITIONS } from '../src/story-manifest.mjs';
import {
  StoryEngineError, ensureStoryState, prerequisiteMet, storyOpportunities, startStory,
  inspectStoryEvidence, chooseStory, storyHistory, processStoryEffects,
} from '../src/story-engine.mjs';

const now = Date.parse('2026-12-08T12:00:00Z');
const player = inside => ({ name: 'Ari', inside, journal: ['Moved in'], story: null,
  completed: [], trust: 10, clout: 0, credibility: 55, needs: { happiness: 75 } });
const world = () => ({ version: 1, players: {}, days: {} });
const definition = id => STORY_DEFINITIONS.find(item => item.id === id);

test('old saves gain state lazily and real game prerequisites gate offers', () => {
  const ari = player('cafe');
  const city = world();
  assert.deepEqual(ensureStoryState(ari), { active: {}, history: [], requests: [] });
  assert.equal(prerequisiteMet('player.trust:20', ari, city, now), false);
  assert.equal(storyOpportunities(ari, city, now, 'visit', Infinity).some(item => item.id === 'quiet-witness'), false);
  ari.trust = 25;
  assert.equal(storyOpportunities(ari, city, now, 'visit', Infinity).some(item => item.id === 'quiet-witness'), true);
  assert.throws(() => prerequisiteMet('actual-reddit-karma', ari, city, now), StoryEngineError);
  assert.throws(() => startStory(ari, city, { storyId: 'jacket-truth', key: 'start-legacy', event: 'buy' }, now), StoryEngineError);
});

test('daily incidents require a physical clue and record only the chosen outcome', () => {
  const ari = player('market');
  const city = world();
  const offered = storyOpportunities(ari, city, now);
  assert.equal(offered.length, 2);
  assert.ok(offered.every(item => item.trigger.event === 'daily' && item.trigger.location === 'market'));
  const story = definition('window-display');
  assert.throws(() => startStory(ari, city, { storyId: story.id, key: 'start-001', event: 'visit' }, now), StoryEngineError);
  const start = startStory(ari, city, { storyId: story.id, key: 'start-001', event: 'daily' }, now);
  assert.equal(start.stage, 'encounter');
  assert.deepEqual(startStory(ari, city, { storyId: story.id, key: 'start-001', event: 'daily' }, now), start);
  assert.throws(() => chooseStory(ari, city, { storyId: story.id, choiceId: 'first', key: 'choose-001' }, now), /evidence/);
  ari.inside = 'cafe';
  assert.throws(() => inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[0].id, key: 'clue-001' }, now), /physical evidence/);
  ari.inside = 'market';
  const clue = inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[0].id, key: 'clue-001' }, now);
  assert.match(clue.description, /coat|jacket|portrait|window|rental/i);
  assert.deepEqual(inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[0].id, key: 'clue-001' }, now), clue);
  const outcome = chooseStory(ari, city, { storyId: story.id, choiceId: 'first', key: 'choose-001' }, now);
  assert.equal(outcome.endingId, 'first-outcome');
  assert.equal(storyHistory(ari).length, 1);
  assert.equal(storyHistory(ari)[0].outcome, story.endings[0].text);
  assert.equal(ari.storyEngine.active[story.id], undefined);
  assert.deepEqual(chooseStory(ari, city, { storyId: story.id, choiceId: 'first', key: 'choose-001' }, now), outcome);
  assert.throws(() => startStory(ari, city, { storyId: story.id, key: 'start-002', event: 'daily' }, now), /time/);
  assert.ok(storyOpportunities(ari, city, now + 7 * 86_400_000, 'daily', Infinity).some(item => item.id === story.id));
});

test('multi-stage mystery requires travel, both clues, distinct choices and completed history', () => {
  const ari = player(null);
  const city = world();
  const story = definition('clocktower-note');
  assert.ok(storyOpportunities(ari, city, now, 'investigate', Infinity).some(item => item.id === story.id));
  startStory(ari, city, { storyId: story.id, key: 'start-arc', event: 'investigate' }, now);
  inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[0].id, key: 'clue-arc-1' }, now);
  const next = chooseStory(ari, city, { storyId: story.id, choiceId: 'notice-0', key: 'choice-arc-1' }, now);
  assert.equal(next.stage, 'compare');
  assert.throws(() => chooseStory(ari, city, { storyId: story.id, choiceId: 'compare-0', key: 'choice-arc-2' }, now), /Travel/);
  ari.inside = 'cafe';
  inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[1].id, key: 'clue-arc-2' }, now);
  assert.equal(chooseStory(ari, city, { storyId: story.id, choiceId: 'compare-0', key: 'choice-arc-2' }, now).stage, 'decide');
  ari.inside = null;
  const finished = chooseStory(ari, city, { storyId: story.id, choiceId: 'decide-0', key: 'choice-arc-3' }, now);
  assert.equal(finished.endingId, story.endings[0].id);
  assert.deepEqual(finished.evidence, story.evidence.map(item => item.id));
  assert.deepEqual(finished.choices.map(item => item.stage), ['notice', 'compare', 'decide']);
  assert.ok(ari.knowledge > 0);
  assert.deepEqual(storyHistory(ari)[0].related, story.links);
});

test('shared story consequences wait for next UTC day and scheduler replay is harmless', () => {
  const ari = player('press');
  const city = world();
  const story = definition('promise-on-paper');
  startStory(ari, city, { storyId: story.id, key: 'start-shared', event: 'read' }, now);
  inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[0].id, key: 'clue-shared-1' }, now);
  chooseStory(ari, city, { storyId: story.id, choiceId: 'notice-0', key: 'choice-shared-1' }, now);
  ari.inside = 'depot';
  inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[1].id, key: 'clue-shared-2' }, now);
  chooseStory(ari, city, { storyId: story.id, choiceId: 'compare-0', key: 'choice-shared-2' }, now);
  ari.inside = 'press';
  chooseStory(ari, city, { storyId: story.id, choiceId: 'decide-0', key: 'choice-shared-3' }, now);
  assert.equal(processStoryEffects(city, now), 0);
  assert.equal(city.days['2026-12-08'], undefined);
  assert.equal(processStoryEffects(city, now + 86_400_000), 1);
  assert.deepEqual(city.days['2026-12-09'].communityStories, ['promise-on-paper']);
  assert.equal(processStoryEffects(city, now + 86_400_000), 0);
  assert.deepEqual(city.days['2026-12-09'].communityStories, ['promise-on-paper']);
});

test('private outcome does not schedule a public correction and corrupted queue aborts', () => {
  const ari = player('depot');
  ari.completed.push('delivery');
  const city = world();
  const story = definition('unclaimed-credit');
  startStory(ari, city, { storyId: story.id, key: 'start-private', event: 'work' }, now);
  inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[0].id, key: 'clue-private-1' }, now);
  chooseStory(ari, city, { storyId: story.id, choiceId: 'notice-0', key: 'choice-private-1' }, now);
  ari.inside = 'market';
  inspectStoryEvidence(ari, { storyId: story.id, evidenceId: story.evidence[1].id, key: 'clue-private-2' }, now);
  chooseStory(ari, city, { storyId: story.id, choiceId: 'compare-0', key: 'choice-private-2' }, now);
  ari.inside = 'depot';
  chooseStory(ari, city, { storyId: story.id, choiceId: 'decide-1', key: 'choice-private-3' }, now);
  assert.equal(processStoryEffects(city, now + 86_400_000), 0);
  assert.equal(city.days['2026-12-09'], undefined);
  city.storyEffects = { pending: [{ id: 'unsafe-command', type: 'delete-save', dueDay: '2026-12-09', storyId: story.id }], applied: [] };
  assert.throws(() => processStoryEffects(city, now + 86_400_000), /Unsafe scheduled/);
});

test('missed rollovers publish developments in their scheduled historical issue', () => {
  const city = world();
  const future = '2026-12-09';
  city.storyEffects = { pending: [{
    id: `${Date.parse(future)}:garden-vote:open-garden:community-next-day`,
    dueDay: future, storyId: 'garden-vote', endingId: 'open-garden', type: 'community-next-day',
  }], applied: [] };
  assert.equal(processStoryEffects(city, now + 3 * 86400000), 1);
  assert.deepEqual(city.days[future].storyDevelopments, [
    { storyId: 'garden-vote', endingId: 'open-garden', type: 'community-next-day' },
  ]);
  assert.equal(city.days['2026-12-11'], undefined);
  assert.equal(processStoryEffects(city, now + 3 * 86400000), 0);
});
