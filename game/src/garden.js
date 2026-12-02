// Kebun Teras Pagi v3 — garden: state + semua aturan main.
// Satu-satunya file yang mengubah state permainan. Semua acak lewat RNG ber-seed.
import { COLS, ROWS, DAYS_TOTAL, ENERGY_PER_DAY, TARGET_COINS, START_COINS, TERRACES, CANS, MAX_MOISTURE, MAX_FERTILITY, seasonForDay } from './config.js';
import { makeRng, chance, range } from './random.js';
import { cropById, cropIds, stageOf } from './crops.js';
import { buildWeather, weatherForDay, WEATHER } from './weather.js';
import { makeOrders, makeOrder, makePrices, rollPrices, sellPrice } from './economy.js';

export const BED_COUNT = COLS * ROWS;

export function bedIndex(t, c) { return t * COLS + c; }
export function bedTerrace(i) { return Math.floor(i / COLS); }
export function bedCol(i) { return i % COLS; }

export function createState(seed) {
  const rng = makeRng(seed);
  const weather = buildWeather(rng, DAYS_TOTAL);
  const { prices, prev } = makePrices(rng);
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) {
    beds.push({ crop: null, progress: 0, moisture: 2, fertility: 1, pest: null, pestDays: 0, bee: false });
  }
  return {
    seed, rng,
    day: 1, coins: START_COINS, energy: ENERGY_PER_DAY,
    target: TARGET_COINS, daysTotal: DAYS_TOTAL,
    seeds: { bayam: 8, wortel: 6, matahari: 4, cabai: 4, tomat: 3, terong: 3, labu: 2, stroberi: 2, jagung: 2, melon: 2 },
    harvest: {},
    beds, orders: makeOrders(rng, 1, DAYS_TOTAL), prices, prevPrices: prev,
    weather, compost: 0, canLevel: 0,
    achievements: {}, stats: { harvested: 0, ordersDone: 0, earned: 0, planted: 0, watered: 0, sold: 0 },
    screen: 'title', won: false, over: false, paused: false, muted: false,
    best: 0, toast: '', toastUntil: 0, frame: 0, tool: 'plant',
    selectedSeed: 'bayam', selectedBed: -1,
    particles: [], daySummary: null, log: [],
  };
}

export function seasonOf(state) { return seasonForDay(state.day); }
export function weatherToday(state) { return weatherForDay(state.weather, state.day); }
export function isReady(state, bed) {
  if (!bed.crop) return false;
  return bed.progress >= cropById(bed.crop).days;
}
export function bedStage(state, bed) {
  if (!bed.crop) return -1;
  return stageOf(bed.progress, cropById(bed.crop).days);
}

// Tetangga ortogonal (atas/bawah/kiri/kanan) — untuk tanam pendamping + kaskade.
export function neighbors(i) {
  const t = bedTerrace(i), c = bedCol(i);
  const out = [];
  if (t > 0) out.push(bedIndex(t - 1, c));
  if (t < ROWS - 1) out.push(bedIndex(t + 1, c));
  if (c > 0) out.push(bedIndex(t, c - 1));
  if (c < COLS - 1) out.push(bedIndex(t, c + 1));
  return out;
}

export function hasCompanion(state, i) {
  const bed = state.beds[i];
  if (!bed.crop) return false;
  const want = cropById(bed.crop).companion;
  return neighbors(i).some((n) => state.beds[n].crop === want);
}

function say(state, text) {
  state.toast = text;
  state.toastUntil = state.frame + 150;
  state.log.push(`H${state.day}: ${text}`);
}

export function unlock(state, id, name) {
  if (state.achievements[id]) return;
  state.achievements[id] = true;
  say(state, `Pencapaian: ${name}!`);
}

export function plant(state, i) {
  const bed = state.beds[i];
  const cropId = state.selectedSeed;
  if (state.screen !== 'play' || state.energy <= 0) return false;
  if (bed.crop) { say(state, 'Bedeng sudah ada tanamannya'); return false; }
  if ((state.seeds[cropId] || 0) <= 0) { say(state, `Benih ${cropById(cropId).name} habis — beli dulu`); return false; }
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.progress = 0;
  bed.pest = null;
  bed.pestDays = 0;
  state.energy -= 1;
  state.stats.planted += 1;
  state.particles.push({ kind: 'plant', bed: i, t: 0 });
  return true;
}

