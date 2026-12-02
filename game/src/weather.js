// Kebun Teras Pagi v3 — weather: cuaca per hari + ramalan 2 hari ke depan.
// Semua cuaca 21 hari dihitung sekali saat reset dari RNG ber-seed (deterministik).
import { seasonForDay } from './config.js';

export const WEATHER = {
  cerah: { name: 'Cerah', rain: 0, icon: 'matahari', color: '#f2c230' },
  berawan: { name: 'Berawan', rain: 0, icon: 'awan', color: '#9aa5b1' },
  hujan: { name: 'Hujan', rain: 1, icon: 'hujan', color: '#6fa8c9' },
  deras: { name: 'Hujan Deras', rain: 2, icon: 'deras', color: '#4a7ba6' },
};

// Peluang cuaca per musim (jumlah = 1).
const TABLE = {
  'Musim Semi': [['cerah', 0.45], ['berawan', 0.30], ['hujan', 0.20], ['deras', 0.05]],
  'Kemarau': [['cerah', 0.60], ['berawan', 0.30], ['hujan', 0.08], ['deras', 0.02]],
  'Musim Hujan': [['cerah', 0.20], ['berawan', 0.30], ['hujan', 0.35], ['deras', 0.15]],
};

export function buildWeather(rng, daysTotal) {
  const list = [];
  for (let d = 1; d <= daysTotal; d += 1) {
    const season = seasonForDay(d);
    const table = TABLE[season.name];
    const roll = rng();
    let acc = 0;
    let type = 'cerah';
    for (const [name, p] of table) {
      acc += p;
      if (roll < acc) { type = name; break; }
    }
    list.push(type);
  }
  return list;
}

export function weatherForDay(weatherList, day) {
  return weatherList[day - 1] || 'cerah';
}

export function forecastForDay(weatherList, day) {
  return [weatherForDay(weatherList, day + 1), weatherForDay(weatherList, day + 2)];
}
