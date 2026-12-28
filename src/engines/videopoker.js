import { freshDeck } from './cards.js'
import { score } from './pokerHands.js'

// 9/6 Jacks or Better. Total returned per unit, stake included.
export const VP_TABLE = [
  ['royalFlush', 800], ['straightFlush', 50], ['quads', 25], ['fullHouse', 9], ['flush', 6],
  ['straight', 4], ['trips', 3], ['twoPair', 2], ['jacks', 1],
]
const BY_CATEGORY = [0, 0, 2, 3, 4, 6, 9, 25, 50, 800]

export function vpResult(cards) {
  const s = score(cards)
  const cat = s >> 20
  if (cat === 1) return ((s >> 16) & 15) >= 11 ? { key: 'jacks', pays: 1 } : { key: null, pays: 0 }
  return cat ? { key: VP_TABLE[9 - cat][0], pays: BY_CATEGORY[cat] } : { key: null, pays: 0 }
}

export class VideoPoker {
  constructor() { this.deck = []; this.cards = [] }
  deal() { this.deck = freshDeck(); this.cards = this.deck.splice(0, 5) }
  draw(held) { this.cards = this.cards.map((c, i) => (held[i] ? c : this.deck.pop())) }
}

const combos = (n, k) => {
  const out = []
  const go = (start, pick) => {
    if (pick.length === k) { out.push(pick); return }
    for (let i = start; i < n; i++) go(i + 1, [...pick, i])
  }
  go(0, [])
  return out
}
const FOURS = combos(5, 4)
const THREES = combos(5, 3)
const PAIRS = combos(5, 2)

/**
 * The published "simple strategy": the first line that matches is the hold.
 * Returns { hold: boolean[5], rule: key }.
 */
export function suggestHold(cards) {
  const s = score(cards)
  const cat = s >> 20
  const count = {}
  for (const c of cards) count[c.r] = (count[c.r] ?? 0) + 1
  const keep = (idx, rule) => ({ hold: cards.map((_, i) => idx.includes(i)), rule })
  const every = [0, 1, 2, 3, 4]
  const byRank = (test) => every.filter((i) => test(cards[i]))
  const suited = (idx) => idx.every((i) => cards[i].s === cards[idx[0]].s)
  const royal = (idx) => idx.every((i) => cards[i].r >= 10)
  const ranks = (idx) => idx.map((i) => cards[i].r).sort((a, b) => a - b)
  const low = (rs) => (rs.at(-1) === 14 ? [1, ...rs.slice(0, -1)] : rs)
  const distinct = (rs) => new Set(rs).size === rs.length
  const within = (idx) => {
    const rs = ranks(idx)
    const lo = low(rs)
    return distinct(rs) && (rs.at(-1) - rs[0] <= 4 || lo.at(-1) - lo[0] <= 4)
  }

  if (cat >= 8) return keep(every, 'made')
  if (cat === 7) return keep(byRank((c) => count[c.r] === 4), 'made')
  let m = FOURS.find((i) => suited(i) && royal(i))
  if (m) return keep(m, 'royal4')
  if (cat >= 4) return keep(every, 'made')
  if (cat === 3) return keep(byRank((c) => count[c.r] === 3), 'trips')
  m = FOURS.find((i) => suited(i) && within(i))
  if (m) return keep(m, 'sf4')
  if (cat === 2) return keep(byRank((c) => count[c.r] === 2), 'twoPair')
  if (cat === 1 && ((s >> 16) & 15) >= 11) return keep(byRank((c) => count[c.r] === 2), 'highPair')
  m = THREES.find((i) => suited(i) && royal(i))
  if (m) return keep(m, 'royal3')
  m = FOURS.find((i) => suited(i))
  if (m) return keep(m, 'flush4')
  if (cat === 1) return keep(byRank((c) => count[c.r] === 2), 'lowPair')
  m = FOURS.find((i) => {
    const rs = ranks(i)
    return distinct(rs) && rs[3] - rs[0] === 3 && rs[3] !== 14
  })
  if (m) return keep(m, 'straight4')
  const high = byRank((c) => c.r >= 11)
  m = PAIRS.find((i) => suited(i) && i.every((x) => cards[x].r >= 11))
  if (m) return keep(m, 'highSuited2')
  m = THREES.find((i) => suited(i) && within(i))
  if (m) return keep(m, 'sf3')
  if (high.length >= 2) {
    return keep([...high].sort((a, b) => cards[a].r - cards[b].r).slice(0, 2), 'high2')
  }
  m = PAIRS.find((i) => suited(i) && i.some((x) => cards[x].r === 10) && i.some((x) => cards[x].r >= 11 && cards[x].r <= 13))
  if (m) return keep(m, 'tenSuited')
  if (high.length) return keep(high, 'high1')
  return keep([], 'none')
}
