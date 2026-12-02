// Kebun Senja — state, aksi pemain, siklus hari, loop utama.
import { CROPS, CROP_IDS, GAME, SEASONS, WEATHER } from './config.js';
import { makeRng } from './random.js';
import { makeBeds, bedIsRipe, harvestBed, advanceBeds } from './garden.js';
import { makeContracts, deliverHarvest, refreshContracts } from './market.js';
import { rollWeather, applyRain, spawnPest } from './weather.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { render, bedRect } from './render.js';
import { handleClick, handleKey } from './input.js';
import { setupShot, autoPlayGame } from './shots.js';

function loadBest() {
  try {
    return Number(window.localStorage.getItem('kebun-senja-best') || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(n) {
  try {
    window.localStorage.setItem('kebun-senja-best', String(n));
  } catch {
    // Storage gagal — skor tetap jalan, hanya tidak tersimpan.
  }
}

export function newGame(seed) {
  const rng = makeRng(seed);
  const state = {
    screen: 'title',
    paused: false,
    muted: isMuted(),
    time: 0,
    seed,
    rng,
    day: 1,
    seasonIndex: 0,
    coins: GAME.startCoins,
    energy: GAME.energyPerDay,
    seeds: { bayam: 2, wortel: 1, cabai: 0, tomat: 0, bunga: 0, labu: 0 },
    harvest: { bayam: 0, wortel: 0, cabai: 0, tomat: 0, bunga: 0, labu: 0 },
    harvestCount: 0,
    compost: 0,
    beds: makeBeds(),
    contracts: [],
    contractsDone: 0,
    weather: 'cerah',
    weatherDry: 1,
    nextWeather: 'cerah',
    selectedTool: 'bayam',
    mouse: { x: 640, y: 400 },
    gardener: { x: 640, y: 400 },
    wateringAnim: 0,
    particles: [],
    messages: [],
    earnedToday: 0,
    harvestedToday: 0,
    best: loadBest(),
    daySummary: null,
  };
  state.weather = rollWeather(state);
  state.weatherDry = WEATHER[state.weather].dry;
  state.nextWeather = rollWeather(state);
  state.contracts = makeContracts(state, 1, 3);
  return state;
}

function toast(state, text) {
  state.messages.push({ text, t: state.time });
  if (state.messages.length > 5) state.messages.shift();
}

function burst(state, kind, x, y, label, color) {
  state.particles.push({ kind, x, y, born: state.time, life: 900, label, color });
  if (state.particles.length > 60) state.particles.shift();
}

function spendEnergy(state) {
  if (state.energy <= 0) {
    toast(state, 'Energi habis — akhiri hari!');
    sfx.error();
    return false;
  }
  state.energy -= 1;
  return true;
}

function checkWin(state) {
  if (state.coins >= GAME.targetCoins && state.screen === 'play') {
    state.screen = 'win';
    if (state.coins > state.best) {
      state.best = state.coins;
      saveBest(state.best);
    }
    sfx.win();
  }
}

function makeActions(state) {
  return {
    selectTool(id) {
      state.selectedTool = id;
      // Pilih benih yang habis: beli otomatis bila mampu.
      if (CROPS[id] && (state.seeds[id] || 0) <= 0) {
        if (state.coins >= CROPS[id].seedPrice) {
          state.coins -= CROPS[id].seedPrice;
          state.seeds[id] = 1;
          toast(state, `Beli benih ${CROPS[id].name} -${CROPS[id].seedPrice} 🪙`);
          sfx.buy();
        } else {
          toast(state, `Koin tidak cukup untuk ${CROPS[id].name}`);
          sfx.error();
        }
      }
      sfx.click();
    },

    buySeed(id) {
      if (state.coins < CROPS[id].seedPrice) {
        toast(state, 'Koin tidak cukup!');
        sfx.error();
        return;
      }
      state.coins -= CROPS[id].seedPrice;
      state.seeds[id] = (state.seeds[id] || 0) + 1;
      toast(state, `Beli benih ${CROPS[id].name} -${CROPS[id].seedPrice} 🪙`);
      sfx.buy();
    },

    applyTool(index) {
      const bed = state.beds[index];
      const r = bedRect(index);
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      // Tanaman matang: klik apa pun = panen dulu.
      if (bedIsRipe(bed)) {
        if (!spendEnergy(state)) return;
        const cropId = bed.crop;
        const price = harvestBed(state, index);
        deliverHarvest(state, cropId, 1);
        burst(state, 'star', cx, cy, `+${price} 🪙`, '#f9a825');
        burst(state, 'leaf', cx, cy + 20, null);
        sfx.harvest();
        sfx.coin();
        checkWin(state);
        return;
      }
      const tool = state.selectedTool;
      if (CROPS[tool]) {
        if (bed.crop) {
          toast(state, 'Bedeng sudah ditanami.');
          sfx.error();
          return;
        }
        if ((state.seeds[tool] || 0) <= 0) {
          if (state.coins >= CROPS[tool].seedPrice) {
            state.coins -= CROPS[tool].seedPrice;
            state.seeds[tool] = 1;
            toast(state, `Beli benih ${CROPS[tool].name} -${CROPS[tool].seedPrice} 🪙`);
          } else {
            toast(state, `Koin tidak cukup untuk ${CROPS[tool].name}`);
            sfx.error();
            return;
          }
        }
        if (!spendEnergy(state)) return;
        bed.crop = tool;
        bed.wateredDays = 0;
        bed.moisture = 1;
        bed.fertility = 0;
        bed.pest = false;
        state.seeds[tool] -= 1;
        burst(state, 'leaf', cx, cy, null);
        sfx.plant();
        return;
      }
      if (tool === 'water') {
        if (!bed.crop) {
          toast(state, 'Tidak ada tanaman untuk disiram.');
          sfx.error();
          return;
        }
        if (!spendEnergy(state)) return;
        bed.moisture = Math.min(GAME.maxMoisture, bed.moisture + 2);
        state.wateringAnim = state.time + 350;
        burst(state, 'water', cx + 20, cy - 20, null);
        burst(state, 'water', cx - 10, cy - 10, null);
        sfx.water();
        return;
      }
      if (tool === 'compost') {
        if (!bed.crop) {
          toast(state, 'Kompos hanya untuk bedeng bertanaman.');
          sfx.error();
          return;
        }
        if (state.compost <= 0) {
          toast(state, 'Tidak ada kompos — panen dulu.');
          sfx.error();
          return;
        }
        if (bed.fertility >= GAME.maxFertility) {
          toast(state, 'Bedeng sudah subur maksimal.');
          sfx.error();
          return;
        }
        if (!spendEnergy(state)) return;
        bed.fertility += 1;
        state.compost -= 1;
        burst(state, 'leaf', cx, cy, null);
        toast(state, 'Bedeng dipupuk — tumbuh 2x lebih cepat!');
        sfx.plant();
        return;
      }
      if (tool === 'hand') {
        if (bed.pest) {
          if (!spendEnergy(state)) return;
          bed.pest = false;
          toast(state, 'Ulat diusir! 🐛');
          sfx.pest();
          return;
        }
        toast(state, bed.crop ? 'Tanaman ini sehat.' : 'Bedeng kosong.');
        return;
      }
    },

    endDay() {
      if (state.screen !== 'play') return;
      const res = advanceBeds(state);
      const doneCount = state.contracts.filter((c) => c.done).length;
      state.daySummary = {
        day: state.day,
        earned: state.earnedToday,
        harvested: state.harvestedToday,
        grown: res.grown,
        eaten: res.eaten,
        contractsDone: doneCount,
        nextWeather: state.nextWeather,
      };
      state.contractsDone += doneCount;
      sfx.dayEnd();
      if (state.coins >= GAME.targetCoins) {
        state.screen = 'win';
        if (state.coins > state.best) {
          state.best = state.coins;
          saveBest(state.best);
        }
        sfx.win();
        return;
      }
      if (state.day >= GAME.totalDays) {
        state.screen = 'lose';
        if (state.coins > state.best) {
          state.best = state.coins;
          saveBest(state.best);
        }
        return;
      }
      state.screen = 'summary';
    },

    continueDay() {
      state.day += 1;
      state.seasonIndex = Math.floor((state.day - 1) / GAME.daysPerSeason);
      state.weather = state.nextWeather;
      state.weatherDry = WEATHER[state.weather].dry;
      state.nextWeather = rollWeather(state);
      state.energy = GAME.energyPerDay;
      state.earnedToday = 0;
      state.harvestedToday = 0;
      state.daySummary = null;
      applyRain(state);
      const pestIndex = spawnPest(state);
      if (pestIndex !== null) {
        toast(state, '🐛 Ulat muncul di bedeng! Usir dengan Tangan.');
      }
      refreshContracts(state);
      state.screen = 'play';
      sfx.click();
    },

    startGame() {
      state.screen = 'play';
      sfx.click();
    },

    restart() {
      const fresh = newGame(state.seed);
      Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
      state.screen = 'play';
      sfx.click();
    },

    togglePause() {
      if (state.screen !== 'play') return;
      state.paused = !state.paused;
      sfx.click();
    },

    toggleMute() {
      setMuted(!isMuted());
      state.muted = isMuted();
      if (!state.muted) sfx.click();
    },
  };
}

function init() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || 7);
  const state = newGame(seed);
  const actions = makeActions(state);
  window.__garden = { state, actions };

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * GAME.canvasWidth,
      y: ((e.clientY - rect.top) / rect.height) * GAME.canvasHeight,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvasCoords(e);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
  });
  canvas.addEventListener('click', (e) => {
    const p = toCanvasCoords(e);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    handleClick(state, p.x, p.y, actions);
  });
  window.addEventListener('keydown', (e) => {
    if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
    handleKey(state, e.key, actions);
  });
  window.addEventListener('blur', () => {
    if (state.screen === 'play') state.paused = true;
  });

  // Shot / autoplay via query param (pola starter: shots.json).
  const shot = params.get('shot');
  if (params.get('autoplay') === '1') {
    const result = autoPlayGame(state, actions);
    window.__autoplayResult = result;
    document.title = `AUTOPLAY coins=${result.coins} days=${result.days} win=${result.win}`;
  } else if (shot) {
    setupShot(state, shot, actions);
  }

  let last = 0;
  function loop(now) {
    const dt = Math.min(50, now - last);
    last = now;
    state.time = now;
    // Tukang kebun mengikuti mouse dengan sedikit lag.
    const gx = state.mouse.x;
    const gy = state.mouse.y - 18;
    state.gardener.x += (gx - state.gardener.x) * Math.min(1, dt / 90);
    state.gardener.y += (gy - state.gardener.y) * Math.min(1, dt / 90);
    // Bersihkan pesan/partikel tua.
    state.messages = state.messages.filter((m) => now - m.t < 2600);
    state.particles = state.particles.filter((p) => now - p.born < p.life);
    render(ctx, state);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

document.addEventListener('DOMContentLoaded', init);
