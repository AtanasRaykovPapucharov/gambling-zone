// 54 stops. A symbol pays its number to one.
export const BIG_SIX = { 1: 24, 2: 15, 5: 7, 10: 4, 20: 2, joker: 1, star: 1 }
export const bigSixPays = (id) => (id === 'joker' || id === 'star' ? 40 : Number(id))

// Spreads each symbol as evenly as possible round the wheel.
export const SEGMENTS = (() => {
  const total = 54
  const out = new Array(total).fill(null)
  const order = ['star', 'joker', '20', '10', '5', '2', '1']
  const offset = { star: 0, joker: 27, 20: 13, 10: 6, 5: 3, 2: 1, 1: 0 }
  for (const id of order) {
    const n = BIG_SIX[id]
    for (let i = 0; i < n; i++) {
      let p = (offset[id] + Math.round((i * total) / n)) % total
      while (out[p]) p = (p + 1) % total
      out[p] = id
    }
  }
  return out
})()

export function settleBigSix(bets, symbol) {
  const stake = bets[symbol] ?? 0
  return stake * (1 + bigSixPays(symbol)) * (stake ? 1 : 0)
}
