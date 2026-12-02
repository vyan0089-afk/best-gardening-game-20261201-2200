// Kebun Senja v2 — semua gambar di kanvas 1280x800: langit senja per musim,
// bedeng, tanaman per tahap, tukang kebun berkaling, panel pasar, HUD, kalender.
// Tidak ada aset luar: semua digambar dari bentuk dan warna.

import {
  ACHIEVEMENTS, BEDS_EXTRA, BEDS_START, CAN_LEVELS, CROPS, DAYS_TOTAL,
  ENERGY_PER_DAY, EXPANSION_COST, LAYOUT, MOISTURE_MAX, SEASONS, TARGET_COINS,
  cropById, seasonOf,
} from './config.js';
import { isMature } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

const COLS = 6;
const BED_W = LAYOUT.beds.bedW;
const BED_H = LAYOUT.beds.bedH;
const GAP_X = LAYOUT.beds.gapX;
const GAP_Y = LAYOUT.beds.gapY;

export function bedRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: LAYOUT.beds.x + col * (BED_W + GAP_X),
    y: LAYOUT.beds.y + row * (BED_H + GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function seedButtonRect(i) {
  const w = 116;
  const h = 64;
  return { x: 158 + i * (w + 6), y: LAYOUT.bottom.y + 24, w, h };
}

export const TOOLS = ['plant', 'water', 'harvest', 'compost'];
export const TOOL_NAMES = { plant: '🌱 Tanam', water: '💧 Siram', harvest: '🧺 Panen', compost: '🍂 Kompos' };

export function toolButtonRect(i) {
  return { x: 24, y: LAYOUT.bottom.y + 24 + i * 24, w: 126, h: 20 };
}

export function actionRect(id) {
  if (id === 'endDay') return { x: 1100, y: LAYOUT.bottom.y + 24, w: 156, h: 64 };
  if (id === 'sellAll') return { x: 1100, y: LAYOUT.bottom.y + 92, w: 156, h: 32 };
  if (id === 'start') return { x: 490, y: 470, w: 300, h: 72 };
  if (id === 'restart') return { x: 230, y: 470, w: 300, h: 72 };
  return { x: 0, y: 0, w: 0, h: 0 };
}

export function orderRect(i) {
  return { x: LAYOUT.panel.x + 12, y: LAYOUT.panel.y + 32 + i * 62, w: LAYOUT.panel.w - 24, h: 56 };
}

export function shopRect(id) {
  if (id === 'can') return { x: LAYOUT.panel.x + 12, y: LAYOUT.panel.y + 432, w: 232, h: 44 };
  if (id === 'expansion') return { x: LAYOUT.panel.x + 252, y: LAYOUT.panel.y + 432, w: 232, h: 44 };
  return { x: 0, y: 0, w: 0, h: 0 };
}

export function harvestRect(i) {
  return { x: LAYOUT.panel.x + 12 + (i % 4) * 121, y: LAYOUT.panel.y + 294, w: 115, h: 48 };
}

// ---- util gambar ----

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function lerpColor(a, b, t) {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// ---- langit ----

function drawSky(ctx, season, t, weather) {
  const s = SEASONS[season];
  const g = ctx.createLinearGradient(0, 0, 0, 180);
  g.addColorStop(0, s.skyTop);
  g.addColorStop(0.55, s.skyMid);
  g.addColorStop(1, s.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 180);
  // Matahari rendah (identitas senja).
  const sunX = 1050;
  const sunY = 92;
  ctx.fillStyle = s.sun;
  circle(ctx, sunX, sunY, 34);
  ctx.strokeStyle = 'rgba(255,243,176,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + t * 0.05;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 42, sunY + Math.sin(a) * 42);
    ctx.lineTo(sunX + Math.cos(a) * 56, sunY + Math.sin(a) * 56);
    ctx.stroke();
  }
  // Awan bergerak pelan.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const clouds = [[180, 40, 1], [520, 70, 0.7], [820, 34, 0.9], [240, 96, 0.6], [680, 100, 0.5]];
  for (const [cx, cy, sc] of clouds) {
    const x = ((cx + t * 6 * sc) % 1400) - 60;
    ellipse(ctx, x, cy, 46 * sc, 13 * sc);
    ellipse(ctx, x + 26 * sc, cy + 4, 34 * sc, 11 * sc);
    ellipse(ctx, x - 28 * sc, cy + 5, 30 * sc, 10 * sc);
  }
  // Bukit jauh.
  ctx.fillStyle = s.hill;
  ctx.beginPath();
  ctx.moveTo(0, 180);
  ctx.quadraticCurveTo(200, 118, 420, 168);
  ctx.quadraticCurveTo(640, 205, 860, 150);
  ctx.quadraticCurveTo(1080, 105, 1280, 165);
  ctx.lineTo(1280, 180);
  ctx.closePath();
  ctx.fill();
  // Burung.
  ctx.strokeStyle = 'rgba(60,40,60,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const bx = ((300 + i * 170 + t * 12) % 1350) - 40;
    const by = 52 + i * 18 + Math.sin(t * 2 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by);
    ctx.quadraticCurveTo(bx, by - 6, bx + 8, by);
    ctx.stroke();
  }
  // Hujan.
  if (weather === 'hujan') {
    ctx.strokeStyle = 'rgba(200,220,255,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 60; i += 1) {
      const rx = (i * 53 + 31) % 1280;
      const ry = (i * 97 + t * 420) % 200;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 16);
      ctx.stroke();
    }
  }
}

