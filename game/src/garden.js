// Kebun Senja v2 — aturan permainan: tanah bermemori, musim, pasar bergerak,
// pesanan berdeadline, hama, lebah, kompos, upgrade, pencapaian.
// Semua keacakan lewat rand ber-seed (deterministik); render hanya menggambar state.

import {
  ACHIEVEMENTS, BEDS_EXTRA, BEDS_START, CAN_LEVELS, CROPS, DAYS_TOTAL,
  ENERGY_PER_DAY, EXPANSION_COST, MOISTURE_MAX, SEASONS, START_COINS, TARGET_COINS,
  cropById, seasonBonusCrop, seasonOf,
} from './config.js';
import { rangeInt } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

function emptyBed() {
  return { crop: null, growth: 0, moisture: 2, fertility: 2, pest: null };
}

function rollWeather(rand) {
  const r = rand();
  if (r < 0.55) return 'cerah';
  if (r < 0.75) return 'hujan';
  if (r < 0.9) return 'panas';
  return 'berangin';
}

function rollPrices(rand, day) {
  const prices = {};
  const bonus = seasonBonusCrop(day);
  for (const c of CROPS) {
    const fluct = 0.8 + rand() * 0.4;
    let p = Math.max(1, Math.round(c.sell * fluct * (c.id === bonus ? 1.5 : 1)));
    prices[c.id] = p;
  }
  return prices;
}

function makeOrder(rand, day) {
  // Pesanan cenderung meminta tanaman musim ini atau yang cepat panen.
  const bonus = seasonBonusCrop(day);
  const pool = CROPS.filter((c) => c.id === bonus || c.days <= 4);
  const crop = pool[rangeInt(rand, 0, pool.length - 1)];
  const qty = rangeInt(rand, 2, 4);
  const deadline = Math.min(DAYS_TOTAL, day + rangeInt(rand, 2, 4));
  return {
    id: `${day}-${Math.floor(rand() * 1e9)}`,
    crop: crop.id, qty, deadline,
    reward: Math.round(crop.sell * qty * 1.5),
  };
}

export function createGarden(rand) {
  const state = {
    day: 1,
    coins: START_COINS,
    energy: ENERGY_PER_DAY,
    seeds: { bayam: 6, wortel: 3, tomat: 2 },
    harvest: {},
    beds: [],
    orders: [],
    prices: {},
    prevPrices: {},
    weather: 'cerah',
    canLevel: 0,
    expansion: false,
    compost: 0,
    harvestCount: 0,
    achievements: {},
    stats: { harvested: 0, ordersDone: 0, earned: 0, planted: 0, watered: 0 },
    toast: 'Selamat datang di Kebun Senja! Tanam bayam, siram, panen sebelum Festival.',
    won: false,
    lost: false,
  };
  for (let i = 0; i < BEDS_START + BEDS_EXTRA; i += 1) state.beds.push(emptyBed());
  state.weather = rollWeather(rand);
  state.prices = rollPrices(rand, 1);
  state.prevPrices = { ...state.prices };
  for (let i = 0; i < 4; i += 1) state.orders.push(makeOrder(rand, 1));
  return { state, rand };
}

export function activeBeds(g) {
  return g.state.expansion ? g.state.beds.length : BEDS_START;
}

export function bedAt(g, index) {
  return g.state.beds[index];
}

export function isMature(bed) {
  if (!bed.crop) return false;
  return bed.growth >= cropById(bed.crop).days;
}

export function priceOf(g, cropId) {
  return g.state.prices[cropId] ?? cropById(cropId).sell;
}

export function unlockAchievement(g, id) {
  if (g.state.achievements[id]) return false;
  g.state.achievements[id] = true;
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (a) g.state.toast = `Pencapaian: ${a.name} — ${a.desc}!`;
  return true;
}

function spendEnergy(g, n = 1) {
  if (g.state.energy < n) {
    g.state.toast = 'Energi habis! Akhiri hari untuk memulihkan energi.';
    return false;
  }
  g.state.energy -= n;
  return true;
}

