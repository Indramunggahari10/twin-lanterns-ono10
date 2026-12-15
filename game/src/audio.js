// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
let ctx = null, enabled = true;
export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', gain = 0.16, slide = 0) {
  const a = ac(); if (!a || !enabled) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  found(combo = 1) { const base = 660 + Math.min(combo, 7) * 60; tone(base, 0, 0.22, 'sine', 0.18); tone(base * 1.5, 0.07, 0.3, 'sine', 0.15); tone(base * 2, 0.14, 0.36, 'triangle', 0.1); },
  wrong() { tone(190, 0, 0.22, 'square', 0.07, -70); tone(140, 0.05, 0.26, 'square', 0.06, -50); },
  hint() { tone(1180, 0, 0.3, 'triangle', 0.12, 500); },
  click() { tone(520, 0, 0.08, 'triangle', 0.08); },
  level() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.15)); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.55, 'triangle', 0.16)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'sine', 0.14)); },
};
