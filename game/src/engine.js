// Pure duel rules for Ember Ledger: match state, effective power, clash resolution, endings.
import { ADVANTAGE_BONUS, AETHER_CAP, AETHER_PER_ROUND, AETHER_START, CHAIN_CAP, CHAIN_STEP,
  HAND_SIZE, LIFE, MAX_ROUNDS, STANCES, TIE_DAMAGE } from './config.js';
import { buildDeck, suitBeats } from './cards.js';

export function createDuelist(name, random) {
  return { name, life: LIFE, aether: AETHER_START, deck: buildDeck(random), hand: [],
    lastSuit: null, chain: 0, played: 0, damageDealt: 0, bestChain: 0 };
}
export function createMatch(random) {
  const state = { round: 1, phase: 'choose', you: createDuelist('You', random),
    vex: createDuelist('Vex', random), log: [], lastClash: null, winner: null, reason: '' };
  drawToFull(state.you); drawToFull(state.vex);
  pushLog(state, 'The ledger opens. Thirty life each — settle it in fire and tide.');
  return state;
}
export function drawToFull(d) {
  while (d.hand.length < HAND_SIZE && d.deck.length > 0) d.hand.push(d.deck.pop());
}
export function pushLog(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 5);
}
export function chainBonus(d, card) {
  return d.lastSuit === card.suit ? Math.min(CHAIN_CAP, d.chain * CHAIN_STEP) : 0;
}
export function effectivePower(d, card, foeCard, stanceId) {
  let power = card.power + STANCES[stanceId].power + chainBonus(d, card);
  if (foeCard && suitBeats(card.suit, foeCard.suit)) power += ADVANTAGE_BONUS;
  return power;
}
export function totalCost(card, stanceId) { return card.cost + STANCES[stanceId].extraCost; }
export function canAfford(d, card, stanceId) { return totalCost(card, stanceId) <= d.aether; }

/**
 * Resolve one simultaneous clash. Returns a report the renderer animates:
 * effective powers, winner ('you' | 'vex' | 'tie'), damage each side takes, notes.
 */
export function resolveClash(state, youCard, youStance, vexCard, vexStance) {
  const you = state.you, vex = state.vex;
  const youPower = effectivePower(you, youCard, vexCard, youStance);
  const vexPower = effectivePower(vex, vexCard, youCard, vexStance);
  const report = { youCard, vexCard, youStance, vexStance, youPower, vexPower,
    youAdvantage: suitBeats(youCard.suit, vexCard.suit),
    vexAdvantage: suitBeats(vexCard.suit, youCard.suit),
    youChain: chainBonus(you, youCard), vexChain: chainBonus(vex, vexCard),
    winner: 'tie', damageToYou: 0, damageToVex: 0, notes: [] };

  if (youPower === vexPower) {
    report.damageToYou = TIE_DAMAGE; report.damageToVex = TIE_DAMAGE;
    report.notes.push('Balanced ledger — both take ' + TIE_DAMAGE + '.');
  } else {
    const youWin = youPower > vexPower;
    report.winner = youWin ? 'you' : 'vex';
    let damage = Math.abs(youPower - vexPower) + 2;
    const winCard = youWin ? youCard : vexCard;
    const loseCard = youWin ? vexCard : youCard;
    const loseStance = youWin ? vexStance : youStance;
    if (winCard.suit === 'ember') { damage += 1; report.notes.push('Burn adds 1.'); }
    if (loseCard.suit === 'stone') { damage = Math.max(1, damage - 2); report.notes.push('Bulwark absorbs 2.'); }
    if (loseStance === 'ward') { damage = Math.max(1, Math.ceil(damage / 2)); report.notes.push('Ward halves it.'); }
    if (youWin) report.damageToVex = damage; else report.damageToYou = damage;
    if (winCard.suit === 'tide') {
      const healer = youWin ? you : vex;
      healer.life = Math.min(LIFE, healer.life + 2);
      report.notes.push('Renew heals ' + healer.name + ' for 2.');
    }
    if (loseCard.suit === 'thorn') {
      if (youWin) report.damageToYou += 2; else report.damageToVex += 2;
      report.notes.push('Thorns reflect 2.');
    }
  }

  you.life -= report.damageToYou; vex.life -= report.damageToVex;
  you.damageDealt += report.damageToVex; vex.damageDealt += report.damageToYou;
  for (const [d, card, stance] of [[you, youCard, youStance], [vex, vexCard, vexStance]]) {
    d.aether -= totalCost(card, stance);
    d.chain = d.lastSuit === card.suit ? d.chain + 1 : 1;
    d.bestChain = Math.max(d.bestChain, d.chain);
    d.lastSuit = card.suit; d.played += 1;
    d.hand = d.hand.filter((c) => c.id !== card.id);
  }
  state.lastClash = report;
  return report;
}

/** After a clash: refill aether, draw back up, advance the round, or close the ledger. */
export function advanceRound(state) {
  const { you, vex } = state;
  if (you.life <= 0 || vex.life <= 0) {
    state.winner = vex.life <= 0 && you.life > 0 ? 'you' : you.life <= 0 && vex.life > 0 ? 'vex'
      : you.life >= vex.life ? 'you' : 'vex';
    state.reason = state.winner === 'you' ? 'Vex\'s balance burned to zero.' : 'Your balance burned to zero.';
    state.phase = 'over'; return;
  }
  if (state.round >= MAX_ROUNDS || (you.deck.length + you.hand.length === 0 && vex.deck.length + vex.hand.length === 0)) {
    state.winner = you.life >= vex.life ? 'you' : 'vex';
    state.reason = 'The deck ran dry — the higher balance wins.';
    state.phase = 'over'; return;
  }
  state.round += 1;
  for (const d of [you, vex]) {
    d.aether = Math.min(AETHER_CAP, d.aether + AETHER_PER_ROUND);
    drawToFull(d);
  }
  state.phase = 'choose';
}