// ---- Aksi pemain (masing-masing mengembalikan true bila berhasil) ----

export function plant(g, bedIndex, cropId) {
  const s = g.state;
  const bed = s.beds[bedIndex];
  if (!bed || bedIndex >= activeBeds(g)) return false;
  if (bed.crop) {
    s.toast = 'Bedeng ini sudah ditanami.';
    return false;
  }
  const crop = cropById(cropId);
  if (!crop) return false;
  if ((s.seeds[cropId] ?? 0) <= 0) {
    s.toast = `Tidak ada benih ${crop.name}. Beli dulu di panel bawah.`;
    return false;
  }
  if (!spendEnergy(g)) return false;
  s.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  bed.pest = null;
  s.stats.planted += 1;
  s.toast = `${crop.name} ditanam di bedeng ${bedIndex + 1}. Siram agar tumbuh!`;
  return true;
}

export function water(g, bedIndex) {
  const s = g.state;
  const bed = s.beds[bedIndex];
  if (!bed || bedIndex >= activeBeds(g) || !bed.crop) return false;
  if (bed.moisture >= MOISTURE_MAX) {
    s.toast = 'Tanah bedeng ini sudah basah.';
    return false;
  }
  if (!spendEnergy(g)) return false;
  bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + CAN_LEVELS[s.canLevel].water);
  s.stats.watered += 1;
  s.toast = `Disiram! Kelembapan bedeng ${bedIndex + 1} jadi ${bed.moisture}/${MOISTURE_MAX}.`;
  return true;
}

export function harvest(g, bedIndex) {
  const s = g.state;
  const bed = s.beds[bedIndex];
  if (!bed || bedIndex >= activeBeds(g) || !isMature(bed)) return false;
  if (!spendEnergy(g)) return false;
  const crop = cropById(bed.crop);
  s.harvest[bed.crop] = (s.harvest[bed.crop] ?? 0) + 1;
  s.harvestCount += 1;
  s.stats.harvested += 1;
  if (s.harvestCount % 3 === 0) s.compost += 1;
  bed.crop = null;
  bed.growth = 0;
  bed.fertility = Math.max(0, bed.fertility - 1);
  if (s.stats.harvested === 1) unlockAchievement(g, 'panen1');
  if (s.stats.harvested === 10) unlockAchievement(g, 'panen10');
  s.toast = `Panen ${crop.name}! ${s.compost > 0 ? `Kompos: ${s.compost}.` : ''} Jual di pasar atau penuhi pesanan.`;
  return true;
}

export function removePest(g, bedIndex) {
  const s = g.state;
  const bed = s.beds[bedIndex];
  if (!bed || bedIndex >= activeBeds(g) || !bed.pest) return false;
  if (!spendEnergy(g)) return false;
  const pest = bed.pest;
  bed.pest = null;
  s.toast = pest === 'ulat' ? 'Ulat diusir! Tanaman aman lagi.' : 'Siput diusir! Tanaman aman lagi.';
  return true;
}

export function applyCompost(g, bedIndex) {
  const s = g.state;
  const bed = s.beds[bedIndex];
  if (!bed || bedIndex >= activeBeds(g)) return false;
  if (s.compost <= 0) {
    s.toast = 'Tidak ada kompos. Panen 3 tanaman untuk 1 kompos.';
    return false;
  }
  if (!spendEnergy(g)) return false;
  s.compost -= 1;
  bed.fertility = Math.min(2, bed.fertility + 1);
  if (bed.crop) {
    bed.growth = Math.min(cropById(bed.crop).days, bed.growth + 1);
    s.toast = `Kompos diberikan: bedeng ${bedIndex + 1} subur lagi dan tumbuh lebih cepat!`;
  } else {
    s.toast = `Kompos diberikan: bedeng ${bedIndex + 1} subur lagi, siap ditanami.`;
  }
  return true;
}

