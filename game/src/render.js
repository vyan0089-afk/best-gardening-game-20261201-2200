// Kebun Senja — semua gambar canvas (game + HUD + layar).
import { CROPS, CROP_IDS, GAME, PALETTE, SEASONS, WEATHER } from './config.js';
import { bedStage, bedIsRipe, bedGrowthFraction } from './garden.js';

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  leftPanel: { x: 8, y: 72, w: 280, h: 720 },
  garden: { x: 296, y: 72, w: 688, h: 568 },
  rightPanel: { x: 992, y: 72, w: 280, h: 720 },
  toolbar: { x: 296, y: 652, w: 688, h: 140 },
  bedW: 160, bedH: 176, bedGapX: 12, bedGapY: 12,
};

export function bedRect(index) {
  const col = index % GAME.bedsCols;
  const row = Math.floor(index / GAME.bedsCols);
  return {
    x: LAYOUT.garden.x + col * (LAYOUT.bedW + LAYOUT.bedGapX),
    y: LAYOUT.garden.y + row * (LAYOUT.bedH + LAYOUT.bedGapY),
    w: LAYOUT.bedW,
    h: LAYOUT.bedH,
  };
}

// Zona klik untuk input.js: bedeng, kartu benih, alat, tombol.
export function hitZones(state) {
  const zones = { beds: [], seeds: [], tools: [], buttons: {} };
  for (let i = 0; i < GAME.bedCount; i++) zones.beds.push(bedRect(i));
  const panel = LAYOUT.leftPanel;
  CROP_IDS.forEach((id, i) => {
    zones.seeds.push({ id, x: panel.x + 8, y: 148 + i * 62, w: 264, h: 56 });
  });
  const tb = LAYOUT.toolbar;
  const tools = [...CROP_IDS, 'water', 'compost', 'hand'];
  tools.forEach((id, i) => {
    zones.tools.push({ id, x: tb.x + 8 + i * 74, y: tb.y + 30, w: 66, h: 66 });
  });
  zones.buttons.endDay = { x: LAYOUT.rightPanel.x + 8, y: 700, w: 264, h: 44 };
  zones.buttons.pause = { x: LAYOUT.rightPanel.x + 8, y: 748, w: 128, h: 40 };
  zones.buttons.mute = { x: LAYOUT.rightPanel.x + 144, y: 748, w: 128, h: 40 };
  zones.buttons.continue = { x: 490, y: 560, w: 300, h: 56 };
  zones.buttons.restart = { x: 490, y: 560, w: 300, h: 56 };
  zones.buttons.start = { x: 440, y: 600, w: 400, h: 64 };
  return zones;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Gambar satu tanaman pada tahap 0..3. size = skala dari fraksi tumbuh.
export function drawPlant(ctx, cropId, stage, fraction, cx, baseY, size, time) {
  const crop = CROPS[cropId];
  const s = size * (0.45 + 0.55 * fraction);
  const leaf = crop.leaf;
  const fruit = crop.fruit;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    // Kecambah: dua daun kecil.
    ctx.strokeStyle = leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12 * s); ctx.stroke();
    ellipse(ctx, -6 * s, -12 * s, 6 * s, 3.5 * s, leaf);
    ellipse(ctx, 6 * s, -12 * s, 6 * s, 3.5 * s, '#7cb342');
    ctx.restore();
    return;
  }
  // Batang.
  ctx.strokeStyle = leaf; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34 * s); ctx.stroke();
  if (cropId === 'bunga') {
    // Bunga matahari: batang tinggi + bunga besar.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 13 * s, -38 * s + Math.sin(a) * 13 * s, 8 * s, 5 * s, fruit);
    }
    circle(ctx, 0, -38 * s, 10 * s, '#5d4037');
    ellipse(ctx, -12 * s, -16 * s, 12 * s, 5 * s, leaf);
    ellipse(ctx, 12 * s, -22 * s, 12 * s, 5 * s, '#7cb342');
  } else if (cropId === 'labu') {
    // Labu: sulur + buah besar di tanah.
    ellipse(ctx, -14 * s, -12 * s, 14 * s, 7 * s, leaf);
    ellipse(ctx, 14 * s, -18 * s, 14 * s, 7 * s, '#7cb342');
    circle(ctx, 8 * s, -4 * s, 15 * s, fruit);
    ctx.strokeStyle = '#33691e'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(8 * s, -18 * s); ctx.quadraticCurveTo(14 * s, -26 * s, 6 * s, -28 * s); ctx.stroke();
  } else {
    // Daun umum.
    ellipse(ctx, -13 * s, -14 * s, 13 * s, 6 * s, leaf);
    ellipse(ctx, 13 * s, -20 * s, 13 * s, 6 * s, '#7cb342');
    ellipse(ctx, 0, -28 * s, 11 * s, 6 * s, leaf);
    if (stage === 2) {
      circle(ctx, -8 * s, -30 * s, 4 * s, fruit);
      circle(ctx, 9 * s, -26 * s, 4 * s, fruit);
    }
    if (stage === 3) {
      if (cropId === 'wortel') {
        // Wortel: ujung oranye keluar dari tanah.
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.moveTo(-6 * s, -2 * s); ctx.lineTo(6 * s, -2 * s); ctx.lineTo(0, 12 * s); ctx.closePath(); ctx.fill();
      } else if (cropId === 'bayam') {
        ellipse(ctx, -10 * s, -10 * s, 12 * s, 8 * s, '#1b5e20');
        ellipse(ctx, 10 * s, -14 * s, 12 * s, 8 * s, '#2e7d32');
        ellipse(ctx, 0, -22 * s, 12 * s, 8 * s, '#43a047');
      } else {
        // Cabai / tomat: buah merah menggantung.
        const pulse = 1 + 0.08 * Math.sin(time / 200);
        circle(ctx, -11 * s, -28 * s, 6.5 * s * pulse, fruit);
        circle(ctx, 11 * s, -24 * s, 6.5 * s * pulse, fruit);
        circle(ctx, 0, -34 * s, 6 * s * pulse, fruit);
      }
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, index, time) {
  const bed = state.beds[index];
  const r = bedRect(index);
  const wet = bed.moisture > 0;
  // Tanah.
  ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
  rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.soilEdge; ctx.lineWidth = 3; ctx.stroke();
  // Garis bedeng.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i); ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 42;
  if (bed.crop) {
    const stage = bedStage(bed);
    drawPlant(ctx, bed.crop, stage, bedGrowthFraction(bed), cx, baseY, 1.15, time);
    // Nama + tahap.
    text(ctx, CROPS[bed.crop].name, r.x + 10, r.y + 22, 14, '#fff8e1');
    const pips = '●'.repeat(stage + 1) + '○'.repeat(3 - stage);
    text(ctx, pips, r.x + 10, r.y + 40, 12, '#ffe082');
    if (bedIsRipe(bed)) {
      const pulse = 0.5 + 0.3 * Math.sin(time / 180);
      ctx.strokeStyle = `rgba(249,168,37,${pulse})`; ctx.lineWidth = 4;
      rr(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10); ctx.stroke();
      text(ctx, 'PANEN!', r.x + r.w - 10, r.y + 22, 14, '#ffd54f', 'bold', 'right');
    }
    // Kelembapan (tetes) + kesuburan (bintang).
    for (let i = 0; i < bed.moisture; i++) {
      circle(ctx, r.x + r.w - 16 - i * 16, r.y + r.h - 14, 5, PALETTE.water);
    }
    for (let i = 0; i < bed.fertility; i++) {
      text(ctx, '★', r.x + 12 + i * 16, r.y + r.h - 10, 14, '#ffd54f');
    }
    // Hama.
    if (bed.pest) {
      circle(ctx, cx + 26, baseY - 26, 7, '#8d6e63');
      circle(ctx, cx + 18, baseY - 22, 7, '#a1887f');
      circle(ctx, cx + 10, baseY - 24, 7, '#8d6e63');
      text(ctx, '🐛', cx + 34, baseY - 14, 16, '#fff');
    }
  } else {
    text(ctx, 'Bedeng kosong', cx, r.y + r.h / 2, 13, 'rgba(255,248,225,0.75)', 'bold', 'center');
    text(ctx, 'klik benih lalu klik di sini', cx, r.y + r.h / 2 + 20, 11, 'rgba(255,248,225,0.55)', 'normal', 'center');
  }
}

function drawGardener(ctx, state) {
  const m = state.gardener;
  const x = m.x, y = m.y;
  ctx.save();
  // Perbesar 1,3x di sekitar posisi mouse agar kaleng/tangan terbaca.
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  ctx.translate(-x, -y);
  // Bayangan.
  ellipse(ctx, x, y + 22, 20, 6, 'rgba(0,0,0,0.15)');
  // Badan + topi caping.
  circle(ctx, x, y + 4, 11, '#ffccbc'); // kepala
  ctx.fillStyle = '#d7a86a';
  ctx.beginPath(); ctx.moveTo(x - 18, y - 2); ctx.lineTo(x + 18, y - 2); ctx.lineTo(x, y - 18); ctx.closePath(); ctx.fill();
  ellipse(ctx, x, y + 16, 13, 12, '#5d4037'); // badan
  // Alat di tangan.
  const tool = state.selectedTool;
  if (tool === 'water') {
    // Kaleng penyiram biru.
    ctx.fillStyle = '#29b6f6';
    rr(ctx, x + 12, y + 2, 20, 14, 4); ctx.fill();
    ctx.strokeStyle = '#0277bd'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 30, y + 6); ctx.lineTo(x + 40, y - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 12, y + 4); ctx.quadraticCurveTo(x + 2, y - 4, x + 10, y - 8); ctx.stroke();
    if (state.wateringAnim > 0) {
      for (let i = 0; i < 5; i++) {
        circle(ctx, x + 42 + i * 4, y + 6 + i * 7, 3, 'rgba(41,182,246,0.8)');
      }
    }
  } else if (tool === 'compost') {
    circle(ctx, x + 20, y + 10, 9, '#6d4c41');
    text(ctx, '♻', x + 20, y + 15, 12, '#fff', 'bold', 'center');
  } else if (tool === 'hand') {
    text(ctx, '✋', x + 20, y + 14, 18, '#fff', 'bold', 'center');
  } else if (tool) {
    // Kantong benih.
    ctx.fillStyle = CROPS[tool].leaf;
    rr(ctx, x + 12, y + 0, 18, 16, 3); ctx.fill();
    text(ctx, '🌱', x + 21, y + 13, 12, '#fff', 'bold', 'center');
  }
  ctx.restore();
}

