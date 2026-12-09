// Curated in-world activities. All cases concern original fictional NPCs or
// game-generated records; no action touches actual Reddit moderation or karma.
export const ROLE_DEFINITIONS = Object.freeze({
  moderator: { title: 'Community Moderator', venue: 'hall', metric: 'reputation', loop: 'review' },
  investigator: { title: 'Investigator', venue: 'depot', metric: 'knowledge', loop: 'compare' },
  memelord: { title: 'Memelord', venue: 'arcade', metric: 'creativity', loop: 'compose' },
  debater: { title: 'Debate Enthusiast', venue: 'hall', metric: 'influence', loop: 'argue' },
  advisor: { title: 'Advice Giver', venue: 'cafe', metric: 'trust', loop: 'advise' },
  gamer: { title: 'Gamer', venue: 'arcade', metric: 'focus', loop: 'recall' },
  organizer: { title: 'Community Organizer', venue: 'commons', metric: 'connections', loop: 'contribute' },
  collector: { title: 'Collector', venue: 'market', metric: 'knowledge', loop: 'catalogue' },
  lurker: { title: 'Lurker', venue: 'street', metric: 'knowledge', loop: 'observe' },
  factchecker: { title: 'Fact Checker', venue: 'press', metric: 'credibility', loop: 'verify' },
  storyteller: { title: 'Fictional Storyteller', venue: 'press', metric: 'creativity', loop: 'workshop-revision' },
  confessor: { title: 'Anonymous Confessor', venue: 'home', metric: 'trust', loop: 'private-reflection' },
  theorist: { title: 'Theory Builder', venue: 'commons', metric: 'knowledge', loop: 'evidence-synthesis' },
  journalist: { title: 'Journalist', venue: 'press', metric: 'reputation', loop: 'sourced-publication' },
});

const dayKey = now => new Date(now).toISOString().slice(0, 10);
const dayIndex = now => Math.floor(now / 86_400_000);
const validKey = key => typeof key === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(key);
const clamp = n => Math.max(0, Math.min(100, n));
const own = (object, key) => Object.hasOwn(object, key);

export class RoleActivityError extends Error {}
function check(condition, message) { if (!condition) throw new RoleActivityError(message); }

// Lazy, additive state keeps version-1 player saves readable without rewriting
// unrelated finance, story or appearance fields.
export function ensureRoleState(player) {
  check(player && typeof player === 'object', 'A character is required.');
  if (player.roles === undefined) player.roles = { active: null, skills: {}, metrics: {}, daily: {}, history: [], collection: [] };
  const state = player.roles;
  check(state && typeof state === 'object' && (state.active === null || own(ROLE_DEFINITIONS, state.active)) &&
    state.skills && typeof state.skills === 'object' && state.metrics && typeof state.metrics === 'object' &&
    state.daily && typeof state.daily === 'object' && Array.isArray(state.history) && Array.isArray(state.collection),
  'Role record is unavailable.');
  return state;
}

export function selectRole(player, { role, key }, now) {
  check(Number.isFinite(now) && validKey(key) && own(ROLE_DEFINITIONS, role), 'Choose a supported fictional role.');
  const state = ensureRoleState(player);
  const existing = state.history.find(item => item.key === key);
  if (existing) {
    check(existing.type === 'select' && existing.role === role, 'That role request key was already used.');
    return existing;
  }
  check(player.inside === 'hall', 'Visit Civic Hall to choose a role.');
  state.active = role;
  const item = { key, type: 'select', role, at: now };
  state.history.unshift(item);
  state.history.length = Math.min(state.history.length, 80);
  return item;
}

