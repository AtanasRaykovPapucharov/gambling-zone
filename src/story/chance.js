// "Leave it to chance": how each game inside the story tends to end when nobody plays it out.
import { randInt } from '@/engines/rng.js'

const odds = (percent) => (randInt(100) < percent ? 'win' : 'lose')

export function chance(type) {
  if (type === 'roulette') { const n = randInt(37); return n === 0 ? 'zero' : n <= 18 ? 'win' : 'lose' }
  if (type === 'blackjack') { const n = randInt(100); return n < 38 ? 'win' : n < 84 ? 'lose' : 'tie' }
  return odds({ dice: 50, holdem: 50, mines: 45, fall: 50, card: 50 }[type])
}
