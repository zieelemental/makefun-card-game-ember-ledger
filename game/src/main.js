// Ember Ledger entry point: input (mouse + keyboard), turn flow, clash timing, stage scaling.
import { STANCES } from './config.js';
import { SUITS } from './cards.js';
import { advanceRound, canAfford, createMatch, drawToFull, pushLog, resolveClash } from './engine.js';
import { chooseVexPlay } from './ai.js';
import { createRandom, seedFromQuery } from './random.js';
import { renderGame } from './render.js';
import { SHOWCASE, stageShot } from './shots.js';
import { isMuted, sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = seedFromQuery(params);
const shot = params.get('shot');
const stage = document.getElementById('stage');
const root = document.getElementById('app');
const status = document.getElementById('status');

let state = createMatch(createRandom(seed));
let ui = { screen: 'title', selectedId: null, stance: 'strike', help: false,
  muted: false, clash: null, clashText: '', floaters: [], showcase: SHOWCASE };
if (shot) {
  const staged = stageShot(shot, state);
  ui = { ...ui, ...staged };
  stage.classList.add('shot-mode');
}
let busy = false;

function draw() {
  ui.muted = isMuted();
  renderGame(root, state, ui);
  status.textContent = 'Round ' + state.round + '. You ' + Math.max(0, state.you.life) +
    ' life, Vex ' + Math.max(0, state.vex.life) + ' life.';
}
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = 'scale(' + scale + ')';
}
addEventListener('resize', fitStage);
fitStage();

function newMatch() {
  state = createMatch(createRandom(seed + Math.floor(Math.random() * 100000)));
  ui = { ...ui, screen: 'play', selectedId: null, stance: 'strike', clash: null, floaters: [] };
  busy = false;
  draw();
}
function selectedCard() { return state.you.hand.find((c) => c.id === ui.selectedId); }

function describeClash(clash) {
  const y = SUITS[clash.youCard.suit].label, v = SUITS[clash.vexCard.suit].label;
  if (clash.winner === 'tie') return y + ' meets ' + v + ': ' + clash.youPower + ' vs ' + clash.vexPower + ' — balanced, both take 2.';
  const notes = clash.notes.length ? ' ' + clash.notes.join(' ') : '';
  return clash.winner === 'you'
    ? y + ' overcomes ' + v + ': ' + clash.youPower + ' vs ' + clash.vexPower + ' — Vex takes ' + clash.damageToVex + '.' + notes
    : v + ' overcomes ' + y + ': ' + clash.vexPower + ' vs ' + clash.youPower + ' — you take ' + clash.damageToYou + '.' + notes;
}

function playSelected() {
  const card = selectedCard();
  if (busy || ui.screen !== 'play' || ui.clash || !card || !canAfford(state.you, card, ui.stance)) return;
  busy = true;
  const vexPlay = chooseVexPlay(state);
  const clash = resolveClash(state, card, ui.stance, vexPlay.card, vexPlay.stanceId);
  ui.clash = clash;
  ui.clashText = describeClash(clash);
  ui.floaters = [];
  if (clash.damageToVex > 0) ui.floaters.push({ side: 'vex', kind: 'damage', text: '-' + clash.damageToVex });
  if (clash.damageToYou > 0) ui.floaters.push({ side: 'you', kind: 'damage', text: '-' + clash.damageToYou });
  pushLog(state, 'R' + state.round + ': ' + ui.clashText);
  ui.selectedId = null;
  sfx.flip();
  draw();
  setTimeout(() => { sfx.clash(Math.abs(clash.youPower - clash.vexPower) >= 5); }, 260);
  setTimeout(() => {
    advanceRound(state);
    ui.clash = null; ui.floaters = [];
    if (state.phase === 'over') {
      ui.screen = 'over';
      if (state.winner === 'you') sfx.win(); else sfx.lose();
    }
    busy = false;
    draw();
  }, 2100);
}

function bankSelected() {
  const card = selectedCard();
  if (busy || ui.screen !== 'play' || ui.clash || !card) return;
  state.you.hand = state.you.hand.filter((c) => c.id !== card.id);
  state.you.aether = Math.min(9, state.you.aether + 3);
  state.you.life -= 3;
  state.you.lastSuit = null; state.you.chain = 0;
  pushLog(state, 'R' + state.round + ': you bank ' + card.name + ' for +3 aether — Vex presses for 3.');
  ui.selectedId = null;
  sfx.hurt();
  advanceRound(state);
  if (state.phase === 'over') { ui.screen = 'over'; sfx.lose(); }
  draw();
}

const actions = {
  start() { sfx.select(); ui.screen = 'play'; draw(); },
  restart() { sfx.select(); newMatch(); },
  help() { sfx.click(); ui.help = !ui.help; draw(); },
  mute() { toggleMute(); draw(); },
  card(el) {
    if (ui.screen !== 'play' || ui.clash) return;
    ui.selectedId = Number(el.dataset.id);
    sfx.select(); draw();
  },
  stance(el) { ui.stance = el.dataset.id; sfx.click(); draw(); },
  play() { playSelected(); },
  bank() { bankSelected(); },
};
root.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el);
});
root.addEventListener('dblclick', (event) => {
  if (event.target.closest('[data-action="card"]')) playSelected();
});
addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') return actions.help();
  if (key === 'm') return actions.mute();
  if (key === 'r') return actions.restart();
  if (ui.screen === 'title' && (key === 'enter' || key === ' ')) return actions.start();
  if (ui.screen === 'over' && key === 'enter') return actions.restart();
  if (ui.screen !== 'play') return;
  if (key >= '1' && key <= '5') {
    const card = state.you.hand[Number(key) - 1];
    if (card) { ui.selectedId = card.id; sfx.select(); draw(); }
  } else if (key === 'q') { ui.stance = 'strike'; draw(); }
  else if (key === 'w') { ui.stance = 'ward'; draw(); }
  else if (key === 'e') { ui.stance = 'surge'; draw(); }
  else if (key === 'b') bankSelected();
  else if (key === 'enter' || key === ' ') { event.preventDefault(); playSelected(); }
});
draw();