// ---- HUD + kalender ----

function drawHud(ctx, s, best) {
  ctx.fillStyle = 'rgba(43,24,48,0.88)';
  ctx.fillRect(0, 0, 1280, 56);
  text(ctx, 'KEBUN SENJA', 24, 38, 28, '#ffd98a', 'left', true);
  text(ctx, 'Taman Pasar Musim', 238, 38, 15, '#f5c6d6');
  text(ctx, `Koin ${s.coins}`, 470, 38, 22, '#ffe066', 'left', true);
  text(ctx, `Energi ${s.energy}/${ENERGY_PER_DAY}`, 600, 38, 20, '#a8e6a1');
  text(ctx, `Hari ${s.day}/21`, 760, 38, 20, '#ffffff');
  const season = SEASONS[seasonOf(s.day)];
  text(ctx, `${season.name} • ${s.weather}`, 880, 38, 20, '#ffd6e8');
  // Progress ke target.
  const pw = 150;
  const px = 1106;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  rr(ctx, px, 20, pw, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd233';
  rr(ctx, px, 20, Math.min(pw, (pw * s.coins) / TARGET_COINS), 16, 8);
  ctx.fill();
  text(ctx, `${s.coins}/${TARGET_COINS}`, px + pw / 2, 33, 12, '#2b1830', 'center', true);
}

function drawCalendar(ctx, s) {
  const c = LAYOUT.calendar;
  const cw = c.w / DAYS_TOTAL;
  for (let d = 1; d <= DAYS_TOTAL; d += 1) {
    const x = c.x + (d - 1) * cw;
    const season = seasonOf(d);
    ctx.fillStyle = season === 0 ? '#8fbf6f' : season === 1 ? '#e8963c' : '#6f8fbf';
    if (d === s.day) ctx.fillStyle = '#ffd233';
    rr(ctx, x + 1, c.y, cw - 2, c.h, 5);
    ctx.fill();
    text(ctx, String(d), x + cw / 2, c.y + 24, 13, d === s.day ? '#2b1830' : '#ffffff', 'center', d === s.day);
    if (d === DAYS_TOTAL) text(ctx, '★', x + cw / 2, c.y + 12, 10, '#2b1830', 'center', true);
  }
  // Nama musim sudah ada di HUD ("Semi • cerah") — tidak ditulis lagi di sini
  // supaya tidak menabrak bar HUD.
}

// ---- tanaman ----

function drawLeaves(ctx, x, y, size, color, sway) {
  ctx.fillStyle = color;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ellipse(ctx, -size * 0.45, -size * 0.2, size * 0.5, size * 0.22);
  ellipse(ctx, size * 0.45, -size * 0.2, size * 0.5, size * 0.22);
  ellipse(ctx, 0, -size * 0.45, size * 0.28, size * 0.5);
  ctx.restore();
}

function drawPlant(ctx, crop, growth, x, y, size, t, mature) {
  const stage = mature ? 3 : Math.min(3, Math.floor((growth / crop.days) * 4));
  const sway = Math.sin(t * 1.6 + x * 0.05) * 0.06;
  const soilY = y;
  ctx.strokeStyle = '#2f7d33';
  ctx.lineWidth = 3;
  if (stage === 0) {
    // Kecambah: dua daun kecil.
    ctx.strokeStyle = '#3f9e4d';
    ctx.beginPath();
    ctx.moveTo(x, soilY);
    ctx.lineTo(x, soilY - size * 0.35);
    ctx.stroke();
    drawLeaves(ctx, x, soilY - size * 0.35, size * 0.45, crop.leaf, sway);
    return;
  }
  // Batang.
  const stemH = size * (0.5 + stage * 0.3);
  ctx.beginPath();
  ctx.moveTo(x, soilY);
  ctx.quadraticCurveTo(x + sway * 20, soilY - stemH * 0.6, x + sway * 30, soilY - stemH);
  ctx.stroke();
  drawLeaves(ctx, x, soilY - stemH * 0.55, size * 0.7, crop.leaf, sway);
  if (stage === 1) return;
  if (stage === 2) {
    // Kuncup / bunga muda.
    ctx.fillStyle = crop.fruit;
    ctx.globalAlpha = 0.85;
    circle(ctx, x + sway * 30, soilY - stemH - 4, size * 0.14);
    circle(ctx, x + sway * 30 - size * 0.2, soilY - stemH + 2, size * 0.1);
    ctx.globalAlpha = 1;
    return;
  }
  // Berbuah / matang.
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'wortel') {
    ctx.fillStyle = '#ff8c2f';
    ctx.beginPath();
    ctx.moveTo(x - 9, soilY - 2);
    ctx.lineTo(x + 9, soilY - 2);
    ctx.lineTo(x, soilY + 8);
    ctx.closePath();
    ctx.fill();
    drawLeaves(ctx, x, soilY - stemH * 0.7, size * 0.8, crop.leaf, sway);
  } else if (crop.id === 'bunga') {
    const fx = x + sway * 30;
    const fy = soilY - stemH - 6;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, fx + Math.cos(a) * size * 0.32, fy + Math.sin(a) * size * 0.32, size * 0.2, size * 0.11);
    }
    ctx.fillStyle = '#6b4226';
    circle(ctx, fx, fy, size * 0.2);
  } else if (crop.id === 'labu') {
    ellipse(ctx, x, soilY - 10, size * 0.42, size * 0.34);
    ctx.strokeStyle = '#e05e00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, soilY - 10, size * 0.22, size * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#2f7d33';
    ctx.beginPath();
    ctx.moveTo(x, soilY - 22);
    ctx.quadraticCurveTo(x + 4, soilY - 30, x + 10, soilY - 28);
    ctx.stroke();
  } else if (crop.id === 'bayam') {
    drawLeaves(ctx, x, soilY - stemH * 0.6, size * 1.05, crop.leaf, sway);
    drawLeaves(ctx, x, soilY - stemH * 0.35, size * 0.85, '#7ed957', -sway);
  } else if (crop.id === 'stroberi') {
    drawLeaves(ctx, x, soilY - stemH * 0.5, size * 0.8, crop.leaf, sway);
    circle(ctx, x - 10, soilY - 12, 6);
    circle(ctx, x + 9, soilY - 8, 6);
    circle(ctx, x, soilY - 18, 5);
    ctx.fillStyle = '#ffffff';
    circle(ctx, x - 11, soilY - 13, 1.5);
    circle(ctx, x + 8, soilY - 9, 1.5);
  } else if (crop.id === 'terong') {
    ellipse(ctx, x - 8, soilY - 14, 7, 11);
    ellipse(ctx, x + 8, soilY - 10, 7, 11);
    ctx.fillStyle = '#9b6dd6';
    ellipse(ctx, x, soilY - 20, 7, 10);
  } else if (crop.id === 'tomat') {
    circle(ctx, x - 11, soilY - 12, 7);
    circle(ctx, x + 10, soilY - 16, 7);
    circle(ctx, x, soilY - 24, 6);
  } else if (crop.id === 'cabai') {
    ctx.fillStyle = '#d32f2f';
    ctx.save();
    ctx.translate(x - 10, soilY - 14);
    ctx.rotate(-0.5);
    ellipse(ctx, 0, 0, 4, 11);
    ctx.restore();
    ctx.save();
    ctx.translate(x + 9, soilY - 12);
    ctx.rotate(0.5);
    ellipse(ctx, 0, 0, 4, 11);
    ctx.restore();
  }
  if (mature) {
    // Kilau emas tanaman matang.
    ctx.strokeStyle = 'rgba(255,210,51,0.9)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const a = t * 2 + (i * Math.PI) / 2;
      const sx = x + Math.cos(a) * (size * 0.55);
      const sy = soilY - size * 0.5 + Math.sin(a) * (size * 0.4);
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy);
      ctx.lineTo(sx + 4, sy);
      ctx.moveTo(sx, sy - 4);
      ctx.lineTo(sx, sy + 4);
      ctx.stroke();
    }
  }
}

