// Kebun Teras Pagi v3 — main: boot, loop gambar, mode ?shot= / ?autoplay=.
import { W, H } from './config.js';
import { createState, endDay } from './garden.js';
import { drawScene } from './render.js';
import { bindInput } from './input.js';
import { stageShot, runAutoplay } from './shots.js';
import { initAudio, setAudioEnabled, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '7', 10) || 7;

let state = createState(seed);
try {
  state.best = parseInt(window.localStorage.getItem('terasPagiBest') || '0', 10) || 0;
} catch { state.best = 0; }

function saveBest() {
  try {
    window.localStorage.setItem('terasPagiBest', String(state.best));
  } catch { /* storage boleh gagal */ }
}

const hooks = {
  start() {
    initAudio();
    state.screen = 'play';
    state.paused = false;
    sfx('click');
  },
  restart() {
    const keepBest = state.best;
    state = createState(seed);
    state.best = keepBest;
    state.screen = 'play';
    sfx('click');
  },
  onOver(won) {
    state.best = Math.max(state.best, state.coins);
    saveBest();
    sfx(won ? 'win' : 'lose');
  },
  onMute(muted) {
    setAudioEnabled(!muted);
  },
};

bindInput(canvas, state, hooks);

// Pasang ukuran canvas + skala CSS menjaga rasio 1280:800.
function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

const shot = params.get('shot');
const auto = params.get('autoplay');

if (shot) {
  // Mode screenshot: jalankan adegan, gambar SATU frame dengan jam animasi tetap.
  const staged = stageShot(shot, state);
  state = staged.state;
  state.screen = staged.screen;
  state.best = staged.best;
  state.frame = 60;
  state.toast = '';
  state.toastUntil = 0;
  for (const p of state.particles) p.t = 20;
  drawScene(ctx, state, 60);
  window.__shotResult = { ok: true, shot, screen: staged.screen, day: state.day, coins: state.coins, result: staged.result || null };
} else if (auto) {
  // Mode autoplay: mainkan sampai selesai, gambar frame akhir.
  state.screen = 'play';
  const result = runAutoplay(state, auto === 'win' ? 'win' : 'idle');
  state.frame = 60;
  drawScene(ctx, state, 60);
  window.__shotResult = { ok: true, autoplay: auto, ...result };
} else {
  // Mode interaktif.
  let last = performance.now();
  function loop(now) {
    const dt = now - last;
    last = now;
    if (!state.paused && state.screen === 'play') {
      state.frame += 1;
      for (const p of state.particles) p.t += 1;
    }
    drawScene(ctx, state, state.frame);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

window.__game = { get state() { return state; }, seed };
