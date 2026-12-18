// WebAudio sound effects, synthesized live: clicks, card flips, clash thuds, win/lose motifs.
let ctx = null;
let muted = false;
export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.08); },
  select() { tone(520, 0.09, 'triangle', 0.09); tone(780, 0.08, 'sine', 0.06, 0.05); },
  flip() { tone(300, 0.16, 'sawtooth', 0.03, 0, 900); },
  clash(big) { tone(120, 0.28, 'sine', 0.22, 0, 45); tone(big ? 880 : 620, 0.18, 'triangle', 0.1, 0.02); },
  hurt() { tone(220, 0.22, 'square', 0.05, 0, 110); },
  heal() { tone(523, 0.16, 'sine', 0.08); tone(784, 0.2, 'sine', 0.08, 0.1); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, i * 0.16)); },
};
