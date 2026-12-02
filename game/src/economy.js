// Kebun Teras Pagi v3 — economy: pesanan pasar berdeadline + harga harian bergerak.
import { cropById, cropIds } from './crops.js';
import { range, pick } from './random.js';
import { seasonForDay } from './config.js';

export const ORDER_REWARD_MULT = 1.5;

export function makeOrder(rng, day, daysTotal) {
  const crop = pick(rng, cropIds());
  const qty = range(rng, 2, 5);
  const deadline = Math.min(daysTotal, day + range(rng, 3, 5));
  const reward = Math.round(qty * cropById(crop).sell * ORDER_REWARD_MULT);
  return { id: `o${day}_${Math.floor(rng() * 1e9)}`, crop, qty, deadline, reward, done: false };
}

export function makeOrders(rng, day, daysTotal, count = 4) {
  const orders = [];
  const used = new Set();
  while (orders.length < count) {
    const o = makeOrder(rng, day, daysTotal);
    if (used.has(o.crop) && orders.length < 3) continue;
    used.add(o.crop);
    orders.push(o);
  }
  return orders;
}

// Harga jual hari ini: harga dasar ±20% (acak ber-seed). Simpan harga kemarin untuk panah.
export function makePrices(rng) {
  const prices = {};
  const prev = {};
  for (const id of cropIds()) {
    const base = cropById(id).sell;
    prices[id] = Math.max(1, Math.round(base * (0.8 + rng() * 0.4)));
    prev[id] = base;
  }
  return { prices, prev };
}

export function rollPrices(rng, prices) {
  const prev = { ...prices };
  for (const id of cropIds()) {
    const base = cropById(id).sell;
    prices[id] = Math.max(1, Math.round(base * (0.8 + rng() * 0.4)));
  }
  return prev;
}

// Harga jual akhir: harga pasar x bonus musim (+50% untuk tanaman bonus musim ini).
export function sellPrice(state, cropId) {
  const season = seasonForDay(state.day);
  const mult = season.bonus.includes(cropId) ? 1.5 : 1;
  return Math.round(state.prices[cropId] * mult);
}
