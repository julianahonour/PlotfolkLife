// Authored fictional content catalogue. This is data for the future story
// runtime; importing it does not start an arc or fabricate a player outcome.
const LOCATIONS = new Set(['street', 'cafe', 'depot', 'market', 'home', 'hall', 'press']);
const EVENTS = new Set(['create', 'visit', 'work', 'delivery', 'buy', 'rent', 'vote', 'read', 'help', 'investigate', 'publish', 'daily']);
const PREREQUISITES = new Set(['player.created', 'player.story:overdue', 'player.routeStory:investigating',
  'player.showpiece', 'player.completed:cafe', 'player.completed:delivery', 'player.voted', 'player.journal',
  'player.clout:10', 'player.trust:20', 'player.credibility:50', 'city.nextDay']);
const EFFECTS = new Set(['credibility', 'trust', 'clout', 'knowledge', 'happiness', 'community-next-day', 'chronicle-correction', 'archive-outcome']);

const ending = (id, text, effect = 'archive-outcome') => ({ id, text, effects: [{ type: effect, value: effect === 'archive-outcome' ? id : 2 }] });
const arc = ({ id, title, theme, trigger, prerequisite, npc, evidence, beats, choices, outcomes, link, followup, legacy = false }) => ({
  id, title, theme, kind: 'arc', implementation: legacy ? 'existing-engine-reference' : 'manifest-only',
  trigger: { event: trigger[0], location: trigger[1] }, prerequisites: [prerequisite], npcs: [npc],
  evidence: evidence.map(([evidenceId, location, description]) => ({ id: evidenceId, location, description })),
  stages: [
    { id: 'notice', location: trigger[1], text: beats[0], choices: choices[0].map((label, index) => ({ id: `notice-${index}`, label, next: 'compare' })) },
    { id: 'compare', location: evidence[1][1], text: beats[1], choices: choices[1].map((label, index) => ({ id: `compare-${index}`, label, next: 'decide' })) },
    { id: 'decide', location: trigger[1], text: beats[2], choices: choices[2].map((label, index) => ({ id: `decide-${index}`, label, ending: outcomes[index].id })) },
  ],
  start: 'notice', endings: outcomes, cooldownDays: 7, replayKey: `story:${id}`,
  followupEffects: [{ when: 'next-utc-day', onEnding: outcomes[0].id, type: followup, value: id }], links: [link],
});

