import { freshDeck } from './cards.js'
import { score } from './pokerHands.js'

// Raise pays by category, high card to royal flush.
export const RAISE_PAYS = [1, 1, 2, 3, 4, 5, 7, 20, 50, 100]
const PAIR = 1 << 20
const AK = (14 << 16) | (13 << 12)

export function dealCaribbean() {
  const d = freshDeck()
  return { player: d.slice(0, 5), dealer: d.slice(5, 10) }
}

export const caribbeanQualifies = (cards) => score(cards) >= AK

export function shouldRaise(cards, up) {
  const s = score(cards)
  if (s >= PAIR) return true
  if (s < AK) return false
  const ranks = cards.map((c) => c.r).sort((a, b) => b - a)
  const has = (r) => ranks.includes(r)
  if (up.r <= 12 && has(up.r)) return true
  if (up.r >= 13 && (has(12) || has(11))) return true
  return !has(up.r) && has(12) && up.r < ranks[3]
}

export function settleCaribbean({ player, dealer, ante, raised }) {
  if (!raised) return { result: 'fold', returned: 0 }
  const ps = score(player)
  const ds = score(dealer)
  if (!caribbeanQualifies(dealer)) return { result: 'noQualify', returned: ante * 2 + ante * 2 }
  if (ps > ds) return { result: 'win', returned: ante * 2 + ante * 2 * (1 + RAISE_PAYS[ps >> 20]) }
  if (ps === ds) return { result: 'push', returned: ante * 3 }
  return { result: 'lose', returned: 0 }
}
