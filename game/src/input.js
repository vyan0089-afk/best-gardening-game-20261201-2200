// Kebun Senja — input mouse + keyboard (routing klik ke aksi).
import { CROP_IDS } from './config.js';
import { hitZones } from './render.js';

function inside(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function handleClick(state, x, y, actions) {
  const z = hitZones(state);
  if (state.screen === 'title') {
    if (inside(x, y, z.buttons.start)) actions.startGame();
    else actions.startGame();
    return;
  }
  if (state.screen === 'summary') {
    if (inside(x, y, z.buttons.continue)) actions.continueDay();
    return;
  }
  if (state.screen === 'win' || state.screen === 'lose') {
    if (inside(x, y, z.buttons.restart)) actions.restart();
    return;
  }
  if (state.screen !== 'play' || state.paused) return;

  if (inside(x, y, z.buttons.endDay)) { actions.endDay(); return; }
  if (inside(x, y, z.buttons.pause)) { actions.togglePause(); return; }
  if (inside(x, y, z.buttons.mute)) { actions.toggleMute(); return; }

  // Kartu benih: klik kanan kartu = beli 1, klik lainnya = pilih benih.
  for (const s of z.seeds) {
    if (inside(x, y, s)) {
      if (x > s.x + s.w - 70 && y > s.y + 30) actions.buySeed(s.id);
      else actions.selectTool(s.id);
      return;
    }
  }
  for (const t of z.tools) {
    if (inside(x, y, t)) { actions.selectTool(t.id); return; }
  }
  for (let i = 0; i < z.beds.length; i++) {
    if (inside(x, y, z.beds[i])) { actions.applyTool(i); return; }
  }
}

export function handleKey(state, key, actions) {
  const k = key.toLowerCase();
  if (state.screen === 'title') {
    if (k === ' ' || k === 'enter') actions.startGame();
    return;
  }
  if (state.screen === 'summary') {
    if (k === ' ' || k === 'enter') actions.continueDay();
    return;
  }
  if (state.screen === 'win' || state.screen === 'lose') {
    if (k === 'r') actions.restart();
    return;
  }
  if (state.screen !== 'play') return;
  if (k === 'p' || k === 'escape') { actions.togglePause(); return; }
  if (k === 'm') { actions.toggleMute(); return; }
  if (state.paused) return;
  if (k >= '1' && k <= '6') { actions.selectTool(CROP_IDS[Number(k) - 1]); return; }
  if (k === 'w') { actions.selectTool('water'); return; }
  if (k === 'c') { actions.selectTool('compost'); return; }
  if (k === 'h') { actions.selectTool('hand'); return; }
  if (k === ' ') { actions.endDay(); return; }
}
