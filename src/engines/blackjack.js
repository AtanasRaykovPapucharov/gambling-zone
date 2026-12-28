import { freshDeck } from './cards.js'

// Six decks, dealer stands on every 17, blackjack pays 3:2, double on any two cards,
// double after split, split up to four hands, split aces get one card each.
const DECKS = 6
const RESHUFFLE_AT = 78
export const MAX_HANDS = 4

export const cardValue = (c) => (c.r === 14 ? 11 : Math.min(c.r, 10))

export function handValue(cards) {
  let total = 0
  let aces = 0
  for (const c of cards) {
    const v = cardValue(c)
    total += v
    if (v === 11) aces++
  }
  while (total > 21 && aces) { total -= 10; aces-- }
  return { total, soft: aces > 0 }
}

export class Blackjack {
  constructor() {
    this.shoe = freshDeck(DECKS)
    this.reset()
  }

  reset() {
    this.phase = 'bet' // bet | insurance | play | dealer | done
    this.dealer = []
    this.hands = []
    this.active = 0
    this.insurance = 0
    this.hideHole = true
  }

  draw() { return this.shoe.pop() }

  deal(bet) {
    if (this.shoe.length < RESHUFFLE_AT) this.shoe = freshDeck(DECKS)
    this.reset()
    const player = [this.draw()]
    this.dealer = [this.draw()]
    player.push(this.draw())
    this.dealer.push(this.draw())
    this.hands = [{ cards: player, bet, doubled: false, split: false, done: false }]
    if (cardValue(this.dealer[0]) === 11) this.phase = 'insurance'
    else this.peek()
  }

  isBlackjack(hand) {
    return !hand.split && hand.cards.length === 2 && handValue(hand.cards).total === 21
  }

  dealerBlackjack() {
    return this.dealer.length === 2 && handValue(this.dealer).total === 21
  }

  /** stake is 0 when the player declines. */
  takeInsurance(stake) {
    this.insurance = stake
    this.peek()
  }

  peek() {
    this.phase = 'play'
    if (this.dealerBlackjack() || this.isBlackjack(this.hands[0])) {
      this.hands[0].done = true
      this.phase = 'done'
      this.hideHole = false
    }
  }

  get hand() { return this.hands[this.active] }

  get canDouble() { return this.phase === 'play' && this.hand.cards.length === 2 && !this.hand.aces }

  get canSplit() {
    if (this.phase !== 'play') return false
    const [a, b] = this.hand.cards
    return this.hand.cards.length === 2 && !this.hand.aces && this.hands.length < MAX_HANDS && cardValue(a) === cardValue(b)
  }

  hit() {
    this.hand.cards.push(this.draw())
    if (handValue(this.hand.cards).total >= 21) this.finishHand()
  }

  stand() { this.finishHand() }

  double() {
    this.hand.bet *= 2
    this.hand.doubled = true
    this.hand.cards.push(this.draw())
    this.finishHand()
  }

  split() {
    const h = this.hand
    const aces = h.cards[0].r === 14
    const second = { cards: [h.cards.pop()], bet: h.bet, doubled: false, split: true, done: false, aces }
    h.split = true
    h.aces = aces
    h.cards.push(this.draw())
    second.cards.push(this.draw())
    this.hands.splice(this.active + 1, 0, second)
    if (aces) {
      h.done = true
      second.done = true
    } else {
      for (const x of [h, second]) if (handValue(x.cards).total === 21) x.done = true
    }
    if (h.done) this.nextHand()
  }

  finishHand() {
    this.hand.done = true
    this.nextHand()
  }

  nextHand() {
    const next = this.hands.findIndex((h) => !h.done)
    if (next >= 0) { this.active = next; return }
    this.hideHole = false
    const alive = this.hands.some((h) => handValue(h.cards).total <= 21)
    this.phase = alive ? 'dealer' : 'done'
  }

  /** Deals one dealer card if the rules call for it; returns false once the dealer is finished. */
  dealerStep() {
    if (handValue(this.dealer).total < 17) {
      this.dealer.push(this.draw())
      return true
    }
    this.phase = 'done'
    return false
  }

  /** What each hand gets back, stake included. */
  settle() {
    const d = handValue(this.dealer).total
    const dbj = this.dealerBlackjack()
    const hands = this.hands.map((h) => {
      const t = handValue(h.cards).total
      const bj = this.isBlackjack(h)
      let result = 'lose'
      if (t > 21) result = 'bust'
      else if (bj) result = dbj ? 'push' : 'blackjack'
      else if (dbj) result = 'lose'
      else if (d > 21 || t > d) result = 'win'
      else if (t === d) result = 'push'
      const factor = { bust: 0, lose: 0, push: 1, win: 2, blackjack: 2.5 }[result]
      return { result, returned: h.bet * factor }
    })
    const insuranceReturned = dbj ? this.insurance * 3 : 0
    return { hands, returned: hands.reduce((s, h) => s + h.returned, insuranceReturned) }
  }
}

// Basic strategy for exactly these rules. Codes: H hit, S stand, P split,
// D double or else hit, DS double or else stand.
export function strategyCode(kind, value, up) {
  if (kind === 'pair') {
    const split = {
      11: () => true, 10: () => false, 9: () => up !== 7 && up < 10, 8: () => true,
      7: () => up <= 7, 6: () => up <= 6, 5: () => false, 4: () => up === 5 || up === 6,
      3: () => up <= 7, 2: () => up <= 7,
    }[value]()
    if (split) return 'P'
    return strategyCode('hard', value * 2, up)
  }
  if (kind === 'soft') {
    if (value >= 19) return 'S'
    if (value === 18) return up >= 3 && up <= 6 ? 'DS' : up <= 8 ? 'S' : 'H'
    const from = { 17: 3, 16: 4, 15: 4, 14: 5, 13: 5, 12: 6 }[value]
    return up >= from && up <= 6 ? 'D' : 'H'
  }
  if (value >= 17) return 'S'
  if (value >= 13) return up <= 6 ? 'S' : 'H'
  if (value === 12) return up >= 4 && up <= 6 ? 'S' : 'H'
  if (value === 11) return up <= 10 ? 'D' : 'H'
  if (value === 10) return up <= 9 ? 'D' : 'H'
  if (value === 9) return up >= 3 && up <= 6 ? 'D' : 'H'
  return 'H'
}

/** Best move right now: 'hit' | 'stand' | 'double' | 'split'. */
export function advise(game, canPayMore = true) {
  const up = cardValue(game.dealer[0])
  const { cards } = game.hand
  const { total, soft } = handValue(cards)
  const canDouble = game.canDouble && canPayMore
  if (game.canSplit && canPayMore && strategyCode('pair', cardValue(cards[0]), up) === 'P') return 'split'
  const code = strategyCode(soft ? 'soft' : 'hard', total, up)
  if (code === 'D') return canDouble ? 'double' : 'hit'
  if (code === 'DS') return canDouble ? 'double' : 'stand'
  return code === 'S' ? 'stand' : 'hit'
}
