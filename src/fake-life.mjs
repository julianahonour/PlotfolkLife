import { privateLoan } from './loans.mjs';

// Server-side fictional persona rules. The public view deliberately omits
// balances, obligations, source records, account IDs and private choices.
export const PERSONA_CLAIMS = Object.freeze({
  jacket_owner: 'I own the gold jacket I wear around town',
  jacket_style: 'I am wearing the gold jacket today',
  apartment_owner: 'I own my upgraded apartment',
  settled_home: 'I have settled into an upgraded home',
  wealthy: 'My fictional finances are thriving',
  cafe_regular: 'I have completed a café shift',
  route_expert: 'I helped resolve the duplicated route mystery',
  quiet_neighbor: 'I prefer to observe the neighborhood quietly',
});

export const PERSONA_FRAMINGS = Object.freeze({
  factual: 'Claim about fictional game events',
  aspirational: 'A hope for this fictional life',
});

const clamp = value => Math.max(0, Math.min(100, value));
const validKey = key => typeof key === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(key);
const validNow = now => Number.isFinite(now) && now >= 0;
const day = now => new Date(now).toISOString().slice(0, 10);

export class PersonaError extends Error {}
function requireThat(condition, message) {
  if (!condition) throw new PersonaError(message);
}

export function ensurePersona(player) {
  requireThat(player && typeof player === 'object', 'A character is required.');
  if (player.persona === undefined) player.persona = { current: null, suspicion: 0, history: [] };
  requireThat(player.persona && typeof player.persona === 'object' &&
    (player.persona.current === null || typeof player.persona.current === 'object') &&
    Number.isFinite(player.persona.suspicion) && player.persona.suspicion >= 0 && player.persona.suspicion <= 100 &&
    Array.isArray(player.persona.history), 'The fictional persona record is unavailable.');
  return player.persona;
}

// Only server-owned state is consulted. No caller-provided evidence can make a
// claim true. The returned IDs are internal and never appear in publicPersona.
export function derivePersonaEvidence(player) {
  requireThat(player && typeof player === 'object', 'A character is required.');
  const evidence = [];
  if (player.showpiece === true) evidence.push('rental:gold-jacket-active');
  if (player.story === 'resolved') evidence.push('rental:gold-jacket-returned');
  if (player.rented === true) evidence.push('housing:upgraded-lease');
  if (Number.isFinite(player.cash) && Number.isFinite(player.savings) &&
      player.cash + player.savings - (player.loan?.remaining ?? 0) >= 100) {
    evidence.push('finance:threshold-met');
  }
  if (Array.isArray(player.completed) && player.completed.includes('cafe')) evidence.push('work:cafe-completed');
  if (player.routeStory?.stage === 'sent') evidence.push('route:resolved-with-records');
  return Object.freeze(evidence);
}

function supported(player, claim) {
  const evidence = derivePersonaEvidence(player);
  switch (claim) {
    case 'jacket_owner': return false; // The existing item is explicitly a rental.
    case 'jacket_style': return evidence.includes('rental:gold-jacket-active');
    case 'apartment_owner': return false; // The existing upgrade is explicitly a lease.
    case 'settled_home': return evidence.includes('housing:upgraded-lease');
    case 'wealthy': return evidence.includes('finance:threshold-met');
    case 'cafe_regular': return evidence.includes('work:cafe-completed');
    case 'route_expert': return evidence.includes('route:resolved-with-records');
    case 'quiet_neighbor': return true; // A stated preference, not an evidentiary boast.
    default: return false;
  }
}

function record(persona, key, type, result, now, signature = '') {
  const item = { key, type, result, signature, at: now };
  persona.history.unshift(item);
  persona.history.length = Math.min(persona.history.length, 20);
  return item;
}

function replay(persona, key, type, signature = '') {
  const prior = persona.history.find(item => item.key === key);
  if (!prior) return null;
  requireThat(prior.type === type && prior.signature === signature, 'This persona request key was already used.');
  return prior;
}

