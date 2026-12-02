// Boot dan loop utama: layar judul, main, jeda, menang/kalah.
// ?seed=N menetapkan dunia. ?shot=start|day3|harvest|festival (dengan &seed=N)
// menggelar adegan itu, menggambarnya dua kali, lalu menandai window.__shotReady.
// ?autoplay=win|idle memainkan seluruh permainan sekaligus (untuk uji menang/kalah)
// dan menaruh hasilnya di window.__autoplayResult.

import { BEST_KEY, CROPS, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import {
  applyCompost, autoPlayFull, autoPlayIdle, buyCan, buyExpansion, createGarden,
  endDay, fulfillOrder, harvest, plant, removePest, sellAll, sellCrop, water,
} from './garden.js';
import {
  ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, ACTION_SEED_BASE,
  ACTION_TOOL_COMPOST, ACTION_TOOL_HARVEST, ACTION_TOOL_PLANT, ACTION_TOOL_WATER,
  createInput, inRect,
} from './input.js';
import {
  SCREEN_LOSE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN,
  actionRect, bedRect, createRenderer, harvestRect, orderRect, seedButtonRect,
  shopRect, toolButtonRect,
} from './render.js';
import { createDemoGarden, stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const autoplay = params.get('autoplay');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = 1280;
canvas.height = 800;
const audio = createAudio();
const renderer = createRenderer(canvas);
let garden = createDemoGarden(createRandom(seed));
// Hook uji (bukan bagian permainan): alat uji membaca state lewat ini.
window.__game = { state: () => garden.state };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage mati (jendela privat): rekor hanya bertahan kunjungan ini.
  }
}

function runShot(name) {
  // Adegan selalu mulai dari taman segar (bukan taman demo layar judul).
  garden = createGarden(createRandom(seed));
  window.__game = { state: () => garden.state };
  const scene = stageShot(name, garden);
  const best = Math.max(readBest(), garden.state.coins);
  let painted = 0;
  function paint() {
    renderer.draw(garden.state, scene.screen, best, {
      t: 1.0, selectedSeed: 'bayam', selectedTool: 'plant', selectedBed: 0,
    });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      window.__shotReady = true;
      window.__shotResult = { ok: true, screen: scene.screen, day: garden.state.day, coins: garden.state.coins };
    }
  }
  requestAnimationFrame(paint);
}