// Siram: +daya kaleng ke bedeng ini, +1 kaskade ke bedeng tepat di bawahnya (teras bawah).
export function water(state, i) {
  const bed = state.beds[i];
  if (state.screen !== 'play' || state.energy <= 0) return false;
  const power = CANS[state.canLevel].power;
  bed.moisture = Math.min(MAX_MOISTURE, bed.moisture + power);
  const t = bedTerrace(i), c = bedCol(i);
  let cascaded = false;
  if (t < ROWS - 1) {
    const below = state.beds[bedIndex(t + 1, c)];
    if (below.moisture < MAX_MOISTURE) {
      below.moisture = Math.min(MAX_MOISTURE, below.moisture + 1);
      cascaded = true;
      state.particles.push({ kind: 'cascade', bed: bedIndex(t + 1, c), t: 0 });
    }
  }
  state.energy -= 1;
  state.stats.watered += 1;
  state.particles.push({ kind: 'water', bed: i, t: 0 });
  if (cascaded) say(state, `Disiram + kaskade ke teras bawah!`);
  return true;
}

export function harvestBed(state, i) {
  const bed = state.beds[i];
  if (state.screen !== 'play' || state.energy <= 0) return false;
  if (!isReady(state, bed)) return false;
  const crop = cropById(bed.crop);
  state.harvest[bed.crop] = (state.harvest[bed.crop] || 0) + 1;
  state.stats.harvested += 1;
  if (state.stats.harvested === 1) unlock(state, 'panen1', 'Panen Pertama');
  if (state.stats.harvested === 10) unlock(state, 'panen10', '10 Panen');
  if (state.stats.harvested % 3 === 0) {
    state.compost += 1;
    say(state, `Panen ${crop.name}! Kompos +1`);
  }
  bed.crop = null;
  bed.progress = 0;
  bed.pest = null;
  bed.pestDays = 0;
  bed.fertility = Math.max(0, bed.fertility - 1);
  state.energy -= 1;
  state.particles.push({ kind: 'harvest', bed: i, t: 0 });
  checkOrders(state);
  return true;
}

export function applyCompost(state, i) {
  const bed = state.beds[i];
  if (state.screen !== 'play' || state.energy <= 0) return false;
  if (state.compost <= 0) { say(state, 'Tidak ada kompos (1 per 3 panen)'); return false; }
  if (bed.crop) { say(state, 'Kompos hanya untuk bedeng kosong'); return false; }
  state.compost -= 1;
  bed.fertility = MAX_FERTILITY;
  state.energy -= 1;
  unlock(state, 'kompos', 'Tukang Kompos');
  say(state, 'Kompos dipakai — kesuburan penuh!');
  return true;
}

export function removePest(state, i) {
  const bed = state.beds[i];
  if (!bed.pest) return false;
  bed.pest = null;
  bed.pestDays = 0;
  say(state, 'Hama diusir!');
  return true;
}

export function buySeed(state, cropId, n = 1) {
  const crop = cropById(cropId);
  const cost = crop.seed * n;
  if (state.coins < cost) { say(state, 'Koin tidak cukup'); return false; }
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + n;
  return true;
}

export function upgradeCan(state) {
  if (state.canLevel >= CANS.length - 1) return false;
  const next = CANS[state.canLevel + 1];
  if (state.coins < next.cost) { say(state, `Butuh ${next.cost} koin untuk ${next.name}`); return false; }
  state.coins -= next.cost;
  state.canLevel += 1;
  say(state, `Kaleng naik: ${next.name} (+${next.power} lembap)!`);
  return true;
}

export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const id of Object.keys(state.harvest)) {
    const n = state.harvest[id];
    if (n <= 0) continue;
    total += n * sellPrice(state, id);
    count += n;
    state.harvest[id] = 0;
  }
  if (count === 0) { say(state, 'Tidak ada panen untuk dijual'); return 0; }
  state.coins += total;
  state.stats.earned += total;
  state.stats.sold += count;
  if (state.coins >= 500) unlock(state, 'koin500', '500 Koin');
  say(state, `Terjual ${count} panen: +${total} koin`);
  return total;
}

