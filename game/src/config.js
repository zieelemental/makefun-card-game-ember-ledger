// Ember Ledger tuning: stage size, life, aether, hand and deck counts, clash bonuses.
export const STAGE = { width: 1280, height: 800 };
export const LIFE = 30;
export const HAND_SIZE = 5;
export const DECK_SIZE = 30;
export const AETHER_START = 5;
export const AETHER_PER_ROUND = 3;
export const AETHER_CAP = 9;
export const ADVANTAGE_BONUS = 2;
export const CHAIN_STEP = 2;
export const CHAIN_CAP = 4;
export const TIE_DAMAGE = 2;
export const MAX_ROUNDS = 24;
export const STANCES = {
  strike: { id: 'strike', label: 'Strike', key: 'Q', power: 2, extraCost: 0, blurb: '+2 power' },
  ward: { id: 'ward', label: 'Ward', key: 'W', power: 0, extraCost: 0, blurb: 'halve damage taken' },
  surge: { id: 'surge', label: 'Surge', key: 'E', power: 4, extraCost: 2, blurb: '+4 power, +2 aether' },
};
export const FONT = 'Georgia, "Times New Roman", serif';
