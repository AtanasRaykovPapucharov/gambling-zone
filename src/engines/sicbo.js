export const TOTAL_PAYS = { 4: 60, 5: 30, 6: 17, 7: 12, 8: 8, 9: 6, 10: 6, 11: 6, 12: 6, 13: 8, 14: 12, 15: 17, 16: 30, 17: 60 }

// Odds paid to one, by bet type.
export const SICBO_PAYS = { small: 1, big: 1, odd: 1, even: 1, anyTriple: 30, triple: 180, double: 10, combo: 6 }

/** Net win per unit for a bet id such as 'small', 'total:9', 'double:4', 'combo:1-5'; -1 when it loses. */
export function sicboWin(id, dice) {
  const sum = dice[0] + dice[1] + dice[2]
  const triple = dice[0] === dice[1] && dice[1] === dice[2]
  const count = (n) => dice.filter((d) => d === n).length
  const [type, arg] = id.split(':')
  const n = Number(arg)
  switch (type) {
    case 'small': return !triple && sum <= 10 ? 1 : -1
    case 'big': return !triple && sum >= 11 ? 1 : -1
    case 'odd': return !triple && sum % 2 === 1 ? 1 : -1
    case 'even': return !triple && sum % 2 === 0 ? 1 : -1
    case 'anyTriple': return triple ? SICBO_PAYS.anyTriple : -1
    case 'triple': return count(n) === 3 ? SICBO_PAYS.triple : -1
    case 'double': return count(n) >= 2 ? SICBO_PAYS.double : -1
    case 'total': return sum === n ? TOTAL_PAYS[n] : -1
    case 'single': return count(n) || -1
    case 'combo': {
      const [a, b] = arg.split('-').map(Number)
      return dice.includes(a) && dice.includes(b) ? SICBO_PAYS.combo : -1
    }
    default: return -1
  }
}

export function settleSicbo(bets, dice) {
  let returned = 0
  const winners = []
  for (const [id, amount] of Object.entries(bets)) {
    const w = sicboWin(id, dice)
    if (w > 0) { returned += amount * (1 + w); winners.push(id) }
  }
  return { returned, winners }
}
