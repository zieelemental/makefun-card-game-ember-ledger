// Vex, the Ledgerkeeper: a readable heuristic opponent. It predicts you will repeat your
// last suit (chains tempt everyone), counters it when it can, guards when hurt, and surges
// for lethal. The intent line tells the player what it is eyeing, so it can be countered.
import { STANCES } from './config.js';
import { SUITS, counterOf, suitBeats } from './cards.js';
import { canAfford, chainBonus } from './engine.js';

export function predictedSuit(state) {
  return state.you.lastSuit;
}
export function vexIntent(state) {
  const guess = predictedSuit(state);
  if (!guess) return 'Vex is watching your first move.';
  const counter = SUITS[counterOf(guess)].label;
  return 'Vex expects ' + SUITS[guess].label + ' again — eyeing a ' + counter + ' counter.';
}

function scorePlay(state, card, stanceId) {
  const vex = state.vex, you = state.you;
  const guess = predictedSuit(state);
  let score = card.power + STANCES[stanceId].power + chainBonus(vex, card) * 1.2;
  if (guess && suitBeats(card.suit, guess)) score += 3.2;          // counter the predicted suit
  if (guess && suitBeats(guess, card.suit)) score -= 2.6;          // avoid walking into advantage
  score -= (card.cost + STANCES[stanceId].extraCost) * 0.55;       // aether efficiency
  if (card.suit === 'tide' && vex.life <= 14) score += 1.6;        // heal when hurt
  if (card.suit === 'stone' && vex.life <= 12) score += 1.2;       // bulwark when hurt
  if (card.suit === 'thorn') score += 0.5;                         // thorns always pay something
  if (stanceId === 'ward') score += vex.life <= 12 ? 2.4 : -0.8;   // guard only when it matters
  if (stanceId === 'surge') score += you.life <= 9 ? 3.0 : -1.4;   // surge for lethal, else save
  if (card.power >= 9 && you.life > 16 && state.round < 4) score -= 1.0; // hold the bomb early
  return score;
}

/** Pick Vex's card and stance for this round. Deterministic given the state. */
export function chooseVexPlay(state) {
  let best = null;
  for (const card of state.vex.hand) {
    for (const stanceId of Object.keys(STANCES)) {
      if (!canAfford(state.vex, card, stanceId)) continue;
      const score = scorePlay(state, card, stanceId);
      if (!best || score > best.score) best = { card, stanceId, score };
    }
  }
  if (!best) { // cannot afford anything: bank the cheapest card for aether
    const card = state.vex.hand.slice().sort((a, b) => a.cost - b.cost)[0];
    return { card, stanceId: 'ward', bank: true };
  }
  return best;
}
