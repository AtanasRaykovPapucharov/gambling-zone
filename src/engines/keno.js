import { randInt } from './rng.js'

export const KENO_MAX = 80
export const KENO_DRAW = 20

// KENO_PAYS[picked][hits] is the total returned per unit staked.
export const KENO_PAYS = {
  1: [0, 3.8],
  2: [0, 1, 9],
  3: [0, 0, 3, 38],
  4: [0, 0, 1, 8, 120],
  5: [0, 0, 0, 4, 25, 450],
  6: [0, 0, 0, 2, 8, 80, 1500],
  7: [0, 0, 0, 1, 4, 24, 250, 6000],
  8: [0, 0, 0, 0, 3, 13, 90, 1200, 10000],
  9: [0, 0, 0, 0, 2, 6, 42, 250, 3000, 20000],
  10: [2, 0, 0, 0, 1, 3, 20, 100, 800, 5000, 50000],
}

export function drawKeno() {
  const pool = Array.from({ length: KENO_MAX }, (_, i) => i + 1)
  const out = []
  for (let i = 0; i < KENO_DRAW; i++) out.push(pool.splice(randInt(pool.length), 1)[0])
  return out
}

const choose = (n, k) => {
  if (k < 0 || k > n) return 0
  let v = 1
  for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i
  return v
}

export const hitChance = (picks, hits) =>
  (choose(picks, hits) * choose(KENO_MAX - picks, KENO_DRAW - hits)) / choose(KENO_MAX, KENO_DRAW)

export const kenoReturn = (picks) => KENO_PAYS[picks].reduce((s, p, h) => s + p * hitChance(picks, h), 0)
