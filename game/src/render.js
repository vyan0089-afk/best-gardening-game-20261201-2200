// Kebun Teras Pagi v3 — render: semua gambar di canvas 1280x800 (palet pagi:
// langit biru-kabut, teras terakota, HUD krem, matahari emas). Bedeng adalah hero.
import { W, H, COLS, ROWS, LAYOUT, TERRACES, CANS, ENERGY_PER_DAY, seasonForDay } from './config.js';
import { cropById, CROPS, STAGE_NAMES } from './crops.js';
import { bedIndex, bedTerrace, bedCol, bedStage, isReady, hasCompanion, seasonOf, weatherToday } from './garden.js';
import { WEATHER, forecastForDay } from './weather.js';
import { sellPrice } from './economy.js';
import { drawPlant, drawCropIcon } from './plants.js';

const FONT = "'Trebuchet MS', Verdana, sans-serif";

export function bedRect(i) {
  const t = bedTerrace(i), c = bedCol(i);
  return {
    x: LAYOUT.bedsX + c * (LAYOUT.bedW + LAYOUT.bedGapX),
    y: LAYOUT.bedsY + t * (LAYOUT.bedH + LAYOUT.bedGapY),
    w: LAYOUT.bedW, h: LAYOUT.bedH,
  };
}

export function seedRowRect(idx) {
  return { x: LAYOUT.panelX, y: 154 + idx * 20, w: LAYOUT.panelW, h: 20 };
}

export function toolRects() {
  return {
    plant: { x: 250, y: 616, w: 118, h: 46 },
    water: { x: 376, y: 616, w: 118, h: 46 },
    harvest: { x: 502, y: 616, w: 118, h: 46 },
    compost: { x: 628, y: 616, w: 118, h: 46 },
    endDay: { x: 1080, y: 612, w: 184, h: 56 },
    pause: { x: 1080, y: 676, w: 88, h: 32 },
    mute: { x: 1176, y: 676, w: 88, h: 32 },
    sell: { x: LAYOUT.panelX + 196, y: 496, w: 112, h: 26 },
    upgrade: { x: LAYOUT.panelX + 196, y: 538, w: 112, h: 26 },
  };
}