function drawBees(ctx, state, time) {
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (bed.crop !== 'bunga' || !bedIsRipe(bed)) continue;
    const r = bedRect(i);
    for (let b = 0; b < 2; b++) {
      const bx = r.x + r.w / 2 + Math.sin(time / 300 + b * 2.1 + i) * 34;
      const by = r.y + 40 + Math.cos(time / 230 + b * 1.7 + i) * 16;
      circle(ctx, bx, by, 4, '#fdd835');
      ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx - 2, by - 3); ctx.lineTo(bx - 2, by + 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + 2, by - 3); ctx.lineTo(bx + 2, by + 3); ctx.stroke();
    }
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  if (title) {
    text(ctx, title, x + 12, y + 24, 16, PALETTE.ink);
    ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 12, y + 32); ctx.lineTo(x + w - 12, y + 32); ctx.stroke();
  }
}

function drawTopBar(ctx, state) {
  const b = LAYOUT.topBar;
  const grad = ctx.createLinearGradient(0, 0, 0, b.h);
  grad.addColorStop(0, '#ff8f00'); grad.addColorStop(1, '#ef6c00');
  ctx.fillStyle = grad; ctx.fillRect(b.x, b.y, b.w, b.h);
  text(ctx, GAME.title, 16, 42, 30, '#fff8e1');
  text(ctx, GAME.subtitle, 250, 42, 16, '#ffe0b2', 'normal');
  const season = SEASONS[state.seasonIndex];
  text(ctx, `Hari ${state.day}/21  •  Musim ${season.name}`, 560, 40, 18, '#fff');
  text(ctx, `${WEATHER[state.weather].icon} ${WEATHER[state.weather].name}`, 800, 40, 18, '#fff');
  text(ctx, `🪙 ${state.coins} / ${GAME.targetCoins}`, 950, 40, 18, '#fff');
  text(ctx, `⚡ ${state.energy}/${GAME.energyPerDay}`, 1130, 40, 18, '#fff');
}