const ARC_SEEDS = [
  {
    id: 'jacket-truth', title: 'The borrowed shine', theme: 'fake-life', trigger: ['buy', 'cafe'], prerequisite: 'player.story:overdue', npc: 'Nia', legacy: true,
    evidence: [['jacket-invoice', 'market', 'A dated rental invoice for the gold jacket'], ['portrait-tag', 'cafe', 'A portrait caption that calls the jacket owned']],
    beats: ['Nia recognizes a jacket from the rental window in a celebrated portrait.', 'The invoice and portrait caption tell different stories about ownership.', 'A friend asks whether the public image or the private bill is the whole truth.'],
    choices: [['Ask Nia what she noticed', 'Check the rental window'], ['Bring the invoice into the conversation', 'Explain why the portrait mattered'], ['Admit the jacket was rented', 'Keep the claim but accept scrutiny']],
    outcomes: [ending('honest-return', 'The jacket goes back and a friendship grows more candid.', 'credibility'), ending('shaky-image', 'The image survives, while Nia keeps her distance.', 'trust')],
    link: 'window-display', followup: 'archive-outcome',
  },
  {
    id: 'duplicated-route', title: 'The duplicated route', theme: 'investigation', trigger: ['delivery', 'depot'], prerequisite: 'player.routeStory:investigating', npc: 'Tomo', legacy: true,
    evidence: [['dispatch-book', 'depot', 'Two streets appear under route twelve'], ['approved-map', 'hall', 'The approved map records a street renaming']],
    beats: ['A delivery receipt repeats one route number for two different streets.', 'Dispatch and Civic Hall records disagree about the date of the rename.', 'The Chronicle can correct the record or notify dispatch in private.'],
    choices: [['Read the dispatch book', 'Ask Tomo about the route'], ['Compare the approved map', 'Recheck the delivery receipt'], ['Publish a sourced correction', 'Send a private dispatch note']],
    outcomes: [ending('published-correction', 'The Chronicle schedules a verified route correction.', 'chronicle-correction'), ending('private-correction', 'Dispatch repairs its route quietly.', 'knowledge')],
    link: 'clocktower-note', followup: 'chronicle-correction',
  },
  {
    id: 'clocktower-note', title: 'The clocktower note', theme: 'mystery', trigger: ['investigate', 'street'], prerequisite: 'player.created', npc: 'Imani',
    evidence: [['clock-note', 'street', 'A note with a time written twice'], ['cafe-clock', 'cafe', 'The café clock ran four minutes late']],
    beats: ['A folded note predicts a meeting that nobody remembers arranging.', 'The café clock changes the apparent order of two visits.', 'Imani asks whether the note was a warning or a friendly reminder.'],
    choices: [['Read the note in daylight', 'Ask who left it'], ['Compare the two clocks', 'Interview the café host'], ['Record the corrected timeline', 'Leave the mystery open']],
    outcomes: [ending('timeline-fixed', 'The mistaken timing is explained without accusing anyone.', 'knowledge'), ending('open-clock', 'The note stays in the archive for a future witness.')],
    link: 'quiet-witness', followup: 'archive-outcome',
  },
  {
    id: 'quiet-witness', title: 'The quiet witness', theme: 'relationships', trigger: ['visit', 'cafe'], prerequisite: 'player.trust:20', npc: 'Nia',
    evidence: [['empty-cup', 'cafe', 'An extra cup was set before the argument'], ['guest-list', 'home', 'The gathering list includes an absent friend']],
    beats: ['Two neighbors disagree about who ended a friendship at a café table.', 'A quiet guest recalls that one person had tried to invite both sides.', 'The former friends can compare memories without a public spectacle.'],
    choices: [['Listen to the first account', 'Listen to the second account'], ['Ask about the extra cup', 'Read the gathering list'], ['Arrange a careful meeting', 'Respect their choice to separate']],
    outcomes: [ending('meeting-arranged', 'Both friends agree to a gentle conversation.', 'trust'), ending('respectful-distance', 'Their separate paths are treated with respect.', 'trust')],
    link: 'promise-on-paper', followup: 'archive-outcome',
  },
  {
    id: 'promise-on-paper', title: 'The promise on paper', theme: 'betrayal', trigger: ['read', 'press'], prerequisite: 'player.journal', npc: 'Sal',
    evidence: [['promise-card', 'press', 'A signed card promises help with an event'], ['shift-roster', 'depot', 'A shift overlapped the event setup']],
    beats: ['Sal says a helper broke a promise before a community evening.', 'The work roster shows a conflict nobody discussed at the time.', 'The group must decide whether the promise failed or the plan needed help.'],
    choices: [['Ask Sal what was promised', 'Read the card'], ['Compare the roster', 'Ask the helper what happened'], ['Rebuild the plan together', 'Name the missed promise honestly']],
    outcomes: [ending('repaired-plan', 'The event gains a new schedule and a second chance.', 'community-next-day'), ending('plain-apology', 'An apology settles the promise without a public pile-on.', 'trust')],
    link: 'garden-vote', followup: 'community-next-day',
  },
  {
    id: 'garden-vote', title: 'The garden ballot', theme: 'community', trigger: ['vote', 'hall'], prerequisite: 'player.voted', npc: 'Sal',
    evidence: [['garden-proposal', 'hall', 'A proposal lists the shared garden costs'], ['seed-ledger', 'market', 'The seed ledger shows an overlooked donation']],
    beats: ['Neighbors split over whether a garden should become a gathering place.', 'A donation changes the cost without settling the argument about access.', 'Sal asks for a fair decision that can be tried tomorrow.'],
    choices: [['Read the proposal', 'Ask quiet residents what they need'], ['Check the seed ledger', 'Compare the two access plans'], ['Trial an open afternoon', 'Trial a quiet morning']],
    outcomes: [ending('open-garden', 'The next day offers a shared garden afternoon.', 'community-next-day'), ending('quiet-garden', 'The next day reserves a quiet garden morning.', 'community-next-day')],
    link: 'missing-meme', followup: 'community-next-day',
  },
  {
    id: 'missing-meme', title: 'The missing punchline', theme: 'meme', trigger: ['publish', 'press'], prerequisite: 'player.created', npc: 'Kit',
    evidence: [['sketch-sheet', 'press', 'Kit’s original sketch sheet'], ['contest-rule', 'hall', 'The contest rule allows a revised caption']],
    beats: ['A joke contest entry loses the line that made it kind.', 'The sketch and contest rule suggest the edit was a mix-up.', 'Kit can restore the joke or make a new one with the crowd.'],
    choices: [['Inspect the original sketch', 'Ask who handled the display'], ['Read the contest rule', 'Ask Kit about a new caption'], ['Restore the kind version', 'Co-create a fresh punchline']],
    outcomes: [ending('kind-joke', 'The original joke lands as Kit intended.', 'clout'), ending('new-caption', 'The crowd helps make a new joke without blaming anyone.', 'happiness')],
    link: 'advice-window', followup: 'archive-outcome',
  },
  {
    id: 'advice-window', title: 'The advice window', theme: 'advice', trigger: ['help', 'cafe'], prerequisite: 'player.created', npc: 'Remy',
    evidence: [['draft-letter', 'cafe', 'A draft letter asks for more time'], ['notice-board', 'home', 'A notice shows an available support visit']],
    beats: ['Remy worries about asking a friend for help with a move.', 'A support visit exists, but the friend has not heard the whole plan.', 'Remy wants advice that respects both people’s time.'],
    choices: [['Hear Remy out', 'Ask what help is needed'], ['Read the draft letter', 'Check the support notice'], ['Suggest a clear request', 'Suggest an independent plan first']],
    outcomes: [ending('clear-request', 'Remy asks plainly and the friend chooses freely.', 'trust'), ending('independent-plan', 'Remy makes a plan and asks only for the missing piece.', 'knowledge')],
    link: 'borrowed-key', followup: 'archive-outcome',
  },
  {
    id: 'borrowed-key', title: 'The borrowed key', theme: 'confession', trigger: ['visit', 'home'], prerequisite: 'player.created', npc: 'Imani',
    evidence: [['key-tag', 'home', 'A key tag identifies the correct apartment'], ['return-slip', 'press', 'An archive return slip records a mistaken pickup']],
    beats: ['A neighbor confesses that a borrowed key was returned to the wrong desk.', 'The tag and slip show a harmless mistake, not a secret visit.', 'Imani asks how to repair the trust before rumors grow.'],
    choices: [['Hear the confession privately', 'Check the key tag'], ['Compare the return slip', 'Ask the desk for its record'], ['Return the key openly', 'Explain the error to the affected neighbor']],
    outcomes: [ending('key-returned', 'The key reaches its owner with a clear account.', 'credibility'), ending('neighbor-informed', 'The neighbor hears the explanation first.', 'trust')],
    link: 'unclaimed-credit', followup: 'archive-outcome',
  },
  {
    id: 'unclaimed-credit', title: 'The unclaimed credit', theme: 'workplace', trigger: ['work', 'depot'], prerequisite: 'player.completed:delivery', npc: 'Tomo',
    evidence: [['delivery-ledger', 'depot', 'A ledger credits the wrong shift'], ['thank-you-card', 'market', 'A thank-you card names both helpers']],
    beats: ['A shared delivery is credited to only one worker.', 'The card reveals that two people solved different parts of the task.', 'Tomo asks how to amend the record fairly.'],
    choices: [['Read the shift entry', 'Ask both helpers'], ['Compare the thank-you card', 'Trace the delivery steps'], ['Split the credit accurately', 'Let the helpers tell the story together']],
    outcomes: [ending('credit-split', 'The ledger now reflects both contributions.', 'credibility'), ending('shared-account', 'The helpers publish a joint fictional account.', 'trust')],
    link: 'portrait-receipt', followup: 'chronicle-correction',
  },
  {
    id: 'portrait-receipt', title: 'The portrait receipt', theme: 'fake-life', trigger: ['buy', 'market'], prerequisite: 'player.showpiece', npc: 'Kit',
    evidence: [['portrait-order', 'market', 'The portrait order lists a rented jacket'], ['gallery-caption', 'press', 'The gallery caption calls the outfit a personal collection']],
    beats: ['A portrait’s polished caption sounds grander than the artist intended.', 'The order makes the rental clear without exposing private finances.', 'Kit invites the character to revise the caption with dignity.'],
    choices: [['Read the portrait order', 'Ask Kit about the caption'], ['Compare the gallery copy', 'Ask what may be shared publicly'], ['Call the look a creative styling choice', 'Let the caption stand with a note']],
    outcomes: [ending('honest-styling', 'A revised caption earns genuine appreciation.', 'credibility'), ending('caption-note', 'A note preserves the art and clarifies the rental.', 'knowledge')],
    link: 'last-seat', followup: 'archive-outcome',
  },
  {
    id: 'last-seat', title: 'The last seat', theme: 'romance', trigger: ['visit', 'cafe'], prerequisite: 'player.completed:cafe', npc: 'Nia',
    evidence: [['seat-card', 'cafe', 'A table card shows the seat was reserved'], ['invitation-note', 'press', 'A note says the invitation was optional']],
    beats: ['A gentle invitation is mistaken for an obligation.', 'The reservation and note reveal an awkward wording, not a demand.', 'Nia can help both fictional characters set a kind boundary.'],
    choices: [['Ask what each person hoped for', 'Check the table card'], ['Read the invitation note', 'Ask whether a different plan works'], ['Offer a new invitation with consent', 'Let them remain friends without pressure']],
    outcomes: [ending('new-invitation', 'A new invitation leaves room for a real choice.', 'trust'), ending('warm-friendship', 'A friendship stays warm without a date.', 'happiness')],
    link: 'jacket-truth', followup: 'archive-outcome',
  },
];

