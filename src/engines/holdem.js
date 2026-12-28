import { freshDeck, makeDeck } from './cards.js'
import { random, randInt } from './rng.js'
import { score, bestFive } from './pokerHands.js'

/**
 * No-limit Texas Hold'em table: blinds, betting rounds, all-ins and side pots.
 * Seat 0 is the player; the rest are bots. Money only ever moves between
 * seat.stack, seat.bet (this street) and seat.total (this hand).
 */
export class Holdem {
  constructor({ bots, buyIn, smallBlind, bigBlind, rebuy = true }) {
    this.rebuy = rebuy
    this.sb = smallBlind
    this.bb = bigBlind
    this.buyIn = buyIn
    this.seats = [{ name: null, human: true }, ...bots.map((b) => ({ ...b, human: false }))].map((s, id) => ({
      ...s, id, stack: buyIn, cards: [], bet: 0, total: 0, folded: true, acted: false, last: null, won: 0, hand: null,
    }))
    this.button = randInt(this.seats.length)
    this.phase = 'idle' // idle | preflop | flop | turn | river | done
    this.board = []
    this.toAct = -1
    this.showdown = false
  }

  get pot() { return this.seats.reduce((s, x) => s + x.total, 0) }
  get live() { return this.seats.filter((s) => !s.folded) }

  next(from, test) {
    for (let i = 1; i <= this.seats.length; i++) {
      const s = this.seats[(from + i) % this.seats.length]
      if (test(s)) return s.id
    }
    return -1
  }

  pay(seat, amount) {
    const a = Math.min(amount, seat.stack)
    seat.stack -= a
    seat.bet += a
    seat.total += a
    return a
  }

  startHand() {
    for (const s of this.seats) {
      if (this.rebuy && !s.human && s.stack < this.bb) s.stack = this.buyIn // a broke bot buys back in
      Object.assign(s, { cards: [], bet: 0, total: 0, folded: s.stack <= 0, acted: false, last: null, won: 0, hand: null })
    }
    const inHand = (s) => !s.folded
    this.deck = freshDeck()
    this.board = []
    this.showdown = false
    this.button = this.next(this.button, inHand)
    const headsUp = this.live.length === 2
    const sb = headsUp ? this.button : this.next(this.button, inHand)
    const bb = this.next(sb, inHand)
    this.blinds = { sb, bb }
    for (let k = 0; k < 2; k++) for (const s of this.live) s.cards.push(this.deck.pop())
    this.pay(this.seats[sb], this.sb)
    this.pay(this.seats[bb], this.bb)
    this.seats[sb].last = { type: 'sb', amount: this.seats[sb].bet }
    this.seats[bb].last = { type: 'bb', amount: this.seats[bb].bet }
    this.phase = 'preflop'
    this.current = this.bb
    this.minRaise = this.bb
    this.toAct = -1
    this.advance(bb)
  }

  needsAction(s) {
    return !s.folded && s.stack > 0 && (!s.acted || s.bet < this.current)
  }

  /** Moves the action on; ends the street or the hand when nobody is left to act. */
  advance(from) {
    if (this.live.length === 1) { this.finish(); return }
    const next = this.next(from, (s) => this.needsAction(s))
    if (next >= 0) {
      // A lone player with chips who already matches the bet has nobody to bet against.
      const s = this.seats[next]
      const others = this.live.filter((x) => x.id !== next && x.stack > 0)
      if (others.length || s.bet < this.current) { this.toAct = next; return }
    }
    this.toAct = -1
    this.streetOver = true
  }

  /** Called by the page after `streetOver`, so it can pause between streets. */
  nextStreet() {
    this.streetOver = false
    for (const s of this.seats) { s.bet = 0; s.acted = false; if (!s.folded) s.last = s.stack ? null : { type: 'allin' } }
    this.current = 0
    this.minRaise = this.bb
    if (this.phase === 'river') { this.finish(); return }
    if (this.phase === 'preflop') {
      this.phase = 'flop'
      this.board.push(this.deck.pop(), this.deck.pop(), this.deck.pop())
    } else {
      this.phase = this.phase === 'flop' ? 'turn' : 'river'
      this.board.push(this.deck.pop())
    }
    this.advance(this.button)
  }

