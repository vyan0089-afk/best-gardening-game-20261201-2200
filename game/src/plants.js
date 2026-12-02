// Kebun Teras Pagi v3 — plants: menggambar 10 tanaman, masing-masing 6 tahap
// visual (0 benih … 5 siap panen) dengan bentuk dan warna yang berbeda.
// (x, y) = titik tanah tempat tanaman berdiri; size = lebar bedeng.
export function drawPlant(ctx, crop, stage, x, y, size, sway) {
  const s = size / 100;
  const h = (0.22 + stage * 0.16) * 100 * s; // tinggi tanaman
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(sway * 0.02 + x * 0.01) * 0.03 * Math.min(1, stage / 3));
  if (stage === 0) {
    // Benih: 3 titik di tanah.
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(dx * s, -3 * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const leaf = crop.color;
  const fruit = crop.fruit;
  const stemH = h;
  if (crop.shape === 'flower') {
    // Bunga matahari: batang tinggi + kepala bunga besar.
    ctx.strokeStyle = '#2f7d33';
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -stemH); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-10 * s, -stemH * 0.5, 12 * s, 5 * s, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10 * s, -stemH * 0.65, 12 * s, 5 * s, 0.5, 0, Math.PI * 2); ctx.fill();
    const headR = (stage >= 3 ? 13 : 7) * s;
    ctx.fillStyle = '#f2c230';
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * headR * 1.15, -stemH + Math.sin(a) * headR * 1.15, 5 * s, 3 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a1f';
    ctx.beginPath(); ctx.arc(0, -stemH, headR * 0.8, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'stalk') {
    // Jagung: batang tinggi berdaun + tongkol kuning.
    ctx.strokeStyle = '#3a7d33';
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -stemH); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, r] of [[-12, -0.35, 0.6], [12, -0.55, -0.6], [-11, -0.7, 0.5]]) {
      ctx.beginPath(); ctx.ellipse(dx * s, stemH * dy, 14 * s, 4.5 * s, r, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 4) {
      ctx.fillStyle = fruit;
      ctx.beginPath(); ctx.ellipse(6 * s, -stemH * 0.55, 7 * s, 13 * s, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8f5c8';
      ctx.beginPath(); ctx.ellipse(6 * s, -stemH * 0.55, 4 * s, 10 * s, 0.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'pumpkin') {
    // Labu: sulur merambat + labu besar oranye.
    ctx.strokeStyle = '#2f7d33';
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14 * s, -stemH * 0.4, 4 * s, -stemH * 0.6); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-8 * s, -stemH * 0.3, 12 * s, 6 * s, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10 * s, -stemH * 0.5, 11 * s, 5 * s, 0.4, 0, Math.PI * 2); ctx.fill();
    if (stage >= 3) {
      const r = (stage >= 5 ? 15 : 10) * s;
      ctx.fillStyle = fruit;
      ctx.beginPath(); ctx.arc(0, -6 * s, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d96f1e';
      ctx.lineWidth = 2 * s;
      for (const dx of [-6, 0, 6]) {
        ctx.beginPath(); ctx.arc(dx * s, -6 * s, r * 0.8, -1.2, 1.2); ctx.stroke();
      }
      ctx.fillStyle = '#3a7d33';
      ctx.fillRect(-2 * s, (-6 - r - 4) * s, 4 * s, 6 * s);
    }
  } else if (crop.shape === 'melon') {
    // Melon: sulur + buah bulat hijau bergaris.
    ctx.strokeStyle = '#2f7d33';
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14 * s, -stemH * 0.4, -4 * s, -stemH * 0.6); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(8 * s, -stemH * 0.3, 12 * s, 6 * s, 0.4, 0, Math.PI * 2); ctx.fill();
    if (stage >= 3) {
      const r = (stage >= 5 ? 14 : 9) * s;
      ctx.fillStyle = fruit;
      ctx.beginPath(); ctx.arc(0, -6 * s, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1d6b2f';
      ctx.lineWidth = 2 * s;
      for (const dx of [-5, 0, 5]) {
        ctx.beginPath(); ctx.arc(dx * s, -6 * s, r * 0.75, -1.1, 1.1); ctx.stroke();
      }
    }
  } else if (crop.shape === 'root') {
    // Wortel: daun hijau + ujung wortel oranye yang muncul di tahap akhir.
    ctx.fillStyle = '#3a9e4d';
    for (const dx of [-10, -3, 4, 11]) {
      ctx.beginPath(); ctx.ellipse(dx * s, -stemH * 0.55, 4 * s, stemH * 0.4, dx * 0.03, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 4) {
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.moveTo(-6 * s, -4 * s); ctx.lineTo(6 * s, -4 * s); ctx.lineTo(0, (stage >= 5 ? 10 : 5) * s); ctx.closePath(); ctx.fill();
    }
  } else if (crop.shape === 'berry') {
    // Stroberi: semak rendah + buah merah berbintik.
    ctx.fillStyle = leaf;
    for (const [dx, dy, r] of [[-10, -0.2, 10], [0, -0.35, 12], [10, -0.2, 10]]) {
      ctx.beginPath(); ctx.arc(dx * s, stemH * dy, r * s, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 4) {
      const n = stage >= 5 ? 4 : 2;
      const spots = [[-8, -0.25], [6, -0.4], [0, -0.15], [12, -0.2]];
      for (let i = 0; i < n; i += 1) {
        const [dx, dy] = spots[i];
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.arc(dx * s, stemH * dy, 5 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect((dx - 1) * s, (stemH * dy - 1) * s, 1.5 * s, 1.5 * s);
      }
    }
  } else {
    // leaf / bush / vine / fruit: semak + buah berwarna di tahap 4-5.
    ctx.fillStyle = leaf;
    const blobs = [[-11, -0.25, 11], [0, -0.42, 13], [11, -0.25, 11], [0, -0.2, 12]];
    for (const [dx, dy, r] of blobs) {
      ctx.beginPath(); ctx.arc(dx * s, stemH * dy, Math.max(4, r * (0.5 + stage * 0.12)) * s, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 3) {
      // Kuncup bunga putih kecil.
      ctx.fillStyle = '#fff8e1';
      for (const [dx, dy] of [[-6, -0.5], [7, -0.55]]) {
        ctx.beginPath(); ctx.arc(dx * s, stemH * dy, 3 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (stage >= 4) {
      const n = stage >= 5 ? 4 : 2;
      const spots = [[-9, -0.3], [8, -0.35], [0, -0.5], [11, -0.18]];
      for (let i = 0; i < n; i += 1) {
        const [dx, dy] = spots[i];
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.arc(dx * s, stemH * dy, 5 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
}

// Ikon kecil tanaman (untuk panel benih): bentuk disederhanakan di kotak 20x20.
export function drawCropIcon(ctx, crop, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = crop.color;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(2, 2, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
