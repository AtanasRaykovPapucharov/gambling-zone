// Bets on the table are { id: amount }. Ids: pass, dontPass, passOdds, dontOdds, field,
// any7, anyCraps, place4..place10, hard4..hard10.
export const POINTS = [4, 5, 6, 8, 9, 10]
const TRUE_ODDS = { 4: 2, 5: 1.5, 6: 1.2, 8: 1.2, 9: 1.5, 10: 2 }
export const PLACE_PAYS = { 4: 9 / 5, 5: 7 / 5, 6: 7 / 6, 8: 7 / 6, 9: 7 / 5, 10: 9 / 5 }
export const HARD_PAYS = { 4: 7, 6: 9, 8: 9, 10: 7 }
export const MAX_ODDS = { 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3 }

/** Largest odds bet allowed behind a line bet (3x, 4x, 5x; six times to lay). */
export function oddsLimit(id, bets, point) {
  if (!point) return 0
  return id === 'passOdds' ? (bets.pass ?? 0) * MAX_ODDS[point] : (bets.dontPass ?? 0) * 6
}

export function canPlace(id, bets, point) {
  if (id === 'pass' || id === 'dontPass') return !point
  if (id === 'passOdds') return !!point && !!bets.pass
  if (id === 'dontOdds') return !!point && !!bets.dontPass
  return true
}

/** Line bets are locked once a point is set; everything else can be taken back. */
export const canRemove = (id, point) => !(point && id === 'pass')

/**
 * Resolves one roll. Returns the outcome of every bet that was decided:
 * { id, stake, returned }, plus the bets that stay up and the new point.
 */
export function resolveRoll(bets, point, d1, d2) {
  const sum = d1 + d2
  const hard = d1 === d2
  const out = []
  const left = {}
  const done = (id, stake, winRate) => out.push({ id, stake, returned: winRate < 0 ? 0 : stake * (1 + winRate) })
  let next = point
  if (!point) { if (POINTS.includes(sum)) next = sum }
  else if (sum === point || sum === 7) next = 0

  for (const [id, stake] of Object.entries(bets)) {
    if (!stake) continue
    const n = Number(id.replace(/\D/g, ''))
    if (id === 'pass') {
      if (!point && (sum === 7 || sum === 11)) done(id, stake, 1)
      else if (!point && (sum === 2 || sum === 3 || sum === 12)) done(id, stake, -1)
      else if (point && sum === point) done(id, stake, 1)
      else if (point && sum === 7) done(id, stake, -1)
      else left[id] = stake
    } else if (id === 'dontPass') {
      if (!point && (sum === 7 || sum === 11)) done(id, stake, -1)
      else if (!point && (sum === 2 || sum === 3)) done(id, stake, 1)
      else if (!point && sum === 12) done(id, stake, 0)
      else if (point && sum === 7) done(id, stake, 1)
      else if (point && sum === point) done(id, stake, -1)
      else left[id] = stake
    } else if (id === 'passOdds' || id === 'dontOdds') {
      const pass = id === 'passOdds'
      if (sum === point) done(id, stake, pass ? TRUE_ODDS[point] : -1)
      else if (sum === 7) done(id, stake, pass ? -1 : 1 / TRUE_ODDS[point])
      else left[id] = stake
    } else if (id === 'field') {
      if ([3, 4, 9, 10, 11].includes(sum)) done(id, stake, 1)
      else if (sum === 2) done(id, stake, 2)
      else if (sum === 12) done(id, stake, 3)
      else done(id, stake, -1)
    } else if (id === 'any7') done(id, stake, sum === 7 ? 4 : -1)
    else if (id === 'anyCraps') done(id, stake, [2, 3, 12].includes(sum) ? 7 : -1)
    else if (!point) left[id] = stake // place and hardway bets are off on the come-out roll
    else if (id.startsWith('place')) {
      if (sum === n) done(id, stake, PLACE_PAYS[n])
      else if (sum === 7) done(id, stake, -1)
      else left[id] = stake
    } else if (id.startsWith('hard')) {
      if (sum === n && hard) done(id, stake, HARD_PAYS[n])
      else if (sum === 7 || sum === n) done(id, stake, -1)
      else left[id] = stake
    }
  }
  return { sum, results: out, bets: left, point: next }
}