  legal(id = this.toAct) {
    const s = this.seats[id]
    const toCall = Math.min(this.current - s.bet, s.stack)
    const max = s.bet + s.stack
    const min = Math.min(this.current + this.minRaise, max)
    const rivals = this.live.some((x) => x.id !== id && x.stack > 0)
    return { toCall, canCheck: toCall === 0, canRaise: rivals && max > this.current && !s.acted, min, max }
  }

  /** type: 'fold' | 'check' | 'call' | 'raise'; `to` is the total bet for this street. */
  act(type, to = 0) {
    const s = this.seats[this.toAct]
    const l = this.legal()
    if (type === 'check' && !l.canCheck) type = 'fold'
    if (type === 'raise' && !l.canRaise) type = l.canCheck ? 'check' : 'call'
    s.acted = true
    if (type === 'fold') {
      s.folded = true
      s.last = { type: 'fold' }
    } else if (type === 'check') {
      s.last = { type: 'check' }
    } else if (type === 'call') {
      const paid = this.pay(s, l.toCall)
      s.last = { type: s.stack ? 'call' : 'allin', amount: paid }
    } else {
      const target = Math.max(l.min, Math.min(l.max, Math.round(to)))
      const opened = this.current > 0
      const by = target - this.current
      this.pay(s, target - s.bet)
      // Only a full raise lets players who have already acted raise again.
      if (by >= this.minRaise) {
        this.minRaise = by
        for (const x of this.seats) if (x !== s) x.acted = false
      }
      this.current = target
      s.last = { type: s.stack ? (opened ? 'raise' : 'bet') : 'allin', amount: target }
    }
    this.advance(s.id)
  }

  /** Main pot and side pots: [{ amount, eligible: [seatId] }]. */
  pots() {
    const levels = [...new Set(this.live.map((s) => s.total))].sort((a, b) => a - b)
    const out = []
    let prev = 0
    for (const level of levels) {
      const amount = this.seats.reduce((sum, s) => sum + Math.max(0, Math.min(s.total, level) - prev), 0)
      const eligible = this.live.filter((s) => s.total >= level).map((s) => s.id)
      if (amount) out.push({ amount, eligible })
      prev = level
    }
    // Chips folded above the highest live bet belong to the last pot.
    const over = this.seats.reduce((sum, s) => sum + Math.max(0, s.total - prev), 0)
    if (over && out.length) out.at(-1).amount += over
    return out
  }

  finish() {
    const pots = this.pots()
    const contested = this.live.length > 1
    if (contested) {
      this.showdown = true
      for (const s of this.live) {
        const all = [...s.cards, ...this.board]
        s.hand = { score: score(all), cards: bestFive(all) }
      }
    }
    for (const p of pots) {
      const best = contested ? Math.max(...p.eligible.map((id) => this.seats[id].hand.score)) : 0
      const winners = p.eligible.filter((id) => !contested || this.seats[id].hand.score === best)
      const share = Math.floor(p.amount / winners.length)
      let odd = p.amount - share * winners.length
      const n = this.seats.length
      const order = [...winners].sort((a, b) => ((a - this.button - 1 + n) % n) - ((b - this.button - 1 + n) % n))
      for (const id of order) {
        const extra = odd > 0 ? 1 : 0
        odd -= extra
        this.seats[id].won += share + extra
      }
      // An uncontested top layer is just the uncalled part of a bet coming back.
      p.refund = p.eligible.length === 1 && contested
    }
    this.potSize = this.pot
    for (const s of this.seats) { s.stack += s.won; s.net = s.won - s.total }
    this.phase = 'done'
    this.toAct = -1
    this.streetOver = false
  }
}