function drawPest(ctx, pest, x, y, t) {
  const wob = Math.sin(t * 4 + x) * 3;
  if (pest === 'ulat') {
    ctx.fillStyle = '#7ed957';
    circle(ctx, x - 10 + wob, y, 7);
    circle(ctx, x + wob, y - 2, 8);
    circle(ctx, x + 10 + wob, y, 7);
    ctx.fillStyle = '#1b1b1b';
    circle(ctx, x + 12 + wob, y - 4, 1.8);
    circle(ctx, x + 12 + wob, y + 1, 1.8);
  } else {
    ctx.fillStyle = '#c9a06a';
    ellipse(ctx, x, y - 4, 11, 9);
    ctx.strokeStyle = '#8a6a3f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 4, 5, 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#d8c9a8';
    ellipse(ctx, x + 10, y + 2, 8, 4);
  }
}

// ---- bedeng ----

function drawBeds(ctx, s, t, selectedBed) {
  const n = s.expansion ? BEDS_START + BEDS_EXTRA : BEDS_START;
  for (let i = 0; i < BEDS_START + BEDS_EXTRA; i += 1) {
    const r = bedRect(i);
    const bed = s.beds[i];
    const locked = i >= n;
    // Kayu bedeng.
    ctx.fillStyle = locked ? '#4a3a2c' : '#7a5230';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    // Tanah: makin basah makin gelap.
    const soilColor = lerpColor('#c08d5a', '#6e4a2c', bed.moisture / 3);
    ctx.fillStyle = locked ? '#3a2c1e' : soilColor;
    rr(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 8);
    ctx.fill();
    if (locked) {
      ctx.fillStyle = '#ffd233';
      text(ctx, '🔒', r.x + r.w / 2, r.y + r.h / 2 + 4, 26, '#ffd233', 'center');
      text(ctx, '150 koin', r.x + r.w / 2, r.y + r.h - 14, 13, '#ffffff', 'center', true);
      continue;
    }
    // Garis tanam.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let gy = 0; gy < 3; gy += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + 34 + gy * 34);
      ctx.lineTo(r.x + r.w - 10, r.y + 34 + gy * 34);
      ctx.stroke();
    }
    if (bed.crop) {
      const crop = cropById(bed.crop);
      drawPlant(ctx, crop, bed.growth, r.x + r.w / 2, r.y + r.h - 26, 34, t, isMature(bed));
      if (isMature(bed)) {
        ctx.fillStyle = '#ffd233';
        rr(ctx, r.x + r.w / 2 - 34, r.y + 6, 68, 20, 10);
        ctx.fill();
        text(ctx, 'PANEN!', r.x + r.w / 2, r.y + 21, 13, '#2b1830', 'center', true);
      }
    } else {
      text(ctx, '+', r.x + r.w / 2, r.y + r.h / 2 + 8, 30, 'rgba(255,255,255,0.5)', 'center');
    }
    if (bed.pest) drawPest(ctx, bed.pest, r.x + r.w - 22, r.y + r.h - 34, t);
    // Indikator kelembapan (tetes) + kesuburan (daun).
    for (let m = 0; m < MOISTURE_MAX; m += 1) {
      ctx.fillStyle = m < bed.moisture ? '#5db8ff' : 'rgba(255,255,255,0.3)';
      circle(ctx, r.x + 14 + m * 11, r.y + r.h - 12, 4);
    }
    for (let f = 0; f < 2; f += 1) {
      ctx.fillStyle = f < bed.fertility ? '#7ed957' : 'rgba(255,255,255,0.25)';
      ellipse(ctx, r.x + r.w - 16 - f * 12, r.y + r.h - 12, 5, 3);
    }
    if (selectedBed === i) {
      ctx.strokeStyle = '#ffd233';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
      ctx.stroke();
    }
  }
}

