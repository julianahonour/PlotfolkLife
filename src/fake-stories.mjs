// Fictional, structured in-world stories. Every public phrase comes from this
// catalogue; callers supply only IDs and server-owned fictional evidence.
export const STORY_PARTS = Object.freeze({
  category: Object.freeze({
    love: 'A new friendship became a quiet romance', breakup: 'A friendship changed after a breakup',
    friendship: 'Two friends had to choose whose side to take', betrayal: 'A promise between neighbors was broken',
    revenge: 'Someone answered a slight with a harmless public challenge', confession: 'A secret was finally admitted',
    wealth: 'A glamorous lifestyle raised questions', workplace: 'A shift at work went unexpectedly wrong',
    family: 'A fictional family disagreed about a move', mystery: 'A puzzling record appeared in town',
    embarrassment: 'An awkward moment became a neighborhood story', coincidence: 'Two unlikely events happened together',
    success: 'A small effort became a surprising success', inspiration: 'A neighbor helped someone try again',
    controversy: 'A community choice divided opinion', dilemma: 'A difficult choice had no easy answer',
  }),
  participant: Object.freeze({
    nia: 'Nia, the café host', imani: 'Imani, the archivist', tomo: 'Tomo, the courier',
    sal: 'Sal, the organizer', kit: 'Kit, the artist', remy: 'Remy, the librarian',
    neighbor: 'a fictional neighbor', friends: 'two old friends', newcomer: 'a new arrival',
  }),
  setting: Object.freeze({
    square: 'Thread Square', cafe: 'Sunbeam Café', depot: 'the Parcel Depot',
    apartment: 'Juniper Apartments', hall: 'Civic Hall', press: 'the City Chronicle office',
    studio: 'the Story Workshop', court: 'Drama Court', garden: 'the community garden',
  }),
  event: Object.freeze({
    invitation: 'an invitation arrived at the wrong door', receipt: 'a receipt showed two different dates',
    reunion: 'an unexpected reunion interrupted the afternoon', note: 'a handwritten note changed hands',
    contest: 'a friendly contest ended in a surprise', gift: 'a borrowed gift went missing',
    announcement: 'a public announcement came too early', record: 'an old record surfaced',
    promise: 'a promised visit never happened', project: 'a shared project was almost cancelled',
  }),
  claim: Object.freeze({
    honest: 'someone says they told the whole truth', credit: 'someone says they deserve the credit',
    coincidence: 'someone says it was only a coincidence', ownership: 'someone says the item was theirs',
    warning: 'someone says they warned everyone in time', promise: 'someone says they kept their promise',
    mistake: 'someone says the mix-up was accidental', witness: 'someone says they saw what happened',
  }),
  motivation: Object.freeze({
    protect: 'to protect a friend', impress: 'to impress a new crowd', repair: 'to repair a friendship',
    help: 'to help the neighborhood', prove: 'to prove a point', belong: 'to feel they belonged',
    learn: 'to understand an old mystery', avoid: 'to avoid an awkward conversation',
  }),
  conflict: Object.freeze({
    timeline: 'the timelines do not agree', promise: 'a promise has two interpretations',
    credit: 'two people claim the same credit', records: 'the records tell a different story',
    silence: 'silence makes the rumor grow', choice: 'the group must choose between two fair options',
    appearance: 'the public image differs from private circumstances',
  }),
  consequence: Object.freeze({
    trust: 'a little trust is lost', repair: 'a friendship gains a second chance',
    meeting: 'neighbors call a meeting', search: 'the group begins a search for evidence',
    correction: 'a correction is prepared for the Chronicle', opportunity: 'a new opportunity opens',
    question: 'one important question remains',
  }),
  twist: Object.freeze({
    duplicate: 'a second copy of the record appears', witness: 'a quiet witness has a different memory',
    timing: 'the clock at the scene was running late', helper: 'the supposed rival had been helping all along',
    trade: 'the missing item had been traded with permission', archive: 'an archive entry changes the timeline',
    message: 'the original message had one missing line',
  }),
  ending: Object.freeze({
    reconcile: 'they agree to speak honestly and try again', separate: 'they part kindly and keep their own paths',
    investigate: 'they leave the question open for an investigation', celebrate: 'the neighborhood celebrates together',
    correct: 'they publish a careful correction', reflect: 'they take time to reflect before choosing',
    share: 'they share what they learned with their community',
  }),
});

