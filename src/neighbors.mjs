import { dailyKey } from './map.mjs';

// Original characters. The two stops are in the morning and evening shifts
// of the shared UTC clock. Short routes remain outside service-counter lanes.
const CAST = [
  ['nia', 'Nia', 'Café host', 'Patient', 'Make the café a place where quiet neighbors are welcome.',
    ['cafe', -4.25, 2.1], ['cafe', -4.45, 2.5], '#995b43', '#405a8b', 3,
    'The window seat has room for one more.', 'Ask about the quiet table', 'Suggest a group gathering'],
  ['tomo', 'Tomo', 'Dispatcher', 'Methodical', 'Leave behind dispatch records the next shift can trust.',
    ['depot', 4.35, .9], ['market', 4.2, 1.3], '#ce8b60', '#416664', 0,
    'A route record should make sense to someone seeing it for the first time.', 'Compare both copies', 'Ask how the team shares credit'],
  ['imani', 'Imani', 'Archivist', 'Curious', 'Preserve conflicting accounts with enough context to read both.',
    ['press', 4.3, 1], ['press', 4.2, 3.1], '#63382e', '#554e91', 4,
    'I keep the original note beside the correction.', 'Ask about source records', 'Discuss alternate endings'],
  ['sal', 'Sal', 'Garden coordinator', 'Practical', 'Give neighbors a say in what the garden becomes.',
    ['hall', -4.4, 1], ['commons', -4.3, .9], '#f2bd8b', '#316b59', 5,
    'An open meeting is different from a meeting everyone can attend.', 'Suggest a quieter hour', 'Ask what supplies are missing'],
  ['kit', 'Kit', 'Arcade artist', 'Playful', 'Build a joke collection that gives credit to its creators.',
    ['arcade', 4.4, 1], ['arcade', -4.3, 2.5], '#ce8b60', '#885963', 2,
    'The best punchline is one everyone can laugh at.', 'Share an idea for a kind joke', 'Offer to credit a collaborator'],
  ['remy', 'Remy', 'Advice exchange volunteer', 'Thoughtful', 'Help people ask for support without assuming consent.',
    ['commons', 4.4, .9], ['cafe', 4.2, 1.4], '#9a5c42', '#d09435', 1,
    'A good invitation makes it easy to say no.', 'Ask how to make space', 'Discuss an independent plan'],
];

const NPCS = CAST.map(([id, name, occupation, personality, goal, morning, evening, skin, outfit, hair, greeting, listen, plan]) => ({
  id, name, occupation, personality, goal, morning, evening, greeting, listen, plan,
  appearance: { name, skin, outfit, hair, showpiece: false },
}));
const byId = new Map(NPCS.map(npc => [npc.id, npc]));

const shift = now => new Date(now).getUTCHours() < 16 ? 'morning' : 'evening';
export function neighborhoodAt(zone, now, reducedMotion = false) {
  const part = shift(now);
  return NPCS.flatMap(npc => {
    const [location, x, z] = npc[part];
    if (location !== zone) return [];
    const phase = ((now / 1000) + npc.name.length * 11) % 42;
    const step = phase < 6 ? phase / 6 : phase < 24 ? 1 : phase < 30 ? 1 - (phase - 24) / 6 : 0;
    return [{ id: `npc:${npc.id}`, npcId: npc.id, appearance: npc.appearance, x, z: z + (reducedMotion ? 0 : step * .85),
      angle: phase >= 24 && phase < 30 ? Math.PI : 0, moving: !reducedMotion && (phase < 6 || (phase >= 24 && phase < 30)) }];
  });
}

export class NeighborError extends Error {}
function requireThat(condition, message) {
  if (!condition) throw new NeighborError(message);
}

const empty = () => ({ trust: 0, rapport: 0, memories: [], lastTalk: null, friendship: false, promisedFor: null });
function relationship(player, npc) { return player.neighbors?.[npc.id] ?? empty(); }
function remember(record, day, label) {
  record.memories.unshift({ day, label });
  record.memories.splice(8);
}
const bound = value => Math.max(0, Math.min(100, value));