// ---- tukang kebun + jalur ----

function drawPath(ctx, s, t) {
  const p = LAYOUT.path;
  ctx.fillStyle = '#a9804e';
  rr(ctx, p.x, p.y, p.w, p.h, 10);
  ctx.fill();
  ctx.fillStyle = '#8a6a3f';
  for (let i = 0; i < 8; i += 1) {
    ellipse(ctx, p.x + 160 + i * 68, p.y + p.h - 8, 14, 5);
  }
  // Lampion.
  for (let i = 0; i < 3; i += 1) {
    const lx = p.x + 200 + i * 180;
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, p.y);
    ctx.lineTo(lx, p.y + 14);
    ctx.stroke();
    ctx.fillStyle = '#ff9d5c';
    ellipse(ctx, lx, p.y + 26, 10, 13);
    ctx.fillStyle = 'rgba(255,210,100,0.5)';
    ellipse(ctx, lx, p.y + 26, 18, 20);
  }
  // Kunang-kunang.
  for (let i = 0; i < 8; i += 1) {
    const fx = p.x + 150 + ((i * 173 + Math.sin(t * 0.7 + i * 2) * 30) % 540);
    const fy = p.y + 12 + ((i * 47 + Math.cos(t * 0.9 + i) * 12) % 50);
    ctx.fillStyle = `rgba(255,240,150,${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i * 1.7))})`;
    circle(ctx, fx, fy, 2.5);
  }
  drawGardener(ctx, p.x + 62, p.y + p.h - 6, t, s.canLevel);
}

