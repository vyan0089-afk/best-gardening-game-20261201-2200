// Efek suara WebAudio (tanpa file): tanam, siram, panen, koin, pesanan, festival, kalah.
// Semua bunyi dibuat dari osilator — tidak ada network, tidak ada aset.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const t0 = c.currentTime + when;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Audio tidak tersedia: game tetap jalan tanpa suara.
    }
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    plant() {
      tone(220, 0.12, 'sine', 0.12, 0, 330);
    },
    water() {
      tone(900, 0.1, 'sine', 0.06, 0, 500);
      tone(1200, 0.08, 'sine', 0.05, 0.07, 700);
      tone(1500, 0.08, 'sine', 0.04, 0.14, 900);
    },
    harvest() {
      tone(660, 0.1, 'triangle', 0.14, 0, 880);
      tone(880, 0.14, 'triangle', 0.14, 0.08, 1100);
    },
    coin() {
      tone(1320, 0.08, 'square', 0.05, 0, 1760);
    },
    order() {
      tone(523, 0.12, 'triangle', 0.14);
      tone(659, 0.12, 'triangle', 0.14, 0.1);
      tone(784, 0.2, 'triangle', 0.14, 0.2);
    },
    pest() {
      tone(180, 0.15, 'sawtooth', 0.08, 0, 120);
    },
    day() {
      tone(392, 0.15, 'sine', 0.1);
      tone(523, 0.2, 'sine', 0.1, 0.12);
    },
    win() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.13));
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, i * 0.16));
    },
    click() {
      tone(700, 0.05, 'sine', 0.06);
    },
  };
}
