// Kebun Teras Pagi v3 — input: klik mouse + keyboard.
// Alat: tanam (benih terpilih) / siram / panen / kompos. Klik hama = usir (gratis).
import { CROPS } from './crops.js';
import { bedRect, seedRowRect, toolRects, startRect, againRect } from './render.js';
import { plant, water, harvestBed, applyCompost, removePest, buySeed, upgradeCan, sellAll, endDay } from './garden.js';
import { sfx } from './audio.js';
import { W, H } from './config.js';

function inside(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function bindInput(canvas, state, hooks) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  }

  canvas.addEventListener('click', (e) => {
    const { x, y } = toGame(e);
    handleClick(state, x, y, hooks);
  });

  canvas.addEventListener('mousemove', (e) => {
    const { x, y } = toGame(e);
    state.selectedBed = -1;
    for (let i = 0; i < state.beds.length; i += 1) {
      if (inside(x, y, bedRect(i))) { state.selectedBed = i; break; }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (state.screen === 'title' && (k === 'enter' || k === ' ')) { hooks.start(); return; }
    if (state.screen === 'over' && (k === 'r' || k === 'enter' || k === ' ')) { hooks.restart(); return; }
    if (state.screen !== 'play') return;
    if (k === ' ') { e.preventDefault(); doEndDay(state, hooks); return; }
    if (k === 'p') { state.paused = !state.paused; return; }
    if (k === 'm') { state.muted = !state.muted; hooks.onMute(state.muted); return; }
    if (k === 's') { if (sellAll(state) > 0) sfx('coin'); return; }
    if (k === 'u') { if (upgradeCan(state)) sfx('coin'); else sfx('error'); return; }
    if (k === 'w') { state.tool = 'water'; return; }
    if (k === 'h') { state.tool = 'harvest'; return; }
    if (k === 'k') { state.tool = 'compost'; return; }
    const num = parseInt(k, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= 10) {
      state.selectedSeed = CROPS[num - 1].id;
      state.tool = 'plant';
    }
  });
}

function doEndDay(state, hooks) {
  if (state.paused) return;
  endDay(state);
  sfx('day');
  if (state.screen === 'over') hooks.onOver(state.won);
}

export function handleClick(state, x, y, hooks) {
  if (state.screen === 'title') {
    if (inside(x, y, startRect())) hooks.start();
    return;
  }
  if (state.screen === 'over') {
    if (inside(x, y, againRect())) hooks.restart();
    return;
  }
  if (state.screen !== 'play' || state.paused) return;
  const tr = toolRects();
  // Tombol alat bawah.
  if (inside(x, y, tr.plant)) { state.tool = 'plant'; sfx('click'); return; }
  if (inside(x, y, tr.water)) { state.tool = 'water'; sfx('click'); return; }
  if (inside(x, y, tr.harvest)) { state.tool = 'harvest'; sfx('click'); return; }
  if (inside(x, y, tr.compost)) { state.tool = 'compost'; sfx('click'); return; }
  if (inside(x, y, tr.endDay)) { doEndDay(state, hooks); return; }
  if (inside(x, y, tr.pause)) { state.paused = !state.paused; return; }
  if (inside(x, y, tr.mute)) { state.muted = !state.muted; hooks.onMute(state.muted); return; }
  if (inside(x, y, tr.sell)) { if (sellAll(state) > 0) sfx('coin'); return; }
  if (inside(x, y, tr.upgrade)) { if (upgradeCan(state)) sfx('coin'); else sfx('error'); return; }
  // Baris benih di panel kanan: pilih benih (+ beli 1 bila habis dan koin cukup).
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inside(x, y, seedRowRect(i))) {
      const crop = CROPS[i];
      state.selectedSeed = crop.id;
      state.tool = 'plant';
      if ((state.seeds[crop.id] || 0) <= 0) {
        if (buySeed(state, crop.id, 1)) sfx('coin');
        else sfx('error');
      } else {
        sfx('click');
      }
      return;
    }
  }
  // Bedeng: hama dulu (gratis), lalu alat terpilih.
  for (let i = 0; i < state.beds.length; i += 1) {
    if (!inside(x, y, bedRect(i))) continue;
    const bed = state.beds[i];
    if (bed.pest) { removePest(state, i); sfx('click'); return; }
    if (state.tool === 'plant') {
      if (plant(state, i)) sfx('plant');
      else if ((state.seeds[state.selectedSeed] || 0) <= 0 && buySeed(state, state.selectedSeed, 1) && plant(state, i)) sfx('plant');
      else sfx('error');
    } else if (state.tool === 'water') {
      if (water(state, i)) sfx('water'); else sfx('error');
    } else if (state.tool === 'harvest') {
      if (harvestBed(state, i)) sfx('harvest'); else sfx('error');
    } else if (state.tool === 'compost') {
      if (applyCompost(state, i)) sfx('click'); else sfx('error');
    }
    return;
  }
}