/** Share of the pot this hand wins on average against `rivals` random hands. */
export function equity(cards, board, rivals, trials = 300) {
  const seen = new Set([...cards, ...board].map((c) => c.r * 4 + c.s))
  const rest = makeDeck().filter((c) => !seen.has(c.r * 4 + c.s))
  const need = 5 - board.length
  const take = need + rivals * 2
  let won = 0
  for (let t = 0; t < trials; t++) {
    for (let i = 0; i < take; i++) {
      const j = i + randInt(rest.length - i)
      const x = rest[i]; rest[i] = rest[j]; rest[j] = x
    }
    const full = [...board, ...rest.slice(0, need)]
    const mine = score([...cards, ...full])
    let ties = 1
    let lost = false
    for (let k = 0; k < rivals && !lost; k++) {
      const his = score([rest[need + k * 2], rest[need + k * 2 + 1], ...full])
      if (his > mine) lost = true
      else if (his === mine) ties++
    }
    if (!lost) won += 1 / ties
  }
  return won / trials
}

/** A bot's choice. style: { tight, aggression, bluff } each 0..1. It only sees its own cards. */
export function botDecision(table) {
  const s = table.seats[table.toAct]
  const l = table.legal()
  const rivals = table.live.length - 1
  const fair = 1 / (rivals + 1)
  const { tight, aggression, bluff } = s.style
  const pot = table.pot
  // Someone who bets big rarely has a random hand, so big bets lower our estimate.
  const pressure = Math.min(1, l.toCall / Math.max(pot, 1))
  const eq = equity(s.cards, table.board, rivals, 200) * (1 - 0.28 * pressure) - (tight - 0.5) * 0.12
  const odds = l.toCall / (pot + l.toCall)
  const strength = eq / fair
  const roll = random()
  const raiseTo = (share) => {
    const size = (pot + l.toCall) * share
    const to = Math.round((table.current + size) / table.sb) * table.sb
    // Do not leave a few chips behind.
    return to > l.max * 0.75 ? l.max : Math.max(to, l.min)
  }

  if (l.canCheck) {
    if (l.canRaise && strength > 1.45 && roll < 0.45 + aggression * 0.5) return { type: 'raise', to: raiseTo(0.45 + random() * 0.4) }
    if (l.canRaise && table.phase !== 'preflop' && roll < bluff * 0.35) return { type: 'raise', to: Math.min(raiseTo(0.5), l.max) }
    return { type: 'check' }
  }
  const raised = table.current > table.bb * 8
  if (l.canRaise && strength > (raised ? 2.1 : table.phase === 'preflop' ? 1.42 : 1.65) && roll < 0.3 + aggression * 0.6) {
    return { type: 'raise', to: raiseTo(0.6 + random() * 0.5) }
  }
  if (l.canRaise && table.phase === 'preflop' && !raised && roll < bluff * 0.12) return { type: 'raise', to: raiseTo(0.7) }
  const margin = table.phase === 'preflop' ? 0.01 + tight * 0.05 : 0.02
  return eq > odds + margin ? { type: 'call' } : { type: 'fold' }
}

/**
 * Opening chart by position for a six-handed table: which seat you can first raise from.
 * 1 any position, 2 middle or later, 3 button and small blind only, 0 fold.
 */
export function openingTier(high, low, suited) {
  const gap = high - low
  if (high === low) return high >= 6 ? 1 : 2
  if (suited) {
    if (high === 14) return low >= 9 || low <= 5 ? 1 : 2
    if (high === 13) return low >= 10 ? 1 : low >= 8 ? 2 : low >= 4 ? 3 : 0
    if (high >= 11) return gap === 1 || (high === 12 && low === 10) ? 1 : low >= 8 ? 2 : low >= 7 ? 3 : 0
    if (gap === 1) return high >= 9 ? 1 : high >= 6 ? 2 : high >= 5 ? 3 : 0
    if (gap === 2) return high >= 9 ? 2 : high >= 6 ? 3 : 0
    return gap === 3 && high >= 9 ? 3 : 0
  }
  if (high === 14) return low >= 11 ? 1 : low === 10 ? 2 : low >= 7 || low === 5 ? 3 : 0
  if (high === 13) return low === 12 ? 1 : low >= 10 ? 2 : low === 9 ? 3 : 0
  if (high === 12) return low === 11 ? 2 : low >= 9 ? 3 : 0
  if (high === 11) return low === 10 ? 2 : low === 9 ? 3 : 0
  return high === 10 && low === 9 ? 3 : high === 9 && low === 8 ? 3 : 0
}
