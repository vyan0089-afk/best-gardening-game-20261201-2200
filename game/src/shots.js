// Kebun Teras Pagi v3 — shots: adegan ?shot= untuk screenshot + autopilot untuk uji.
// Semua adegan memainkan aturan asli dari taman segar dengan seed tetap — frame
// yang dihasilkan adalah permainan nyata, bukan mockup.
import { createState, plant, water, harvestBed, applyCompost, upgradeCan, sellAll, sellSmart, endDay, isReady, bedTerrace, bedIndex } from './garden.js';
import { cropById, cropIds } from './crops.js';
import { seasonForDay, TERRACES } from './config.js';
import { weatherForDay, WEATHER } from './weather.js';
import { COLS, ROWS } from './config.js';

// Pilih tanaman terbaik untuk satu bedeng kosong.
// - Modal kecil (<150 koin): tanaman cepat-murah dulu untuk membangun modal.
// - Modal besar: pendapatan per aksi (tanam + siram + panen) tertinggi.
// - Filter kematangan memakai hari EFEKTIF (hari nominal / mod teras + 1 hari cadangan)
//   supaya tanaman lambat di teras dingin tidak ditanam saat tidak sempat matang.
function bestCropForBed(state, t) {
  const day = state.day;
  const season = seasonForDay(day);
  const mod = TERRACES[t].mod;
  const effDays = (crop) => Math.ceil(crop.days / mod) + 1;
  // 1. Tanaman yang dibutuhkan pesanan aktif dan sempat panen sebelum deadline
  // (pakai hari nominal — pesanan bernilai 1,5x jadi layak dikejar meski mepet).
  for (const o of state.orders) {
    const crop = cropById(o.crop);
    const have = state.harvest[o.crop] || 0;
    if (have < o.qty && day + crop.days <= o.deadline && day + effDays(crop) <= state.daysTotal) {
      return o.crop;
    }
  }
  // 2. Skor per modal.
  const rich = state.coins >= 150;
  let best = null;
  let bestScore = -1;
  for (const id of cropIds()) {
    const crop = cropById(id);
    if (day + effDays(crop) > state.daysTotal) continue;
    let revenue = crop.sell;
    if (season.bonus.includes(id)) revenue *= 1.5;
    const actions = 1 + Math.ceil(crop.days / 2) + 1; // tanam + siram + panen
    let score = rich ? revenue / actions : revenue / crop.days;
    if (crop.terrace === 'top' && t <= 1) score *= 1.3;
    if (crop.terrace === 'bottom' && t >= 2) score *= 1.3;
    if ((state.seeds[id] || 0) > 0) score *= 1.2; // sudah punya benih = tanpa biaya
    if (score > bestScore) { bestScore = score; best = id; }
  }
  return best || 'bayam';
}