// Short stories are independent authored situations, not renamed copies of an
// arc. They may unlock a related arc but do not claim that it was completed.
const INCIDENT_SEEDS = [
  ['window-display', 'The window display', 'embarrassment', 'market', 'Kit', 'A hired velvet coat sits in a shop window after its portrait is praised.', 'A rental tag tucked inside the sleeve', 'Return the coat with a laugh', 'Explain why the portrait still matters', 'jacket-truth'],
  ['blue-parcel', 'The blue parcel', 'mystery', 'depot', 'Tomo', 'A blue parcel arrives with two polite delivery notes and no address.', 'A second label beneath the first', 'Ask dispatch to trace the label', 'Hold the parcel for the sender', 'duplicated-route'],
  ['quiet-table', 'The quiet table', 'friendship', 'cafe', 'Nia', 'An empty café seat reminds two friends of a missed conversation.', 'A reservation card for three', 'Invite them to talk privately', 'Give them time apart', 'quiet-witness'],
  ['borrowed-badge', 'The borrowed badge', 'confession', 'hall', 'Sal', 'A volunteer wears an event badge after their shift has ended.', 'The original shift schedule', 'Return the badge and explain', 'Ask for another volunteer shift', 'promise-on-paper'],
  ['wrong-turn', 'The wrong turn', 'investigation', 'street', 'Tomo', 'A courier follows an old sign to a street that has changed names.', 'A faded street plaque', 'Mark the safer route', 'Tell the Chronicle about the old sign', 'duplicated-route'],
  ['seed-swap', 'The seed swap', 'community', 'market', 'Sal', 'Two gardeners swap seed packets and forget which will flower first.', 'A market seed ledger', 'Make a shared planting chart', 'Let the surprise bloom', 'garden-vote'],
  ['kind-caption', 'The kind caption', 'meme', 'press', 'Kit', 'A funny drawing loses its caption and begins to sound unkind.', 'The artist’s signed draft', 'Restore the original caption', 'Invite a safer new joke', 'missing-meme'],
  ['coffee-debate', 'The coffee debate', 'debate', 'cafe', 'Nia', 'Neighbors disagree about which table should host a quiet reading hour.', 'A café seating plan', 'Try both layouts on different days', 'Ask readers to choose', 'advice-window'],
  ['lost-recipe', 'The lost recipe', 'workplace', 'cafe', 'Nia', 'The café order changes just as a trainee memorizes the old sequence.', 'A dated kitchen chalkboard', 'Teach the new order together', 'Write a clear reminder', 'unclaimed-credit'],
  ['first-review', 'The first review', 'success', 'press', 'Imani', 'A newcomer’s first fictional book review helps someone find a favorite story.', 'An archive checkout slip', 'Thank the reviewer in person', 'Feature the review in the archive', 'clocktower-note'],
  ['ink-smudge', 'The ink smudge', 'embarrassment', 'press', 'Imani', 'A smudged headline briefly makes a harmless event sound dramatic.', 'The clean proof sheet', 'Publish a gentle correction', 'Show how the mistake happened', 'duplicated-route'],
  ['late-invite', 'The late invitation', 'relationships', 'home', 'Remy', 'An invitation arrives after a small party ends.', 'A stamped envelope', 'Plan a quieter visit', 'Tell the sender how it felt', 'last-seat'],
  ['spare-chair', 'The spare chair', 'wholesome', 'home', 'Sal', 'A spare reading chair makes a neighbor’s rest stop possible.', 'A furniture receipt', 'Offer the chair for the afternoon', 'Help find another chair', 'advice-window'],
  ['unknown-initial', 'The unknown initial', 'theory', 'press', 'Imani', 'One initial appears in three unrelated archive entries.', 'Three matching archive marks', 'Compare the dates', 'Ask the archivist about filing', 'clocktower-note'],
  ['two-tickets', 'The two tickets', 'coincidence', 'hall', 'Sal', 'Two club tickets carry the same seat number for different dates.', 'A ticket date stamp', 'Explain the scheduling mix-up', 'Arrange a shared visit', 'garden-vote'],
  ['small-apology', 'The small apology', 'betrayal', 'cafe', 'Nia', 'An apology is left at the counter where its recipient may not see it.', 'A folded apology note', 'Deliver the note with consent', 'Ask the sender to speak directly', 'quiet-witness'],
  ['borrowed-lamp', 'The borrowed lamp', 'fake-life', 'home', 'Kit', 'A borrowed lamp makes an apartment portrait look grander than everyday life.', 'A return date on the lamp tag', 'Credit the lender', 'Describe the portrait as staged art', 'portrait-receipt'],
  ['market-mentor', 'The market mentor', 'inspiration', 'market', 'Remy', 'A market owner teaches a newcomer to keep a clear expense note.', 'A simple budget page', 'Practice the method together', 'Share a blank template', 'advice-window'],
  ['club-poster', 'The club poster', 'community', 'press', 'Sal', 'A club poster promises an activity the room cannot yet host.', 'The room reservation form', 'Revise the poster honestly', 'Find a suitable venue first', 'garden-vote'],
  ['empty-stage', 'The empty stage', 'gaming', 'hall', 'Kit', 'A game final starts while one friendly team is still helping a rival.', 'A delayed start notice', 'Pause for the helpers', 'Play a warm-up round', 'missing-meme'],
  ['same-sentence', 'The same sentence', 'mystery', 'press', 'Imani', 'Two original fictional stories open with the same unusual sentence.', 'Dated workshop drafts', 'Ask both storytellers about the prompt', 'Label the shared prompt publicly', 'clocktower-note'],
  ['last-minute-shift', 'The last-minute shift', 'workplace', 'depot', 'Tomo', 'A worker covers a shift and misses a community rehearsal.', 'A dispatch time card', 'Thank the worker and reschedule', 'Share rehearsal notes', 'promise-on-paper'],
  ['garden-gate', 'The garden gate', 'dilemma', 'street', 'Sal', 'A locked gate keeps a garden quiet but also blocks a welcoming route.', 'The posted opening hours', 'Propose split visiting hours', 'Ask neighbors about access', 'garden-vote'],
  ['greeting-card', 'The greeting card', 'love', 'market', 'Kit', 'A card meant as a friendly greeting is read as a romantic invitation.', 'A draft with its original salutation', 'Clarify the feeling kindly', 'Let the recipient ask first', 'last-seat'],
  ['rare-button', 'The rare button', 'collector', 'market', 'Imani', 'Two collectors think they found the same rare club button.', 'A maker’s tiny mark', 'Compare the marks together', 'Display both buttons as a pair', 'unclaimed-credit'],
  ['second-chance', 'The second chance', 'success', 'cafe', 'Nia', 'A trainee gets a new café shift after an earlier order went wrong.', 'A corrected order slip', 'Practice the sequence', 'Ask a friend to observe', 'advice-window'],
  ['stairwell-echo', 'The stairwell echo', 'confession', 'home', 'Remy', 'A whispered worry echoes through the stairs and sounds like a rumor.', 'A note naming only a fictional concern', 'Invite a private clarification', 'Leave the person their privacy', 'borrowed-key'],
  ['noticeboard-win', 'The noticeboard win', 'inspiration', 'hall', 'Sal', 'A modest club goal succeeds because many neighbors each do one small task.', 'A checked-off task board', 'Celebrate every helper', 'Set a gentler next goal', 'garden-vote'],
];

