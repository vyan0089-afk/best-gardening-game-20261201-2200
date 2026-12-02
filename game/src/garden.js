// Kebun Senja — logika bedeng: tanam, siram, tumbuh, panen, kompos, hama.
import { CROPS, GAME, SEASONS } from './config.js';

export function makeEmptyBed() {
  return { crop: null, wateredDays: 0, moisture: 0, fertility: 0, pest: false };
}

export function makeBeds() {
  const beds = [];
  for (let i = 0; i < GAME.bedCount; i++) beds.push(makeEmptyBed());
  return beds;
}

// Tahap visual 0..3 dari hari tersiram. Matang bila wateredDays >= growDays.
export function bedStage(bed) {
  if (!bed.crop) return -1;
  const crop = CROPS[bed.crop];
  if (bed.wateredDays >= crop.growDays) return 3;
  return Math.floor((bed.wateredDays / crop.growDays) * 3);
}

export function bedIsRipe(bed) {
  return !!bed.crop && bed.wateredDays >= CROPS[bed.crop].growDays;
}

// Fraksi tumbuh 0..1 (untuk ukuran gambar tanaman).
export function bedGrowthFraction(bed) {
  if (!bed.crop) return 0;
  return Math.min(1, bed.wateredDays / CROPS[bed.crop].growDays);
}

// Bedeng tetangga (4-arah) dari indeks bedeng di grid 4 kolom x 3 baris.
export function bedNeighbours(index) {
  const col = index % GAME.bedsCols;
  const row = Math.floor(index / GAME.bedsCols);
  const out = [];
  if (col > 0) out.push(index - 1);
  if (col < GAME.bedsCols - 1) out.push(index + 1);
  if (row > 0) out.push(index - GAME.bedsCols);
  if (row < GAME.bedsRows - 1) out.push(index + GAME.bedsCols);
  return out;
}

// Apakah ada bunga matahari matang yang menarik lebah ke bedeng ini?
export function bedHasBees(beds, index) {
  for (const n of bedNeighbours(index)) {
    const nb = beds[n];
    if (nb.crop === 'bunga' && bedIsRipe(nb)) return true;
  }
  return false;
}

// Satu hari berlalu: tumbuh, kering, hama makan. Dipanggil sekali saat
// pemain mengakhiri hari. Mengembalikan ringkasan untuk layar malam.
export function advanceBeds(state) {
  const grown = [];
  const eaten = [];
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (!bed.crop) continue;
    const before = bed.wateredDays;
    if (bed.moisture > 0) {
      bed.wateredDays += bed.fertility >= GAME.maxFertility ? 2 : 1;
      if (bedHasBees(state.beds, i)) bed.wateredDays += 1;
    }
    if (bed.pest) bed.wateredDays = Math.max(0, bed.wateredDays - 1);
    bed.wateredDays = Math.min(bed.wateredDays, CROPS[bed.crop].growDays);
    bed.moisture = Math.max(0, bed.moisture - state.weatherDry);
    if (bed.wateredDays > before) grown.push(i);
    if (bed.pest && bed.wateredDays < before) eaten.push(i);
  }
  return { grown: grown.length, eaten: eaten.length };
}

// Harga jual satu hasil panen (bonus musim +50%).
export function sellPrice(state, cropId) {
  const base = CROPS[cropId].sellPrice;
  const season = SEASONS[state.seasonIndex];
  return season.bonusCrop === cropId ? Math.round(base * 1.5) : base;
}

// Panen bedeng matang. Mengembalikan koin yang didapat (0 bila gagal).
export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bedIsRipe(bed)) return 0;
  const cropId = bed.crop;
  const price = sellPrice(state, cropId);
  state.coins += price;
  state.harvest[cropId] = (state.harvest[cropId] || 0) + 1;
  state.harvestCount += 1;
  state.earnedToday += price;
  state.harvestedToday += 1;
  if (state.harvestCount % GAME.compostPerHarvests === 0) {
    state.compost += 1;
    state.messages.push({ text: '+1 Kompos dari sisa panen', t: 0 });
  }
  state.beds[index] = makeEmptyBed();
  state.beds[index].fertility = 0;
  return price;
}