export function presentPersona(player, { claim, framing, key }, now) {
  requireThat(validNow(now) && validKey(key), 'Invalid persona request.');
  requireThat(Object.hasOwn(PERSONA_CLAIMS, claim) && Object.hasOwn(PERSONA_FRAMINGS, framing), 'Choose a supported fictional persona.');
  const persona = ensurePersona(player);
  const signature = `${claim}/${framing}`;
  const previous = replay(persona, key, 'present', signature);
  if (previous) return previous;
  requireThat(persona.current?.day !== day(now), 'You have already updated your public persona today.');
  const verified = supported(player, claim);
  // Truthful factual presentation has evidence. Unsupported factual boasts are
  // possible but explicitly remain unverified until a game-world check.
  persona.current = {
    claim, framing, day: day(now), at: now,
    status: framing === 'aspirational' ? 'aspirational' : verified ? 'supported' : 'unverified',
  };
  if (framing === 'factual' && verified) player.credibility = clamp(player.credibility + 3);
  else if (framing === 'factual') persona.suspicion = clamp(persona.suspicion + 4);
  player.clout = clamp(player.clout + (framing === 'factual' ? 3 : 1));
  return record(persona, key, 'present', persona.current.status, now, signature);
}

export function checkPersonaClaim(player, { key }, now) {
  requireThat(validNow(now) && validKey(key), 'Invalid persona check.');
  const persona = ensurePersona(player);
  const previous = replay(persona, key, 'check');
  if (previous) return previous;
  const current = persona.current;
  requireThat(current?.framing === 'factual', 'There is no factual fictional claim to check.');
  requireThat(current.status === 'unverified', 'This persona claim was already checked.');
  if (supported(player, current.claim)) {
    current.status = 'supported';
    player.credibility = clamp(player.credibility + 5);
    persona.suspicion = clamp(persona.suspicion - 4);
  } else {
    current.status = 'contradicted';
    player.credibility = clamp(player.credibility - 12);
    player.clout = clamp(player.clout - 3);
    persona.suspicion = clamp(persona.suspicion + 15);
  }
  return record(persona, key, 'check', current.status, now);
}

export function reconcilePersona(player, { key, choice }, now) {
  requireThat(validNow(now) && validKey(key), 'Invalid persona response.');
  requireThat(choice === 'admit' || choice === 'improve', 'Choose a supported response.');
  const persona = ensurePersona(player);
  const previous = replay(persona, key, 'reconcile', choice);
  if (previous) return previous;
  const current = persona.current;
  requireThat(current?.status === 'contradicted', 'This claim needs no reconciliation.');
  if (choice === 'improve') requireThat(supported(player, current.claim), 'The in-world evidence does not support that claim yet.');
  current.status = choice === 'admit' ? 'admitted' : 'recovered';
  player.credibility = clamp(player.credibility + (choice === 'admit' ? 8 : 10));
  persona.suspicion = clamp(persona.suspicion - (choice === 'admit' ? 10 : 15));
  if (player.needs && Number.isFinite(player.needs.happiness)) player.needs.happiness = clamp(player.needs.happiness + 3);
  return record(persona, key, 'reconcile', current.status, now, choice);
}

export function publicPersona(player) {
  const persona = player?.persona;
  const current = persona?.current;
  return {
    name: typeof player?.name === 'string' ? player.name : 'Fictional neighbor',
    claim: current && Object.hasOwn(PERSONA_CLAIMS, current.claim) ? PERSONA_CLAIMS[current.claim] : null,
    framing: current?.framing === 'aspirational' ? PERSONA_FRAMINGS.aspirational : current ? PERSONA_FRAMINGS.factual : null,
    status: ['aspirational', 'supported', 'unverified', 'contradicted', 'admitted', 'recovered'].includes(current?.status) ? current.status : null,
    clout: clamp(Number(player?.clout) || 0),
    credibility: clamp(Number(player?.credibility) || 0),
  };
}

export function privateReality(player) {
  requireThat(player && typeof player === 'object', 'A character is required.');
  return {
    cash: player.cash,
    savings: player.savings,
    loan: privateLoan(player),
    possessions: {
      jacketRental: player.showpiece === true,
      upgradedApartmentLease: player.rented === true,
      readingChair: player.chair === true,
    },
    nextObligations: [
      ...(player.showpiece === true ? [{ kind: 'jacketRenewal', amount: 28 }] : []),
      ...(player.rented === true ? [{ kind: 'apartmentRent', amount: 8 }] : []),
    ],
    happiness: player.needs?.happiness ?? null,
    suspicion: ensurePersona(player).suspicion,
  };
}
