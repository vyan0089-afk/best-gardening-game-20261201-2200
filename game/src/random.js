// RNG ber-seed (mulberry32) — deterministik untuk ?seed= dan ?shot=.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWeighted(rng, weights) {
  let total = 0;
  for (const k of Object.keys(weights)) total += weights[k];
  let roll = rng() * total;
  for (const k of Object.keys(weights)) {
    roll -= weights[k];
    if (roll <= 0) return k;
  }
  return Object.keys(weights)[0];
}

export function pickRandom(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