function drawLeftPanel(ctx, state) {
  const p = LAYOUT.leftPanel;
  panel(ctx, p.x, p.y, p.w, 420, '🌱 Benih — klik untuk tanam');
  const zones = hitZones(state);
  CROP_IDS.forEach((id, i) => {
    const z = zones.seeds[i];
    const crop = CROPS[id];
    const owned = state.seeds[id] || 0;
    const selected = state.selectedTool === id;
    ctx.fillStyle = selected ? '#ffe0b2' : PALETTE.card;
    rr(ctx, z.x, z.y, z.w, z.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : '#e0c9a6'; ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    text(ctx, `${crop.name} (${crop.growDays} hr)`, z.x + 10, z.y + 20, 14, PALETTE.ink);
    text(ctx, `Benih ${crop.seedPrice} • Jual ${crop.sellPrice}`, z.x + 10, z.y + 40, 12, PALETTE.muted, 'normal');
    text(ctx, `x${owned}`, z.x + z.w - 12, z.y + 24, 16, PALETTE.ink, 'bold', 'right');
    text(ctx, '+ Beli', z.x + z.w - 12, z.y + 46, 11, PALETTE.accent, 'bold', 'right');
  });
  // Inventaris panen (dua kolom agar 6 tanaman muat tanpa tumpang tindih).
  panel(ctx, p.x, p.y + 432, p.w, 150, '🧺 Panen');
  let y = p.y + 432 + 56;
  let col = 0;
  let any = false;
  for (const id of CROP_IDS) {
    const n = state.harvest[id] || 0;
    if (n > 0) {
      any = true;
      text(ctx, `${CROPS[id].name}: x${n}`, p.x + 16 + col * 132, y, 13, PALETTE.ink, 'normal');
      col = 1 - col;
      if (col === 0) y += 22;
    }
  }
  if (!any) text(ctx, 'Belum ada panen.', p.x + 16, y, 13, PALETTE.muted, 'normal');
  text(ctx, `Kompos: ${state.compost}  •  Total panen: ${state.harvestCount}`, p.x + 16, p.y + 432 + 128, 13, PALETTE.ink, 'normal');
  // Skor terbaik.
  panel(ctx, p.x, p.y + 594, p.w, 126, '🏆 Rekor');
  text(ctx, `Koin terbanyak: ${state.best}`, p.x + 16, p.y + 594 + 62, 15, PALETTE.ink, 'normal');
  text(ctx, `Pesanan selesai: ${state.contractsDone}`, p.x + 16, p.y + 594 + 88, 13, PALETTE.muted, 'normal');
  text(ctx, '1-6 benih • W siram • C kompos', p.x + 16, p.y + 594 + 112, 12, PALETTE.muted, 'normal');
}

function drawRightPanel(ctx, state) {
  const p = LAYOUT.rightPanel;
  // Kalender musim: 21 hari, 3 baris musim.
  panel(ctx, p.x, p.y, p.w, 210, '📅 Kalender Musim');
  const seasons = SEASONS;
  seasons.forEach((s, si) => {
    const y0 = p.y + 48 + si * 52;
    text(ctx, `${s.name} (+${CROPS[s.bonusCrop].name})`, p.x + 12, y0 + 14, 12, PALETTE.ink);
    for (let d = 0; d < 7; d++) {
      const day = si * 7 + d + 1;
      const x = p.x + 12 + d * 36;
      const y = y0 + 20;
      const isToday = day === state.day;
      const isPast = day < state.day;
      ctx.fillStyle = isToday ? PALETTE.accent : isPast ? '#d7ccc8' : '#fffde7';
      rr(ctx, x, y, 30, 24, 5); ctx.fill();
      ctx.strokeStyle = isToday ? '#bf360c' : '#d7a86a'; ctx.lineWidth = isToday ? 2.5 : 1; ctx.stroke();
      text(ctx, String(day), x + 15, y + 17, 12, isToday ? '#fff' : PALETTE.ink, 'bold', 'center');
    }
  });
  // Pesanan pasar.
  panel(ctx, p.x, p.y + 222, p.w, 250, '📋 Pesanan Pasar');
  state.contracts.forEach((c, i) => {
    const y = p.y + 222 + 48 + i * 66;
    ctx.fillStyle = c.done ? '#e8f5e9' : PALETTE.card;
    rr(ctx, p.x + 10, y, p.w - 20, 58, 8); ctx.fill();
    ctx.strokeStyle = c.done ? PALETTE.good : '#e0c9a6'; ctx.lineWidth = 1.5; ctx.stroke();
    const crop = CROPS[c.crop];
    text(ctx, `${crop.name} ${c.got}/${c.qty}`, p.x + 20, y + 20, 14, PALETTE.ink);
    text(ctx, `+${c.reward} Koin`, p.x + p.w - 20, y + 20, 13, PALETTE.good, 'bold', 'right');
    text(ctx, c.done ? 'SELESAI ✓' : `Deadline Hari ${c.deadline}`, p.x + 20, y + 42, 12, c.done ? PALETTE.good : PALETTE.muted, 'normal');
  });
  // Tombol.
  const z = hitZones(state);
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, z.buttons.endDay.x, z.buttons.endDay.y, z.buttons.endDay.w, z.buttons.endDay.h, 10); ctx.fill();
  text(ctx, '🌙 Akhiri Hari (Spasi)', z.buttons.endDay.x + z.buttons.endDay.w / 2, z.buttons.endDay.y + 29, 16, '#fff', 'bold', 'center');
  ctx.fillStyle = '#8d6e63';
  rr(ctx, z.buttons.pause.x, z.buttons.pause.y, z.buttons.pause.w, z.buttons.pause.h, 8); ctx.fill();
  text(ctx, '⏸ Jeda (P)', z.buttons.pause.x + 64, z.buttons.pause.y + 26, 14, '#fff', 'bold', 'center');
  ctx.fillStyle = '#8d6e63';
  rr(ctx, z.buttons.mute.x, z.buttons.mute.y, z.buttons.mute.w, z.buttons.mute.h, 8); ctx.fill();
  text(ctx, state.muted ? '🔇 Suara' : '🔊 Suara (M)', z.buttons.mute.x + 64, z.buttons.mute.y + 26, 14, '#fff', 'bold', 'center');
}