export function buySeed(g, cropId) {
  const s = g.state;
  const crop = cropById(cropId);
  if (!crop) return false;
  if (s.coins < crop.seed) {
    s.toast = `Koin kurang untuk benih ${crop.name} (${crop.seed} koin).`;
    return false;
  }
  s.coins -= crop.seed;
  s.seeds[cropId] = (s.seeds[cropId] ?? 0) + 1;
  s.toast = `Beli benih ${crop.name} (${crop.seed} koin).`;
  return true;
}

export function sellCrop(g, cropId) {
  const s = g.state;
  const n = s.harvest[cropId] ?? 0;
  if (n <= 0) return false;
  const gain = n * priceOf(g, cropId);
  s.coins += gain;
  s.stats.earned += gain;
  s.harvest[cropId] = 0;
  const crop = cropById(cropId);
  s.toast = `Jual ${n} ${crop.name}: +${gain} koin!`;
  if (s.coins >= 500) unlockAchievement(g, 'koin500');
  return true;
}

export function sellAll(g) {
  const s = g.state;
  let gain = 0;
  let count = 0;
  for (const id of Object.keys(s.harvest)) {
    const n = s.harvest[id];
    if (n > 0) {
      gain += n * priceOf(g, id);
      count += n;
      s.harvest[id] = 0;
    }
  }
  if (count === 0) {
    s.toast = 'Tidak ada panen untuk dijual.';
    return false;
  }
  s.coins += gain;
  s.stats.earned += gain;
  s.toast = `Jual semua panen (${count} hasil): +${gain} koin!`;
  if (s.coins >= 500) unlockAchievement(g, 'koin500');
  return true;
}

export function fulfillOrder(g, orderIndex) {
  const s = g.state;
  const order = s.orders[orderIndex];
  if (!order) return false;
  if ((s.harvest[order.crop] ?? 0) < order.qty) {
    s.toast = `Butuh ${order.qty} ${cropById(order.crop).name} di inventaris panen.`;
    return false;
  }
  s.harvest[order.crop] -= order.qty;
  s.coins += order.reward;
  s.stats.earned += order.reward;
  s.stats.ordersDone += 1;
  s.orders.splice(orderIndex, 1);
  if (s.stats.ordersDone === 1) unlockAchievement(g, 'order1');
  s.toast = `Pesanan selesai! +${order.reward} koin (hadiah 1,5×).`;
  if (s.coins >= 500) unlockAchievement(g, 'koin500');
  return true;
}

export function buyExpansion(g) {
  const s = g.state;
  if (s.expansion) return false;
  if (s.coins < EXPANSION_COST) {
    s.toast = `Perluasan bedeng butuh ${EXPANSION_COST} koin (6 bedeng baru).`;
    return false;
  }
  s.coins -= EXPANSION_COST;
  s.expansion = true;
  s.toast = 'Perluasan dibuka! 6 bedeng baru siap ditanami.';
  return true;
}

export function buyCan(g) {
  const s = g.state;
  const next = s.canLevel + 1;
  if (next >= CAN_LEVELS.length) {
    s.toast = 'Kaleng sudah yang terbaik (Perak).';
    return false;
  }
  const cost = CAN_LEVELS[next].cost;
  if (s.coins < cost) {
    s.toast = `${CAN_LEVELS[next].name} butuh ${cost} koin.`;
    return false;
  }
  s.coins -= cost;
  s.canLevel = next;
  s.toast = `Upgrade: ${CAN_LEVELS[next].name}! Sekali siram +${CAN_LEVELS[next].water} kelembapan.`;
  return true;
}

// ---- Pergantian hari ----

function hasMatureSunflowerNeighbor(g, index) {
  const cols = 6;
  const row = Math.floor(index / cols);
  const col = index % cols;
  for (const d of [-1, 1]) {
    const c = col + d;
    if (c < 0 || c >= cols) continue;
    const nb = g.state.beds[row * cols + c];
    if (nb && nb.crop === 'bunga' && isMature(nb)) return true;
  }
  return false;
}

