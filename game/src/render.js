// DOM rendering for Ember Ledger: the felt table, both hands, clash arena, panels and overlays.
// Rebuilt from state on every change; CSS animations key off the classes set here.
import { LIFE, STANCES } from './config.js';
import { SUITS, SUIT_ORDER } from './cards.js';
import { chainBonus, totalCost } from './engine.js';
import { vexIntent } from './ai.js';

const ICONS = {
  ember: '<path d="M50 4 C61 26 79 36 79 59 A29 29 0 1 1 21 59 C21 41 33 32 40 17 C44 28 48 32 53 35 C50 24 48 13 50 4 Z"/><path class="icon-cut" d="M50 42 C56 53 63 58 63 68 A13 13 0 1 1 37 68 C37 58 44 53 50 42 Z"/>',
  tide: '<path d="M50 4 C63 29 81 46 81 66 A31 31 0 1 1 19 66 C19 46 37 29 50 4 Z"/><path class="icon-line" d="M28 68 q11 -9 22 0 q11 9 22 0"/>',
  thorn: '<path d="M86 12 C48 16 21 42 16 86 C60 81 85 52 86 12 Z"/><path class="icon-line" d="M24 78 C42 56 60 38 80 20"/><path d="M38 62 l-13 2 l9 9 Z M56 44 l-13 1 l8 10 Z"/>',
  stone: '<path d="M6 84 L37 28 L53 54 L66 36 L94 84 Z"/><path class="icon-cut" d="M37 28 L46 43 L38 48 L31 40 Z M66 36 L73 48 L65 52 L60 45 Z"/>',
};
export function suitIcon(suit, cls = '') {
  return '<svg class="suit-icon ' + cls + '" viewBox="0 0 100 100" aria-hidden="true">' + ICONS[suit] + '</svg>';
}
function esc(text) { return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

export function cardHtml(card, opts = {}) {
  const s = SUITS[card.suit];
  const classes = ['card', 'suit-' + card.suit, opts.cls || '',
    opts.selected ? 'selected' : '', opts.unaffordable ? 'unaffordable' : ''].join(' ');
  const chain = opts.chainBonus > 0 ? '<span class="chain-badge">CHAIN +' + opts.chainBonus + '</span>' : '';
  const eff = opts.effective != null
    ? '<span class="eff-badge">' + opts.effective + ' POWER</span>' : '';
  return '<div class="' + classes + '" style="--suit:' + s.color + ';--deep:' + s.deep + ';--soft:' + s.soft +
    (opts.style ? ';' + opts.style : '') + '"' +
    (opts.action ? ' data-action="card" data-id="' + card.id + '" role="button" tabindex="-1"' : '') + '>' +
    '<div class="card-top"><span class="cost-gem" title="Aether cost"><i>' + card.cost + '</i></span>' +
    '<span class="suit-name">' + s.label.toUpperCase() + '</span>' + chain + '</div>' +
    '<div class="card-art">' + suitIcon(card.suit) + '<span class="card-power">' + card.power + '</span></div>' +
    '<div class="card-name">' + esc(card.name) + '</div>' +
    '<div class="card-trait">' + suitIcon(card.suit, 'mini') + esc(s.traitShort) + '</div>' +
    '<div class="card-foot">POWER ' + card.power + ' · COST ' + card.cost + '</div>' + eff + '</div>';
}
export function cardBackHtml(cls = '', style = '') {
  return '<div class="card-back ' + cls + '"' + (style ? ' style="' + style + '"' : '') +
    '><span class="back-emblem">EL</span><span class="back-flame">' + suitIcon('ember') + '</span></div>';
}
function lifeHtml(d, who) {
  const pct = Math.max(0, Math.min(100, (d.life / LIFE) * 100));
  const low = d.life <= 9 ? ' low' : '';
  return '<div class="life-wrap"><div class="life-bar' + low + '"><i style="width:' + pct + '%"></i></div>' +
    '<span class="life-num" data-life="' + who + '">' + Math.max(0, d.life) + ' / ' + LIFE + ' LIFE</span></div>';
}
function aetherHtml(d) {
  let pips = '';
  for (let i = 0; i < 9; i += 1) pips += '<i class="' + (i < d.aether ? 'on' : '') + '"></i>';
  return '<span class="aether" title="Aether">' + pips + '</span><span class="aether-num">' + d.aether + ' AETHER</span>';
}
function identityHtml(d, who, title) {
  const chain = d.lastSuit
    ? '<span class="chain-note" style="--suit:' + SUITS[d.lastSuit].color + '">' +
      suitIcon(d.lastSuit, 'mini') + SUITS[d.lastSuit].label + ' chain ×' + d.chain + '</span>'
    : '<span class="chain-note dim">no chain yet</span>';
  return '<div class="identity ' + who + '"><div class="avatar">' + (who === 'vex' ? 'V' : 'Y') + '</div>' +
    '<div class="identity-main"><div class="identity-name">' + esc(d.name) + ' <small>' + title + '</small></div>' +
    lifeHtml(d, who) + '<div class="identity-sub">' + aetherHtml(d) +
    '<span class="deck-note">deck ' + d.deck.length + '</span>' + chain + '</div></div></div>';
}
function cycleHtml() {
  const rows = SUIT_ORDER.map((id) => {
    const s = SUITS[id];
    return '<div class="cycle-row"><span class="cycle-suit" style="--suit:' + s.color + '">' +
      suitIcon(id, 'mini') + s.label + '</span><span class="cycle-beats">beats</span>' +
      '<span class="cycle-suit" style="--suit:' + SUITS[s.beats].color + '">' +
      suitIcon(s.beats, 'mini') + SUITS[s.beats].label + '</span></div>';
  }).join('');
  return '<aside class="panel cycle-panel"><h3>SUIT CYCLE · +2 POWER</h3>' + rows +
    '<p class="panel-note">Same suit twice in a row builds a chain: +2, then +4 power.</p></aside>';
}
function logHtml(state) {
  return '<aside class="panel log-panel"><h3>THE LEDGER</h3>' +
    state.log.map((line, i) => '<p class="log-line' + (i === 0 ? ' fresh' : '') + '">' + esc(line) + '</p>').join('') +
    '</aside>';
}
function clashHtml(state, ui) {
  const clash = ui.clash;
  if (!clash) {
    const sel = state.you.hand.find((c) => c.id === ui.selectedId);
    return '<div class="arena-center"><div class="slot empty"><span>VEX PLAYS BLIND</span></div>' +
      '<div class="vs-badge">VS</div>' +
      '<div class="slot empty yours"><span>' + (sel ? esc(sel.name).toUpperCase() + ' READY' : 'YOUR CARD') + '</span></div></div>' +
      '<p class="arena-prompt">' + (sel
        ? 'Pick a stance, then press <b>Play Card</b> — Vex reveals at the same moment.'
        : 'Choose a card from your hand. Vex plays at the same moment — read the intent, counter the suit.') + '</p>';
  }
  const adv = (mine, theirs, label) => mine
    ? '<span class="adv-badge">' + label + ' +2 ADVANTAGE</span>' : '';
  const floaters = ui.floaters.map((f) =>
    '<span class="floater ' + f.side + ' ' + f.kind + '">' + esc(f.text) + '</span>').join('');
  return '<div class="arena-center clash-live">' +
    '<div class="clash-side">' + cardHtml(clash.vexCard, { cls: 'clash flip-in', effective: clash.vexPower }) +
    adv(clash.vexAdvantage, clash.youAdvantage, SUITS[clash.vexCard.suit].label.toUpperCase()) + '</div>' +
    '<div class="vs-badge burst">' + (clash.winner === 'tie' ? 'TIE' : 'VS') + '</div>' +
    '<div class="clash-side">' + cardHtml(clash.youCard, { cls: 'clash flip-in late', effective: clash.youPower }) +
    adv(clash.youAdvantage, clash.vexAdvantage, SUITS[clash.youCard.suit].label.toUpperCase()) + '</div>' +
    floaters + '</div>' +
    '<p class="arena-prompt result">' + esc(ui.clashText || '') + '</p>';
}
function opponentHandHtml(state) {
  const n = state.vex.hand.length;
  const backs = state.vex.hand.map((_, i) => {
    const rot = (i - (n - 1) / 2) * 5;
    const lift = Math.abs(i - (n - 1) / 2) * 4;
    return cardBackHtml('deal-in', 'transform:rotate(' + rot + 'deg) translateY(' + lift + 'px);animation-delay:' + (i * 70) + 'ms');
  }).join('');
  return '<div class="opp-hand"><div class="opp-hand-label">VEX\'S HAND · ' + n + ' CARDS</div><div class="backs">' + backs + '</div></div>';
}
function playerHandHtml(state, ui) {
  const n = state.you.hand.length;
  const cards = state.you.hand.map((card, i) => {
    const rot = (i - (n - 1) / 2) * 3.2;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    const afford = totalCost(card, ui.stance) <= state.you.aether;
    return '<div class="hand-slot deal-in" style="--rot:' + rot + 'deg;--lift:' + lift + 'px;animation-delay:' + (i * 70) + 'ms">' +
      cardHtml(card, { action: true, selected: card.id === ui.selectedId, unaffordable: !afford,
        chainBonus: chainBonus(state.you, card) }) +
      '<span class="key-hint">' + (i + 1) + '</span></div>';
  }).join('');
  return '<div class="player-hand">' + cards + '</div>';
}
function stanceHtml(state, ui) {
  return '<div class="stances">' + Object.values(STANCES).map((s) =>
    '<button class="stance' + (ui.stance === s.id ? ' active' : '') + '" data-action="stance" data-id="' + s.id + '">' +
    '<b>' + s.label + '</b><small>' + s.blurb + ' · ' + s.key + '</small></button>').join('') + '</div>';
}
function titleOverlay(showcase) {
  const cards = showcase.map((card, i) =>
    '<div class="showcase-slot" style="--rot:' + ((i - 1.5) * 7) + 'deg">' + cardHtml(card, { cls: 'showcase' }) + '</div>').join('');
  return '<div class="overlay title-overlay"><div class="title-panel">' +
    '<p class="title-kicker">A DUEL OF SUITS AGAINST VEX, THE LEDGERKEEPER</p>' +
    '<h1>EMBER <span>LEDGER</span></h1>' +
    '<p class="title-sub">Thirty life. Five cards. One suit beats the next —<br>chain your colours, counter his intent, burn his balance to zero.</p>' +
    '<div class="showcase-row">' + cards + '</div>' +
    '<div class="title-chips"><span>Ember ▸ Thorn ▸ Stone ▸ Tide ▸ Ember</span><span>Chains +2 / +4</span>' +
    '<span>Strike · Ward · Surge</span><span>Keys 1–5, Q/W/E, Enter</span></div>' +
    '<button class="big-button" data-action="start">START THE DUEL</button>' +
    '<p class="title-foot">Click a card, pick a stance, press Play. H for help · M for sound · R to restart.</p>' +
    '</div></div>';
}
function endOverlay(state) {
  const won = state.winner === 'you';
  const confetti = won ? Array.from({ length: 42 }, (_, i) => {
    const x = (i * 173 + i * i * 37) % 1220 + 24, y = (i * 251 + i * i * 53) % 700 + 34, r = (i * 47) % 360;
    const colors = ['#ff7a3c', '#2fb9dd', '#79d84f', '#c9b18a', '#e8c87a'];
    return '<i class="confetti" style="left:' + x + 'px;top:' + y + 'px;background:' + colors[i % 5] +
      ';transform:rotate(' + r + 'deg)"></i>';
  }).join('') : '';
  return '<div class="overlay end-overlay ' + (won ? 'won' : 'lost') + '">' + confetti +
    '<div class="end-panel"><p class="title-kicker">' + (won ? 'THE LEDGER IS SETTLED IN YOUR FAVOUR' : 'VEX CLOSES THE BOOK ON YOU') + '</p>' +
    '<h1 class="end-title">' + (won ? 'VICTORY' : 'DEFEAT') + '</h1>' +
    '<p class="title-sub">' + esc(state.reason) + '<br><i>“' +
    (won ? 'Every debt burns, little flame. Well played.' : 'The house always collects. Shuffle again.') + '” — Vex</i></p>' +
    '<div class="stat-grid">' +
    '<div><b>' + state.round + '</b><small>ROUNDS</small></div>' +
    '<div><b>' + Math.max(0, state.you.life) + ' – ' + Math.max(0, state.vex.life) + '</b><small>FINAL LIFE</small></div>' +
    '<div><b>' + state.you.damageDealt + '</b><small>DAMAGE DEALT</small></div>' +
    '<div><b>×' + state.you.bestChain + '</b><small>BEST CHAIN</small></div></div>' +
    '<button class="big-button" data-action="restart">PLAY AGAIN</button>' +
    '<p class="title-foot">Press R or Enter for a fresh shuffle.</p></div></div>';
}
function helpOverlay() {
  return '<div class="overlay help-overlay"><div class="help-panel"><h2>HOW THE LEDGER WORKS</h2>' +
    '<p><b>Each round</b> you and Vex play one card at the same moment. Higher effective power wins; ' +
    'the loser takes the difference + 2 damage. A tie costs both of you 2 life.</p>' +
    '<p><b>Suits:</b> Ember beats Thorn, Thorn beats Stone, Stone beats Tide, Tide beats Ember — ' +
    'the winning suit adds +2 power. Repeating your suit builds a <b>chain</b>: +2, then +4.</p>' +
    '<p><b>Traits:</b> Ember burns for +1 damage, Tide heals 2 on a win, Thorn reflects 2 when beaten, ' +
    'Stone absorbs 2 damage.</p>' +
    '<p><b>Aether</b> pays card costs and refills +3 each round. <b>Stances:</b> Strike +2 power, ' +
    'Ward halves damage taken, Surge +4 power for +2 aether. <b>Bank</b> discards a card for +3 aether ' +
    'but Vex presses for 3 damage.</p>' +
    '<p><b>Vex</b> expects you to repeat your last suit and counters it — the intent line tells you so. ' +
    'Break the pattern and his counter whiffs.</p>' +
    '<p class="help-keys">Keys: <b>1–5</b> select · <b>Q/W/E</b> stance · <b>Enter</b> play · <b>B</b> bank · ' +
    '<b>H</b> help · <b>M</b> sound · <b>R</b> restart</p>' +
    '<button class="big-button" data-action="help">BACK TO THE TABLE</button></div></div>';
}

/** Render the whole stage for `state` + transient `ui` into `root`. */
export function renderGame(root, state, ui) {
  const sel = state.you.hand.find((c) => c.id === ui.selectedId);
  const canPlay = ui.screen === 'play' && !ui.clash && sel && totalCost(sel, ui.stance) <= state.you.aether;
  root.innerHTML =
    '<header class="topbar"><div class="brand">' + suitIcon('ember', 'mini') + ' EMBER LEDGER</div>' +
    '<div class="round-badge">ROUND ' + state.round + ' <small>· first to burn 30 life wins</small></div>' +
    '<div class="top-buttons"><button data-action="help">? HELP</button>' +
    '<button data-action="mute">' + (ui.muted ? 'SOUND OFF' : 'SOUND ON') + '</button>' +
    '<button data-action="restart">↻ RESTART</button></div></header>' +
    '<section class="opp-row">' + identityHtml(state.vex, 'vex', 'THE LEDGERKEEPER') +
    opponentHandHtml(state) +
    '<div class="intent-panel"><h3>VEX\'S INTENT</h3><p>' + esc(vexIntent(state)) + '</p></div></section>' +
    '<section class="arena">' + logHtml(state) +
    '<div class="arena-main">' + clashHtml(state, ui) + '</div>' + cycleHtml() + '</section>' +
    '<section class="hand-zone"><div class="hand-label">YOUR HAND — click a card or press 1–5</div>' +
    playerHandHtml(state, ui) + '</section>' +
    '<footer class="bottombar">' + identityHtml(state.you, 'you', 'THE CHALLENGER') +
    stanceHtml(state, ui) +
    '<div class="play-buttons"><button class="bank-button" data-action="bank" ' + (sel && !ui.clash ? '' : 'disabled') +
    '>BANK<small>+3 aether, take 3</small></button>' +
    '<button class="play-button" data-action="play" ' + (canPlay ? '' : 'disabled') + '>PLAY CARD<small>' +
    (sel ? esc(sel.name) + ' · ' + totalCost(sel, ui.stance) + ' aether' : 'select a card') + '</small></button></div></footer>' +
    (ui.screen === 'title' ? titleOverlay(ui.showcase) : '') +
    (ui.screen === 'over' ? endOverlay(state) : '') +
    (ui.help ? helpOverlay() : '');
}