function drawToolbar(ctx, state) {
  const tb = LAYOUT.toolbar;
  panel(ctx, tb.x, tb.y, tb.w, tb.h, '🧰 Alat — klik alat, lalu klik bedeng');
  const zones = hitZones(state);
  const tools = [...CROP_IDS, 'water', 'compost', 'hand'];
  const labels = { water: 'Siram (W)', compost: 'Kompos (C)', hand: 'Tangan (H)' };
  tools.forEach((id, i) => {
    const z = zones.tools[i];
    const selected = state.selectedTool === id;
    ctx.fillStyle = selected ? '#ffe0b2' : PALETTE.card;
    rr(ctx, z.x, z.y, z.w, z.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : '#e0c9a6'; ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    if (id === 'water') text(ctx, '💧', z.x + 33, z.y + 32, 24, '#000', 'bold', 'center');
    else if (id === 'compost') text(ctx, '♻', z.x + 33, z.y + 32, 24, '#000', 'bold', 'center');
    else if (id === 'hand') text(ctx, '✋', z.x + 33, z.y + 32, 24, '#000', 'bold', 'center');
    else text(ctx, '🌱', z.x + 33, z.y + 32, 22, '#000', 'bold', 'center');
    text(ctx, labels[id] || CROPS[id].name, z.x + 33, z.y + 58, 10, PALETTE.ink, 'bold', 'center');
  });
  text(ctx, 'Panen: klik tanaman yang matang (berkilau) dengan alat apa pun. Ulat: klik dengan Tangan.',
    tb.x + 8, tb.y + 122, 13, PALETTE.muted, 'normal');
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const age = (state.time - p.born) / p.life;
    if (age >= 1) continue;
    ctx.globalAlpha = 1 - age;
    if (p.kind === 'water') {
      circle(ctx, p.x, p.y + age * 26, 3.5, '#29b6f6');
    } else if (p.kind === 'leaf') {
      ellipse(ctx, p.x + Math.sin(age * 9) * 8, p.y - age * 30, 5, 3, '#66bb6a');
    } else if (p.kind === 'star') {
      text(ctx, '✦', p.x, p.y - age * 34, 16, '#f9a825', 'bold', 'center');
    } else if (p.kind === 'text') {
      text(ctx, p.label, p.x, p.y - age * 36, 16, p.color || '#fff', 'bold', 'center');
    }
    ctx.globalAlpha = 1;
  }
}