export function endDay(g) {
  const s = g.state;
  const rand = g.rand;
  if (s.day >= DAYS_TOTAL) {
    // Festival Panen: jual semua sisa panen, lalu nilai.
    let gain = 0;
    for (const id of Object.keys(s.harvest)) {
      gain += (s.harvest[id] ?? 0) * priceOf(g, id);
      s.harvest[id] = 0;
    }
    s.coins += gain;
    s.stats.earned += gain;
    if (s.coins >= TARGET_COINS) {
      s.won = true;
      unlockAchievement(g, 'menang');
      s.toast = `FESTIVAL PANEN! ${s.coins} koin — target ${TARGET_COINS} tercapai!`;
    } else {
      s.lost = true;
      s.toast = `Festival Panen berakhir: ${s.coins}/${TARGET_COINS} koin. Target tidak tercapai.`;
    }
    return s.won ? 'win' : 'lose';
  }
  s.day += 1;
  s.energy = ENERGY_PER_DAY;
  s.weather = rollWeather(rand);
  s.prevPrices = { ...s.prices };
  s.prices = rollPrices(rand, s.day);
  // Fajar: hujan menyiram dulu, lalu tumbuh, lalu tanah mengering.
  const rainy = s.weather === 'hujan';
  const hot = s.weather === 'panas';
  const n = activeBeds(g);
  for (let i = 0; i < n; i += 1) {
    const bed = s.beds[i];
    if (rainy) bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + 2);
    if (bed.crop) {
      if (bed.moisture >= 1) {
        let grow = bed.fertility === 0 ? 0.5 : 1;
        if (hasMatureSunflowerNeighbor(g, i)) grow += 1;
        bed.growth = Math.min(cropById(bed.crop).days, bed.growth + grow);
      }
      if (bed.pest) bed.growth = Math.max(0, bed.growth - 1);
    }
    bed.moisture = Math.max(0, bed.moisture - (hot ? 2 : 1));
  }
  // Hama baru (maks 2 per hari).
  let spawned = 0;
  for (let i = 0; i < n && spawned < 2; i += 1) {
    const bed = s.beds[i];
    if (!bed.crop || bed.pest) continue;
    const chance = s.day >= 15 ? 0.12 : 0.08;
    if (rand() < chance) {
      bed.pest = s.day >= 15 ? 'siput' : 'ulat';
      spawned += 1;
    }
  }
  // Pesanan kedaluwarsa hilang, isi lagi sampai 4.
  s.orders = s.orders.filter((o) => o.deadline >= s.day);
  while (s.orders.length < 4) s.orders.push(makeOrder(rand, s.day));
  if (s.day === 15) unlockAchievement(g, 'musim3');
  const season = SEASONS[seasonOf(s.day)];
  s.toast = `Hari ${s.day} — Musim ${season.name} (${s.weather}). Bonus: ${cropById(season.bonusCrop).name} +50%!`;
  return 'play';
}

// ---- Autopilot (untuk adegan screenshot + uji menang/kalah) ----