const INCIDENT_OUTCOMES = {
  'window-display': ['The coat returns to its owner, and the portrait becomes a funny memory.', 'The character explains that a rented prop can still make honest art.'],
  'blue-parcel': ['Dispatch finds the sender and corrects the blue label.', 'The parcel waits safely while its sender confirms an address.'],
  'quiet-table': ['The friends accept a small invitation to speak when ready.', 'Both friends gain the space they asked for without a public argument.'],
  'borrowed-badge': ['The badge returns to the desk with the shift history clear.', 'A new volunteer slot gives the helper a legitimate role.'],
  'wrong-turn': ['A clearer route mark helps the next courier avoid the old sign.', 'The Chronicle notes the outdated plaque as a fictional city correction.'],
  'seed-swap': ['The gardeners make a shared chart and trade planting tips.', 'A surprise first bloom becomes a gentle neighborhood celebration.'],
  'kind-caption': ['Kit’s original line restores the joke’s kind meaning.', 'The group invents a fresh joke that includes its subject.'],
  'coffee-debate': ['Two trial layouts let readers compare the rooms fairly.', 'The readers choose a quiet corner without crowding anyone out.'],
  'lost-recipe': ['The trainee learns the new order with Nia’s patient help.', 'A clear kitchen reminder prevents another rushed mistake.'],
  'first-review': ['The newcomer hears that their words helped a neighbor find a book.', 'The archive features the review with its fictional author’s consent.'],
  'ink-smudge': ['The corrected headline appears with the clean proof beside it.', 'Readers learn how a smudge changed the meaning, and trust improves.'],
  'late-invite': ['A quieter visit gives the absent friend a place in the next gathering.', 'The sender hears how the late card felt and apologizes.'],
  'spare-chair': ['The chair offers a restful afternoon before it goes home.', 'Neighbors find another seat so the lender keeps their own.'],
  'unknown-initial': ['The three dates rule out the most dramatic theory.', 'Imani explains a filing convention that links the entries.'],
  'two-tickets': ['The date stamp settles which ticket belongs to which day.', 'The ticket holders agree to attend a different visit together.'],
  'small-apology': ['The recipient chooses to read the note in private.', 'The sender gives a direct apology without demanding forgiveness.'],
  'borrowed-lamp': ['The portrait credits the friend who lent the lamp.', 'The picture is described as staged art, with no claim about wealth.'],
  'market-mentor': ['The newcomer practices recording a real fictional expense.', 'A blank budget page becomes a useful community resource.'],
  'club-poster': ['The revised poster tells members exactly what the room supports.', 'The group books a suitable venue before inviting anyone.'],
  'empty-stage': ['The final waits for the helpers and starts with both teams present.', 'A warm-up round fills the pause without changing the score.'],
  'same-sentence': ['Both storytellers recall the shared workshop prompt.', 'The stories receive a prompt label while keeping each author’s ending.'],
  'last-minute-shift': ['The team thanks its substitute and moves the rehearsal.', 'Clear notes let the worker rejoin the next practice.'],
  'garden-gate': ['Split hours balance open access with the neighbors’ quiet time.', 'An access discussion begins before the gate schedule changes.'],
  'greeting-card': ['The writer clarifies the card’s friendly intent with care.', 'The recipient asks what the greeting meant and receives a calm answer.'],
  'rare-button': ['The maker’s marks show that both finds are genuine variants.', 'The buttons become a paired display with both collectors credited.'],
  'second-chance': ['Practice makes the next café order smoother.', 'A friend watches the trainee succeed without taking over.'],
  'stairwell-echo': ['A private talk stops the fictional rumor before it spreads.', 'The neighbor keeps their concern private and receives support.'],
  'noticeboard-win': ['Every checked task names a helper who made the event possible.', 'A smaller next goal keeps the group eager to return.'],
};

