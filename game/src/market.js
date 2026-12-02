// Kebun Senja — pasar: pesanan (kontrak) dan hadiah musim.
import { CROPS, CROP_IDS } from './config.js';
import { pickRandom } from './random.js';

let contractId = 1;

export function makeContract(state, day) {
  const crop = pickRandom(state.rng, CROP_IDS);
  const qty = 2 + Math.floor(state.rng() * 3); // 2..4
  const deadline = day + 3 + Math.floor(state.rng() * 3); // +3..+5 hari
  const reward = Math.round(CROPS[crop].sellPrice * qty * 1.5);
  return { id: contractId++, crop, qty, got: 0, deadline, reward, done: false };
}

export function makeContracts(state, day, count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(makeContract(state, day));
  return out;
}

// Panen memenuhi pesanan yang cocok. Mengembalikan koin hadiah yang didapat.
export function deliverHarvest(state, cropId, count) {
  let bonus = 0;
  for (const c of state.contracts) {
    if (c.done || c.crop !== cropId) continue;
    const need = c.qty - c.got;
    const give = Math.min(need, count);
    c.got += give;
    count -= give;
    if (c.got >= c.qty) {
      c.done = true;
      bonus += c.reward;
      state.coins += c.reward;
      state.messages.push({
        text: `Pesanan ${CROPS[cropId].name} selesai! +${c.reward} Koin`,
        t: 0,
      });
    }
    if (count <= 0) break;
  }
  return bonus;
}

// Di akhir hari: pesanan selesai/kedaluwarsa diganti yang baru.
export function refreshContracts(state) {
  const kept = [];
  for (const c of state.contracts) {
    if (c.done || c.deadline < state.day) continue; // selesai/kedaluwarsa
    kept.push(c);
  }
  while (kept.length < 3) kept.push(makeContract(state, state.day));
  state.contracts = kept;
}