function bestCropForDay(g, affordable) {
  const s = g.state;
  const bonus = seasonBonusCrop(s.day);
  // Tanaman bonus musim dulu (paling menguntungkan), lalu yang tercepat lunas.
  // Tanaman yang dipesan pasar (dan masih sempat panen sebelum deadline)
  // didahulukan — pesanan adalah sumber koin terbesar.
  const need = {};
  for (const o of s.orders) {
    const have = (s.harvest[o.crop] ?? 0) + s.beds.filter((b) => b.crop === o.crop).length;
    if (have < o.qty && s.day + cropById(o.crop).days <= o.deadline) {
      need[o.crop] = (need[o.crop] ?? 0) + (o.qty - have);
    }
  }
  const scored = CROPS.filter((c) => c.seed <= affordable && s.day + c.days <= DAYS_TOTAL).map((c) => {
    const sellPrice = priceOf(g, c.id);
    const profitPerDay = (sellPrice - c.seed) / c.days;
    return { crop: c, score: (c.id === bonus ? 100 : 0) + (need[c.id] ? 80 : 0) + profitPerDay };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.length > 0 ? scored[0].crop : null;
}

export function autoPlayDay(g) {
  const s = g.state;
  const n = activeBeds(g);
  // 1. Panen yang matang.
  for (let i = 0; i < n; i += 1) if (isMature(s.beds[i])) harvest(g, i);
  // 2. Usir hama.
  for (let i = 0; i < n; i += 1) if (s.beds[i].pest) removePest(g, i);
  // 3. Penuhi pesanan yang bisa dipenuhi.
  for (let i = s.orders.length - 1; i >= 0; i -= 1) fulfillOrder(g, i);
  // 4. Jual panen yang tidak dipesan (sisakan yang dipesan).
  const reserved = {};
  for (const o of s.orders) reserved[o.crop] = (reserved[o.crop] ?? 0) + o.qty;
  for (const id of Object.keys(s.harvest)) {
    const keep = reserved[id] ?? 0;
    const sell = (s.harvest[id] ?? 0) - keep;
    if (sell > 0) {
      s.coins += sell * priceOf(g, id);
      s.stats.earned += sell * priceOf(g, id);
      s.harvest[id] = keep;
    }
  }
  // 5. Beli perluasan + upgrade kaleng bila mampu dan masih awal.
  if (!s.expansion && s.coins >= EXPANSION_COST + 80 && s.day <= 12) buyExpansion(g);
  if (s.canLevel === 0 && s.coins >= 120) buyCan(g);
  if (s.canLevel === 1 && s.coins >= 220 && s.day >= 8) buyCan(g);
  // 6. Siram dulu bedeng yang ditanami dan kering (kelembapan <= 1) — tanaman
  //    yang sudah tumbuh didahulukan daripada menanam yang baru.
  for (let i = 0; i < n; i += 1) {
    const bed = s.beds[i];
    if (bed.crop && !isMature(bed) && bed.moisture <= 1) water(g, i);
  }
  // 7. Tanam bedeng kosong — sisakan energi untuk menyiram yang baru ditanam.
  //    Sesekali tanam varietas lain (bukan cuma yang paling untung) supaya kebun
  //    beragam: panen bertahap, hama tidak menyerang satu jenis saja.
  for (let i = 0; i < n; i += 1) {
    if (s.energy <= 2) break;
    const bed = s.beds[i];
    if (bed.crop) continue;
    let crop = bestCropForDay(g, s.coins);
    if (g.rand() < 0.45) {
      const variety = CROPS[(i * 3 + s.day) % CROPS.length];
      if (variety.seed <= s.coins && s.day + variety.days <= DAYS_TOTAL && variety.id !== (crop && crop.id)) {
        crop = variety;
      }
    }
    if (!crop) break;
    if ((s.seeds[crop.id] ?? 0) <= 0) buySeed(g, crop.id);
    plant(g, i, crop.id);
  }
  // 8. Siram tanaman yang baru ditanam bila masih ada energi.
  for (let i = 0; i < n; i += 1) {
    const bed = s.beds[i];
    if (bed.crop && bed.moisture < MOISTURE_MAX && s.energy > 0) water(g, i);
  }
  // 9. Kompos ke bedeng kesuburan rendah yang ditanami (bila energi tersisa).
  for (let i = 0; i < n; i += 1) {
    const bed = s.beds[i];
    if (bed.crop && bed.fertility <= 1 && s.compost > 0 && s.energy > 6) applyCompost(g, i);
  }
  return endDay(g);
}

export function autoPlayFull(g) {
  let result = 'play';
  while (result === 'play') result = autoPlayDay(g);
  return result;
}

export function autoPlayIdle(g) {
  // Pemain yang tidak pernah berbuat apa-apa: pasti kalah (uji jalur kalah).
  let result = 'play';
  while (result === 'play') result = endDay(g);
  return result;
}