function drawToasts(ctx, state) {
  let y = 700;
  for (const m of state.messages.slice(-3)) {
    const age = (state.time - m.t) / 2600;
    if (age >= 1) continue;
    ctx.globalAlpha = 1 - age * 0.7;
    const w = ctx.measureText(m.text).width + 28;
    ctx.fillStyle = 'rgba(62,39,35,0.88)';
    rr(ctx, 640 - w / 2, y - 24, w, 32, 16); ctx.fill();
    text(ctx, m.text, 640, y - 2, 15, '#fff8e1', 'bold', 'center');
    ctx.globalAlpha = 1;
    y -= 38;
  }
}

function drawPlay(ctx, state, time) {
  // Langit senja.
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, '#ffe0b2'); grad.addColorStop(0.5, '#fff3e0'); grad.addColorStop(1, '#ffe8cc');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  // Rumput latar kebun.
  ctx.fillStyle = '#aed581';
  rr(ctx, LAYOUT.garden.x - 8, LAYOUT.garden.y - 8, LAYOUT.garden.w + 16, LAYOUT.garden.h + 16, 16); ctx.fill();
  drawTopBar(ctx, state);
  drawLeftPanel(ctx, state);
  for (let i = 0; i < GAME.bedCount; i++) drawBed(ctx, state, i, time);
  drawBees(ctx, state, time);
  drawRightPanel(ctx, state);
  drawToolbar(ctx, state);
  drawGardener(ctx, state);
  drawParticles(ctx, state);
  drawToasts(ctx, state);
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(62,39,35,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
}

