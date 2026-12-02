// Kebun Senja — suara sintetis WebAudio (tanpa file audio).
// Semua bunyi dibuat di tempat; tidak ada network, tidak ada aset.

let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, vol, when = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass) {
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

export const sfx = {
  plant() { tone(520, 0.12, 'triangle', 0.18); tone(780, 0.1, 'triangle', 0.12, 0.06); },
  water() { noiseBurst(0.35, 0.22, 1800); },
  harvest() { tone(660, 0.1, 'sine', 0.2); tone(880, 0.12, 'sine', 0.2, 0.08); tone(1320, 0.16, 'sine', 0.15, 0.16); },
  coin() { tone(988, 0.09, 'square', 0.08); tone(1319, 0.14, 'square', 0.08, 0.07); },
  buy() { tone(440, 0.08, 'triangle', 0.14); },
  error() { tone(160, 0.18, 'sawtooth', 0.12); },
  pest() { tone(220, 0.1, 'square', 0.1); tone(180, 0.12, 'square', 0.1, 0.08); },
  dayEnd() { tone(523, 0.12, 'triangle', 0.16); tone(659, 0.12, 'triangle', 0.16, 0.1); tone(784, 0.2, 'triangle', 0.16, 0.2); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, i * 0.12)); },
  click() { tone(700, 0.05, 'triangle', 0.1); },
};
