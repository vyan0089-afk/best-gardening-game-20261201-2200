// Kebun Teras Pagi v3 — config: semua konstanta game di satu tempat.
export const W = 1280;
export const H = 800;
export const DAYS_TOTAL = 21;
export const ENERGY_PER_DAY = 30;
export const TARGET_COINS = 900;
export const START_COINS = 140;
export const COLS = 6;
export const ROWS = 4;

// Teras: 0 = paling atas (dingin, lambat, tanaman mahal), 3 = lembah (panas, cepat).
export const TERRACES = [
  { name: 'Teras Embun', temp: 'dingin', mod: 0.75, note: 'Atas · dingin · tumbuh lambat, tanaman mahal' },
  { name: 'Teras Kabut', temp: 'sejuk', mod: 1.0, note: 'Sejuk · tumbuh normal' },
  { name: 'Teras Mentari', temp: 'hangat', mod: 1.15, note: 'Hangat · tumbuh lebih cepat' },
  { name: 'Teras Lembah', temp: 'panas', mod: 1.3, note: 'Bawah · panas · tumbuh paling cepat' },
];

// Musim: 3 musim x 7 hari. Tanaman bonus musim dijual +50%.
export const SEASONS = [
  { name: 'Musim Semi', from: 1, to: 7, bonus: ['bayam', 'stroberi'], color: '#8fc97e' },
  { name: 'Kemarau', from: 8, to: 14, bonus: ['cabai', 'tomat'], color: '#e8b34b' },
  { name: 'Musim Hujan', from: 15, to: 21, bonus: ['labu', 'jagung'], color: '#6fa8c9' },
];

export function seasonForDay(day) {
  for (const s of SEASONS) if (day >= s.from && day <= s.to) return s;
  return SEASONS[2];
}

// Tata letak layar 1280x800.
export const LAYOUT = {
  hudH: 64,
  bedsX: 16,
  bedsY: 76,
  bedW: 148,
  bedH: 118,
  bedGapX: 8,
  bedGapY: 12,
  panelX: 956,
  panelW: 308,
  bottomY: 596,
};

// Kaleng penyiram: level 0 Tembaga (+3 lembap), 1 Perak (+4), 2 Emas (+5).
export const CANS = [
  { name: 'Kaleng Tembaga', power: 3, cost: 0 },
  { name: 'Kaleng Perak', power: 4, cost: 120 },
  { name: 'Kaleng Emas', power: 5, cost: 300 },
];

export const MAX_MOISTURE = 4;
export const MAX_FERTILITY = 2;