const reports = [
  { id: 'route-rumor', text: 'A fictional report says a route map update was called a deliberate lie.', evidence: 'approved-map', rule: 'unsupported-accusation', decision: 'request-correction' },
  { id: 'missing-credit', text: 'A fictional club poster left out a consenting artist’s credit.', evidence: 'signed-draft', rule: 'credit-original-work', decision: 'restore-credit' },
];
const dilemmas = [
  { id: 'quiet-friend', text: 'Nia says a friend needs time after a disagreement.', answer: 'respect-space' },
  { id: 'missed-promise', text: 'Tomo missed a gathering because a shift ran late.', answer: 'ask-before-judging' },
];
const observations = [
  { id: 'two-dates', text: 'A notice shows yesterday’s date, while the Chronicle carries today’s correction.', answer: 'notice-date' },
  { id: 'quiet-helper', text: 'A helper leaves a signed tool at the garden before anyone arrives.', answer: 'tool-signature' },
];
const debateCases = [
  { id: 'garden-hours', text: 'Neighbors disagree about garden opening hours; the posted schedule is available.' },
  { id: 'cafe-seats', text: 'Readers disagree about a quiet café table; a room-use note is available.' },
];
const memeTemplates = Object.freeze({ noticeboard: 'The noticeboard surprise', parcel: 'The parcel mix-up', cafe: 'The café queue' });
const memeCaptions = Object.freeze({ late: 'When the update arrives one minute late', shared: 'When everyone brings a useful clue', gentle: 'When the joke includes everyone' });
const colors = ['amber', 'blue', 'green'];
const pick = (items, now) => items[((dayIndex(now) % items.length) + items.length) % items.length];

function activityProjects(role, world, player, actorId, now) {
  if (!world || !player || !actorId) return [];
  const today = dayKey(now);
  const authored = (world.storyFeed?.entries ?? []).filter(entry => entry.authorId === actorId && entry.day === today);
  const project = (id, title) => ({ id, title });
  switch (role) {
    case 'storyteller':
      return authored.filter(entry => entry.framing === 'fiction' && entry.followup && !entry.anonymous)
        .map(entry => project(entry.id, entry.title));
    case 'confessor':
      return authored.filter(entry => entry.anonymous && entry.selection?.category === 'confession' && entry.framing === 'fiction')
        .map(entry => project(entry.id, entry.title));
    case 'theorist':
      return (player.storyEngine?.history ?? []).filter(story => story.day === today && story.evidence.length > 1)
        .map(story => project(story.storyId, story.title));
    case 'journalist':
      return player.routeStory?.stage === 'sent' && player.routeStory.resolution === 'publish' &&
        player.routeStory.resolvedDay === today && player.routeStory.evidence.includes('depot') && player.routeStory.evidence.includes('hall')
        ? [project('route-12', 'Route 12 correction')] : [];
    default: return [];
  }
}

