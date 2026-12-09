import { rememberNeighborStory } from './neighbors.mjs';
import { STORY_DEFINITIONS } from './story-manifest.mjs';

// Runtime for authored, manifest-only stories. Existing jacket and route arcs
// retain their original engines. Callers supply the event from a server action;
// location is always read from the saved player, never from request data.
const byId = new Map(STORY_DEFINITIONS.map(story => [story.id, story]));
const dayKey = now => new Date(now).toISOString().slice(0, 10);
const nextDay = day => new Date(Date.parse(day) + 86_400_000).toISOString().slice(0, 10);
const safeKey = key => typeof key === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(key);
const score = (value, change) => Math.max(0, Math.min(100, (Number.isFinite(value) ? value : 0) + change));
const MAX_HISTORY = 60;
const MAX_REQUESTS = 128;
const MAX_PENDING = 100;
const MAX_STARTS_PER_DAY = 3;

export class StoryEngineError extends Error {}
function requireThat(condition, message) {
  if (!condition) throw new StoryEngineError(message);
}
function authored(storyId) {
  const definition = byId.get(storyId);
  requireThat(definition && definition.implementation === 'manifest-only', 'That story is unavailable here.');
  return definition;
}
function location(player) { return player.inside ?? 'street'; }

// These are the only prerequisite forms accepted by the reviewed manifest.
export function prerequisiteMet(token, player, world, now) {
  switch (token) {
    case 'player.created': return Boolean(player);
    case 'player.story:overdue': return player?.story === 'overdue';
    case 'player.routeStory:investigating': return player?.routeStory?.stage === 'investigating';
    case 'player.showpiece': return player?.showpiece === true;
    case 'player.completed:cafe': return player?.completed?.includes('cafe') === true;
    case 'player.completed:delivery': return player?.completed?.includes('delivery') === true;
    case 'player.voted': return player?.voted === dayKey(now);
    case 'player.journal': return Array.isArray(player?.journal) && player.journal.length > 0;
    case 'player.clout:10': return (player?.clout ?? 0) >= 10;
    case 'player.trust:20': return (player?.trust ?? 0) >= 20;
    case 'player.credibility:50': return (player?.credibility ?? 0) >= 50;
    case 'city.nextDay': return Object.keys(world?.days ?? {}).some(day => day < dayKey(now));
    default: throw new StoryEngineError('Unsupported story prerequisite.');
  }
}

export function ensureStoryState(player) {
  requireThat(player && typeof player === 'object', 'A character is required.');
  if (player.storyEngine === undefined) player.storyEngine = { active: {}, history: [], requests: [] };
  const state = player.storyEngine;
  requireThat(state && typeof state === 'object' && state.active && typeof state.active === 'object' &&
    !Array.isArray(state.active) && Array.isArray(state.history) && Array.isArray(state.requests),
  'The story history is unavailable.');
  return state;
}

function replay(state, key, signature) {
  const prior = state.requests.find(item => item.key === key);
  if (!prior) return null;
  requireThat(prior.signature === signature, 'That story action key was already used.');
  return prior.result;
}
function remember(state, key, signature, result) {
  state.requests.push({ key, signature, result: structuredClone(result) });
  if (state.requests.length > MAX_REQUESTS) state.requests.splice(0, state.requests.length - MAX_REQUESTS);
  return result;
}
function validCall(player, key, now) {
  requireThat(safeKey(key) && Number.isFinite(now) && now >= 0, 'Invalid story action.');
  return ensureStoryState(player);
}
function cooldownReady(state, definition, now) {
  const last = state.history.find(entry => entry.storyId === definition.id);
  return !last || Date.parse(dayKey(now)) - Date.parse(last.day) >= definition.cooldownDays * 86_400_000;
}
export function precedingStory(player, definition, now) {
  const legacy = [
    { storyId: 'jacket-truth', day: player.jacketResolvedDay },
    { storyId: 'duplicated-route', day: player.routeStory?.resolvedDay },
  ];
  const source = [...(player.storyEngine?.history ?? []), ...legacy].find(entry =>
    entry.day && entry.day < dayKey(now) && byId.get(entry.storyId)?.links.includes(definition.id));
  return source ? byId.get(source.storyId) : null;
}

function triggerReady(definition, player, world, event, now) {
  if (definition.trigger.location !== location(player) ||
      !definition.prerequisites.every(token => prerequisiteMet(token, player, world, now))) return false;
  return event === 'follow-up'
    ? Boolean(precedingStory(player, definition, now))
    : definition.trigger.event === event;
}

