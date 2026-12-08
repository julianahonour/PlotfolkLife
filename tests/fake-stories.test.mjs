import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  STORY_PARTS, STORY_RESPONSES, STORY_FRAMINGS, StoryInputError,
  composeStory, createStoryFeed, publishStory, respondToStory, addStoryFollowup, publicStory,
} from '../src/fake-stories.mjs';

const now = Date.parse('2026-12-08T12:00:00Z');
const selection = Object.fromEntries(Object.entries(STORY_PARTS).map(([key, values]) => [key, Object.keys(values)[0]]));
const draft = (id = 'story-0001', key = 'action-0001', framing = 'fiction') => ({
  id, key, authorId: 't2_author', authorName: 'Ari Rowan', selection, framing,
});

test('curated catalogue composes original fictional stories with explicit provenance', () => {
  assert.equal(Object.keys(STORY_PARTS.category).length, 16);
  assert.equal(Object.keys(STORY_FRAMINGS).length, 4);
  assert.deepEqual(Object.keys(STORY_RESPONSES), ['reaction', 'advice', 'theory', 'question', 'challenge', 'verdict']);
  const preview = composeStory(selection);
  assert.match(preview.title, /Thread Square/);
  assert.match(preview.label, /Fictional gameplay · Open fiction/);
  assert.match(preview.body, /Nia, the café host/);
  assert.throws(() => composeStory({ ...selection, setting: 'real_reddit_user' }), StoryInputError);
  assert.throws(() => composeStory({ ...selection, claim: '<script>' }), StoryInputError);
  assert.throws(() => composeStory(selection, 'reported-as-real-reddit'), StoryInputError);
});

test('publishing is deliberate, idempotent, bounded and evidence is visibly distinguished', () => {
  const feed = createStoryFeed();
  assert.equal(feed.entries.length, 0);
  const story = publishStory(feed, draft(), now);
  assert.equal(story.claimStatus, 'open-fiction');
  assert.equal(publishStory(feed, draft(), now), story);
  assert.equal(feed.entries.length, 1);
  assert.throws(() => publishStory(feed, { ...draft(), id: 'story-0002' }, now), StoryInputError);

  const claim = publishStory(feed, { ...draft('story-0002', 'action-0002', 'event'), evidence: ['route:receipt'] }, now);
  assert.equal(claim.claimStatus, 'game-evidence-attached');
  assert.equal(feed.entries.length, 2);
  assert.throws(() => publishStory(feed, draft('story-0003', 'action-0003'), now), /two stories today/);
  const tomorrow = now + 86_400_000;
  const unverified = publishStory(feed, draft('story-0003', 'action-0003', 'exaggerated'), tomorrow);
  assert.equal(unverified.claimStatus, 'unverified-in-world');
  assert.throws(() => publishStory(feed, { ...draft('story-0004', 'action-0004'), evidence: ['real_user_profile'] }, tomorrow), StoryInputError);
});

test('community can take distinct structured actions without duplicate reactions or self-verdicts', () => {
  const feed = createStoryFeed();
  publishStory(feed, draft(), now);
  const first = respondToStory(feed, { storyId: 'story-0001', actorId: 't2_reader', key: 'reaction-001', type: 'reaction', choice: 'curious' }, now + 1);
  assert.equal(first.choice, 'curious');
  assert.equal(respondToStory(feed, { storyId: 'story-0001', actorId: 't2_reader', key: 'reaction-001', type: 'reaction', choice: 'curious' }, now + 2), first);
  assert.throws(() => respondToStory(feed, { storyId: 'story-0001', actorId: 't2_reader', key: 'reaction-002', type: 'reaction', choice: 'amused' }, now + 3), StoryInputError);
  respondToStory(feed, { storyId: 'story-0001', actorId: 't2_reader', key: 'theory-0001', type: 'theory', choice: 'records' }, now + 4);
  respondToStory(feed, { storyId: 'story-0001', actorId: 't2_reader', key: 'verdict-001', type: 'verdict', choice: 'uncertain' }, now + 5);
  assert.throws(() => respondToStory(feed, { storyId: 'story-0001', actorId: 't2_author', key: 'verdict-002', type: 'verdict', choice: 'supported' }, now + 6), StoryInputError);
  assert.throws(() => respondToStory(feed, { storyId: 'story-0001', actorId: 't2_reader', key: 'reaction-003', type: 'reaction', choice: '<script>' }, now + 7), StoryInputError);
  const publicView = publicStory(feed.entries[0]);
  assert.equal(publicView.responses.reaction.curious, 1);
  assert.equal(publicView.responses.theory.records, 1);
  assert.equal(publicView.responses.verdict.uncertain, 1);
  assert.equal(JSON.stringify(publicView).includes('t2_reader'), false);
  assert.equal(JSON.stringify(publicView).includes('t2_author'), false);
});

test('anonymous fiction keeps platform identity server-side and follow-up requires a response', () => {
  const feed = createStoryFeed();
  const story = publishStory(feed, { ...draft(), anonymous: true }, now);
  assert.equal(story.authorId, 't2_author');
  assert.equal(publicStory(story).authorName, 'Anonymous fictional neighbor');
  assert.throws(() => addStoryFollowup(feed, { storyId: story.id, authorId: 't2_author', key: 'followup-001', twist: 'helper' }, now + 1), StoryInputError);
  respondToStory(feed, { storyId: story.id, actorId: 't2_reader', key: 'question-001', type: 'question', choice: 'when' }, now + 2);
  const followup = addStoryFollowup(feed, { storyId: story.id, authorId: 't2_author', key: 'followup-001', twist: 'helper' }, now + 3);
  assert.match(publicStory(story).followup.text, /rival/);
  assert.equal(addStoryFollowup(feed, { storyId: story.id, authorId: 't2_author', key: 'followup-001', twist: 'helper' }, now + 4), followup);
  assert.throws(() => addStoryFollowup(feed, { storyId: story.id, authorId: 't2_reader', key: 'followup-002', twist: 'archive' }, now + 5), StoryInputError);
});
