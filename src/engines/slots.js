import { randInt } from './rng.js'

export const REELS = 5
export const ROWS = 3
export const WILD = 'rose'
export const SCATTER = 'martenitsa'
export const FREE_SPINS = { 3: 8, 4: 12, 5: 20 }
export const FREE_MULTIPLIER = 2

// Symbol counts on each reel strip, and total returned per line bet for 3, 4 and 5 in a row.
export const SYMBOLS = {
  rose: { counts: [1, 2, 2, 2, 1], pays: { 3: 50, 4: 250, 5: 1000 } },
  seven: { counts: [2, 2, 2, 2, 2], pays: { 3: 40, 4: 150, 5: 500 } },
  bell: { counts: [3, 3, 3, 3, 3], pays: { 3: 20, 4: 60, 5: 200 } },
  sunflower: { counts: [4, 4, 4, 4, 4], pays: { 3: 12, 4: 35, 5: 100 } },
  pepper: { counts: [5, 5, 5, 5, 5], pays: { 3: 7, 4: 20, 5: 60 } },
  grapes: { counts: [6, 5, 5, 5, 6], pays: { 3: 5, 4: 10, 5: 40 } },
  cherry: { counts: [7, 7, 7, 7, 7], pays: { 3: 3, 4: 8, 5: 20 } },
  martenitsa: { counts: [1, 1, 1, 1, 1], pays: {} },
}
export const SCATTER_PAYS = { 3: 3, 4: 15, 5: 100 } // times the total bet

export const LINES = [
  [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2],
  [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [1, 0, 1, 2, 1],
]

// Strips with equal symbols spread apart, so a reel never shows the same scatter twice.
export const STRIPS = Array.from({ length: REELS }, (_, reel) => {
  const left = Object.entries(SYMBOLS).map(([id, s]) => ({ id, n: s.counts[reel], every: 0, due: 0 }))
  const size = left.reduce((s, x) => s + x.n, 0)
  left.forEach((x, i) => { x.every = size / x.n; x.due = (x.every * ((i * 0.37 + reel * 0.21) % 1)) })
  return Array.from({ length: size }, () => {
    const next = left.filter((x) => x.n > 0).sort((a, b) => a.due - b.due)[0]
    next.n--
    next.due += next.every
    return next.id
  })
})

/** Returns the stop on each reel; the window shows that stop and the two after it. */
export const spinStops = () => STRIPS.map((s) => randInt(s.length))
export const windowAt = (stops) =>
  STRIPS.map((s, i) => Array.from({ length: ROWS }, (_, r) => s[(stops[i] + r) % s.length]))

/** Best win on five symbols read left to right, per unit line bet. */
export function lineWin(symbols) {
  let best = { pays: 0, symbol: null, count: 0 }
  let wilds = 0
  while (wilds < REELS && symbols[wilds] === WILD) wilds++
  if (wilds >= 3) best = { pays: SYMBOLS[WILD].pays[wilds], symbol: WILD, count: wilds }
  const target = symbols[wilds]
  if (target && target !== SCATTER) {
    let n = wilds
    while (n < REELS && (symbols[n] === target || symbols[n] === WILD)) n++
    const pays = SYMBOLS[target].pays[n] ?? 0
    if (pays > best.pays) best = { pays, symbol: target, count: n }
  }
  return best
}

/** grid[reel][row]; bet is the total bet, split evenly over ten lines. */
export function evaluateSpin(grid, bet, multiplier = 1) {
  const lineBet = bet / LINES.length
  const wins = []
  let returned = 0
  LINES.forEach((line, i) => {
    const w = lineWin(line.map((row, reel) => grid[reel][row]))
    if (w.pays) {
      const amount = w.pays * lineBet * multiplier
      wins.push({ line: i, ...w, amount })
      returned += amount
    }
  })
  const scatters = grid.flat().filter((s) => s === SCATTER).length
  if (scatters >= 3) returned += SCATTER_PAYS[scatters] * bet * multiplier
  return { wins, scatters, freeSpins: FREE_SPINS[scatters] ?? 0, returned }
}

/** Exact long-run return, free spins included (they can retrigger). */
export function slotReturn() {
  const ids = Object.keys(SYMBOLS)
  const sizes = STRIPS.map((s) => s.length)
  let line = 0
  const walk = (reel, p, sym) => {
    if (reel === REELS) { line += p * lineWin(sym).pays; return }
    for (const id of ids) walk(reel + 1, (p * SYMBOLS[id].counts[reel]) / sizes[reel], [...sym, id])
  }
  walk(0, 1, [])
  let dist = [1]
  for (let r = 0; r < REELS; r++) {
    const p = (SYMBOLS[SCATTER].counts[r] * ROWS) / sizes[r]
    dist = Array.from({ length: r + 2 }, (_, k) => (dist[k] ?? 0) * (1 - p) + (dist[k - 1] ?? 0) * p)
  }
  let scatter = 0
  let free = 0
  for (const k of [3, 4, 5]) { scatter += dist[k] * SCATTER_PAYS[k]; free += dist[k] * FREE_SPINS[k] }
  const base = line + scatter
  return { line, scatter, free, trigger: dist[3] + dist[4] + dist[5], total: base + (free * base * FREE_MULTIPLIER) / (1 - free) }
}
