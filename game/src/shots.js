// Kebun Senja — auto-player (uji keseimbangan + penyiap screenshot).
// Memainkan game lewat aksi yang sama dengan pemain (applyTool/endDay),
// jadi state yang dicapai adalah state permainan nyata, bukan mockup.
import { CROP_IDS, CROPS, GAME, SEASONS } from './config.js';
import { bedIsRipe, bedStage } from './garden.js';
import { bedRect } from './render.js';

// Pilih tanaman terbaik untuk ditanam di sisa hari yang ada.
function pickCropForDay(state, daysLeft) {
  // Dahulukan tanaman pesanan yang masih kurang.
  for (const c of state.contracts) {
    if (!c.done && c.deadline <= state.day + daysLeft) {
      const growing = state.beds.filter((b) => b.crop === c.crop).length;
      const owned = state.seeds[c.crop] || 0;
      if (growing + owned < c.qty && CROPS[c.crop].growDays <= daysLeft) return c.crop;
    }
  }
  const bonus = SEASONS[state.seasonIndex].bonusCrop;
  const candidates = CROP_IDS.filter((id) => CROPS[id].growDays <= daysLeft);
  if (candidates.length === 0) return 'bayam';
  // Tanaman bonus musim dulu bila waktunya cukup.
  if (candidates.includes(bonus)) return bonus;
  // Kalau tidak, yang nilai jual per harinya tertinggi.
  candidates.sort((a, b) =>
    (CROPS[b].sellPrice - CROPS[b].seedPrice) / CROPS[b].growDays -
    (CROPS[a].sellPrice - CROPS[a].seedPrice) / CROPS[a].growDays);
  return candidates[0];
}

// Satu hari penuh ala pemain yang masuk akal: panen, usir hama, siram,
// tanam, pupuk. Mengembalikan ringkasan aksi hari itu.
export function autoPlayDay(state, actions) {
  const log = { harvested: 0, watered: 0, planted: 0, pests: 0, composted: 0 };
  const daysLeft = GAME.totalDays - state.day;

  // 1. Panen semua yang matang.
  for (let i = 0; i < state.beds.length; i++) {
    if (bedIsRipe(state.beds[i])) {
      actions.applyTool(i);
      log.harvested += 1;
      if (state.energy <= 0 || state.screen !== 'play') return log;
    }
  }
  // 2. Usir hama.
  actions.selectTool('hand');
  for (let i = 0; i < state.beds.length; i++) {
    if (state.beds[i].pest) {
      actions.applyTool(i);
      log.pests += 1;
      if (state.energy <= 0 || state.screen !== 'play') return log;
    }
  }
  // 3. Siram bedeng bertanaman yang kering (dahulukan yang hampir matang).
  actions.selectTool('water');
  const thirsty = state.beds
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.crop && b.moisture < 2 && !bedIsRipe(b))
    .sort((x, y) =>
      (CROPS[x.b.crop].growDays - x.b.wateredDays) -
      (CROPS[y.b.crop].growDays - y.b.wateredDays));
  for (const { i } of thirsty) {
    actions.applyTool(i);
    log.watered += 1;
    if (state.energy <= 0 || state.screen !== 'play') return log;
  }
  // 4. Tanam di bedeng kosong.
  const empty = state.beds
    .map((b, i) => (b.crop ? -1 : i))
    .filter((i) => i >= 0);
  for (const i of empty) {
    const crop = pickCropForDay(state, daysLeft);
    if (state.coins < CROPS[crop].seedPrice && (state.seeds[crop] || 0) <= 0) continue;
    actions.selectTool(crop);
    actions.applyTool(i);
    log.planted += 1;
    if (state.energy <= 0 || state.screen !== 'play') return log;
  }
  // 5. Pupuk bedeng bernilai tertinggi bila ada kompos.
  if (state.compost > 0) {
    actions.selectTool('compost');
    const planted = state.beds
      .map((b, i) => ({ b, i }))
      .filter(({ b }) => b.crop && b.fertility < GAME.maxFertility && !bedIsRipe(b))
      .sort((x, y) => CROPS[y.b.crop].sellPrice - CROPS[x.b.crop].sellPrice);
    for (const { i } of planted) {
      if (state.compost <= 0) break;
      actions.applyTool(i);
      log.composted += 1;
      if (state.energy <= 0 || state.screen !== 'play') return log;
    }
  }
  return log;
}

