// Kebun Senja v2 — semua angka dan isi permainan di satu tempat.
// Musim: 21 hari = 3 musim x 7 hari. Target: 900 koin sebelum Festival Panen (hari 21).

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const STEP = 1 / 60;
export const BEST_KEY = 'kebun-senja-v2-best';
export const DAYS_TOTAL = 21;
export const TARGET_COINS = 900;
export const ENERGY_PER_DAY = 20;
export const START_COINS = 60;
export const MOISTURE_MAX = 4;
export const BEDS_START = 12;
export const BEDS_EXTRA = 6;
export const EXPANSION_COST = 150;
export const CAN_LEVELS = [
  { name: 'Kaleng Kayu', water: 2, cost: 0 },
  { name: 'Kaleng Tembaga', water: 3, cost: 60 },
  { name: 'Kaleng Perak', water: 4, cost: 150 },
];

// Tanaman: id, nama, hari tumbuh, harga benih, harga jual dasar, musim bonus, warna.
export const CROPS = [
  { id: 'bayam', name: 'Bayam', short: 'Bayam', days: 2, seed: 3, sell: 15, season: 0, leaf: '#3f9e4d', fruit: '#7ed957' },
  { id: 'wortel', name: 'Wortel', short: 'Wortel', days: 3, seed: 5, sell: 23, season: -1, leaf: '#2f8f3e', fruit: '#ff8c2f' },
  { id: 'terong', name: 'Terong', short: 'Terong', days: 3, seed: 6, sell: 26, season: -1, leaf: '#3a7d44', fruit: '#7b4bb3' },
  { id: 'tomat', name: 'Tomat', short: 'Tomat', days: 4, seed: 7, sell: 32, season: -1, leaf: '#2e7d32', fruit: '#e53935' },
  { id: 'cabai', name: 'Cabai', short: 'Cabai', days: 4, seed: 8, sell: 38, season: 1, leaf: '#2f7d3a', fruit: '#d32f2f' },
  { id: 'bunga', name: 'Bunga Matahari', short: 'Matahari', days: 5, seed: 10, sell: 28, season: -1, leaf: '#3d8b40', fruit: '#ffc233' },
  { id: 'stroberi', name: 'Stroberi', short: 'Stroberi', days: 5, seed: 12, sell: 50, season: -1, leaf: '#2e7d32', fruit: '#ff2e63' },
  { id: 'labu', name: 'Labu', short: 'Labu', days: 6, seed: 10, sell: 56, season: 2, leaf: '#2f7d33', fruit: '#ff7b1c' },
];

export const SEASONS = [
  { name: 'Semi', bonusCrop: 'bayam', skyTop: '#ffd98a', skyMid: '#ffb37a', skyBot: '#c86b98', sun: '#fff3b0', hill: '#7a9a5b', soil: '#8a5a33' },
  { name: 'Kemarau', bonusCrop: 'cabai', skyTop: '#ff9d5c', skyMid: '#ff7e5f', skyBot: '#a34a7a', sun: '#ffe066', hill: '#a8894f', soil: '#9a6a35' },
  { name: 'Hujan', bonusCrop: 'labu', skyTop: '#8fa8c8', skyMid: '#7d94b8', skyBot: '#5d6f92', sun: '#f5e6b8', hill: '#5f7d5a', soil: '#6e4a2c' },
];

export const WEATHERS = ['cerah', 'hujan', 'panas', 'berangin'];

export const ACHIEVEMENTS = [
  { id: 'panen1', name: 'Panen Pertama', desc: 'Panen 1 tanaman' },
  { id: 'panen10', name: 'Tukang Panen', desc: 'Panen 10 tanaman' },
  { id: 'order1', name: 'Pesanan Pertama', desc: 'Selesaikan 1 pesanan' },
  { id: 'musim3', name: 'Tiga Musim', desc: 'Sampai hari 15' },
  { id: 'koin500', name: 'Juragan Pasar', desc: 'Punya 500 koin' },
  { id: 'menang', name: 'Senja Abadi', desc: 'Menang Festival Panen' },
];

// Tata letak (koordinat kanvas 1280x800).
export const LAYOUT = {
  hud: { x: 0, y: 0, w: 1280, h: 56 },
  calendar: { x: 24, y: 62, w: 1232, h: 36 },
  beds: { x: 24, y: 112, w: 712, h: 448, cols: 6, bedW: 112, bedH: 140, gapX: 8, gapY: 8 },
  path: { x: 24, y: 566, w: 712, h: 78 },
  panel: { x: 760, y: 112, w: 496, h: 532 },
  bottom: { x: 24, y: 656, w: 1232, h: 132 },
};

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonOf(day) {
  return Math.min(2, Math.floor((day - 1) / 7));
}

export function seasonBonusCrop(day) {
  return SEASONS[seasonOf(day)].bonusCrop;
}
