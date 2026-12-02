// Kebun Teras Pagi v3 — crops: 10 tanaman. Tiap tanaman punya jadwal panen,
// harga benih/jual, teras favorit, dan tanaman pendamping (tetangga yang
// mempercepat tumbuhnya +50%).
export const CROPS = [
  { id: 'bayam', name: 'Bayam', seed: 4, sell: 9, days: 2, terrace: 'any', companion: 'wortel', shape: 'leaf', color: '#3f9e4d', fruit: '#7ed07a', desc: 'Cepat panen, murah' },
  { id: 'wortel', name: 'Wortel', seed: 6, sell: 14, days: 3, terrace: 'bottom', companion: 'bayam', shape: 'root', color: '#e88030', fruit: '#f5a65b', desc: 'Suka teras bawah' },
  { id: 'matahari', name: 'Bunga Matahari', seed: 5, sell: 12, days: 3, terrace: 'any', companion: 'stroberi', shape: 'flower', color: '#f2c230', fruit: '#6b4a1f', desc: 'Memanggil lebah' },
  { id: 'cabai', name: 'Cabai', seed: 8, sell: 20, days: 4, terrace: 'bottom', companion: 'tomat', shape: 'bush', color: '#2e7d32', fruit: '#d92626', desc: 'Pedas, laku di Kemarau' },
  { id: 'tomat', name: 'Tomat', seed: 9, sell: 22, days: 4, terrace: 'top', companion: 'cabai', shape: 'vine', color: '#3a7d33', fruit: '#e03131', desc: 'Suka teras atas' },
  { id: 'terong', name: 'Terong', seed: 10, sell: 24, days: 4, terrace: 'top', companion: 'melon', shape: 'fruit', color: '#6a3fa0', fruit: '#8e44ad', desc: 'Ungu, mahal' },
  { id: 'labu', name: 'Labu', seed: 12, sell: 30, days: 5, terrace: 'bottom', companion: 'jagung', shape: 'pumpkin', color: '#e8862a', fruit: '#f59e42', desc: 'Besar, laku di Hujan' },
  { id: 'stroberi', name: 'Stroberi', seed: 14, sell: 34, days: 5, terrace: 'top', companion: 'matahari', shape: 'berry', color: '#c2255c', fruit: '#e64980', desc: 'Manis, suka teras atas' },
  { id: 'jagung', name: 'Jagung', seed: 13, sell: 32, days: 6, terrace: 'bottom', companion: 'labu', shape: 'stalk', color: '#f0b429', fruit: '#ffd43b', desc: 'Tinggi, panen lama' },
  { id: 'melon', name: 'Melon', seed: 18, sell: 46, days: 6, terrace: 'top', companion: 'terong', shape: 'melon', color: '#2f9e44', fruit: '#69b34c', desc: 'Paling mahal' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function cropIds() {
  return CROPS.map((c) => c.id);
}

// Tahap tumbuh 0..5: 0 benih, 1 kecambah, 2 anakan, 3 semak, 4 berbunga/berbuah, 5 SIAP PANEN.
export function stageOf(progress, days) {
  if (progress >= days) return 5;
  return Math.min(4, Math.floor((progress / days) * 5));
}

export const STAGE_NAMES = ['Benih', 'Kecambah', 'Anakan', 'Semak', 'Berbuah', 'SIAP PANEN'];
