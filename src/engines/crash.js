import { random } from './rng.js'

export const CRASH_EDGE = 0.01
export const GROWTH = 0.09 // per second, exponential

/** P(crash point >= x) = 0.99 / x, so every cash-out target has the same 1% edge. */
export const crashPoint = (u = random()) => Math.max(1, Math.floor((100 * (1 - CRASH_EDGE)) / (1 - u)) / 100)
export const multiplierAt = (seconds) => Math.floor(100 * Math.exp(GROWTH * seconds)) / 100
export const secondsTo = (multiplier) => Math.log(multiplier) / GROWTH
export const reachChance = (x) => Math.min(1, (1 - CRASH_EDGE) / x)