function drawGardener(ctx, x, y, t, canLevel) {
  const bob = Math.sin(t * 2) * 2;
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, x, y, 34, 7);
  // Kaki.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 14, y - 22, 10, 20);
  ctx.fillRect(x + 4, y - 22, 10, 20);
  // Badan (kemeja kotak-kotak senja).
  ctx.fillStyle = '#c65d3b';
  rr(ctx, x - 20, y - 58 + bob, 40, 38, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x - 20, y - 44 + bob, 40, 5);
  ctx.fillRect(x - 20, y - 32 + bob, 40, 5);
  // Lengan ke kaleng.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 50 + bob);
  ctx.lineTo(x + 34, y - 34 + bob);
  ctx.stroke();
  // Kepala + topi jerami.
  ctx.fillStyle = '#e8b88a';
  circle(ctx, x, y - 66 + bob, 13);
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x, y - 74 + bob, 24, 6);
  ellipse(ctx, x, y - 78 + bob, 13, 7);
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(x - 13, y - 80 + bob, 26, 3);
  // Kaleng penyiram di tangan.
  const canX = x + 44;
  const canY = y - 34 + bob;
  ctx.fillStyle = canLevel === 2 ? '#c0c8d8' : canLevel === 1 ? '#d08a4a' : '#7a9a5b';
  rr(ctx, canX - 12, canY - 10, 24, 20, 4);
  ctx.fill();
  ctx.strokeStyle = '#5a5a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(canX + 12, canY - 6);
  ctx.lineTo(canX + 26, canY - 16);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(canX - 12, canY - 8);
  ctx.quadraticCurveTo(canX - 22, canY - 16, canX - 16, canY - 20);
  ctx.stroke();
  // Tetes air dari kaleng.
  ctx.fillStyle = '#5db8ff';
  for (let i = 0; i < 3; i += 1) {
    const dy = ((t * 60 + i * 14) % 34);
    circle(ctx, canX + 28, canY - 14 + dy, 2.5);
  }
  text(ctx, CAN_LEVELS[canLevel].name, x, y + 16, 11, '#ffffff', 'center', true);
}

// ---- panel kanan: pasar, harga, panen, toko, pencapaian ----