// Main penuh 21 hari. Mengembalikan hasil (untuk uji keseimbangan).
export function autoPlayGame(state, actions) {
  actions.startGame();
  const days = [];
  while (state.day <= GAME.totalDays) {
    if (state.screen === 'win' || state.screen === 'lose') break;
    if (state.screen === 'summary') {
      actions.continueDay();
      continue;
    }
    if (state.screen !== 'play') break;
    const log = autoPlayDay(state, actions);
    days.push({ day: state.day, coins: state.coins, ...log });
    if (state.screen === 'win') break;
    actions.endDay();
  }
  return {
    coins: state.coins,
    days: state.day,
    win: state.screen === 'win',
    screen: state.screen,
    harvested: state.harvestCount,
    contractsDone: state.contractsDone,
    daysLog: days,
  };
}

// Siapkan state untuk screenshot lewat permainan nyata (bukan mockup).
export function setupShot(state, shot, actions) {
  const result = { shot, ok: true, note: '' };
  if (shot === 'start') {
    result.note = 'Layar judul.';
    window.__shotResult = result;
    return result;
  }
  actions.startGame();
  const playDays = (n) => {
    for (let d = 0; d < n; d++) {
      if (state.screen !== 'play') break;
      autoPlayDay(state, actions);
      if (state.screen === 'win') break;
      actions.endDay();
      if (state.screen === 'summary') actions.continueDay();
    }
  };
  if (shot === 'day3') {
    // Tanam berurutan dua hari agar pagi hari 3 menampilkan SEMUA tahap:
    // bayam matang (PANEN!), wortel/tomat tumbuh, cabai/bunga muda.
    actions.selectTool('bayam'); actions.applyTool(0);
    actions.selectTool('bayam'); actions.applyTool(1);
    actions.selectTool('wortel'); actions.applyTool(4);
    actions.selectTool('tomat'); actions.applyTool(5);
    actions.selectTool('water');
    for (const i of [0, 1, 4, 5]) actions.applyTool(i);
    actions.endDay();
    if (state.screen === 'summary') actions.continueDay();
    actions.selectTool('cabai'); actions.applyTool(2);
    actions.selectTool('bunga'); actions.applyTool(6);
    actions.selectTool('water');
    for (const i of [0, 1, 2, 4, 5, 6]) actions.applyTool(i);
    actions.endDay();
    if (state.screen === 'summary') actions.continueDay();
    actions.selectTool('water');
    const r = bedRect(5);
    state.mouse.x = r.x + r.w / 2;
    state.mouse.y = r.y + r.h / 2;
    const stages = state.beds.map((b) => (b.crop ? `${b.crop}:${bedStage(b)}` : '-')).join(' ');
    result.note = `Pagi hari 3: tahap bedeng [${stages}], koin=${state.coins}.`;
  } else if (shot === 'harvest') {
    playDays(8); // tiba pagi hari 9 (Musim Kemarau)
    actions.selectTool('hand');
    let ripe = state.beds.findIndex((b) => bedIsRipe(b));
    if (ripe < 0) ripe = 5;
    const r = bedRect(ripe);
    state.mouse.x = r.x + r.w / 2;
    state.mouse.y = r.y + r.h / 2;
    result.note = `Pagi hari 9: panen=${state.harvestCount}, koin=${state.coins}, bedeng matang=${ripe}.`;
  } else if (shot === 'festival') {
    const res = autoPlayGame(state, actions);
    result.win = res.win;
    result.coins = res.coins;
    result.ok = res.win;
    result.note = res.win
      ? `Menang di hari ${res.days} dengan ${res.coins} koin.`
      : `GAGAL menang: ${res.coins} koin di hari ${res.days} (layar ${res.screen}).`;
  } else {
    result.ok = false;
    result.note = `Shot tidak dikenal: ${shot}`;
  }
  window.__shotResult = result;
  return result;
}
