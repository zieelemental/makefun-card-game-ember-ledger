// Screenshot scenes behind ?shot=title|table|victory|defeat (aliases start|play|end).
// Each stages a real match state through the same engine the game uses, so every frame
// is an honest render: title over the table, a mid-duel clash, and both endings.
import { createMatch, resolveClash } from './engine.js';
import { makeCard } from './cards.js';

export const SHOWCASE = [
  makeCard('ember', 8, 3, 0), makeCard('tide', 7, 2, 2),
  makeCard('thorn', 9, 3, 0), makeCard('stone', 10, 4, 1),
];
function setHand(d, specs) {
  d.hand = specs.map(([suit, power, cost, name]) => makeCard(suit, power, cost, name));
}
function midDuel(state) {
  state.round = 7;
  state.you.life = 22; state.vex.life = 17;
  state.you.aether = 6; state.vex.aether = 5;
  state.you.deck = state.you.deck.slice(0, 19);
  state.vex.deck = state.vex.deck.slice(0, 18);
  state.you.lastSuit = 'ember'; state.you.chain = 1; state.you.bestChain = 2;
  state.vex.lastSuit = 'tide'; state.vex.chain = 2;
  state.you.damageDealt = 19; state.vex.damageDealt = 12;
  setHand(state.you, [['ember', 8, 3, 0], ['tide', 6, 2, 1], ['thorn', 9, 3, 2], ['stone', 5, 2, 0], ['ember', 4, 1, 3]]);
  setHand(state.vex, [['thorn', 7, 2, 0], ['tide', 8, 3, 0], ['stone', 6, 2, 2], ['ember', 5, 2, 1], ['thorn', 4, 1, 4]]);
  state.log = [
    'Round 6: your Tide chain healed you back to 22.',
    'Vex countered your Ember with Tide — Renew restored him.',
    'Chain ×2! Stone held the line against the flood.',
    'The ledger opens. Thirty life each.',
  ];
  return state;
}
/** Stage `name` on a fresh match; returns { screen, clash, clashText, floaters, selectedId }. */
export function stageShot(name, state) {
  if (name === 'table' || name === 'play') {
    midDuel(state);
    const youCard = state.you.hand[0];   // Ember 8, chain +2, beats Thorn
    const vexCard = state.vex.hand[0];   // Thorn 7
    const clash = resolveClash(state, youCard, 'strike', vexCard, 'ward');
    // Put the played cards back on display and refill hands to five for the frame.
    state.you.hand.unshift(makeCard('tide', 7, 2, 4));
    state.vex.hand.unshift(makeCard('ember', 6, 2, 5));
    state.you.life = 20; state.vex.life = 12;
    return { screen: 'play', clash,
      clashText: 'Ember burns Thorn: ' + clash.youPower + ' vs ' + clash.vexPower +
        ' — Vex takes ' + clash.damageToVex + ' (thorns reflect ' + clash.damageToYou + ' back).',
      floaters: [{ side: 'vex', kind: 'damage', text: '-' + clash.damageToVex },
        { side: 'you', kind: 'damage', text: '-' + clash.damageToYou }],
      selectedId: state.you.hand[2].id };
  }
  if (name === 'victory' || name === 'end') {
    midDuel(state);
    state.round = 11; state.you.life = 14; state.vex.life = 0;
    state.you.damageDealt = 38; state.you.bestChain = 3;
    state.winner = 'you'; state.reason = 'Vex\'s balance burned to zero.';
    state.phase = 'over';
    return { screen: 'over', clash: null, floaters: [], selectedId: null };
  }
  if (name === 'defeat') {
    midDuel(state);
    state.round = 12; state.you.life = 0; state.vex.life = 11;
    state.you.damageDealt = 27; state.you.bestChain = 2;
    state.winner = 'vex'; state.reason = 'Your balance burned to zero.';
    state.phase = 'over';
    return { screen: 'over', clash: null, floaters: [], selectedId: null };
  }
  return { screen: 'title', clash: null, floaters: [], selectedId: null };
}
export function freshMatch(random) { return createMatch(random); }