const incident = ([id, title, theme, location, npc, premise, clue, choiceA, choiceB, link]) => ({
  id, title, theme, kind: 'incident', implementation: 'manifest-only',
  trigger: { event: 'daily', location }, prerequisites: ['player.created'], npcs: [npc],
  evidence: [{ id: `${id}-clue`, location, description: clue }],
  stages: [{ id: 'encounter', location, text: premise, choices: [
    { id: 'first', label: choiceA, ending: 'first-outcome' },
    { id: 'second', label: choiceB, ending: 'second-outcome' },
  ] }], start: 'encounter',
  endings: [ending('first-outcome', INCIDENT_OUTCOMES[id][0]),
    ending('second-outcome', INCIDENT_OUTCOMES[id][1])],
  cooldownDays: 7, replayKey: `story:${id}`, followupEffects: [{ when: 'next-utc-day', onEnding: 'first-outcome', type: 'archive-outcome', value: id }], links: [link],
});

export const STORY_DEFINITIONS = Object.freeze([...ARC_SEEDS.map(arc), ...INCIDENT_SEEDS.map(incident)]);

// Static guard for content edits. Runtime still must verify server-side trigger,
// evidence, idempotency, delayed effects and persistence before playing any arc.
export function validateStoryManifest(definitions = STORY_DEFINITIONS) {
  const errors = [];
  const ids = new Set();
  const titles = new Set();
  const outcomeTexts = new Set();
  const arcIds = new Set(definitions.filter(def => def.kind === 'arc').map(def => def.id));
  const byId = new Map(definitions.map(def => [def.id, def]));
  if (definitions.length < 40) errors.push('At least 40 definitions are required.');
  if (arcIds.size < 12) errors.push('At least 12 distinct arcs are required.');
  for (const def of definitions) {
    if (!/^[a-z][a-z0-9-]+$/.test(def.id) || ids.has(def.id)) errors.push(`Invalid or duplicate ID: ${def.id}`);
    ids.add(def.id);
    if (!def.title || titles.has(def.title)) errors.push(`Missing or duplicate title: ${def.id}`);
    titles.add(def.title);
    if (!def.theme || !EVENTS.has(def.trigger?.event) || !LOCATIONS.has(def.trigger?.location)) errors.push(`Unreachable trigger: ${def.id}`);
    if (!Array.isArray(def.prerequisites) || !def.prerequisites.every(value => PREREQUISITES.has(value))) errors.push(`Unknown prerequisite: ${def.id}`);
    if (!Array.isArray(def.npcs) || !def.npcs.length) errors.push(`Missing NPC: ${def.id}`);
    if (!Array.isArray(def.evidence) || !def.evidence.length || def.evidence.some(item => !item.id || !LOCATIONS.has(item.location) || !item.description)) errors.push(`Invalid evidence: ${def.id}`);
    if (!Number.isInteger(def.cooldownDays) || def.cooldownDays < 1 || def.replayKey !== `story:${def.id}`) errors.push(`Unsafe replay metadata: ${def.id}`);
    if (!Array.isArray(def.followupEffects) || !def.followupEffects.length || def.followupEffects.some(effect =>
      effect.when !== 'next-utc-day' || !EFFECTS.has(effect.type) || effect.value !== def.id ||
      !def.endings?.some(ending => ending.id === effect.onEnding))) errors.push(`Unsafe delayed effect: ${def.id}`);
    if (!Array.isArray(def.links) || !def.links.length || def.links.some(link => !byId.has(link) || link === def.id)) errors.push(`Broken story link: ${def.id}`);
    const stageMap = new Map((def.stages ?? []).map(stage => [stage.id, stage]));
    const endingMap = new Map((def.endings ?? []).map(item => [item.id, item]));
    if (!stageMap.has(def.start) || stageMap.size !== def.stages?.length || endingMap.size !== def.endings?.length || endingMap.size < 2) errors.push(`Missing/duplicate stage or ending: ${def.id}`);
    if (def.kind === 'arc' && stageMap.size < 3) errors.push(`Arc is not multi-stage: ${def.id}`);
    const visited = new Set();
    const visiting = new Set();
    const visit = stageId => {
      if (visiting.has(stageId)) { errors.push(`Cycle without guaranteed ending: ${def.id}/${stageId}`); return; }
      if (visited.has(stageId)) return;
      visiting.add(stageId);
      visited.add(stageId);
      const stage = stageMap.get(stageId);
      if (!stage || !LOCATIONS.has(stage.location) || !stage.text || !Array.isArray(stage.choices) || stage.choices.length < 2) {
        errors.push(`Invalid stage: ${def.id}/${stageId}`); visiting.delete(stageId); return;
      }
      const choiceIds = new Set();
      for (const choice of stage.choices) {
        if (!choice.id || choiceIds.has(choice.id) || !choice.label || Boolean(choice.next) === Boolean(choice.ending)) errors.push(`Invalid choice: ${def.id}/${stageId}`);
        choiceIds.add(choice.id);
        if (choice.next) {
          if (!stageMap.has(choice.next)) errors.push(`Unknown next stage: ${def.id}/${stageId}`);
          else visit(choice.next);
        }
        if (choice.ending && !endingMap.has(choice.ending)) errors.push(`Unknown ending: ${def.id}/${stageId}`);
      }
      visiting.delete(stageId);
    };
    visit(def.start);
    if (visited.size !== stageMap.size) errors.push(`Unreachable stage: ${def.id}`);
    const usedEndings = new Set(def.stages?.flatMap(stage => stage.choices.map(choice => choice.ending).filter(Boolean)));
    if (usedEndings.size !== endingMap.size) errors.push(`Unreachable ending: ${def.id}`);
    if (def.endings?.some(item => !item.text || !item.effects?.length || item.effects.some(effect => !EFFECTS.has(effect.type) ||
      (typeof effect.value !== 'string' && (!Number.isInteger(effect.value) || Math.abs(effect.value) > 20))))) errors.push(`Unsafe outcome: ${def.id}`);
    for (const ending of def.endings ?? []) {
      if (outcomeTexts.has(ending.text)) errors.push(`Repeated outcome copy: ${def.id}`);
      outcomeTexts.add(ending.text);
    }
  }
  if (INCIDENT_SEEDS.some(seed => !INCIDENT_OUTCOMES[seed[0]] || INCIDENT_OUTCOMES[seed[0]].length !== 2)) errors.push('Incident outcome copy is incomplete.');
  const linkedArcs = new Set(definitions.flatMap(def => def.links).filter(id => arcIds.has(id)));
  if (linkedArcs.size < 12) errors.push('All twelve arcs must be cross-linked.');
  return errors;
}