export function startRect() { return { x: 490, y: 468, w: 300, h: 58 }; }
export function againRect() { return { x: 490, y: 520, w: 300, h: 58 }; }

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, bold = false, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function drawBackground(ctx, state, t) {
  const season = seasonOf(state);
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  if (season.name === 'Kemarau') { sky.addColorStop(0, '#ffe0a3'); sky.addColorStop(0.55, '#ffd194'); sky.addColorStop(1, '#f7b267'); }
  else if (season.name === 'Musim Hujan') { sky.addColorStop(0, '#a8c4d8'); sky.addColorStop(0.55, '#c9d9e2'); sky.addColorStop(1, '#e8ddba'); }
  else { sky.addColorStop(0, '#b8d4e8'); sky.addColorStop(0.55, '#dfe9c9'); sky.addColorStop(1, '#f7cf8a'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Matahari pagi rendah + sinar.
  const sunX = 1080, sunY = 92;
  ctx.fillStyle = 'rgba(255, 214, 106, 0.35)';
  ctx.beginPath(); ctx.arc(sunX, sunY, 66, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill();
  // Pegunungan berlapis + kabut.
  ctx.fillStyle = '#8aa8b8';
  ctx.beginPath(); ctx.moveTo(0, 330);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 300 + Math.sin(x * 0.01 + 2) * 28);
  ctx.lineTo(W, 620); ctx.lineTo(0, 620); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6f8f7a';
  ctx.beginPath(); ctx.moveTo(0, 420);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, 400 + Math.sin(x * 0.013 + 5) * 22);
  ctx.lineTo(W, 620); ctx.lineTo(0, 620); ctx.closePath(); ctx.fill();
  // Awan bergerak pelan.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + t * 0.05) % 1400) - 60;
    const cy = 70 + i * 34;
    ctx.beginPath(); ctx.ellipse(cx, cy, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 34, cy + 6, 38, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Kabut pagi di atas teras.
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(0, 540, W, 26);
}

function drawBeds(ctx, state, t) {
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    const r = bedRect(i);
    const terr = TERRACES[bedTerrace(i)];
    // Dinding teras terakota di bawah bedeng.
    ctx.fillStyle = '#a5551f';
    rr(ctx, r.x - 4, r.y + 100, r.w + 8, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#c97a3f';
    rr(ctx, r.x - 4, r.y + 100, r.w + 8, 6, 5);
    ctx.fill();
    text(ctx, terr.name, r.x + 6, r.y + 113, 11, '#fff2dd', true);
    // Tanah: makin gelap makin lembap.
    const wet = bed.moisture / 4;
    ctx.fillStyle = wet > 0.66 ? '#4e2e14' : wet > 0.33 ? '#5f3a1a' : wet > 0 ? '#6e4520' : '#7a4a26';
    rr(ctx, r.x, r.y, r.w, 100, 10);
    ctx.fill();
    ctx.strokeStyle = '#3d2410';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Garis alur tanah.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    for (let gy = r.y + 22; gy < r.y + 96; gy += 20) {
      ctx.beginPath(); ctx.moveTo(r.x + 8, gy); ctx.lineTo(r.x + r.w - 8, gy); ctx.stroke();
    }
    // Kesuburan: titik hijau di kanan atas.
    for (let f = 0; f < bed.fertility; f += 1) {
      ctx.fillStyle = '#7ed07a';
      ctx.beginPath(); ctx.arc(r.x + r.w - 12 - f * 12, r.y + 10, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Kelembapan: tetes biru di kiri bawah.
    for (let m = 0; m < bed.moisture; m += 1) {
      ctx.fillStyle = '#5aa9e6';
      ctx.beginPath(); ctx.arc(r.x + 12 + m * 11, r.y + 92, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    // Tanaman.
    if (bed.crop) {
      const crop = cropById(bed.crop);
      const stage = bedStage(state, bed);
      // Cincin pendamping (hijau lembut) bila tetangga pendamping aktif.
      if (hasCompanion(state, i)) {
        ctx.strokeStyle = 'rgba(126, 208, 122, 0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 62, 34, 0, Math.PI * 2); ctx.stroke();
      }
      drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + 88, 104, t + i * 7);
      // Label tahap kecil (tidak digambar bila sudah SIAP PANEN — pil PANEN! sudah menandainya).
      if (stage < 5) text(ctx, STAGE_NAMES[stage], r.x + r.w / 2, r.y + 16, 10, 'rgba(255,248,231,0.9)', false, 'center');
      if (isReady(state, bed)) {
        ctx.fillStyle = '#ffd76a';
        rr(ctx, r.x + r.w / 2 - 34, r.y - 12, 68, 20, 9);
        ctx.fill();
        ctx.strokeStyle = '#8a5a00';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        text(ctx, 'PANEN!', r.x + r.w / 2, r.y + 3, 12, '#5b3a00', true, 'center');
      }
      if (bed.bee) {
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + 24 + Math.sin(t * 0.1 + i) * 3, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3a2c00';
        ctx.fillRect(r.x + r.w - 19, r.y + 22 + Math.sin(t * 0.1 + i) * 3, 6, 2);
      }
    } else {
      text(ctx, 'kosong', r.x + r.w / 2, r.y + 54, 12, 'rgba(255,248,231,0.45)', false, 'center');
    }
    // Hama.
    if (bed.pest) {
      const px = r.x + r.w - 22, py = r.y + 46 + Math.sin(t * 0.08 + i) * 2;
      ctx.fillStyle = bed.pest === 'ulat' ? '#7ed07a' : '#b08968';
      ctx.beginPath(); ctx.ellipse(px, py, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(px + 5, py - 1, 1.5, 0, Math.PI * 2); ctx.fill();
      text(ctx, bed.pest === 'ulat' ? 'ULAT!' : 'SIPUT!', px, py - 10, 10, '#fff', true, 'center');
    }
    // Bedeng terpilih: garis kuning.
    if (state.selectedBed === i) {
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, 104, 10);
      ctx.stroke();
    }
  }
}

function drawGardener(ctx, state, t) {
  const x = 96, y = 788;
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y - 4, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Badan + kaki.
  ctx.fillStyle = '#3a6ea5';
  rr(ctx, x - 20, y - 96, 40, 62, 10); ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(x - 18, y - 36, 14, 34);
  ctx.fillRect(x + 4, y - 36, 14, 34);
  // Lengan memegang kaleng.
  ctx.strokeStyle = '#3a6ea5';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 14, y - 84); ctx.lineTo(x + 44, y - 66); ctx.stroke();
  // Kepala + topi jerami.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(x, y - 108, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath(); ctx.ellipse(x, y - 116, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 120, 12, Math.PI, 0); ctx.fill();
  // Kaleng penyiram di tangan (SELALU terlihat — kriteria 1).
  ctx.fillStyle = '#9aa5b1';
  rr(ctx, x + 40, y - 78, 30, 22, 5); ctx.fill();
  ctx.fillStyle = '#7d8a96';
  ctx.beginPath(); ctx.moveTo(x + 68, y - 72); ctx.lineTo(x + 88, y - 60); ctx.lineTo(x + 86, y - 54); ctx.lineTo(x + 66, y - 64); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5aa9e6';
  ctx.beginPath(); ctx.arc(x + 90, y - 58, 3, 0, Math.PI * 2); ctx.fill();
  text(ctx, CANS[state.canLevel].name, x + 56, y - 84, 11, '#4a2c14', true);
}

function drawHUD(ctx, state) {
  // Bar atas krem.
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(0, 62, W, 2);
  text(ctx, 'KEBUN TERAS PAGI', 16, 26, 22, '#4a2c14', true);
  text(ctx, 'Koin ' + state.coins, 250, 26, 17, '#8a5a00', true);
  text(ctx, `Target ${state.coins}/${state.target}`, 250, 48, 12, '#4a2c14');
  text(ctx, `Energi ${state.energy}/${ENERGY_PER_DAY}`, 400, 26, 17, '#2f7d33', true);
  text(ctx, `Hari ${Math.min(state.day, state.daysTotal)}/${state.daysTotal} · ${seasonOf(state).name}`, 400, 48, 12, '#4a2c14');
  // Bar progres target.
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, 560, 14, 150, 14, 7); ctx.fill();
  ctx.fillStyle = '#2f9e44';
  rr(ctx, 560, 14, Math.min(150, (150 * state.coins) / state.target), 14, 7); ctx.fill();
  text(ctx, `${Math.min(100, Math.round((100 * state.coins) / state.target))}%`, 716, 26, 12, '#4a2c14', true);
  // Cuaca hari ini + ramalan 2 hari.
  const wToday = WEATHER[weatherToday(state)];
  const fc = forecastForDay(state.weather, state.day);
  text(ctx, `Cuaca: ${wToday.name}`, 760, 26, 15, '#2b5a7a', true);
  text(ctx, `Besok: ${WEATHER[fc[0]].name} · Lusa: ${WEATHER[fc[1]].name}`, 760, 48, 12, '#4a2c14');
  text(ctx, state.muted ? 'Suara: MATI (M)' : 'Suara: HIDUP (M)', 1080, 26, 13, '#4a2c14');
  text(ctx, state.paused ? 'JEDA (P)' : 'Jalan (P = jeda)', 1080, 48, 12, '#4a2c14');
}

function drawRightPanel(ctx, state) {
  const x = LAYOUT.panelX, w = LAYOUT.panelW;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, 76, w, 508, 10); ctx.fill();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Kalender musim (kriteria 1: kalender di layar) — 21 sel, 3 pita musim.
  text(ctx, 'KALENDER MUSIM', x + 12, 96, 13, '#4a2c14', true);
  const calX = x + 12, calY = 104, cellW = 13.4;
  for (let d = 1; d <= 21; d += 1) {
    const s = seasonForDay(d);
    ctx.fillStyle = d === state.day ? '#ffd76a' : s.color;
    ctx.fillRect(calX + (d - 1) * cellW, calY, cellW - 1, 16);
    if (d === state.day) { ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2; ctx.strokeRect(calX + (d - 1) * cellW, calY, cellW - 1, 16); }
  }
  text(ctx, 'Semi 1–7 · Kemarau 8–14 · Hujan 15–21', x + 12, 134, 11, '#4a2c14');
  // Benih.
  text(ctx, 'BENIH (klik = pilih)', x + 12, 148, 13, '#4a2c14', true);
  CROPS.forEach((crop, idx) => {
    const r = { x, y: 154 + idx * 20, w, h: 20 };
    const owned = state.seeds[crop.id] || 0;
    const selected = state.selectedSeed === crop.id;
    if (selected) { ctx.fillStyle = '#ffe9a8'; ctx.fillRect(r.x + 4, r.y, r.w - 8, 19); }
    drawCropIcon(ctx, crop, r.x + 16, r.y + 10, 6);
    text(ctx, crop.name, r.x + 28, r.y + 14, 12, '#4a2c14', selected);
    text(ctx, `${crop.days} hari`, r.x + 118, r.y + 14, 11, '#6b4a1f');
    const price = state.prices[crop.id];
    const prev = state.prevPrices[crop.id];
    const arrow = price > prev ? '▲' : price < prev ? '▼' : '–';
    text(ctx, `${price} koin ${arrow}`, r.x + 176, r.y + 14, 11, price > prev ? '#2f9e44' : price < prev ? '#c2255c' : '#4a2c14');
    text(ctx, `×${owned}`, r.x + 268, r.y + 14, 12, owned > 0 ? '#2f7d33' : '#c2255c', true);
  });
  // Pesanan.
  text(ctx, 'PESANAN (otomatis selesai)', x + 12, 368, 13, '#4a2c14', true);
  state.orders.forEach((o, idx) => {
    const y = 374 + idx * 27;
    const crop = cropById(o.crop);
    const have = state.harvest[o.crop] || 0;
    ctx.fillStyle = '#f3e6c8';
    rr(ctx, x + 8, y, w - 16, 25, 6); ctx.fill();
    drawCropIcon(ctx, crop, x + 22, y + 12, 6);
    text(ctx, `${crop.name} ${have}/${o.qty}`, x + 34, y + 16, 12, '#4a2c14', true);
    text(ctx, `s.d. Hari ${o.deadline} · +${o.reward} koin`, x + 150, y + 16, 11, '#6b4a1f');
  });
  // Panen + jual.
  text(ctx, 'PANEN', x + 12, 494, 13, '#4a2c14', true);
  const items = Object.entries(state.harvest).filter(([, n]) => n > 0);
  if (items.length === 0) {
    text(ctx, 'Belum ada panen', x + 12, 514, 12, '#6b4a1f');
  } else {
    let line = items.map(([id, n]) => `${cropById(id).name} ×${n}`).join(' · ');
    if (line.length > 26) line = line.slice(0, 25) + '…';
    text(ctx, line, x + 12, 514, 12, '#2f7d33', true);
  }
  const tr = toolRects();
  ctx.fillStyle = '#2f9e44';
  rr(ctx, tr.sell.x, tr.sell.y, tr.sell.w, tr.sell.h, 6); ctx.fill();
  text(ctx, 'JUAL SEMUA (S)', tr.sell.x + tr.sell.w / 2, tr.sell.y + 18, 12, '#fff', true, 'center');
  // Peralatan.
  text(ctx, 'PERALATAN', x + 12, 532, 13, '#4a2c14', true);
  text(ctx, `${CANS[state.canLevel].name.replace('Kaleng ', '')} (+${CANS[state.canLevel].power}) · Kompos ×${state.compost}`, x + 12, 550, 12, '#4a2c14');
  ctx.fillStyle = state.canLevel < CANS.length - 1 ? '#c25e2e' : '#9aa5b1';
  rr(ctx, tr.upgrade.x, tr.upgrade.y, tr.upgrade.w, tr.upgrade.h, 6); ctx.fill();
  const nextCan = CANS[state.canLevel + 1];
  text(ctx, nextCan ? `Naik: ${nextCan.cost} koin (U)` : 'Kaleng maks', tr.upgrade.x + tr.upgrade.w / 2, tr.upgrade.y + 18, 11, '#fff', true, 'center');
}

function drawBottomBar(ctx, state, t) {
  const y0 = LAYOUT.bottomY;
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(0, y0, W, H - y0);
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(0, y0, W, 2);
  drawGardener(ctx, state, t);
  // Tombol alat.
  const tr = toolRects();
  const modes = [
    ['plant', 'TANAM (1–0)', state.tool === 'plant'],
    ['water', 'SIRAM (W)', state.tool === 'water'],
    ['harvest', 'PANEN (H)', state.tool === 'harvest'],
    ['compost', 'KOMPOS (K)', state.tool === 'compost'],
  ];
  for (const [key, label, active] of modes) {
    const r = tr[key];
    ctx.fillStyle = active ? '#2f7d33' : '#e8dcc0';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = active ? '#1d5c22' : '#c9b98f';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, label, r.x + r.w / 2, r.y + 29, 13, active ? '#fff' : '#4a2c14', true, 'center');
  }
  // Info alat terpilih.
  const toolInfo = state.tool === 'plant'
    ? (() => { const c = cropById(state.selectedSeed); return `${c.name} — benih ${c.seed} koin, panen ${c.days} hari, jual ${sellPrice(state, c.id)} koin. ${c.desc}.`; })()
    : state.tool === 'water'
      ? `Kaleng ${CANS[state.canLevel].name}: +${CANS[state.canLevel].power} lembap + kaskade +1 ke teras bawah.`
      : state.tool === 'harvest'
        ? 'Klik bedeng berlabel PANEN! untuk memanen (1 energi).'
        : `Kompos ×${state.compost}: klik bedeng kosong untuk kesuburan penuh.`;
  text(ctx, toolInfo, 250, 690, 13, '#4a2c14');
  // Pencapaian: 6 ikon.
  const ach = [
    ['panen1', 'Panen 1'], ['panen10', 'Panen 10'], ['pesanan1', 'Pesanan 1'],
    ['koin500', '500 Koin'], ['teras', '4 Teras'], ['kompos', 'Kompos'],
  ];
  text(ctx, 'PENCAPAIAN', 250, 726, 12, '#4a2c14', true);
  ach.forEach(([id, label], i) => {
    const ax = 360 + i * 92;
    const got = !!state.achievements[id];
    ctx.fillStyle = got ? '#ffd76a' : '#e8dcc0';
    ctx.beginPath(); ctx.arc(ax, 742, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = got ? '#8a5a00' : '#c9b98f';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, got ? '★' : '·', ax, 747, 13, got ? '#8a5a00' : '#9aa5b1', true, 'center');
    text(ctx, label, ax, 766, 10, got ? '#4a2c14' : '#9aa5b1', false, 'center');
  });
  // Ringkasan hari terakhir.
  if (state.daySummary) {
    const s = state.daySummary;
    text(ctx, `Kemarin: ${s.grew} tanaman tumbuh · ${s.ready} siap panen · ${s.weather}${s.rain > 0 ? ` (+${s.rain} lembap)` : ''}`, 250, 786, 12, '#2b5a7a');
  }
  // Tombol Akhiri Hari + Jeda + Suara.
  ctx.fillStyle = '#c25e2e';
  rr(ctx, tr.endDay.x, tr.endDay.y, tr.endDay.w, tr.endDay.h, 10); ctx.fill();
  text(ctx, 'AKHIRI HARI (Spasi)', tr.endDay.x + tr.endDay.w / 2, tr.endDay.y + 35, 15, '#fff', true, 'center');
  for (const [key, label] of [['pause', state.paused ? 'LANJUT (P)' : 'JEDA (P)'], ['mute', state.muted ? 'SUARA: MATI' : 'SUARA: HIDUP']]) {
    const r = tr[key];
    ctx.fillStyle = '#e8dcc0';
    rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
    text(ctx, label, r.x + r.w / 2, r.y + 21, 11, '#4a2c14', true, 'center');
  }
  // Toast.
  if (state.toast && state.frame < state.toastUntil) {
    const tw = ctx.measureText(state.toast).width + 30;
    ctx.fillStyle = 'rgba(74, 44, 20, 0.92)';
    rr(ctx, (W - tw) / 2, 70, tw, 30, 15); ctx.fill();
    text(ctx, state.toast, W / 2, 90, 14, '#fff8e7', true, 'center');
  }
}

function drawParticles(ctx, state, t) {
  // Partikel aksi (air, kaskade, panen): umur dihitung dari p.t (dinaikkan tiap frame oleh main loop).
  state.particles = state.particles.filter((p) => p.t < 40);
  for (const p of state.particles) {
    const age = p.t;
    const r = bedRect(p.bed);
    if (p.kind === 'water' || p.kind === 'cascade') {
      for (let i = 0; i < 6; i += 1) {
        const dx = ((i * 13 + age * 2) % 60) - 30;
        const dy = (age * 2.2 + i * 7) % 60;
        ctx.fillStyle = 'rgba(90, 169, 230, 0.85)';
        ctx.beginPath(); ctx.arc(r.x + r.w / 2 + dx, r.y + 10 + dy, 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (p.kind === 'harvest' || p.kind === 'plant') {
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + age * 0.05;
        const dist = 10 + age * 0.8;
        ctx.fillStyle = p.kind === 'harvest' ? 'rgba(255, 214, 106, 0.9)' : 'rgba(126, 208, 122, 0.9)';
        ctx.beginPath(); ctx.arc(r.x + r.w / 2 + Math.cos(a) * dist, r.y + 50 + Math.sin(a) * dist * 0.6, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // Hujan ambient saat cuaca hujan.
  const w = WEATHER[weatherToday(state)];
  if (w.rain > 0 && state.screen === 'play') {
    ctx.strokeStyle = 'rgba(90, 140, 180, 0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i += 1) {
      const x = (i * 97 + t * 3) % W;
      const y = (i * 61 + t * 7) % 600;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke();
    }
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(40, 26, 10, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8e7';
  rr(ctx, 340, 150, 600, 330, 16); ctx.fill();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'KEBUN TERAS PAGI', 640, 210, 44, '#4a2c14', true, 'center');
  text(ctx, 'Kebun terasering di lereng pagi — air mengalir ke bawah,', 640, 250, 16, '#6b4a1f', false, 'center');
  text(ctx, 'tanaman atas lambat tapi mahal, bawah cepat tapi murah.', 640, 274, 16, '#6b4a1f', false, 'center');
  text(ctx, 'Tanam (klik benih → klik bedeng) · Siram (W) · Panen (H) · Kompos (K)', 640, 312, 15, '#2f7d33', true, 'center');
  text(ctx, 'Siram teras atas = kaskade +1 lembap ke teras bawah. Tanam pendamping', 640, 340, 14, '#4a2c14', false, 'center');
  text(ctx, 'mempercepat tumbuh. Penuhi pesanan, kumpulkan 900 koin sebelum Hari 21!', 640, 362, 14, '#4a2c14', false, 'center');
  text(ctx, 'Spasi = akhiri hari · P = jeda · M = suara · S = jual semua', 640, 392, 13, '#6b4a1f', false, 'center');
  const r = startRect();
  ctx.fillStyle = '#2f9e44';
  rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
  text(ctx, 'MULAI BERKEBUN', r.x + r.w / 2, r.y + 38, 22, '#fff', true, 'center');
  text(ctx, state.best > 0 ? `Rekor koin: ${state.best}` : 'Belum ada rekor — jadilah yang pertama!', 640, 556, 14, '#fff8e7', true, 'center');
}

function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(40, 26, 10, 0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8e7';
  rr(ctx, 340, 130, 600, 380, 16); ctx.fill();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, state.won ? 'FESTIVAL PANEN!' : 'MUSIM BERAKHIR', 640, 190, 40, state.won ? '#2f9e44' : '#c25e2e', true, 'center');
  text(ctx, state.won ? 'Target tercapai — kebunmu juara pasar pagi!' : 'Target belum tercapai — coba lagi, teras menunggu.', 640, 228, 16, '#4a2c14', false, 'center');
  text(ctx, `Koin akhir: ${state.coins} / ${state.target}`, 640, 280, 22, '#8a5a00', true, 'center');
  text(ctx, `Panen: ${state.stats.harvested} tanaman · Pesanan selesai: ${state.stats.ordersDone}`, 640, 316, 16, '#4a2c14', false, 'center');
  text(ctx, `Koin dari jualan: ${state.stats.earned} · Ditanam: ${state.stats.planted} · Disiram: ${state.stats.watered}`, 640, 342, 16, '#4a2c14', false, 'center');
  text(ctx, `Pencapaian: ${Object.keys(state.achievements).length}/6`, 640, 368, 16, '#4a2c14', false, 'center');
  text(ctx, `Rekor koin: ${state.best}`, 640, 394, 16, '#4a2c14', true, 'center');
  const r = againRect();
  ctx.fillStyle = '#2f9e44';
  rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
  text(ctx, 'MAIN LAGI (R)', r.x + r.w / 2, r.y + 38, 22, '#fff', true, 'center');
}

export function drawScene(ctx, state, t) {
  drawBackground(ctx, state, t);
  if (state.screen !== 'title') {
    drawBeds(ctx, state, t);
    drawHUD(ctx, state);
    drawRightPanel(ctx, state);
    drawBottomBar(ctx, state, t);
    drawParticles(ctx, state, t);
  } else {
    drawBeds(ctx, state, t);
    drawHUD(ctx, state);
    drawRightPanel(ctx, state);
    drawBottomBar(ctx, state, t);
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'over') drawOver(ctx, state);
  if (state.paused && state.screen === 'play') {
    ctx.fillStyle = 'rgba(40, 26, 10, 0.5)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'JEDA — tekan P untuk lanjut', W / 2, H / 2, 30, '#fff8e7', true, 'center');
  }
}
