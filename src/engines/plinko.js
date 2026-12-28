import { random } from './rng.js'

// Half of each symmetric table, edge to centre. Total returned per unit.
const HALF = {
  8: { low: [5.6, 2.1, 1.1, 1, 0.5], medium: [13, 3, 1.3, 0.7, 0.4], high: [29, 4, 1.5, 0.3, 0.2] },
  12: { low: [10, 3, 1.6, 1.4, 1.1, 1, 0.5], medium: [33, 11, 4, 2, 1.1, 0.6, 0.3], high: [170, 24, 8.1, 2, 0.7, 0.2, 0.2] },
  16: { low: [16, 9, 2, 1.4, 1.4, 1.2, 1.1, 1, 0.5], medium: [110, 41, 10, 5, 3, 1.5, 1, 0.5, 0.3], high: [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.2] },
}
export const PLINKO_ROWS = [8, 12, 16]
export const PLINKO_RISKS = ['low', 'medium', 'high']

export const plinkoTable = (rows, risk) => {
  const h = HALF[rows][risk]
  return [...h, ...h.slice(0, -1).reverse()]
}

/** One 0 (left) or 1 (right) per row; the sum is the slot. */
export const dropBall = (rows) => Array.from({ length: rows }, () => (random() < 0.5 ? 0 : 1))

export const slotChance = (rows, slot) => {
  let c = 1
  for (let i = 1; i <= slot; i++) c = (c * (rows - slot + i)) / i
  return c / 2 ** rows
}

export const plinkoReturn = (rows, risk) =>
  plinkoTable(rows, risk).reduce((s, m, i) => s + m * slotChance(rows, i), 0)
