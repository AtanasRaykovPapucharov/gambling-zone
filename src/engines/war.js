import { freshDeck } from './cards.js'

export const TIE_PAYS = 10

export class War {
  constructor() { this.shoe = freshDeck(6) }

  deal() {
    if (this.shoe.length < 60) this.shoe = freshDeck(6)
    const player = this.shoe.pop()
    const dealer = this.shoe.pop()
    return { player, dealer, result: player.r > dealer.r ? 'win' : player.r < dealer.r ? 'lose' : 'tie' }
  }

  /** Three cards are burned, then one each. A second tie wins for the player. */
  battle() {
    const burned = [this.shoe.pop(), this.shoe.pop(), this.shoe.pop()]
    const player = this.shoe.pop()
    const dealer = this.shoe.pop()
    return { burned, player, dealer, win: player.r >= dealer.r }
  }
}
