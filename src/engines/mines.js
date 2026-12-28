import { shuffle } from './rng.js'

export const TILES = 25
export const MINES_EDGE = 0.01

export function layMines(mines) {
  const spots = shuffle(Array.from({ length: TILES }, (_, i) => i)).slice(0, mines)
  return Array.from({ length: TILES }, (_, i) => spots.includes(i))
}

/** Chance of opening `opened` tiles in a row without hitting a mine. */
export function safeChance(mines, opened) {
  let p = 1
  for (let i = 0; i < opened; i++) p *= (TILES - mines - i) / (TILES - i)
  return p
}

export const minesMultiplier = (mines, opened) =>
  opened === 0 ? 1 : Math.floor((100 * (1 - MINES_EDGE)) / safeChance(mines, opened) + 1e-9) / 100
