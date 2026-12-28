// European roulette, single zero.
export const WHEEL = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
  5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
]
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
export const colorOf = (n) => (n === 0 ? 'green' : RED.has(n) ? 'red' : 'black')

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const all = range(1, 36)

const spot = (type, nums, x, y, w, h) => ({ id: `${type}:${nums[0]}-${nums.at(-1)}-${nums.length}`, type, nums, x, y, w, h })

// The betting layout in grid units: 14 long (zero, 12 streets, column bets) by 5 deep
// (3 rows of numbers, dozens, even-money bets). The page can lay it out either way round.
export const SPOTS = (() => {
  const s = [spot('straight', [0], 0, 0, 1, 3)]
  const at = (street, row) => street * 3 + 3 - row
  for (let c = 0; c < 12; c++) for (let r = 0; r < 3; r++) s.push(spot('straight', [at(c, r)], c + 1, r, 1, 1))
  for (let r = 0; r < 3; r++) s.push(spot('column', all.filter((n) => n % 3 === (3 - r) % 3), 13, r, 1, 1))
  for (let d = 0; d < 3; d++) s.push(spot('dozen', range(d * 12 + 1, d * 12 + 12), 1 + d * 4, 3, 4, 1))
  s.push(spot('low', range(1, 18), 1, 4, 2, 1))
  s.push(spot('even', all.filter((n) => n % 2 === 0), 3, 4, 2, 1))
  s.push(spot('red', all.filter((n) => RED.has(n)), 5, 4, 2, 1))
  s.push(spot('black', all.filter((n) => !RED.has(n)), 7, 4, 2, 1))
  s.push(spot('odd', all.filter((n) => n % 2 === 1), 9, 4, 2, 1))
  s.push(spot('high', range(19, 36), 11, 4, 2, 1))
  return s
})()

// Small targets on the lines between numbers.
export const LINE_SPOTS = (() => {
  const s = []
  const at = (street, row) => street * 3 + 3 - row
  const t = 0.34
  for (let c = 0; c < 12; c++) {
    for (let r = 0; r < 3; r++) {
      const left = c === 0 ? 0 : at(c - 1, r)
      s.push(spot('split', [left, at(c, r)], c + 1 - t / 2, r + t / 2, t, 1 - t))
      if (r < 2) s.push(spot('split', [at(c, r + 1), at(c, r)], c + 1 + t / 2, r + 1 - t / 2, 1 - t, t))
      if (r < 2) {
        const nums = c === 0
          ? [0, at(0, r + 1), at(0, r)]
          : [at(c - 1, r + 1), at(c - 1, r), at(c, r + 1), at(c, r)]
        s.push(spot(c === 0 ? 'trio' : 'corner', nums, c + 1 - t / 2, r + 1 - t / 2, t, t))
      }
    }
    s.push(spot('street', range(c * 3 + 1, c * 3 + 3), c + 1 + t / 2, 3 - t / 2, 1 - t, t))
    s.push(c === 0
      ? spot('firstFour', [0, 1, 2, 3], 1 - t / 2, 3 - t / 2, t, t)
      : spot('sixLine', range(c * 3 - 2, c * 3 + 3), c + 1 - t / 2, 3 - t / 2, t, t))
  }
  return s
})()

export const ALL_SPOTS = Object.fromEntries([...SPOTS, ...LINE_SPOTS].map((s) => [s.id, s]))

/** Every bet returns 36 / (numbers covered) times the stake, stake included. */
export const returnFor = (s) => 36 / s.nums.length

/** bets: { spotId: amount } */
export function settleRoulette(bets, number) {
  let returned = 0
  const winners = []
  for (const [id, amount] of Object.entries(bets)) {
    const s = ALL_SPOTS[id]
    if (s.nums.includes(number)) {
      returned += amount * returnFor(s)
      winners.push(id)
    }
  }
  return { returned, winners }
}
