// Kebun Senja — cuaca harian dan hama.
import { GAME, SEASONS } from './config.js';
import { pickWeighted, pickRandom } from './random.js';

// Gulir cuaca untuk satu hari (seeded). Mengembalikan { weather, dry }.
export function rollWeather(state) {
  const season = SEASONS[state.seasonIndex];
  const weather = pickWeighted(state.rng, season.weather);
  return weather;
}

// Hujan di awal hari menyiram semua bedeng gratis (+2 kelembapan).
export function applyRain(state) {
  if (state.weather !== 'hujan') return 0;
  let n = 0;
  for (const bed of state.beds) {
    if (bed.crop && bed.moisture < GAME.maxMoisture) {
      bed.moisture = Math.min(GAME.maxMoisture, bed.moisture + 2);
      n++;
    }
  }
  return n;
}

// Ulat muncul di bedeng bertanaman acak (lebih sering saat hujan).
export function spawnPest(state) {
  const chance = state.weather === 'hujan' ? GAME.pestChanceRain : GAME.pestChance;
  if (state.rng() > chance) return null;
  const planted = state.beds
    .map((b, i) => (b.crop && !b.pest ? i : -1))
    .filter((i) => i >= 0);
  if (planted.length === 0) return null;
  const index = pickRandom(state.rng, planted);
  state.beds[index].pest = true;
  return index;
}