export const STORY_FRAMINGS = Object.freeze({
  fiction: 'Open fiction',
  event: 'Claim about a fictional game event',
  exaggerated: 'Exaggerated account of a fictional game event',
  incomplete: 'Incomplete account of a fictional game event',
});

export const STORY_RESPONSES = Object.freeze({
  reaction: Object.freeze({ moved: 'Moved me', amused: 'Made me smile', curious: 'Made me curious' }),
  advice: Object.freeze({ listen: 'Listen to both sides', repair: 'Offer a chance to repair things', space: 'Give them space' }),
  theory: Object.freeze({ timing: 'Check the timing', records: 'Compare the records', witness: 'Ask a witness' }),
  question: Object.freeze({ when: 'When did it happen?', who: 'Who saw it?', record: 'Is there a record?' }),
  challenge: Object.freeze({ source: 'Ask for an in-world source', compare: 'Compare the in-world records' }),
  verdict: Object.freeze({ supported: 'Supported by in-world evidence', uncertain: 'More evidence is needed', contradicted: 'Contradicted by in-world evidence' }),
});

const MAX_STORIES = 80;
const MAX_RESPONSES = 100;
const MAX_PER_AUTHOR_DAY = 2;
const day = now => new Date(now).toISOString().slice(0, 10);
const validKey = key => typeof key === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(key);

export class StoryInputError extends Error {}

function ensure(condition, message) {
  if (!condition) throw new StoryInputError(message);
}

export function composeStory(selection, framing = 'fiction') {
  ensure(selection && typeof selection === 'object' && Object.hasOwn(STORY_FRAMINGS, framing), 'Choose a story framing.');
  for (const [part, options] of Object.entries(STORY_PARTS)) {
    ensure(typeof selection[part] === 'string' && Object.hasOwn(options, selection[part]), `Choose a valid ${part}.`);
  }
  const parts = STORY_PARTS;
  return {
    title: parts.category[selection.category] + ' — ' + parts.setting[selection.setting],
    label: `Fictional gameplay · ${STORY_FRAMINGS[framing]}`,
    body: `${parts.participant[selection.participant]} was at ${parts.setting[selection.setting]} when ${parts.event[selection.event]}. ` +
      `The account says ${parts.claim[selection.claim]}, ${parts.motivation[selection.motivation]}. But ${parts.conflict[selection.conflict]}. ` +
      `Afterward, ${parts.consequence[selection.consequence]}. Then ${parts.twist[selection.twist]}. In the end, ${parts.ending[selection.ending]}.`,
  };
}

export function createStoryFeed() { return { entries: [] }; }