function drawPanel(ctx, s, t, ui) {
  const p = LAYOUT.panel;
  ctx.fillStyle = 'rgba(43,24,48,0.82)';
  rr(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  text(ctx, 'PASAR MUSIM — pesanan berdeadline (hadiah 1,5×)', p.x + 12, p.y + 22, 15, '#ffd98a', 'left', true);
  // Pesanan.
  for (let i = 0; i < s.orders.length; i += 1) {
    const o = s.orders[i];
    const r = orderRect(i);
    const crop = cropById(o.crop);
    const have = s.harvest[o.crop] ?? 0;
    const done = have >= o.qty;
    ctx.fillStyle = done ? 'rgba(126,217,87,0.25)' : 'rgba(255,255,255,0.08)';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    circle(ctx, r.x + 22, r.y + 28, 11);
    text(ctx, `${crop.name} ×${o.qty}`, r.x + 42, r.y + 24, 16, '#ffffff', 'left', true);
    text(ctx, `deadline hari ${o.deadline} • punya ${have}`, r.x + 42, r.y + 44, 12, '#e8d5e0');
    text(ctx, done ? '✓ PENUHI' : `+${o.reward}`, r.x + r.w - 12, r.y + 32, 16, done ? '#7ed957' : '#ffd233', 'right', true);
  }
  // Inventaris panen (klik untuk jual per jenis).
  text(ctx, 'PANEN — klik untuk jual', p.x + 12, p.y + 286, 13, '#ffd98a', 'left', true);
  const ids = CROPS.map((c) => c.id).filter((id) => (s.harvest[id] ?? 0) > 0);
  for (let i = 0; i < 4; i += 1) {
    const r = harvestRect(i);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    const id = ids[i];
    if (id) {
      const crop = cropById(id);
      ctx.fillStyle = crop.fruit;
      circle(ctx, r.x + 16, r.y + 24, 9);
      text(ctx, `${crop.name} ×${s.harvest[id]}`, r.x + 30, r.y + 21, 13, '#ffffff', 'left', true);
      text(ctx, `jual ${priceOf(s, id)}/buah`, r.x + 30, r.y + 39, 11, '#ffd233');
    } else {
      text(ctx, '—', r.x + r.w / 2, r.y + 30, 14, 'rgba(255,255,255,0.4)', 'center');
    }
  }
  // Harga hari ini.
  text(ctx, 'HARGA HARI INI  ★ = bonus musim (+50%)', p.x + 12, p.y + 354, 13, '#ffd98a', 'left', true);
  const bonus = SEASONS[seasonOf(s.day)].bonusCrop;
  for (let i = 0; i < CROPS.length; i += 1) {
    const c = CROPS[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = p.x + 12 + col * 242;
    const y = p.y + 366 + row * 16;
    const prev = s.prevPrices[c.id] ?? c.sell;
    const now = s.prices[c.id] ?? c.sell;
    const arrow = now > prev ? '▲' : now < prev ? '▼' : '•';
    const acol = now > prev ? '#7ed957' : now < prev ? '#ff8a7a' : '#aaaaaa';
    ctx.fillStyle = c.fruit;
    circle(ctx, x + 6, y - 4, 5);
    text(ctx, `${c.name}${c.id === bonus ? ' ★' : ''}`, x + 16, y, 12, '#ffffff');
    text(ctx, `${now} ${arrow}`, x + 200, y, 12, acol, 'left', true);
  }
  // Toko.
  const canR = shopRect('can');
  const next = s.canLevel + 1;
  ctx.fillStyle = next < CAN_LEVELS.length ? '#7a5230' : 'rgba(255,255,255,0.12)';
  rr(ctx, canR.x, canR.y, canR.w, canR.h, 8);
  ctx.fill();
  text(ctx, next < CAN_LEVELS.length ? `⬆ ${CAN_LEVELS[next].name} — ${CAN_LEVELS[next].cost} koin` : 'Kaleng Perak ✓ (maks)', canR.x + canR.w / 2, canR.y + 28, 13, '#ffffff', 'center', true);
  const exR = shopRect('expansion');
  ctx.fillStyle = s.expansion ? 'rgba(255,255,255,0.12)' : '#7a5230';
  rr(ctx, exR.x, exR.y, exR.w, exR.h, 8);
  ctx.fill();
  text(ctx, s.expansion ? 'Perluasan ✓ (18 bedeng)' : `⬆ Perluasan +6 bedeng — ${EXPANSION_COST} koin`, exR.x + exR.w / 2, exR.y + 28, 13, '#ffffff', 'center', true);
  // Pencapaian.
  text(ctx, 'PENCAPAIAN', p.x + 12, p.y + 484, 13, '#ffd98a', 'left', true);
  for (let i = 0; i < ACHIEVEMENTS.length; i += 1) {
    const a = ACHIEVEMENTS[i];
    const got = !!s.achievements[a.id];
    const x = p.x + 12 + i * 80;
    const cy = p.y + 508;
    ctx.fillStyle = got ? '#ffd233' : 'rgba(255,255,255,0.15)';
    circle(ctx, x + 34, cy, 12);
    text(ctx, got ? '★' : '☆', x + 34, cy + 4, 12, got ? '#2b1830' : '#888888', 'center', true);
    text(ctx, a.name, x + 34, p.y + 530, 9, got ? '#ffffff' : '#999999', 'center');
  }
}

// ---- bar bawah: benih, alat, aksi ----

function drawBottom(ctx, s, ui) {
  const b = LAYOUT.bottom;
  ctx.fillStyle = 'rgba(43,24,48,0.88)';
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  text(ctx, 'ALAT', 24, b.y + 18, 12, '#ffd98a', 'left', true);
  text(ctx, 'AKSI', 1100, b.y + 18, 12, '#ffd98a');
  // Pesan (toast) di baris label, rata kiri mulai x 158 — tidak lagi menabrak
  // label BENIH (label itu dihapus; tombol benih sudah menjelaskan diri).
  const toast = (s.toast ?? '').length > 120 ? `${(s.toast ?? '').slice(0, 117)}…` : (s.toast ?? '');
  text(ctx, toast, 158, b.y + 18, 12, '#ffffff');
  // Alat.
  for (let i = 0; i < TOOLS.length; i += 1) {
    const r = toolButtonRect(i);
    const active = ui.selectedTool === TOOLS[i];
    ctx.fillStyle = active ? '#ffd233' : 'rgba(255,255,255,0.12)';
    rr(ctx, r.x, r.y, r.w, r.h, 5);
    ctx.fill();
    let label = TOOL_NAMES[TOOLS[i]];
    if (TOOLS[i] === 'compost') label += ` (${s.compost})`;
    text(ctx, label, r.x + r.w / 2, r.y + 14, 12, active ? '#2b1830' : '#ffffff', 'center', true);
  }
  // Benih.
  for (let i = 0; i < CROPS.length; i += 1) {
    const c = CROPS[i];
    const r = seedButtonRect(i);
    const active = ui.selectedTool === 'plant' && ui.selectedSeed === c.id;
    ctx.fillStyle = active ? '#ffd233' : 'rgba(255,255,255,0.10)';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = c.fruit;
    circle(ctx, r.x + 16, r.y + 18, 9);
    text(ctx, c.short, r.x + 30, r.y + 22, 13, active ? '#2b1830' : '#ffffff', 'left', true);
    text(ctx, `${c.seed} koin • ${c.days} hari`, r.x + 12, r.y + 40, 11, active ? '#2b1830' : '#e8d5e0');
    text(ctx, `punya ×${s.seeds[c.id] ?? 0}`, r.x + 12, r.y + 56, 11, active ? '#2b1830' : '#e8d5e0');
  }
  // Aksi.
  const endR = actionRect('endDay');
  ctx.fillStyle = '#ffd233';
  rr(ctx, endR.x, endR.y, endR.w, endR.h, 10);
  ctx.fill();
  text(ctx, 'Akhiri Hari ▶', endR.x + endR.w / 2, endR.y + 28, 16, '#2b1830', 'center', true);
  text(ctx, 'Spasi / Enter', endR.x + endR.w / 2, endR.y + 50, 11, '#2b1830', 'center');
  const sellR = actionRect('sellAll');
  ctx.fillStyle = '#7a5230';
  rr(ctx, sellR.x, sellR.y, sellR.w, sellR.h, 8);
  ctx.fill();
  text(ctx, 'Jual Semua Panen', sellR.x + sellR.w / 2, sellR.y + 21, 13, '#ffffff', 'center', true);
}

// ---- layar judul / akhir / jeda ----

function drawTitle(ctx, s, t, best) {
  ctx.fillStyle = 'rgba(43,24,48,0.45)';
  ctx.fillRect(0, 0, 1280, 800);
  text(ctx, 'KEBUN SENJA', 640, 200, 60, '#ffd98a', 'center', true);
  text(ctx, 'Taman Pasar Musim', 640, 246, 28, '#ffffff', 'center');
  text(ctx, 'Tanam mengikuti pesanan pasar dan bonus musim, di atas tanah yang mengingat air dan kesuburannya.', 640, 296, 17, '#f5e6ee', 'center');
  text(ctx, 'Raih 900 koin sebelum Festival Panen di hari ke-21!', 640, 324, 17, '#ffd233', 'center', true);
  text(ctx, 'Klik benih → klik bedeng kosong untuk menanam • Siram agar tumbuh • Panen saat matang', 640, 372, 15, '#ffffff', 'center');
  text(ctx, 'Penuhi pesanan (hadiah 1,5×) • Jual saat harga naik • Hujan menyiram gratis • Ulat & siput makan tanamanmu', 640, 398, 15, '#ffffff', 'center');
  text(ctx, '1–8 pilih benih • Q/W/E/C alat • Spasi akhiri hari • P jeda • M suara', 640, 424, 14, '#c9b8c4', 'center');
  const r = actionRect('start');
  ctx.fillStyle = '#ffd233';
  rr(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  text(ctx, 'MULAI BERKEBUN', r.x + r.w / 2, r.y + 46, 26, '#2b1830', 'center', true);
  if (best > 0) text(ctx, `Rekor koin: ${best}`, 640, 580, 16, '#ffd98a', 'center');
  text(ctx, 'Klik atau tekan Spasi untuk mulai', 640, 606, 14, '#c9b8c4', 'center');
}

function drawEnd(ctx, s, screen, best) {
  ctx.fillStyle = screen === SCREEN_WIN ? 'rgba(60,40,0,0.6)' : 'rgba(30,10,30,0.65)';
  ctx.fillRect(0, 0, 1280, 800);
  // Teks di tengah kiri (x 380) supaya tidak menabrak panel pasar di kanan.
  const cx = 380;
  if (screen === SCREEN_WIN) {
    text(ctx, '🎉 FESTIVAL PANEN! 🎉', cx, 220, 48, '#ffd233', 'center', true);
    text(ctx, `Kamu meraih ${s.coins} koin — target ${TARGET_COINS} tercapai!`, cx, 280, 22, '#ffffff', 'center');
  } else {
    text(ctx, 'Festival Panen Berakhir', cx, 220, 44, '#ff9d8a', 'center', true);
    text(ctx, `Kamu meraih ${s.coins} koin dari target ${TARGET_COINS}. Kebunmu menunggu musim depan.`, cx, 280, 18, '#ffffff', 'center');
  }
  text(ctx, `Total panen: ${s.stats.harvested} tanaman • Pesanan selesai: ${s.stats.ordersDone} • Koin didapat: ${s.stats.earned}`, cx, 340, 16, '#f5e6ee', 'center');
  const got = Object.keys(s.achievements).length;
  text(ctx, `Pencapaian: ${got}/6`, cx, 372, 18, '#ffd98a', 'center', true);
  text(ctx, `Rekor koin: ${best}`, cx, 404, 18, '#ffffff', 'center');
  const r = actionRect('restart');
  ctx.fillStyle = '#ffd233';
  rr(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  text(ctx, 'MAIN LAGI (R)', r.x + r.w / 2, r.y + 46, 24, '#2b1830', 'center', true);
  text(ctx, 'Klik atau tekan R untuk bermain lagi', cx, 580, 14, '#c9b8c4', 'center');
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,10,25,0.6)';
  ctx.fillRect(0, 0, 1280, 800);
  text(ctx, 'JEDA', 640, 380, 56, '#ffffff', 'center', true);
  text(ctx, 'Tekan P atau Spasi untuk lanjut • M suara • R mulai ulang', 640, 430, 18, '#e8d5e0', 'center');
}

// ---- gambar utama ----

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, screen, best, ui) {
    const t = ui.t;
    ctx.clearRect(0, 0, 1280, 800);
    drawSky(ctx, seasonOf(state.day), t, state.weather);
    drawHud(ctx, state, best);
    drawCalendar(ctx, state);
    drawBeds(ctx, state, t, ui.selectedBed ?? -1);
    drawPath(ctx, state, t);
    drawPanel(ctx, state, t, ui);
    drawBottom(ctx, state, ui);
    if (screen === SCREEN_TITLE) drawTitle(ctx, state, t, best);
    else if (screen === SCREEN_WIN || screen === SCREEN_LOSE) drawEnd(ctx, state, screen, best);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx);
  }
  return { draw };
}

export function priceOf(state, cropId) {
  return state.prices[cropId] ?? cropById(cropId).sell;
}
