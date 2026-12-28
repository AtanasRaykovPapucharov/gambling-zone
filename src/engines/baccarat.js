import { freshDeck } from './cards.js'

export const baccaratValue = (c) => (c.r === 14 ? 1 : c.r >= 10 ? 0 : c.r)
export const total = (cards) => cards.reduce((s, c) => s + baccaratValue(c), 0) % 10

// Total returned per unit staked, stake included.
export const PAYS = { player: 2, banker: 1.95, tie: 9, playerPair: 12, bankerPair: 12 }

export class BaccaratShoe {
  constructor() { this.cards = freshDeck(8) }

  play() {
    if (this.cards.length < 60) this.cards = freshDeck(8)
    const p = [this.cards.pop()]
    const b = [this.cards.pop()]
    p.push(this.cards.pop())
    b.push(this.cards.pop())
    const p0 = total(p)
    const b0 = total(b)
    if (p0 < 8 && b0 < 8) {
      if (p0 <= 5) p.push(this.cards.pop())
      if (bankerDraws(b0, p[2])) b.push(this.cards.pop())
    }
    const pt = total(p)
    const bt = total(b)
    return { player: p, banker: b, playerTotal: pt, bankerTotal: bt, winner: pt > bt ? 'player' : bt > pt ? 'banker' : 'tie' }
  }
}

export function bankerDraws(bankerTotal, playerThird) {
  if (!playerThird) return bankerTotal <= 5
  const v = baccaratValue(playerThird)
  if (bankerTotal <= 2) return true
  if (bankerTotal === 3) return v !== 8
  if (bankerTotal === 4) return v >= 2 && v <= 7
  if (bankerTotal === 5) return v >= 4 && v <= 7
  if (bankerTotal === 6) return v === 6 || v === 7
  return false
}

export function settleBaccarat(bets, round) {
  const won = {
    [round.winner]: true,
    playerPair: round.player[0].r === round.player[1].r,
    bankerPair: round.banker[0].r === round.banker[1].r,
  }
  let returned = 0
  const winners = []
  for (const [id, amount] of Object.entries(bets)) {
    if (won[id]) { returned += amount * PAYS[id]; winners.push(id) }
    else if (round.winner === 'tie' && (id === 'player' || id === 'banker')) returned += amount
  }
  return { returned, winners }
}
