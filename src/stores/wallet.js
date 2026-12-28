import { defineStore } from 'pinia'
import { round2 } from '@/engines/rng.js'

export const START_CREDITS = 10000
export const TOP_UP_BELOW = 1000

const emptyStats = () => ({ rounds: 0, wagered: 0, returned: 0, best: 0 })

/**
 * All credits live here. A stake leaves the balance straight away and waits in `open`
 * until its round is settled, so a refresh or leaving the page never loses credits.
 */
export const useWalletStore = defineStore('wallet', {
  state: () => ({
    balance: START_CREDITS,
    open: {},
    risk: {},
    stats: {},
    lastGame: null,
  }),

  getters: {
    canTopUp: (s) => s.balance < TOP_UP_BELOW,
    totals: (s) => Object.values(s.stats).reduce((t, x) => ({
      rounds: t.rounds + x.rounds,
      wagered: round2(t.wagered + x.wagered),
      returned: round2(t.returned + x.returned),
      best: Math.max(t.best, x.best),
    }), emptyStats()),
  },

  actions: {
    /** Moves credits from the balance into the round. False if there are not enough. */
    stake(game, amount) {
      if (!(amount > 0) || amount > this.balance) return false
      this.balance = round2(this.balance - amount)
      this.open[game] = round2((this.open[game] ?? 0) + amount)
      this.lastGame = game
      return true
    },

    /** Settles part of what is on the table (craps resolves bets one by one). */
    resolve(game, stake, returned) {
      this.open[game] = round2((this.open[game] ?? 0) - stake)
      if (this.open[game] <= 0) delete this.open[game]
      this.balance = round2(this.balance + returned)
      this.record(game, stake, returned)
      return round2(returned - stake)
    },

    /** Settles everything staked in this round. Returns the net result. */
    settle(game, returned) {
      return this.resolve(game, this.open[game] ?? 0, returned)
    },

    /** Gives back whatever is still open, without counting it as play. */
    release(game) {
      if (this.risk[game]) this.record(game, this.risk[game], 0)
      delete this.risk[game]
      if (!(game in this.open)) return
      this.balance = round2(this.balance + this.open[game])
      delete this.open[game]
    },

    releaseAll() {
      for (const game of new Set([...Object.keys(this.open), ...Object.keys(this.risk)])) this.release(game)
    },

    /**
     * Hold'em keeps a stack at the table, so its open amount follows the stack.
     * risk is what already went into the pot: walking away mid-hand loses it.
     */
    setOpen(game, amount, risk = 0) {
      this.open[game] = round2(amount)
      if (risk > 0) this.risk[game] = risk
      else delete this.risk[game]
    },

    record(game, wagered, returned) {
      const s = this.stats[game] ?? emptyStats()
      this.stats[game] = {
        rounds: s.rounds + 1,
        wagered: round2(s.wagered + wagered),
        returned: round2(s.returned + returned),
        best: Math.max(s.best, round2(returned - wagered)),
      }
    },

    topUp() { if (this.canTopUp) this.balance = START_CREDITS },

    reset() {
      this.balance = START_CREDITS
      this.open = {}
      this.risk = {}
      this.stats = {}
    },
  },

  persist: {
    key: 'wallet',
    pick: ['balance', 'open', 'risk', 'stats', 'lastGame'],
    after: (store) => store.releaseAll(),
  },
})
