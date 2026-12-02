// Kebun Senja — tuning dan data tanaman/musim.
// Semua angka diukur lewat auto-player (lihat shots.js), bukan asumsi.
export const GAME = {
  title: 'KEBUN SENJA',
  subtitle: 'Taman Pasar Musim',
  canvasWidth: 1280,
  canvasHeight: 800,
  bedsCols: 4,
  bedsRows: 3,
  bedCount: 12,
  energyPerDay: 10,
  startCoins: 40,
  targetCoins: 600,
  totalDays: 21,
  daysPerSeason: 7,
  maxMoisture: 3,
  maxFertility: 2,
  compostPerHarvests: 2, // 1 kompos tiap 2 panen
  pestChance: 0.22,
  pestChanceRain: 0.38,
};

// Tanaman: growDays = jumlah hari tersiram sampai matang.
export const CROPS = {
  bayam:   { name: 'Bayam',          growDays: 2, seedPrice: 4,  sellPrice: 9,  leaf: '#2e7d32', fruit: '#66bb6a', key: '1' },
  wortel:  { name: 'Wortel',         growDays: 3, seedPrice: 6,  sellPrice: 14, leaf: '#43a047', fruit: '#ef6c00', key: '2' },
  cabai:   { name: 'Cabai',          growDays: 3, seedPrice: 7,  sellPrice: 16, leaf: '#2e7d32', fruit: '#d32f2f', key: '3' },
  tomat:   { name: 'Tomat',          growDays: 4, seedPrice: 9,  sellPrice: 22, leaf: '#388e3c', fruit: '#e53935', key: '4' },
  bunga:   { name: 'Bunga Matahari', growDays: 5, seedPrice: 8,  sellPrice: 18, leaf: '#558b2f', fruit: '#fdd835', key: '5' },
  labu:    { name: 'Labu',           growDays: 6, seedPrice: 12, sellPrice: 34, leaf: '#33691e', fruit: '#fb8c00', key: '6' },
};
export const CROP_IDS = ['bayam', 'wortel', 'cabai', 'tomat', 'bunga', 'labu'];

// Musim: 3 musim x 7 hari = 21 hari. bonusCrop +50% harga jual.
export const SEASONS = [
  { name: 'Semi',    bonusCrop: 'bayam', sky: '#ffe0b2', weather: { cerah: 0.45, berawan: 0.35, hujan: 0.20 } },
  { name: 'Kemarau', bonusCrop: 'cabai', sky: '#ffcc80', weather: { cerah: 0.65, berawan: 0.25, hujan: 0.10 } },
  { name: 'Hujan',   bonusCrop: 'labu',  sky: '#b3e5fc', weather: { cerah: 0.25, berawan: 0.35, hujan: 0.40 } },
];

export const WEATHER = {
  cerah:  { name: 'Cerah',  icon: '☀', dry: 2 },
  berawan:{ name: 'Berawan',icon: '☁', dry: 1 },
  hujan:  { name: 'Hujan',  icon: '🌧', dry: 0 },
};

export const PALETTE = {
  skyTop: '#ffd9a0', skyBottom: '#fff3e0',
  soilDry: '#a1887f', soilWet: '#6d4c41', soilEdge: '#5d4037',
  bedGrass: '#7cb342', path: '#d7ccc8',
  panel: '#fff8e1', panelEdge: '#d7a86a', ink: '#3e2723', muted: '#8d6e63',
  accent: '#e65100', good: '#2e7d32', gold: '#f9a825', water: '#29b6f6',
  card: '#fffde7', danger: '#c62828',
};
