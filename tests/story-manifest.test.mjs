import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STORY_DEFINITIONS, validateStoryManifest } from '../src/story-manifest.mjs';

const clone = () => structuredClone(STORY_DEFINITIONS);

test('catalogue contains forty distinct authored situations and twelve linked multi-stage arcs', () => {
  assert.equal(STORY_DEFINITIONS.length, 40);
  const arcs = STORY_DEFINITIONS.filter(story => story.kind === 'arc');
  assert.equal(arcs.length, 12);
  assert.equal(new Set(STORY_DEFINITIONS.map(story => story.id)).size, 40);
  assert.equal(new Set(STORY_DEFINITIONS.map(story => story.title)).size, 40);
  assert.ok(new Set(STORY_DEFINITIONS.map(story => story.theme)).size >= 12);
  assert.ok(arcs.every(story => story.stages.length >= 3 && story.evidence.length >= 2));
  assert.ok(arcs.every(story => story.stages.some(stage => stage.choices.some(choice => choice.next))));
  assert.deepEqual(validateStoryManifest(), []);
});

test('manifest preserves existing jacket and route engines as references, without claiming runtime integration', () => {
  const jacket = STORY_DEFINITIONS.find(story => story.id === 'jacket-truth');
  const route = STORY_DEFINITIONS.find(story => story.id === 'duplicated-route');
  assert.equal(jacket.implementation, 'existing-engine-reference');
  assert.equal(route.implementation, 'existing-engine-reference');
  assert.ok(STORY_DEFINITIONS.slice(2).every(story => story.implementation === 'manifest-only'));
  assert.ok(route.endings.some(outcome => outcome.effects.some(effect => effect.type === 'chronicle-correction')));
  assert.ok(STORY_DEFINITIONS.some(story => story.followupEffects.some(effect => effect.type === 'community-next-day')));
});

test('validator rejects duplicates, broken links, missing endings and unreachable stages', () => {
  const duplicates = clone();
  duplicates[1].id = duplicates[0].id;
  assert.match(validateStoryManifest(duplicates).join(' '), /duplicate ID/);
  const broken = clone();
  broken[0].links = ['story-that-does-not-exist'];
  assert.match(validateStoryManifest(broken).join(' '), /Broken story link/);
  const unreachable = clone();
  unreachable[0].stages.push({ id: 'lost', location: 'hall', text: 'A forgotten room', choices: [
    { id: 'a', label: 'Leave', ending: 'honest-return' }, { id: 'b', label: 'Stay', ending: 'shaky-image' },
  ] });
  assert.match(validateStoryManifest(unreachable).join(' '), /Unreachable stage/);
  const ending = clone();
  ending[0].stages[2].choices[0].ending = 'unwritten';
  assert.match(validateStoryManifest(ending).join(' '), /Unknown ending/);
  const repeated = clone();
  repeated[1].endings[0].text = repeated[0].endings[0].text;
  assert.match(validateStoryManifest(repeated).join(' '), /Repeated outcome copy/);
  const cycle = clone();
  cycle[0].stages[1].choices[0].next = 'notice';
  assert.match(validateStoryManifest(cycle).join(' '), /Cycle without guaranteed ending/);
});

test('validator rejects unsafe deferred effects, replay metadata and impossible prerequisites', () => {
  const unsafe = clone();
  unsafe[0].followupEffects[0].type = 'delete-save';
  unsafe[1].replayKey = 'one-time-please';
  unsafe[2].prerequisites = ['actual-reddit-karma'];
  unsafe[3].endings[0].effects = [{ type: 'clout', value: 5000 }];
  unsafe[4].followupEffects[0].onEnding = 'unwritten';
  const issues = validateStoryManifest(unsafe).join(' ');
  assert.match(issues, /Unsafe delayed effect/);
  assert.match(issues, /Unsafe replay metadata/);
  assert.match(issues, /Unknown prerequisite/);
  assert.match(issues, /Unsafe outcome/);
});
