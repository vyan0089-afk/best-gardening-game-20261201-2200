// Adegan screenshot ?shot=start|day3|harvest|festival — semuanya dari permainan
// sungguhan yang dimainkan maju oleh autopilot dari state segar, seed yang sama
// selalu memberi frame yang sama.

import { CROPS } from './config.js';
import { autoPlayDay, autoPlayFull, createGarden } from './garden.js';
import { SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

// Susun taman demo untuk layar judul: bedeng di semua tahap, satu hama, kaleng di tangan.
function stageDemo(g) {
  const s = g.state;
  const demo = [
    ['bayam', 2, 3, 2], ['cabai', 2, 2, 2], ['wortel', 1, 3, 2],
    ['tomat', 3, 2, 1], ['bunga', 4, 2, 2], ['labu', 2, 1, 2],
    ['stroberi', 3, 2, 1], ['terong', 2, 3, 2], ['bayam', 1, 2, 2],
    ['wortel', 3, 1, 1], ['tomat', 1, 3, 2], ['cabai', 4, 2, 2],
  ];
  for (let i = 0; i < demo.length; i += 1) {
    const [crop, growth, moisture, fertility] = demo[i];
    const bed = s.beds[i];
    bed.crop = crop;
    bed.growth = growth;
    bed.moisture = moisture;
    bed.fertility = fertility;
  }
  s.beds[1].pest = 'ulat';
  s.day = 3;
  s.coins = 120;
  s.energy = 12;
  s.compost = 1;
  s.seeds = { bayam: 3, wortel: 2, terong: 1, tomat: 2, cabai: 1, bunga: 1, stroberi: 1, labu: 1 };
  s.harvest = { bayam: 2, wortel: 1 };
  return g;
}

export function stageShot(name, garden) {
  if (name === 'day3') {
    autoPlayDay(garden);
    autoPlayDay(garden);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'harvest') {
    for (let i = 0; i < 8; i += 1) autoPlayDay(garden);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'festival') {
    const result = autoPlayFull(garden);
    return { screen: result === 'win' ? SCREEN_WIN : SCREEN_LOSE };
  }
  // start (default): taman demo di balik layar judul.
  stageDemo(garden);
  return { screen: SCREEN_TITLE };
}

export function createDemoGarden(rand) {
  const g = createGarden(rand);
  stageDemo(g);
  return g;
}

export { CROPS };
