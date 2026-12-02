// Kebun Senja v2 — mouse + keyboard. Klik dikembalikan sebagai koordinat logis
// (kanvas 1280x800), tombol sebagai bitmask yang diambil tiap frame.

import { VIEW_W, VIEW_H } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;
export const ACTION_TOOL_PLANT = 16;
export const ACTION_TOOL_WATER = 32;
export const ACTION_TOOL_HARVEST = 64;
export const ACTION_TOOL_COMPOST = 128;
export const ACTION_SEED_BASE = 256; // + (0..7) << 9

export function createInput(canvas) {
  let actions = 0;
  let clicks = [];

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
    return { x, y };
  }

  canvas.addEventListener('click', (event) => {
    clicks.push(toLogical(event));
  });
  canvas.addEventListener('touchstart', (event) => {
    if (event.touches.length > 0) clicks.push(toLogical(event.touches[0]));
    event.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    const k = event.key;
    if (k === ' ' || k === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (k === 'p' || k === 'P') actions |= ACTION_PAUSE;
    else if (k === 'm' || k === 'M') actions |= ACTION_MUTE;
    else if (k === 'r' || k === 'R') actions |= ACTION_RESTART;
    else if (k === 'q' || k === 'Q') actions |= ACTION_TOOL_PLANT;
    else if (k === 'w' || k === 'W') actions |= ACTION_TOOL_WATER;
    else if (k === 'e' || k === 'E') actions |= ACTION_TOOL_HARVEST;
    else if (k === 'c' || k === 'C') actions |= ACTION_TOOL_COMPOST;
    else if (k >= '1' && k <= '8') actions |= ACTION_SEED_BASE << (Number(k) - 1);
  });

  return {
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
    takeClicks() {
      const c = clicks;
      clicks = [];
      return c;
    },
  };
}

export function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
