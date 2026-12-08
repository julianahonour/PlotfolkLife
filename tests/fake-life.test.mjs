import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  PERSONA_CLAIMS, PersonaError, ensurePersona, derivePersonaEvidence,
  presentPersona, checkPersonaClaim, reconcilePersona, publicPersona, privateReality,
} from '../src/fake-life.mjs';

const now = Date.parse('2026-12-08T12:00:00Z');
const base = () => ({
  name: 'Ari Rowan', cash: 32, savings: 0, clout: 0, credibility: 55,
  showpiece: false, rented: false, chair: false, story: null,
  completed: [], needs: { happiness: 75 }, ledger: [], id: 't2_private',
});

test('old saves lazily gain a validated persona without changing private game facts', () => {
  const player = base();
  assert.deepEqual(ensurePersona(player), { current: null, suspicion: 0, history: [] });
  assert.equal(player.cash, 32);
  player.persona = { current: null, suspicion: 'wrong', history: [] };
  assert.throws(() => ensurePersona(player), PersonaError);
});

test('all supporting evidence comes from fictional server-owned state', () => {
  const player = base();
  assert.deepEqual(derivePersonaEvidence(player), []);
  Object.assign(player, { showpiece: true, rented: true, cash: 101, completed: ['cafe'], routeStory: { stage: 'sent' } });
  assert.deepEqual(derivePersonaEvidence(player), [
    'rental:gold-jacket-active', 'housing:upgraded-lease', 'finance:threshold-met',
    'work:cafe-completed', 'route:resolved-with-records',
  ]);
  assert.equal(privateReality(player).nextObligations[0].amount, 28);
  assert.equal(privateReality(player).nextObligations[1].amount, 8);
});

test('truthful and aspirational persona choices differ from unsupported factual boasts', () => {
  const honest = base();
  honest.completed.push('cafe');
  const first = presentPersona(honest, { claim: 'cafe_regular', framing: 'factual', key: 'claim-0001' }, now);
  assert.equal(first.result, 'supported');
  assert.equal(honest.credibility, 58);
  assert.equal(presentPersona(honest, { claim: 'cafe_regular', framing: 'factual', key: 'claim-0001' }, now), first);
  assert.throws(() => presentPersona(honest, { claim: 'jacket_owner', framing: 'factual', key: 'claim-0002' }, now), /already updated/);
  const hopeful = base();
  presentPersona(hopeful, { claim: 'wealthy', framing: 'aspirational', key: 'hope-0001' }, now);
  assert.equal(publicPersona(hopeful).status, 'aspirational');
  assert.equal(hopeful.credibility, 55);
  assert.throws(() => checkPersonaClaim(hopeful, { key: 'check-0001' }, now), /no factual/);
});

test('a rented jacket cannot verify ownership; admission changes credibility without exposing the invoice', () => {
  const player = base();
  player.showpiece = true;
  player.ledger.push({ label: 'Showpiece jacket rental', amount: -22 });
  presentPersona(player, { claim: 'jacket_owner', framing: 'factual', key: 'claim-0003', evidence: ['forged:ownership'] }, now);
  assert.equal(publicPersona(player).status, 'unverified');
  assert.equal(checkPersonaClaim(player, { key: 'check-0002', evidence: ['forged:ownership'] }, now).result, 'contradicted');
  assert.equal(player.credibility, 43);
  assert.equal(player.persona.suspicion, 19);
  assert.throws(() => reconcilePersona(player, { key: 'repair-0001', choice: 'improve' }, now), /does not support/);
  assert.equal(reconcilePersona(player, { key: 'repair-0002', choice: 'admit' }, now).result, 'admitted');
  assert.equal(player.credibility, 51);
  const publicView = JSON.stringify(publicPersona(player));
  for (const privateWord of ['cash', 'savings', 'ledger', 'rental:gold-jacket-active', 't2_private', '28']) {
    assert.equal(publicView.includes(privateWord), false);
  }
  assert.equal(privateReality(player).cash, 32);
});

test('genuine improvement can recover a contradicted claim, with bounded scores and replay guard', () => {
  const player = base();
  player.credibility = 98;
  presentPersona(player, { claim: 'wealthy', framing: 'factual', key: 'claim-0004' }, now);
  checkPersonaClaim(player, { key: 'check-0003' }, now);
  player.cash = 110;
  const recovered = reconcilePersona(player, { key: 'repair-0003', choice: 'improve' }, now + 1000);
  assert.equal(recovered.result, 'recovered');
  assert.equal(player.credibility, 96);
  assert.equal(player.persona.suspicion, 4);
  assert.equal(reconcilePersona(player, { key: 'repair-0003', choice: 'improve' }, now + 1000), recovered);
  assert.throws(() => reconcilePersona(player, { key: 'repair-0003', choice: 'admit' }, now + 1000), /needs no reconciliation|already used/);
  assert.ok(Object.keys(PERSONA_CLAIMS).length >= 8);
});
