// The four suits of Ember Ledger, their cycle of advantage, traits, names and deck building.
// Ember burns Thorn, Thorn cracks Stone, Stone dams Tide, Tide douses Ember.
import { DECK_SIZE } from './config.js';
import { shuffle } from './random.js';

export const SUITS = {
  ember: { id: 'ember', label: 'Ember', beats: 'thorn', color: '#ff7a3c', deep: '#8f2d0d', soft: '#ffd9c4',
    trait: 'Burn: +1 damage on a win', traitShort: '+1 dmg on win',
    names: ['Cinder Sigil', 'Ashenbrand', 'Pyre Oath', 'Coalheart', 'Flint Psalm', 'Ember Crown', 'Soot Herald', 'Kiln Warden'] },
  tide: { id: 'tide', label: 'Tide', beats: 'ember', color: '#2fb9dd', deep: '#0b4d66', soft: '#c9eef8',
    trait: 'Renew: heal 2 on a win', traitShort: 'heal 2 on win',
    names: ['Brine Mirror', 'Moonwell', 'Riptide Vow', 'Pearl Current', 'Lowtide Bell', 'Foam Oracle', 'Deep Ledger', 'Salt Psalm'] },
  thorn: { id: 'thorn', label: 'Thorn', beats: 'stone', color: '#79d84f', deep: '#275d16', soft: '#dcf5cd',
    trait: 'Thorns: reflect 2 when beaten', traitShort: 'reflect 2 if beaten',
    names: ['Briar Crown', 'Roothex', 'Verdant Fang', 'Hedge Psalm', 'Thorn Herald', 'Moss Reliquary', 'Bramble Oath', 'Seed Warden'] },
  stone: { id: 'stone', label: 'Stone', beats: 'tide', color: '#c9b18a', deep: '#5d4c2e', soft: '#f0e4cb',
    trait: 'Bulwark: take 2 less damage', traitShort: '-2 damage taken',
    names: ['Granite Psalm', 'Oathstone', 'Cairn Guard', 'Basalt Ledger', 'Quarry Bell', 'Standing Stone', 'Flint Bastion', 'Tomb Herald'] },
};
export const SUIT_ORDER = ['ember', 'tide', 'thorn', 'stone'];

export function suitBeats(a, b) { return SUITS[a].beats === b; }
export function counterOf(suit) { return SUIT_ORDER.find((s) => SUITS[s].beats === suit); }

let nextId = 1;
export function makeCard(suit, power, cost, nameIndex = 0) {
  const s = SUITS[suit];
  return { id: nextId++, suit, power, cost, name: s.names[nameIndex % s.names.length] };
}

/** A balanced 30-card deck: every suit, powers 3-10, cost rising with power. */
export function buildDeck(random) {
  const cards = [];
  for (let i = 0; i < DECK_SIZE; i += 1) {
    const suit = SUIT_ORDER[i % 4];
    const tier = Math.floor(i / 4); // 0..7
    const power = 3 + Math.min(7, tier + (random() < 0.35 ? 1 : 0));
    const cost = Math.max(1, Math.min(4, Math.round(power / 3) + (random() < 0.2 ? 1 : 0)));
    cards.push(makeCard(suit, power, cost, i + Math.floor(random() * 3)));
  }
  return shuffle(cards, random);
}
