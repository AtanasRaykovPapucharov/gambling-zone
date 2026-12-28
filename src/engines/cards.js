import { shuffle } from './rng.js'

// A card is { r, s }: r is 2..14 (11 J, 12 Q, 13 K, 14 A), s is 0..3.
export const SUITS = ['♠', '♥', '♦', '♣']
const RANKS = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }

export const rankLabel = (r) => RANKS[r] ?? String(r)
export const isRed = (card) => card.s === 1 || card.s === 2

export function makeDeck(decks = 1) {
  const out = []
  for (let d = 0; d < decks; d++) {
    for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) out.push({ r, s })
  }
  return out
}

export const freshDeck = (decks = 1) => shuffle(makeDeck(decks))

// "As Kd 10h" -> cards; handy in tests and in the hand-ranking illustrations.
export function parseCards(text) {
  const suits = { s: 0, h: 1, d: 2, c: 3 }
  const ranks = { J: 11, Q: 12, K: 13, A: 14, T: 10 }
  return text.trim().split(/\s+/).map((t) => ({
    r: ranks[t.slice(0, -1)] ?? Number(t.slice(0, -1)),
    s: suits[t.slice(-1)],
  }))
}