function drawTitle(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, '#ff8f00'); grad.addColorStop(0.55, '#ffcc80'); grad.addColorStop(1, '#fff3e0');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  // Matahari terbenam + bedeng hias.
  circle(ctx, 1060, 150, 70, '#ff7043');
  circle(ctx, 1060, 150, 52, '#ffab91');
  for (let i = 0; i < 4; i++) {
    const x = 180 + i * 240;
    ctx.fillStyle = '#6d4c41';
    rr(ctx, x, 690, 200, 90, 12); ctx.fill();
    drawPlant(ctx, ['bayam', 'tomat', 'bunga', 'labu'][i], 3, 1, x + 100, 770, 1.4, state.time);
  }
  text(ctx, GAME.title, 640, 210, 84, '#fff8e1', 'bold', 'center');
  text(ctx, GAME.subtitle + ' — tanam, siram, panen, penuhi pesanan!', 640, 262, 26, '#5d4037', 'normal', 'center');
  text(ctx, 'Raih 600 Koin sebelum Festival Panen (Hari 21). Pesanan pasar dan hadiah musim', 640, 330, 20, '#4e342e', 'normal', 'center');
  text(ctx, 'menentukan apa yang sebaiknya kau tanam hari ini.', 640, 358, 20, '#4e342e', 'normal', 'center');
  text(ctx, 'Klik benih → klik bedeng untuk menanam • 💧 siram tiap hari agar tumbuh', 640, 420, 18, '#3e2723', 'normal', 'center');
  text(ctx, 'Panen tanaman matang • Akhiri hari dengan Spasi • P jeda • M suara', 640, 448, 18, '#3e2723', 'normal', 'center');
  if (state.best > 0) text(ctx, `Rekor koin: ${state.best}`, 640, 500, 18, '#5d4037', 'bold', 'center');
  const z = hitZones(state);
  const pulse = 0.75 + 0.25 * Math.sin(state.time / 300);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, z.buttons.start.x, z.buttons.start.y, z.buttons.start.w, z.buttons.start.h, 14); ctx.fill();
  ctx.globalAlpha = 1;
  text(ctx, '▶  MULAI BERKEBUN', z.buttons.start.x + 200, z.buttons.start.y + 42, 26, '#fff', 'bold', 'center');
}