export function roleChallenge(role, now, { world, player, actorId } = {}) {
  check(own(ROLE_DEFINITIONS, role) && Number.isFinite(now), 'Choose a supported role activity.');
  const base = { role, venue: ROLE_DEFINITIONS[role].venue, day: dayKey(now), loop: ROLE_DEFINITIONS[role].loop };
  switch (role) {
    case 'moderator': {
      const report = pick(reports, now);
      return { ...base, caseId: report.id, prompt: report.text,
        evidence: report.evidence, rules: ['unsupported-accusation', 'credit-original-work'],
        decisions: ['request-correction', 'restore-credit', 'dismiss'] };
    }
    case 'investigator': return { ...base, caseId: 'duplicated-route', prompt: 'Compare the depot dispatch book with Civic Hall’s approved street map.',
      requiredRecords: ['depot', 'hall'], conclusions: ['map-update', 'fabrication', 'unresolved'] };
    case 'memelord': return { ...base, prompt: 'Compose an original, kind fictional meme from a template and caption.',
      templates: memeTemplates, captions: memeCaptions };
    case 'debater': return { ...base, ...pick(debateCases, now), sources: ['posted-record', 'hearsay'], tones: ['constructive', 'personal-attack'] };
    case 'advisor': {
      const dilemma = pick(dilemmas, now);
      return { ...base, caseId: dilemma.id, prompt: dilemma.text,
        choices: ['respect-space', 'ask-before-judging', 'insist-on-answer'] };
    }
    case 'gamer': return { ...base, prompt: 'Recall the color sequence shown before the round.',
      sequence: [0, 1, 2].map(offset => colors[(dayIndex(now) + offset + colors.length * 3) % colors.length]) };
    case 'organizer': return { ...base, prompt: 'Choose one concrete contribution to the shared garden gathering.',
      goal: 'garden-gathering', contributions: ['prepare', 'invite', 'host'], target: 3 };
    case 'collector': return { ...base, prompt: 'Catalogue an item you actually earned in this fictional life.',
      items: ['reading-chair', 'city-bike', 'jacket-rental-tag'] };
    case 'lurker': {
      const observation = pick(observations, now);
      return { ...base, caseId: observation.id, prompt: observation.text,
        choices: ['notice-date', 'tool-signature', 'repeat-rumor'] };
    }
    case 'factchecker': return { ...base, caseId: 'jacket-caption', prompt: 'A fictional portrait calls a rented jacket owned.',
      records: ['rental-agreement', 'portrait-caption'], verdicts: ['supported', 'contradicted', 'uncertain'] };
    case 'storyteller': return { ...base, prompt: 'Publish open fiction in the Story Workshop, add a follow-up twist, then file the revised story here.', projects: activityProjects(role, world, player, actorId, now) };
    case 'confessor': return { ...base, prompt: 'Publish an anonymous open-fiction confession at the Workshop, then choose a private reflection at home.', projects: activityProjects(role, world, player, actorId, now),
      choices: ['make-amends', 'keep-a-boundary'] };
    case 'theorist': return { ...base, prompt: 'Resolve an in-world story with at least two clues. Bring it to Community Commons and decide how cautiously to express your theory.', projects: activityProjects(role, world, player, actorId, now),
      choices: ['compare-the-two-sources', 'explain-what-remains-unknown'] };
    case 'journalist': return { ...base, prompt: 'Check both route records and publish the correction. File a sourced dispatch for the next Chronicle edition.', projects: activityProjects(role, world, player, actorId, now) };
  }
}

function evaluate(role, player, response, challenge) {
  check(response && typeof response === 'object' && !Array.isArray(response), 'Choose a structured response.');
  switch (role) {
    case 'moderator': {
      const report = reports.find(item => item.id === challenge.caseId);
      check(response.rule === report.rule && response.evidence === report.evidence && response.decision === report.decision,
        'Review the fictional rule and evidence before deciding.');
      return { result: 'fair-review' };
    }
    case 'investigator':
      check(player.routeStory?.evidence?.includes('depot') && player.routeStory.evidence.includes('hall'),
        'Collect the dispatch book and approved map in the 3D world first.');
      check(response.conclusion === 'map-update', 'Compare the two records again.');
      return { result: 'route-explained' };
    case 'memelord':
      check(own(memeTemplates, response.template) && own(memeCaptions, response.caption), 'Use an original supported meme component.');
      return { result: `${response.template}/${response.caption}`, display: `${memeTemplates[response.template]} — ${memeCaptions[response.caption]}` };
    case 'debater':
      check(response.source === 'posted-record' && response.tone === 'constructive' && response.position === 'compromise',
        'Build a constructive argument from the posted fictional record.');
      return { result: 'constructive-debate' };
    case 'advisor':
      check(response.choice === dilemmas.find(item => item.id === challenge.caseId).answer, 'Consider what the fictional neighbor asked for.');
      return { result: 'thoughtful-advice' };
    case 'gamer':
      check(Array.isArray(response.sequence) && response.sequence.length === 3 && response.sequence.every((value, index) => value === challenge.sequence[index]),
        'Replay the shown color sequence.');
      return { result: 'sequence-complete' };
    case 'organizer':
      check(['prepare', 'invite', 'host'].includes(response.contribution), 'Choose a concrete shared contribution.');
      return { result: response.contribution, shared: true };
    case 'collector': {
      const owned = { 'reading-chair': player.chair === true, 'city-bike': player.bike === true,
        'jacket-rental-tag': player.showpiece === true || ['resolved', 'continued'].includes(player.story) };
      check(own(owned, response.item) && owned[response.item], 'Earn this item before cataloguing it.');
      return { result: response.item, collect: response.item };
    }
    case 'lurker':
      check(response.observation === observations.find(item => item.id === challenge.caseId).answer, 'Look closer at the public fictional details.');
      return { result: 'overlooked-detail' };
    case 'factchecker':
      check(response.record === 'rental-agreement' && response.verdict === 'contradicted',
        'Compare the fictional rental agreement with the portrait caption.');
      return { result: 'record-checked' };
    case 'storyteller':
    case 'confessor':
    case 'theorist':
    case 'journalist': {
      check(challenge.projects.some(item => item.id === response.project), 'Complete and select a matching in-world project first.');
      if (role === 'storyteller') return { result: 'revision-filed' };
      if (role === 'journalist') return { result: 'correction-dispatch' };
      check(challenge.choices.includes(response.choice), 'Choose a supported fictional response.');
      return { result: response.choice, effect: role === 'confessor'
        ? response.choice === 'make-amends' ? 'trust' : 'happiness'
        : response.choice === 'compare-the-two-sources' ? 'knowledge' : 'credibility' };
    }
  }
}