// `evidence` is a server-resolved list of fictional evidence IDs belonging to
// this author's own in-world events. No client-supplied evidence is accepted.
export function publishStory(feed, { id, key, authorId, authorName, selection, framing = 'fiction', evidence = [], anonymous = false }, now) {
  ensure(feed?.entries && Array.isArray(feed.entries), 'Story feed unavailable.');
  ensure(validKey(key) && validKey(id), 'Invalid story request.');
  ensure(typeof authorId === 'string' && authorId.length > 0 && authorId.length <= 64, 'A player is required.');
  ensure(typeof authorName === 'string' && authorName.length > 0 && authorName.length <= 64, 'A fictional name is required.');
  ensure(Number.isFinite(now), 'Invalid story time.');
  const existing = feed.entries.find(entry => entry.id === id || (entry.authorId === authorId && entry.key === key));
  if (existing) {
    ensure(existing.authorId === authorId && existing.key === key && existing.id === id, 'Story ID is already in use.');
    return existing;
  }
  ensure(feed.entries.filter(entry => entry.authorId === authorId && entry.day === day(now)).length < MAX_PER_AUTHOR_DAY,
    'You have shared two stories today. Come back tomorrow.');
  ensure(Array.isArray(evidence) && evidence.length <= 5 && evidence.every(value => typeof value === 'string' && /^[a-z0-9:-]{1,48}$/.test(value)), 'Invalid fictional evidence.');
  const preview = composeStory(selection, framing);
  const entry = {
    id, key, authorId, authorName, anonymous: Boolean(anonymous), selection: structuredClone(selection), framing,
    evidence: [...new Set(evidence)], day: day(now), at: now, responses: [], followup: null,
    claimStatus: framing === 'fiction' ? 'open-fiction' : evidence.length ? 'game-evidence-attached' : 'unverified-in-world',
    ...preview,
  };
  feed.entries.unshift(entry);
  feed.entries.length = Math.min(feed.entries.length, MAX_STORIES);
  return entry;
}

// A user may make one response per type to a story. Replaying an action key
// returns the previous response; changing an answer requires a new story.
export function respondToStory(feed, { storyId, actorId, key, type, choice }, now) {
  ensure(validKey(key) && typeof actorId === 'string' && actorId.length > 0 && actorId.length <= 64 && Number.isFinite(now), 'Invalid response request.');
  const entry = feed?.entries?.find(item => item.id === storyId);
  ensure(entry, 'That fictional story is unavailable.');
  ensure(Object.hasOwn(STORY_RESPONSES, type) && Object.hasOwn(STORY_RESPONSES[type], choice), 'Choose a supported response.');
  ensure(actorId !== entry.authorId || type !== 'verdict', 'Authors cannot judge their own story.');
  const previous = entry.responses.find(item => item.actorId === actorId && item.type === type);
  if (previous) {
    ensure(previous.key === key && previous.choice === choice, 'You already responded to this part of the story.');
    return previous;
  }
  ensure(entry.responses.length < MAX_RESPONSES, 'This discussion is full.');
  const response = { actorId, key, type, choice, at: now };
  entry.responses.push(response);
  return response;
}

export function addStoryFollowup(feed, { storyId, authorId, key, twist }, now) {
  ensure(validKey(key) && Number.isFinite(now), 'Invalid follow-up request.');
  const entry = feed?.entries?.find(item => item.id === storyId);
  ensure(entry && entry.authorId === authorId, 'Only the author can add this follow-up.');
  ensure(Object.hasOwn(STORY_PARTS.twist, twist), 'Choose a supported twist.');
  if (entry.followup) {
    ensure(entry.followup.key === key && entry.followup.twist === twist, 'This story already has a follow-up.');
    return entry.followup;
  }
  ensure(entry.responses.length > 0, 'Let the community respond before adding a follow-up.');
  entry.followup = { key, twist, text: STORY_PARTS.twist[twist], at: now };
  return entry.followup;
}

export function publicStory(entry) {
  return {
    id: entry.id, authorName: entry.anonymous ? 'Anonymous fictional neighbor' : entry.authorName,
    title: entry.title, label: entry.label, body: entry.body, framing: entry.framing,
    claimStatus: entry.claimStatus, day: entry.day, at: entry.at,
    responses: Object.fromEntries(Object.keys(STORY_RESPONSES).map(type => [type,
      Object.fromEntries(Object.keys(STORY_RESPONSES[type]).map(choice => [choice,
        entry.responses.filter(item => item.type === type && item.choice === choice).length]))])),
    followup: entry.followup && { text: entry.followup.text, at: entry.followup.at },
  };
}
