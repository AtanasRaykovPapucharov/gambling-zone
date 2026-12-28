// Poker hand evaluation for 5 to 7 cards.
// Categories: 0 high card, 1 pair, 2 two pair, 3 trips, 4 straight, 5 flush,
// 6 full house, 7 quads, 8 straight flush, 9 royal flush.
export const CATEGORY_KEYS = [
  'highCard', 'pair', 'twoPair', 'trips', 'straight',
  'flush', 'fullHouse', 'quads', 'straightFlush', 'royalFlush',
]

function straightHigh(mask) {
  for (let h = 14; h >= 6; h--) if (((mask >> (h - 4)) & 31) === 31) return h
  const wheel = (1 << 14) | (1 << 2) | (1 << 3) | (1 << 4) | (1 << 5)
  return (mask & wheel) === wheel ? 5 : 0
}

const pack = (cat, a = 0, b = 0, c = 0, d = 0, e = 0) =>
  (cat << 20) | (a << 16) | (b << 12) | (c << 8) | (d << 4) | e

const top = (mask, n, skip = 0) => {
  const out = []
  for (let r = 14; r >= 2 && out.length < n; r--) if ((mask >> r) & 1 && !((skip >> r) & 1)) out.push(r)
  return out
}

/** Comparable integer score: a higher number is a better hand. */
export function score(cards) {
  const count = new Uint8Array(15)
  const suitMask = [0, 0, 0, 0]
  const suitCount = [0, 0, 0, 0]
  let mask = 0
  for (const { r, s } of cards) {
    count[r]++
    suitMask[s] |= 1 << r
    suitCount[s]++
    mask |= 1 << r
  }
  const f = suitCount.findIndex((n) => n >= 5)
  if (f >= 0) {
    const sf = straightHigh(suitMask[f])
    if (sf) return pack(sf === 14 ? 9 : 8, sf)
  }
  let quad = 0
  const trips = []
  const pairs = []
  for (let r = 14; r >= 2; r--) {
    if (count[r] === 4) quad = quad || r
    else if (count[r] === 3) trips.push(r)
    else if (count[r] === 2) pairs.push(r)
  }
  if (quad) return pack(7, quad, ...top(mask, 1, 1 << quad))
  if (trips.length && (trips.length > 1 || pairs.length)) {
    return pack(6, trips[0], Math.max(trips[1] ?? 0, pairs[0] ?? 0))
  }
  if (f >= 0) return pack(5, ...top(suitMask[f], 5))
  const st = straightHigh(mask)
  if (st) return pack(4, st)
  if (trips.length) return pack(3, trips[0], ...top(mask, 2, 1 << trips[0]))
  if (pairs.length > 1) {
    return pack(2, pairs[0], pairs[1], ...top(mask, 1, (1 << pairs[0]) | (1 << pairs[1])))
  }
  if (pairs.length) return pack(1, pairs[0], ...top(mask, 3, 1 << pairs[0]))
  return pack(0, ...top(mask, 5))
}

export const category = (s) => s >> 20
export const primaryRank = (s) => (s >> 16) & 15

/** The five cards that make the hand, picked from 5 to 7. */
export function bestFive(cards) {
  if (cards.length <= 5) return cards
  const target = score(cards)
  const n = cards.length
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++)
    for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) {
      const five = [cards[a], cards[b], cards[c], cards[d], cards[e]]
      if (score(five) === target) return five
    }
  return cards.slice(0, 5)
}

// Three-card poker ranks a straight above a flush.
// 0 high, 1 pair, 2 flush, 3 straight, 4 trips, 5 straight flush.
export const THREE_KEYS = ['highCard', 'pair', 'flush', 'straight', 'trips', 'straightFlush']

export function score3(cards) {
  const r = cards.map((c) => c.r).sort((x, y) => y - x)
  const flush = cards[0].s === cards[1].s && cards[1].s === cards[2].s
  let st = 0
  if (r[0] === r[1] + 1 && r[1] === r[2] + 1) st = r[0]
  else if (r[0] === 14 && r[1] === 3 && r[2] === 2) st = 3
  if (st && flush) return pack(5, st)
  if (r[0] === r[2]) return pack(4, r[0])
  if (st) return pack(3, st)
  if (flush) return pack(2, ...r)
  if (r[0] === r[1]) return pack(1, r[0], r[2])
  if (r[1] === r[2]) return pack(1, r[1], r[0])
  return pack(0, ...r)
}