// Jual hanya panen yang harganya sedang bagus (>= harga dasar), kecuali
// mendekati akhir (hari >= 19) — saat itu jual semua sebelum Festival.
export function sellSmart(state) {
  let total = 0;
  let count = 0;
  for (const id of Object.keys(state.harvest)) {
    const n = state.harvest[id];
    if (n <= 0) continue;
    if (state.day < 19 && state.prices[id] < cropById(id).sell) continue; // tahan, tunggu harga naik
    total += n * sellPrice(state, id);
    count += n;
    state.harvest[id] = 0;
  }
  if (count === 0) return 0;
  state.coins += total;
  state.stats.earned += total;
  state.stats.sold += count;
  if (state.coins >= 500) unlock(state, 'koin500', '500 Koin');
  return total;
}

// Pesanan selesai otomatis begitu inventaris panen mencukupi.
export function checkOrders(state) {
  for (const o of state.orders) {
    if (o.done) continue;
    const have = state.harvest[o.crop] || 0;
    if (have >= o.qty) {
      state.harvest[o.crop] = have - o.qty;
      state.coins += o.reward;
      state.stats.earned += o.reward;
      state.stats.ordersDone += 1;
      o.done = true;
      say(state, `Pesanan selesai! +${o.reward} koin`);
      if (state.stats.ordersDone === 1) unlock(state, 'pesanan1', 'Pesanan Pertama');
    }
  }
  state.orders = state.orders.filter((o) => !o.done);
  while (state.orders.length < 4) {
    state.orders.push(makeOrder(state.rng, state.day, state.daysTotal));
  }
}

function terracesAllPlanted(state) {
  for (let t = 0; t < ROWS; t += 1) {
    let any = false;
    for (let c = 0; c < COLS; c += 1) if (state.beds[bedIndex(t, c)].crop) any = true;
    if (!any) return false;
  }
  return true;
}

export function endDay(state) {
  if (state.screen !== 'play') return;
  const w = WEATHER[weatherToday(state)];
  let grew = 0;
  let ready = 0;
  // Hujan di awal hari: semua bedeng +lembap.
  if (w.rain > 0) {
    for (const bed of state.beds) bed.moisture = Math.min(MAX_MOISTURE, bed.moisture + w.rain);
  }
  // Lebah: bunga matahari mekar (tahap >= 3) memberi +50% tumbuh ke bedeng tetangga.
  const beeBeds = new Set();
  for (let i = 0; i < BED_COUNT; i += 1) {
    const bed = state.beds[i];
    if (bed.crop === 'matahari' && bedStage(state, bed) >= 3) {
      for (const n of neighbors(i)) beeBeds.add(n);
    }
  }
  for (let i = 0; i < BED_COUNT; i += 1) {
    const bed = state.beds[i];
    bed.bee = beeBeds.has(i);
    if (!bed.crop) continue;
    if (bed.pest) {
      bed.pestDays += 1;
      continue; // hama membekukan pertumbuhan
    }
    const before = bedStage(state, bed);
    if (bed.moisture > 0) {
      let rate = TERRACES[bedTerrace(i)].mod;
      if (bed.fertility >= MAX_FERTILITY) rate *= 1.5;
      if (hasCompanion(state, i)) rate *= 1.5;
      if (bed.bee) rate *= 1.5;
      bed.progress += rate;
      if (bedStage(state, bed) > before) grew += 1;
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
    if (isReady(state, bed)) ready += 1;
  }
  // Hama baru: ulat 6% per bedeng bertanaman; siput +8% saat hujan.
  for (let i = 0; i < BED_COUNT; i += 1) {
    const bed = state.beds[i];
    if (!bed.crop || bed.pest) continue;
    if (chance(state.rng, 0.06)) bed.pest = 'ulat';
    else if (w.rain > 0 && chance(state.rng, 0.08)) bed.pest = 'siput';
  }
  if (terracesAllPlanted(state)) unlock(state, 'teras', 'Semua Teras Ditanami');
  state.prevPrices = rollPrices(state.rng, state.prices);
  // Pesanan kedaluwarsa diganti.
  state.orders = state.orders.filter((o) => o.deadline >= state.day + 1);
  while (state.orders.length < 4) {
    state.orders.push(makeOrder(state.rng, state.day, state.daysTotal));
  }
  state.daySummary = { grew, ready, rain: w.rain, weather: w.name };
  state.day += 1;
  state.energy = ENERGY_PER_DAY;
  if (state.day > state.daysTotal) {
    state.screen = 'over';
    state.over = true;
    state.won = state.coins >= state.target;
    state.best = Math.max(state.best, state.coins);
  }
}