// A small deterministic daily rotation keeps physical venues readable. The
// caller may still inspect all available IDs by setting limit to Infinity.
export function storyOpportunities(player, world, now, event = 'daily', limit = 2) {
  requireThat(Number.isFinite(now) && now >= 0 && (limit === Infinity || Number.isSafeInteger(limit) && limit > 0), 'Invalid story query.');
  const state = ensureStoryState(player);
  const opportunities = STORY_DEFINITIONS.filter(definition => definition.implementation === 'manifest-only' &&
    !state.active[definition.id] && cooldownReady(state, definition, now) &&
    triggerReady(definition, player, world, event, now));
  if (event === 'daily') {
    const offset = Math.floor(Date.parse(dayKey(now)) / 86_400_000) % Math.max(opportunities.length, 1);
    return [...opportunities.slice(offset), ...opportunities.slice(0, offset)].slice(0, limit);
  }
  return opportunities.slice(0, limit);
}

export function startStory(player, world, { storyId, key, event }, now) {
  const state = validCall(player, key, now);
  const signature = `start:${storyId}:${event}`;
  const prior = replay(state, key, signature);
  if (prior) return prior;
  const definition = authored(storyId);
  requireThat(!state.active[storyId], 'This story is already underway.');
  requireThat(Object.keys(state.active).length < 2, 'Finish an active story before beginning another.');
  requireThat(cooldownReady(state, definition, now), 'This story needs time before it can return.');
  requireThat(state.history.filter(entry => entry.startedDay === dayKey(now)).length +
    Object.values(state.active).filter(entry => entry.startedDay === dayKey(now)).length < MAX_STARTS_PER_DAY,
    'You have already begun several stories today.');
  requireThat(triggerReady(definition, player, world, event, now), 'Visit the story location after its real game trigger.');
  const active = { storyId, stage: definition.start, startedAt: now, startedDay: dayKey(now), evidence: [], choices: [] };
  state.active[storyId] = active;
  return remember(state, key, signature, structuredClone(active));
}

export function inspectStoryEvidence(player, { storyId, evidenceId, key }, now) {
  const state = validCall(player, key, now);
  const signature = `evidence:${storyId}:${evidenceId}`;
  const prior = replay(state, key, signature);
  if (prior) return prior;
  const definition = authored(storyId);
  const active = state.active[storyId];
  requireThat(active, 'Begin this story before examining its evidence.');
  const clue = definition.evidence.find(item => item.id === evidenceId);
  requireThat(clue && clue.location === location(player), 'Visit the physical evidence location first.');
  requireThat(!active.evidence.includes(evidenceId), 'You already recorded that fictional clue.');
  active.evidence.push(evidenceId);
  return remember(state, key, signature, { storyId, evidenceId, description: clue.description });
}

function applyImmediate(player, outcome) {
  for (const effect of outcome.effects) {
    if (!['credibility', 'trust', 'clout', 'knowledge', 'happiness'].includes(effect.type)) continue;
    requireThat(Number.isSafeInteger(effect.value) && Math.abs(effect.value) <= 10, 'Unsafe story reward.');
    if (effect.type === 'happiness') {
      requireThat(player.needs && Number.isFinite(player.needs.happiness), 'The character needs are unavailable.');
      player.needs.happiness = score(player.needs.happiness, effect.value);
    } else player[effect.type] = score(player[effect.type], effect.value);
  }
}

function schedule(world, definition, outcome, now) {
  const matching = definition.followupEffects.filter(effect => effect.onEnding === outcome.id &&
    ['community-next-day', 'chronicle-correction'].includes(effect.type));
  if (!matching.length) return;
  const dueDay = nextDay(dayKey(now));
  world.storyEffects ??= { pending: [], applied: [] };
  const { pending, applied } = world.storyEffects;
  requireThat(Array.isArray(pending) && Array.isArray(applied), 'The community story queue is unavailable.');
  // One Chronicle development per authored outcome and edition, even when
  // several players reach that outcome independently.
  const effects = matching.map(({ type }) => ({
    id: `${Date.parse(dueDay)}:${definition.id}:${outcome.id}:${type}`,
    dueDay, storyId: definition.id, endingId: outcome.id, type,
  })).filter(effect => !pending.some(item => item.id === effect.id) && !applied.includes(effect.id));
  requireThat(pending.length + effects.length <= MAX_PENDING, 'The community story queue is full.');
  pending.push(...effects);
}

