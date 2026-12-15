// Twin Lanterns — game logic. Six painted scenes, seven differences each.
// Click either picture (or steer the reticle with the arrow keys and press
// Enter). Found differences are ringed on BOTH pictures; the counter in the
// header always says how many remain. Hints pulse a region, the lens
// magnifies, mistakes cost a heart, and a clean, fast scene pays a bonus.
import { SCENES, W, H } from './paint.js';
import { sfx, setSound, soundOn } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.has('shot');
const S = 2; // canvas backing scale: scene space 600x360 -> 1200x720
const state = {
  level: 0, found: new Set(), score: 0, combo: 0, bestCombo: 0,
  hearts: 5, hints: 3, seconds: 0, playing: false, paused: false,
  done: new Set(), totalFound: 0, lens: false, hintIdx: -1, hintUntil: 0,
  reticle: { x: W / 2, y: H / 2, side: 1, show: false },
  ripples: [], confetti: [], shakeUntil: 0, startedAt: 0,
};
try { const d = JSON.parse(localStorage.getItem('twin-lanterns') || '{}'); if (Array.isArray(d.done)) state.done = new Set(d.done); state.best = d.best || 0; } catch { state.best = 0; }

function save() { try { localStorage.setItem('twin-lanterns', JSON.stringify({ done: [...state.done], best: Math.max(state.best || 0, state.score) })); } catch { /* private mode */ } }
const scene = () => SCENES[state.level];
const remaining = () => scene().diffs.length - state.found.size;
const fmt = (s) => `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;

function paintScenes() {
  for (const [id, variant] of [['sceneL', new Set()], ['sceneR', new Set(scene().diffs.map((_, i) => i))]]) {
    const c = $(id).getContext('2d');
    c.setTransform(S, 0, 0, S, 0, 0);
    scene().paint(c, variant);
  }
}
function ring(c, x, y, r, t) {
  const pulse = 1 + Math.sin(t / 260) * 0.045;
  c.save();
  c.strokeStyle = 'rgba(60,30,0,.55)'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r * pulse, 0, 7); c.stroke();
  c.strokeStyle = '#ffd76a'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r * pulse, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.6; c.setLineDash([7, 6]); c.lineDashOffset = -t / 40;
  c.beginPath(); c.arc(x, y, (r - 5) * pulse, 0, 7); c.stroke();
  c.restore();
}
function drawOverlays(t) {
  for (const id of ['overL', 'overR']) {
    const c = $(id).getContext('2d');
    c.setTransform(S, 0, 0, S, 0, 0);
    c.clearRect(0, 0, W, H);
    for (const i of state.found) { const [x, y, r] = scene().diffs[i]; ring(c, x, y, Math.max(19, r * 0.72), t); }
    if (state.hintIdx >= 0 && t < state.hintUntil) {
      const [x, y] = scene().diffs[state.hintIdx];
      const k = ((t / 620) % 1);
      c.strokeStyle = `rgba(94,200,232,${0.95 - k * 0.8})`; c.lineWidth = 4;
      c.beginPath(); c.arc(x, y, 22 + k * 58, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(94,200,232,.95)'; c.lineWidth = 3; c.setLineDash([6, 6]);
      c.beginPath(); c.arc(x, y, 46, 0, 7); c.stroke(); c.setLineDash([]);
    }
    for (const rp of state.ripples) {
      const k = (t - rp.t0) / 620; if (k > 1) continue;
      c.strokeStyle = rp.good ? `rgba(255,215,106,${1 - k})` : `rgba(255,110,140,${1 - k})`;
      c.lineWidth = 4 - k * 2.4; c.beginPath(); c.arc(rp.x, rp.y, 8 + k * 44, 0, 7); c.stroke();
      if (!rp.good) { c.lineWidth = 4; const d = 9; c.beginPath(); c.moveTo(rp.x - d, rp.y - d); c.lineTo(rp.x + d, rp.y + d); c.moveTo(rp.x + d, rp.y - d); c.lineTo(rp.x - d, rp.y + d); c.stroke(); }
    }
    if (state.reticle.show && ((id === 'overR') === (state.reticle.side === 1))) {
      const { x, y } = state.reticle;
      c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 17, 0, 7); c.stroke();
      c.strokeStyle = '#ffd76a'; c.lineWidth = 2;
      for (const [dx, dy] of [[-26, 0], [26, 0], [0, -26], [0, 26]]) { c.beginPath(); c.moveTo(x + dx * 0.68, y + dy * 0.68); c.lineTo(x + dx, y + dy); c.stroke(); }
      c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill();
    }
    for (const p of state.confetti) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-4, -2.4, 8, 4.8); c.restore();
    }
  }
  state.ripples = state.ripples.filter((r) => t - r.t0 < 700);
}
function loop(t) {
  if (state.confetti.length) {
    for (const p of state.confetti) { p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.rot += p.vr; }
    state.confetti = state.confetti.filter((p) => p.y < H + 24);
  }
  drawOverlays(t);
  requestAnimationFrame(loop);
}
function hud(msg) {
  $('sceneTitle').textContent = `${state.level + 1}. ${scene().title}`;
  $('sceneSub').textContent = scene().sub;
  $('remain').textContent = remaining();
  $('score').textContent = state.score;
  $('time').textContent = fmt(state.seconds);
  $('hints').textContent = state.hints;
  $('hintBtn').disabled = state.hints <= 0 || !state.playing;
  $('dots').innerHTML = scene().diffs.map((_, i) => `<span class="dot${state.found.has(i) ? ' on' : ''}"></span>`).join('');
  $('hearts').innerHTML = Array.from({ length: 5 }, (_, i) => `<span class="${i < state.hearts ? '' : 'lost'}">♥</span>`).join('');
  $('levels').innerHTML = SCENES.map((s, i) =>
    `<button data-lv="${i}" class="${i === state.level ? 'cur' : state.done.has(i) ? 'done' : ''}" title="${s.title}">${state.done.has(i) && i !== state.level ? '✓' : i + 1}</button>`).join('');
  for (const b of $('levels').children) b.onclick = () => { sfx.click(); startLevel(+b.dataset.lv); };
  if (msg !== undefined) $('msg').innerHTML = msg;
}
function startLevel(i, keepScore = true) {
  state.level = i; state.found = new Set(); state.combo = 0; state.hearts = 5;
  state.hints = 3; state.seconds = 0; state.playing = true; state.paused = false;
  state.hintIdx = -1; state.ripples = []; state.confetti = [];
  if (!keepScore) { state.score = 0; state.totalFound = 0; }
  hideCard(); paintScenes();
  hud(`Find <b>${scene().diffs.length} differences</b> — click either picture.`);
}
function guess(x, y) {
  if (!state.playing || state.paused) return;
  let best = -1, bestD = 1e9;
  scene().diffs.forEach(([dx, dy, r], i) => {
    if (state.found.has(i)) return;
    const d = Math.hypot(x - dx, y - dy);
    if (d < Math.max(30, r) && d < bestD) { bestD = d; best = i; }
  });
  const t = performance.now();
  if (best >= 0) {
    state.found.add(best); state.totalFound++; state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const pts = 100 + (state.combo - 1) * 25;
    state.score += pts;
    const [dx, dy] = scene().diffs[best];
    state.ripples.push({ x: dx, y: dy, t0: t, good: true });
    sfx.found(state.combo);
    if (remaining() === 0) return finishLevel();
    hud(`<b>+${pts}</b> ${scene().diffs[best][3]}. <b>${remaining()} left.</b>${state.combo > 2 ? ` Combo ×${state.combo}!` : ''}`);
  } else {
    // Clicking an already-found ring is forgiven; anywhere else costs a heart.
    if (scene().diffs.some(([dx, dy, r], i) => state.found.has(i) && Math.hypot(x - dx, y - dy) < Math.max(30, r))) {
      hud('Already ringed — <b>' + remaining() + ' left.</b>'); return;
    }
    state.hearts--; state.combo = 0; state.score = Math.max(0, state.score - 40);
    state.ripples.push({ x, y, t0: t, good: false });
    sfx.wrong();
    document.body.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 220 });
    if (state.hearts <= 0) return failLevel();
    hud(`Not there. <b>${state.hearts} ${state.hearts === 1 ? 'heart' : 'hearts'} left</b>, ${remaining()} differences to find.`);
  }
}
function burst() {
  const cols = ['#ffd76a', '#ff8fb3', '#5ec8e8', '#8fe3a0', '#c39af0'];
  for (let i = 0; i < 90; i++) state.confetti.push({
    x: W / 2 + (Math.random() - 0.5) * 260, y: 90 + Math.random() * 60,
    vx: (Math.random() - 0.5) * 5.4, vy: -1 - Math.random() * 3.4,
    rot: Math.random() * 7, vr: (Math.random() - 0.5) * 0.3, col: cols[i % cols.length],
  });
}
function finishLevel() {
  state.playing = false; state.done.add(state.level);
  const bonus = Math.max(0, 300 - state.seconds * 2) + state.hearts * 40 + state.hints * 30;
  state.score += bonus; save(); burst(); sfx.level(); hud();
  const last = state.level === SCENES.length - 1;
  const list = scene().diffs.map((d) => `<div><b>✦</b> ${d[3]}</div>`).join('');
  if (last && state.done.size === SCENES.length) {
    sfx.win();
    showCard(`<h2>🏮 The voyage is complete</h2>
      <p>All six twin pictures solved. Final score <b>${state.score}</b>${state.best ? ` · best ${Math.max(state.best, state.score)}` : ''} · best combo ×${state.bestCombo}.</p>
      <div class="foundList">${list}</div>
      <div class="row"><button class="primary" id="againBtn">Play the voyage again</button></div>`);
    $('againBtn').onclick = () => { state.done.clear(); save(); startLevel(0, false); };
  } else {
    showCard(`<h2>✦ ${scene().title} solved</h2>
      <p>Every difference ringed in ${fmt(state.seconds)}. Time &amp; hearts bonus <b>+${bonus}</b> · score <b>${state.score}</b>.</p>
      <div class="foundList">${list}</div>
      <div class="row"><button id="replayBtn">Replay scene</button>
      <button class="primary" id="nextBtn">${last ? 'Back to the market →' : 'Next scene →'}</button></div>`);
    $('replayBtn').onclick = () => startLevel(state.level);
    $('nextBtn').onclick = () => startLevel((state.level + 1) % SCENES.length);
  }
}
function failLevel() {
  state.playing = false; sfx.lose(); hud();
  showCard(`<h2>The lanterns dim…</h2>
    <p>Five misses in <b>${scene().title}</b>, with ${remaining()} differences still hiding. The twin keeps its secrets — this time.</p>
    <div class="row"><button class="primary" id="retryBtn">Try the scene again</button>
    <button id="skipBtn">Choose another scene</button></div>`);
  $('retryBtn').onclick = () => startLevel(state.level);
  $('skipBtn').onclick = () => { hideCard(); hud('Pick a scene below, or press <b>R</b> to retry this one.'); state.playing = true; state.hearts = 5; hud(); };
}
function showCard(html) { $('card').innerHTML = html; $('overlay').classList.add('show'); }
function hideCard() { $('overlay').classList.remove('show'); }
function useHint() {
  if (!state.playing || state.paused || state.hints <= 0) return;
  const left = scene().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!left.length) return;
  state.hints--; state.hintIdx = left[(Math.random() * left.length) | 0];
  state.hintUntil = performance.now() + 2600; state.combo = 0;
  sfx.hint(); hud(`A lantern glows near something… <b>${remaining()} left.</b>`);
}
function togglePause(force) {
  if (!state.playing && force !== true) return;
  state.paused = force !== undefined ? force : !state.paused;
  $('pauseBtn').textContent = state.paused ? 'Resume' : 'Pause';
  if (state.paused) showCard(`<h2>Paused</h2><p>${scene().title} — ${remaining()} differences remain, score ${state.score}.</p>
    <p class="small">Click either picture, or steer with <kbd>←↑↓→</kbd> and press <kbd>Enter</kbd>. <kbd>H</kbd> hint · <kbd>M</kbd> lens · <kbd>R</kbd> restart · <kbd>1–6</kbd> scenes.</p>
    <div class="row"><button class="primary" id="resumeBtn">Resume</button><button id="restartBtn">Restart scene</button></div>`);
  else hideCard();
  const r = $('resumeBtn'); if (r) r.onclick = () => togglePause(false);
  const rs = $('restartBtn'); if (rs) rs.onclick = () => { togglePause(false); startLevel(state.level); };
}
function intro() {
  state.playing = false; paintScenes(); hud();
  showCard(`<h2>🏮 Twin Lanterns</h2>
    <p>Six places, each painted twice — but the twin picture hides <b>seven quiet changes</b>:
    a cat that slipped away, a moon that filled in, a chest that closed.</p>
    <p>Click either picture to ring a difference on both. The counter always tells you
    how many remain. Five misses dim the lanterns; hints and a magnifier lens are yours to spend.</p>
    <p class="small">Mouse or touch · <kbd>←↑↓→</kbd> + <kbd>Enter</kbd> · <kbd>H</kbd> hint · <kbd>M</kbd> lens · <kbd>P</kbd> pause</p>
    <div class="row"><button class="primary" id="startBtn">Light the lanterns →</button></div>`);
  $('startBtn').onclick = () => { sfx.click(); startLevel(0, false); };
}
// pointer + lens
function boardPos(e, board) {
  const r = board.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H, r };
}
for (const [over, board, side] of [['overL', 'boardL', 0], ['overR', 'boardR', 1]]) {
  const el = $(over);
  el.addEventListener('pointerdown', (e) => { const p = boardPos(e, $(board)); state.reticle = { x: p.x, y: p.y, side, show: false }; guess(p.x, p.y); });
  el.addEventListener('pointermove', (e) => {
    if (!state.lens) return;
    const p = boardPos(e, $(board)), lens = $('lens');
    lens.style.display = 'block';
    lens.style.left = `${e.clientX - 85}px`; lens.style.top = `${e.clientY - 85}px`; lens.style.position = 'fixed';
    const c = $('lensCanvas').getContext('2d');
    c.clearRect(0, 0, 340, 340);
    const src = $(side ? 'sceneR' : 'sceneL');
    const zoom = 2.1, span = 340 / zoom;
    c.drawImage(src, p.x * S - span, p.y * S - span, span * 2, span * 2, 0, 0, 340, 340);
    c.strokeStyle = 'rgba(255,215,106,.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(158, 170); c.lineTo(182, 170); c.moveTo(170, 158); c.lineTo(170, 182); c.stroke();
  });
  el.addEventListener('pointerleave', () => { $('lens').style.display = 'none'; });
}
$('hintBtn').onclick = useHint;
$('lensBtn').onclick = () => { state.lens = !state.lens; $('lensBtn').textContent = state.lens ? 'Lens on' : 'Lens'; if (!state.lens) $('lens').style.display = 'none'; sfx.click(); };
$('pauseBtn').onclick = () => togglePause();
$('soundBtn').onclick = () => { setSound(!soundOn()); $('soundBtn').textContent = soundOn() ? 'Sound' : 'Muted'; if (soundOn()) sfx.click(); };
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault();
  if (k.startsWith('arrow')) {
    state.reticle.show = true;
    const step = e.shiftKey ? 26 : 11;
    if (k === 'arrowleft') state.reticle.x -= step;
    if (k === 'arrowright') state.reticle.x += step;
    if (k === 'arrowup') state.reticle.y -= step;
    if (k === 'arrowdown') state.reticle.y += step;
    state.reticle.x = Math.max(8, Math.min(W - 8, state.reticle.x));
    state.reticle.y = Math.max(8, Math.min(H - 8, state.reticle.y));
  }
  else if (k === 'enter' || k === ' ') { if (state.playing) guess(state.reticle.x, state.reticle.y); }
  else if (k === 'tab') { e.preventDefault(); state.reticle.side ^= 1; state.reticle.show = true; }
  else if (k === 'h') useHint();
  else if (k === 'm') $('lensBtn').click();
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'r') startLevel(state.level);
  else if (k >= '1' && k <= '6') startLevel(+k - 1);
});
setInterval(() => { if (state.playing && !state.paused && !SHOT) { state.seconds++; $('time').textContent = fmt(state.seconds); } }, 1000);

if (SHOT) {
  // Deterministic screenshot state: a scene mid-hunt, some ringed, several left.
  const lv = Math.min(SCENES.length - 1, Math.max(0, +(params.get('level') || 0)));
  const foundParam = params.get('found') || '3';
  const foundList = foundParam.includes(',')
    ? foundParam.split(',').map(Number).filter((i) => i >= 0 && i < 7)
    : Array.from({ length: Math.min(6, Math.max(0, +foundParam)) }, (_, i) => i);
  const foundN = foundList.length;
  state.level = lv; state.playing = true; state.paused = false;
  state.found = new Set(foundList);
  state.score = +(params.get('score') || 425); state.seconds = +(params.get('time') || 74);
  state.hearts = +(params.get('hearts') || 4); state.hints = 2;
  state.done = new Set(Array.from({ length: lv }, (_, i) => i));
  paintScenes();
  hud(`<b>+150</b> ${scene().diffs[foundList[foundN - 1]][3]}. <b>${remaining()} left.</b> Combo ×${foundN}!`);
} else intro();
requestAnimationFrame(loop);