export function performRoleActivity(player, world, { role, response, key, actorId }, now) {
  check(Number.isFinite(now) && validKey(key) && own(ROLE_DEFINITIONS, role), 'Choose a supported role activity.');
  const state = ensureRoleState(player);
  const previous = state.history.find(item => item.key === key);
  if (previous) {
    check(previous.type === 'activity' && previous.role === role, 'That role request key was already used.');
    return previous;
  }
  check(state.active === role, 'Choose this role at Civic Hall first.');
  const challenge = roleChallenge(role, now, { world, player, actorId });
  const location = player.inside ?? 'street';
  check(location === challenge.venue, `Visit ${challenge.venue} to complete this activity.`);
  check(state.daily[role] !== challenge.day, 'You completed this role activity today.');
  const outcome = evaluate(role, player, response, challenge);
  if (outcome.collect) check(!state.collection.includes(outcome.collect), 'You already catalogued that item.');
  const item = { key, type: 'activity', role, result: outcome.result, day: challenge.day, at: now };
  state.daily[role] = challenge.day;
  state.skills[role] = clamp((state.skills[role] ?? 0) + 1);
  const metric = ROLE_DEFINITIONS[role].metric;
  state.metrics[metric] = clamp((state.metrics[metric] ?? 0) + 3);
  if (outcome.effect === 'happiness' && player.needs) player.needs.happiness = clamp(player.needs.happiness + 4);
  else if (outcome.effect && outcome.effect !== 'happiness') player[outcome.effect] = clamp((player[outcome.effect] ?? 0) + 3);
  if (outcome.collect) state.collection.push(outcome.collect);
  if (outcome.shared) {
    world.roleCommunity ??= { gardenGathering: {} };
    const goal = world.roleCommunity.gardenGathering ??= {};
    goal[challenge.day] ??= { contributions: 0, kinds: { prepare: 0, invite: 0, host: 0 } };
    goal[challenge.day].contributions = Math.min(3, goal[challenge.day].contributions + 1);
    goal[challenge.day].kinds[outcome.result]++;
  }
  state.history.unshift(item);
  state.history.length = Math.min(state.history.length, 80);
  return item;
}

export function roleView(player, world, now) {
  const state = ensureRoleState(player);
  const day = dayKey(now);
  const shared = world?.roleCommunity?.gardenGathering?.[day];
  return {
    active: state.active, skills: { ...state.skills }, metrics: { ...state.metrics },
    collection: [...state.collection], completedToday: Object.entries(state.daily).filter(([, value]) => value === day).map(([role]) => role),
    sharedGarden: { contributions: shared?.contributions ?? 0, target: 3 },
  };
}