export function chooseStory(player, world, { storyId, choiceId, key }, now) {
  const state = validCall(player, key, now);
  const signature = `choose:${storyId}:${choiceId}`;
  const prior = replay(state, key, signature);
  if (prior) return prior;
  const definition = authored(storyId);
  const active = state.active[storyId];
  requireThat(active, 'Begin this story first.');
  const stage = definition.stages.find(item => item.id === active.stage);
  requireThat(stage && stage.location === location(player), 'Travel to the next physical story location.');
  const choice = stage.choices.find(item => item.id === choiceId);
  requireThat(choice, 'Choose an available fictional response.');
  if (choice.ending) {
    requireThat(definition.evidence.every(clue => active.evidence.includes(clue.id)),
      'Inspect the game-world evidence before deciding.');
    const outcome = definition.endings.find(item => item.id === choice.ending);
    requireThat(outcome, 'This fictional ending is unavailable.');
    schedule(world, definition, outcome, now);
    applyImmediate(player, outcome);
    const history = { storyId, title: definition.title, theme: definition.theme, endingId: outcome.id,
      outcome: outcome.text, day: dayKey(now), startedDay: active.startedDay, at: now,
      evidence: [...active.evidence], choices: [...active.choices, { stage: stage.id, choiceId }] };
    rememberNeighborStory(player, definition, outcome, now);
    state.history.unshift(history);
    state.history.length = Math.min(state.history.length, MAX_HISTORY);
    delete state.active[storyId];
    return remember(state, key, signature, structuredClone(history));
  }
  requireThat(choice.next && definition.stages.some(item => item.id === choice.next), 'The next story stage is unavailable.');
  active.choices.push({ stage: stage.id, choiceId });
  active.stage = choice.next;
  return remember(state, key, signature, structuredClone(active));
}

export function storyHistory(player) {
  const state = ensureStoryState(player);
  return state.history.map(entry => ({ storyId: entry.storyId, title: entry.title, theme: entry.theme,
    endingId: entry.endingId, outcome: entry.outcome, day: entry.day, related: byId.get(entry.storyId)?.links ?? [] }));
}

// Call from the scheduler and the lazy day rollover. Idempotent even when the
// scheduler retries, and never invents an outcome before its due UTC day.
export function processStoryEffects(world, now) {
  requireThat(world && typeof world === 'object' && Number.isFinite(now) && now >= 0, 'Invalid story rollover.');
  const state = world.storyEffects;
  if (!state) return 0;
  requireThat(Array.isArray(state.pending) && Array.isArray(state.applied), 'The community story queue is unavailable.');
  const today = dayKey(now);
  const remaining = [];
  let applied = 0;
  for (const effect of state.pending) {
    const definition = byId.get(effect?.storyId);
    requireThat(effect && typeof effect.id === 'string' && /^\d+:[a-z0-9-]+:[a-z0-9-]+:(community-next-day|chronicle-correction)$/.test(effect.id) &&
      ['community-next-day', 'chronicle-correction'].includes(effect.type) && definition &&
      definition.followupEffects.some(rule => rule.type === effect.type && rule.onEnding === effect.endingId) &&
      /^\d{4}-\d{2}-\d{2}$/.test(effect.dueDay) && Number.isFinite(Date.parse(effect.dueDay)) &&
      dayKey(Date.parse(effect.dueDay)) === effect.dueDay, 'Unsafe scheduled story effect.');
    if (state.applied.includes(effect.id)) continue;
    if (effect.dueDay > today) { remaining.push(effect); continue; }
    const edition = world.days[effect.dueDay] ??= { ballot: {}, votes: { meals: 0, transit: 0 }, shifts: 0 };
    const field = effect.type === 'community-next-day' ? 'communityStories' : 'storyCorrections';
    edition[field] ??= [];
    requireThat(Array.isArray(edition[field]), 'The community edition is unavailable.');
    if (!edition[field].includes(effect.storyId)) edition[field].push(effect.storyId);
    edition.storyDevelopments ??= [];
    if (!edition.storyDevelopments.some(item => item.storyId === effect.storyId && item.endingId === effect.endingId && item.type === effect.type)) {
      edition.storyDevelopments.push({ storyId: effect.storyId, endingId: effect.endingId, type: effect.type });
    }
    state.applied.push(effect.id);
    applied++;
  }
  state.pending = remaining;
  // Applied IDs are needed to reject duplicate scheduler runs. Keep enough
  // history for this bounded world queue without unbounded Redis growth.
  if (state.applied.length > 512) state.applied.splice(0, state.applied.length - 512);
  return applied;
}
