// Kebun Teras Pagi v3 — audio: efek suara WebAudio (tanam, siram, panen, koin,
// klik, menang, kalah). Semua dibungkus try/catch; tidak ada suara = game tetap jalan.
let ctx = null;
let enabled = true;

export function initAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  } catch { ctx = null; }
}

export function setAudioEnabled(v) { enabled = v; }

function tone(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  if (!enabled || !ctx) return;
  try {
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  } catch { /* abaikan */ }
}

export function sfx(name) {
  if (!enabled) return;
  initAudio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { /* abaikan */ }
  switch (name) {
    case 'plant': tone(520, 0.12, 'triangle', 0.07); tone(780, 0.1, 'triangle', 0.05, 0.06); break;
    case 'water': tone(900, 0.18, 'sine', 0.05); tone(700, 0.2, 'sine', 0.04, 0.08); break;
    case 'harvest': tone(660, 0.1, 'triangle', 0.08); tone(880, 0.12, 'triangle', 0.08, 0.07); break;
    case 'coin': tone(990, 0.09, 'square', 0.04); tone(1320, 0.14, 'square', 0.04, 0.07); break;
    case 'click': tone(440, 0.05, 'square', 0.03); break;
    case 'error': tone(180, 0.15, 'sawtooth', 0.05); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, i * 0.12)); break;
    case 'lose': [392, 330, 262].forEach((f, i) => tone(f, 0.25, 'triangle', 0.07, i * 0.14)); break;
    case 'day': tone(587, 0.12, 'sine', 0.06); tone(740, 0.16, 'sine', 0.05, 0.09); break;
    default: break;
  }
}