// Satu hari autopilot (bot menang): panen → jual → siram → tanam → kompos → akhiri hari.
export function autoplayDay(state) {
  // 1. Panen semua yang siap.
  for (let i = 0; i < state.beds.length && state.energy > 0; i += 1) {
    if (isReady(state, state.beds[i])) harvestBed(state, i);
  }
  // 2. Jual panen yang harganya sedang bagus (tahan yang murah, kecuali akhir game).
  sellSmart(state);
  // 3. Siram bedeng bertanaman yang KERING (lembap 0 dulu — tanaman tidak tumbuh
  // di tanah kering; lembap 1 hanya disiram bila besok tidak hujan).
  const tomorrowRain = state.day < state.daysTotal ? (WEATHER[weatherForDay(state.weather, state.day + 1)].rain > 0) : false;
  const dry0 = [];
  const dry1 = [];
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    if (bed.crop && bed.moisture === 0) dry0.push(i);
    else if (bed.crop && bed.moisture === 1 && !tomorrowRain) dry1.push(i);
  }
  for (const i of [...dry0, ...dry1]) {
    if (state.energy <= 0) break;
    water(state, i);
  }
  // 4. Tanam bedeng kosong (variasi: rotasi per indeks + hari supaya tidak monokultur).
  // Batas variasi: satu jenis tanaman maksimal 6 bedeng — bila pilihan terbaik sudah
  // menuhinya, pilih tanaman terbaik BERIKUTNYA yang masih jarang (tampilan kebun
  // jadi beragam dan risiko harga tidak menumpuk di satu tanaman).
  const cropCount = {};
  for (const b of state.beds) if (b.crop) cropCount[b.crop] = (cropCount[b.crop] || 0) + 1;
  function variedCrop(t) {
    let pick = bestCropForBed(state, t);
    if ((cropCount[pick] || 0) < 6) return pick;
    let alt = null;
    let altScore = -1;
    for (const id of cropIds()) {
      if (id === pick || (cropCount[id] || 0) >= 6) continue;
      const crop = cropById(id);
      if (state.day + crop.days > state.daysTotal) continue;
      const score = crop.sell / crop.days;
      if (score > altScore) { altScore = score; alt = id; }
    }
    return alt || pick;
  }
  for (let i = 0; i < state.beds.length && state.energy > 0; i += 1) {
    const bed = state.beds[i];
    if (bed.crop) continue;
    const t = bedTerrace(i);
    let cropId = variedCrop(t);
    // Variasi: sesekali tanam pendamping dari bedeng tetangga.
    if ((i + state.day) % 5 === 0) {
      const nb = state.beds[(i + 1) % state.beds.length];
      if (nb.crop) {
        const comp = cropById(nb.crop).companion;
        if (cropById(comp).days + state.day <= state.daysTotal) cropId = comp;
      }
    }
    if ((state.seeds[cropId] || 0) <= 0) {
      // Beli benih bila koin cukup (sisakan 5 koin cadangan); kalau tidak mampu,
      // jatuh ke bayam termurah; kalau itu pun tidak mampu, lewati bedeng ini.
      const crop = cropById(cropId);
      if (state.coins - crop.seed >= 5) {
        state.coins -= crop.seed;
        state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
      } else if ((state.seeds.bayam || 0) > 0 || state.coins - 4 >= 5) {
        cropId = 'bayam';
        if ((state.seeds.bayam || 0) <= 0) {
          state.coins -= 4;
          state.seeds.bayam = (state.seeds.bayam || 0) + 1;
        }
      } else {
        continue;
      }
    }
    state.selectedSeed = cropId;
    plant(state, i);
    cropCount[cropId] = (cropCount[cropId] || 0) + 1;
  }
  // 4b. Sisa energi: siram juga bedeng lembap 1 (mencegah hari tanpa tumbuh).
  for (let i = 0; i < state.beds.length && state.energy > 0; i += 1) {
    const bed = state.beds[i];
    if (bed.crop && bed.moisture === 1) water(state, i);
  }
  // 5. Kompos ke bedeng kosong yang tandus.
  for (let i = 0; i < state.beds.length && state.energy > 0 && state.compost > 0; i += 1) {
    const bed = state.beds[i];
    if (!bed.crop && bed.fertility === 0) applyCompost(state, i);
  }
  // 6. Upgrade kaleng bila koin berlebih.
  if (state.canLevel === 0 && state.coins >= 180) upgradeCan(state);
  else if (state.canLevel === 1 && state.coins >= 420) upgradeCan(state);
  endDay(state);
}

// Mainkan sampai akhir (mode 'win' = bot di atas; 'idle' = tidak berbuat apa-apa).
export function runAutoplay(state, mode) {
  let days = 0;
  while (state.screen === 'play' && days < 30) {
    if (mode === 'win') autoplayDay(state);
    else endDay(state);
    days += 1;
  }
  return {
    mode, days, won: state.won, coins: state.coins,
    harvested: state.stats.harvested, ordersDone: state.stats.ordersDone,
    earned: state.stats.earned,
  };
}

// Adegan screenshot: kembalikan { screen, best } untuk digambar.
export function stageShot(name, state) {
  const fresh = createState(state.seed);
  fresh.screen = 'play';
  fresh.best = state.best || 0;
  if (name === 'day3') {
    for (let d = 0; d < 2; d += 1) autoplayDay(fresh);
    fresh.screen = 'play';
    return { state: fresh, screen: 'play', best: fresh.best };
  }
  if (name === 'harvest') {
    for (let d = 0; d < 8; d += 1) autoplayDay(fresh);
    fresh.screen = 'play';
    return { state: fresh, screen: 'play', best: fresh.best };
  }
  if (name === 'festival') {
    const result = runAutoplay(fresh, 'win');
    fresh.screen = 'over';
    return { state: fresh, screen: 'over', best: Math.max(fresh.best, fresh.coins), result };
  }
  // 'start' (dan lainnya): taman demo 4 hari, layar judul di atasnya.
  for (let d = 0; d < 4; d += 1) autoplayDay(fresh);
  fresh.screen = 'title';
  return { state: fresh, screen: 'title', best: fresh.best };
}
