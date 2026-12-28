import { freshDeck } from './cards.js'
import { score3 } from './pokerHands.js'

// Indexed by three-card category: high, pair, flush, straight, trips, straight flush.
export const PAIR_PLUS = [-1, 1, 4, 6, 30, 40]
export const ANTE_BONUS = [0, 0, 0, 1, 4, 5]
const QUEEN_HIGH = 12 << 16
const Q64 = score3([{ r: 12, s: 0 }, { r: 6, s: 1 }, { r: 4, s: 2 }])

export function dealThree() {
  const d = freshDeck()
  return { player: d.slice(0, 3), dealer: d.slice(3, 6) }
}

export const shouldPlay = (cards) => score3(cards) >= Q64
export const dealerQualifies = (cards) => score3(cards) >= QUEEN_HIGH

/** Returns credits back per part of the bet, stakes included. */
export function settleThree({ player, dealer, ante, pairPlus, played }) {
  const ps = score3(player)
  const cat = ps >> 20
  const out = { ante: 0, play: 0, bonus: 0, pairPlus: 0, result: 'fold', qualifies: dealerQualifies(dealer) }
  if (PAIR_PLUS[cat] > 0) out.pairPlus = pairPlus * (1 + PAIR_PLUS[cat])
  if (played) {
    const ds = score3(dealer)
    out.bonus = ante * ANTE_BONUS[cat]
    if (!out.qualifies) { out.result = 'noQualify'; out.ante = ante * 2; out.play = ante }
    else if (ps > ds) { out.result = 'win'; out.ante = ante * 2; out.play = ante * 2 }
    else if (ps === ds) { out.result = 'push'; out.ante = ante; out.play = ante }
    else out.result = 'lose'
  }
  out.returned = out.ante + out.play + out.bonus + out.pairPlus
  return out
}