function choicesFor(record, npc, day) {
  if (record.lastTalk === day) return [];
  if (record.promisedFor === day) return [
    { id: 'keep-promise', label: 'Keep your promise and make time' },
    { id: 'cancel-promise', label: 'Explain that you cannot stay' },
  ];
  if (record.promisedFor && record.promisedFor < day) return [
    { id: 'apologize', label: 'Apologize for missing the conversation' },
    { id: 'move-on', label: 'Give them space' },
  ];
  return [
    { id: 'listen', label: npc.listen },
    { id: 'plan', label: npc.plan },
    ...(record.trust >= 12 && !record.friendship ? [{ id: 'befriend', label: 'Ask if they would like to be friends' }] : []),
    ...(record.friendship ? [{ id: 'promise', label: 'Make time to talk on the next UTC day' }] : []),
    ...(record.friendship && record.trust >= 22 && npc.id === 'kit' && !record.coffee
      ? [{ id: 'coffee', label: 'Ask Kit out for coffee, with room to decline' }] : []),
  ];
}

export function neighborViews(player, now) {
  const day = dailyKey(now);
  return NPCS.map(npc => {
    const record = relationship(player, npc);
    const [venue] = npc[shift(now)];
    const lastStory = record.memories.find(item => item.storyId);
    return { id: npc.id, name: npc.name, occupation: npc.occupation, personality: npc.personality, goal: npc.goal,
      venue, trust: record.trust, rapport: record.rapport, friendship: record.friendship, memories: record.memories,
      greeting: record.promisedFor && record.promisedFor < day
        ? 'We missed our conversation. Can we clear the air?'
        : lastStory ? `I remember what you chose in ${lastStory.title}.`
          : record.friendship ? 'I’m glad we know each other better now.' : npc.greeting,
      choices: choicesFor(record, npc, day) };
  });
}

export function talkToNeighbor(player, npcId, choice, now) {
  const npc = byId.get(npcId);
  requireThat(npc && npc[shift(now)][0] === player.inside, 'Find this fictional neighbor at their current venue.');
  const day = dailyKey(now);
  const current = relationship(player, npc);
  requireThat(choicesFor(current, npc, day).some(item => item.id === choice), 'This conversation choice is unavailable today.');
  player.neighbors ??= {};
  const record = player.neighbors[npc.id] ??= current;
  record.lastTalk = day;
  let trust = 0;
  let rapport = 0;
  let label;
  switch (choice) {
    case 'listen': trust = 6; rapport = 2; label = npc.listen; break;
    case 'plan': trust = 3; rapport = 5; label = npc.plan; break;
    case 'befriend': trust = 2; record.friendship = true; label = `${npc.name} agreed to be friends.`; break;
    case 'promise': record.promisedFor = dailyKey(now + 86_400_000); label = 'You agreed to talk tomorrow.'; break;
    case 'keep-promise': trust = 8; rapport = 3; record.promisedFor = null; label = 'You kept your promise.'; break;
    case 'cancel-promise': trust = 1; record.promisedFor = null; label = 'You explained in time, and they understood.'; break;
    case 'apologize': trust = -2; rapport = 3; record.promisedFor = null; label = 'You apologized for missing the conversation.'; break;
    case 'move-on': trust = -5; record.promisedFor = null; label = 'You gave them space after missing the conversation.'; break;
    case 'coffee':
      record.coffee = true;
      rapport = 5;
      label = 'Kit said yes to a quiet coffee date. You both agreed there was no obligation to make another plan.';
      break;
  }
  record.trust = bound(record.trust + trust);
  record.rapport = bound(record.rapport + rapport);
  player.needs.social = bound(player.needs.social + 8);
  remember(record, day, label);
  player.journal.unshift(`${npc.name}: ${label}`);
}

export function rememberNeighborStory(player, definition, outcome, now) {
  for (const npc of NPCS.filter(person => definition.npcs.includes(person.name))) {
    player.neighbors ??= {};
    const record = player.neighbors[npc.id] ??= empty();
    for (const effect of outcome.effects) if (effect.type === 'trust') record.trust = bound(record.trust + effect.value);
    remember(record, dailyKey(now), outcome.text);
    Object.assign(record.memories[0], { storyId: definition.id, title: definition.title });
  }
}