function runAutoplay(mode) {
  // Selalu dari taman segar (bukan taman demo layar judul).
  garden = createGarden(createRandom(seed));
  window.__game = { state: () => garden.state };
  const result = mode === 'idle' ? autoPlayIdle(garden) : autoPlayFull(garden);
  const s = garden.state;
  window.__autoplayResult = {
    result, coins: s.coins, day: s.day, harvested: s.stats.harvested,
    ordersDone: s.stats.ordersDone, earned: s.stats.earned,
  };
  const screen = result === 'win' ? SCREEN_WIN : SCREEN_LOSE;
  const best = Math.max(readBest(), s.coins);
  renderer.draw(s, screen, best, { t: 1.0, selectedSeed: 'bayam', selectedTool: 'plant', selectedBed: -1 });
  window.__shotReady = true;
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let selectedSeed = 'bayam';
  let selectedTool = 'plant';
  let selectedBed = -1;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    garden = createGarden(createRandom(seed));
    window.__game = { state: () => garden.state };
    screen = SCREEN_PLAY;
    selectedSeed = 'bayam';
    selectedTool = 'plant';
    selectedBed = -1;
    audio.day();
    announce('Bermain. Tanam benih, siram, panen sebelum Festival Panen hari 21.');
  }

  function finishDay(result) {
    if (result === 'win' || result === 'lose') {
      screen = result === 'win' ? SCREEN_WIN : SCREEN_LOSE;
      if (garden.state.coins > best) {
        best = garden.state.coins;
        saveBest(best);
      }
      if (result === 'win') audio.win();
      else audio.lose();
      announce(result === 'win' ? `Menang! ${garden.state.coins} koin.` : `Kalah. ${garden.state.coins} koin.`);
    } else {
      audio.day();
    }
  }

  function applyToolToBed(index) {
    const s = garden.state;
    const bed = s.beds[index];
    if (!bed) return;
    if (bed.pest) {
      if (removePest(garden, index)) audio.pest();
      return;
    }
    if (selectedTool === 'plant') {
      if (plant(garden, index, selectedSeed)) audio.plant();
    } else if (selectedTool === 'water') {
      if (water(garden, index)) audio.water();
    } else if (selectedTool === 'harvest') {
      if (harvest(garden, index)) {
        audio.harvest();
        audio.coin();
      }
    } else if (selectedTool === 'compost') {
      if (applyCompost(garden, index)) audio.plant();
    }
  }

  function handleClick(x, y) {
    const s = garden.state;
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_WIN || screen === SCREEN_LOSE) {
      if (inRect(x, y, actionRect('restart'))) startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      return;
    }
    // Layar main.
    if (inRect(x, y, actionRect('endDay'))) {
      finishDay(endDay(garden));
      return;
    }
    if (inRect(x, y, actionRect('sellAll'))) {
      if (sellAll(garden)) audio.coin();
      return;
    }
    if (inRect(x, y, shopRect('can'))) {
      if (buyCan(garden)) audio.coin();
      return;
    }
    if (inRect(x, y, shopRect('expansion'))) {
      if (buyExpansion(garden)) audio.coin();
      return;
    }
    for (let i = 0; i < s.orders.length; i += 1) {
      if (inRect(x, y, orderRect(i))) {
        if (fulfillOrder(garden, i)) audio.order();
        return;
      }
    }
    const harvestedIds = CROPS.map((c) => c.id).filter((id) => (s.harvest[id] ?? 0) > 0);
    for (let i = 0; i < Math.min(4, harvestedIds.length); i += 1) {
      if (inRect(x, y, harvestRect(i))) {
        if (sellCrop(garden, harvestedIds[i])) audio.coin();
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inRect(x, y, seedButtonRect(i))) {
        selectedSeed = CROPS[i].id;
        selectedTool = 'plant';
        audio.click();
        return;
      }
    }
    for (let i = 0; i < 4; i += 1) {
      if (inRect(x, y, toolButtonRect(i))) {
        selectedTool = ['plant', 'water', 'harvest', 'compost'][i];
        audio.click();
        return;
      }
    }
    for (let i = 0; i < 18; i += 1) {
      if (inRect(x, y, bedRect(i))) {
        selectedBed = i;
        applyToolToBed(i);
        return;
      }
    }
    selectedBed = -1;
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Suara mati.' : 'Suara hidup.');
    }
    if (screen === SCREEN_TITLE) {
      if (actions & (ACTION_CONFIRM | ACTION_RESTART)) startGame();
      return;
    }
    if (screen === SCREEN_WIN || screen === SCREEN_LOSE) {
      if (actions & (ACTION_CONFIRM | ACTION_RESTART)) startGame();
      return;
    }
    if (actions & ACTION_PAUSE) {
      screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
      announce(screen === SCREEN_PAUSED ? 'Jeda.' : 'Bermain.');
      return;
    }
    if (screen === SCREEN_PAUSED) {
      if (actions & ACTION_CONFIRM) screen = SCREEN_PLAY;
      return;
    }
    if (actions & ACTION_CONFIRM) {
      finishDay(endDay(garden));
      return;
    }
    if (actions & ACTION_RESTART) {
      startGame();
      return;
    }
    if (actions & ACTION_TOOL_PLANT) selectedTool = 'plant';
    else if (actions & ACTION_TOOL_WATER) selectedTool = 'water';
    else if (actions & ACTION_TOOL_HARVEST) selectedTool = 'harvest';
    else if (actions & ACTION_TOOL_COMPOST) selectedTool = 'compost';
    for (let i = 0; i < 8; i += 1) {
      if (actions & (ACTION_SEED_BASE << i)) {
        selectedSeed = CROPS[i].id;
        selectedTool = 'plant';
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const t = now / 1000;
    handleActions();
    for (const click of input.takeClicks()) handleClick(click.x, click.y);
    renderer.draw(garden.state, screen, best, {
      t, selectedSeed, selectedTool, selectedBed,
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });

  announce('Kebun Senja. Tekan Spasi atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else if (autoplay) runAutoplay(autoplay);
else runGame();