function drawSummary(ctx, state) {
  drawPlay(ctx, state, state.time);
  overlay(ctx);
  const s = state.daySummary;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 390, 130, 500, 480, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, `🌙 Hari ${s.day} Selesai`, 640, 190, 30, PALETTE.ink, 'bold', 'center');
  text(ctx, `Cuaca besok: ${WEATHER[s.nextWeather].icon} ${WEATHER[s.nextWeather].name}`, 640, 232, 18, PALETTE.ink, 'normal', 'center');
  const rows = [
    ['Koin didapat hari ini', `+${s.earned} 🪙`],
    ['Panen hari ini', `${s.harvested} tanaman`],
    ['Bedeng yang tumbuh', `${s.grown} bedeng`],
    ['Dimakan ulat', `${s.eaten} bedeng`],
    ['Pesanan selesai', `${s.contractsDone} pesanan`],
    ['Total koin', `${state.coins} / ${GAME.targetCoins} 🪙`],
  ];
  let y = 280;
  for (const [k, v] of rows) {
    text(ctx, k, 430, y, 17, PALETTE.ink, 'normal');
    text(ctx, v, 850, y, 17, PALETTE.ink, 'bold', 'right');
    y += 38;
  }
  const z = hitZones(state);
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, z.buttons.continue.x, z.buttons.continue.y, z.buttons.continue.w, z.buttons.continue.h, 12); ctx.fill();
  text(ctx, `Lanjut ke Hari ${s.day + 1} (Spasi)`, 640, z.buttons.continue.y + 37, 20, '#fff', 'bold', 'center');
}

function drawEnd(ctx, state, won) {
  drawPlay(ctx, state, state.time);
  overlay(ctx);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 340, 150, 600, 440, 16); ctx.fill();
  ctx.strokeStyle = won ? '#f9a825' : PALETTE.panelEdge; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, won ? '🎉 FESTIVAL PANEN!' : '🍂 Musim Berakhir', 640, 230, 40, PALETTE.ink, 'bold', 'center');
  text(ctx, won
    ? `Target 600 Koin tercapai di Hari ${state.day}!`
    : `Koin ${state.coins} dari target ${GAME.targetCoins} — belum cukup.`,
    640, 282, 20, PALETTE.ink, 'normal', 'center');
  text(ctx, `Total panen: ${state.harvestCount} tanaman • Pesanan selesai: ${state.contractsDone}`, 640, 330, 18, PALETTE.muted, 'normal', 'center');
  text(ctx, `Rekor koin: ${state.best}`, 640, 366, 18, PALETTE.ink, 'bold', 'center');
  const z = hitZones(state);
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, z.buttons.restart.x, z.buttons.restart.y, z.buttons.restart.w, z.buttons.restart.h, 12); ctx.fill();
  text(ctx, '↻  Main Lagi (R)', 640, z.buttons.restart.y + 37, 20, '#fff', 'bold', 'center');
}

export function render(ctx, state) {
  const time = state.time;
  if (state.screen === 'title') { drawTitle(ctx, state); return; }
  if (state.screen === 'summary') { drawSummary(ctx, state); return; }
  if (state.screen === 'win') { drawEnd(ctx, state, true); return; }
  if (state.screen === 'lose') { drawEnd(ctx, state, false); return; }
  drawPlay(ctx, state, time);
  if (state.paused) {
    overlay(ctx);
    text(ctx, '⏸ Jeda', 640, 380, 48, '#fff8e1', 'bold', 'center');
    text(ctx, 'Tekan P untuk lanjut', 640, 430, 20, '#ffe0b2', 'normal', 'center');
  }
}
