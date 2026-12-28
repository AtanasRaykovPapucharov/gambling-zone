import { afterAll, beforeAll, expect, it } from 'vitest'
import { randInt, random, seeded, setRandomSource } from '@/engines/rng.js'
import { parseCards } from '@/engines/cards.js'
import { Holdem, botDecision, equity } from '@/engines/holdem.js'

beforeAll(() => setRandomSource(seeded(7)))
afterAll(() => setRandomSource(null))

const style = { tight: 0.5, aggression: 0.5, bluff: 0.3 }
const table = (n, buyIn = 1000) => new Holdem({
  bots: Array.from({ length: n - 1 }, (_, i) => ({ name: `b${i}`, style })), buyIn, smallBlind: 5, bigBlind: 10,
})

it('never creates or loses chips, whatever the players do', () => {
  for (let run = 0; run < 400; run++) {
    const t = table(2 + (run % 5))
    t.seats.forEach((s) => { s.stack = 20 + randInt(1500) })
    for (let h = 0; h < 25; h++) {
      if (t.seats[0].stack < 10) t.seats[0].stack = 500
      t.seats.forEach((s) => { if (s.stack < 10) s.stack = 1000 })
      const before = t.seats.reduce((s, x) => s + x.stack, 0)
      t.startHand()
      let guard = 0
      while (t.phase !== 'done') {
        if (guard++ > 500) throw new Error('hand does not end')
        if (t.streetOver) { t.nextStreet(); continue }
        const l = t.legal()
        const s = t.seats[t.toAct]
        expect(s.folded).toBe(false)
        expect(s.stack).toBeGreaterThan(0)
        const r = random()
        if (r < 0.15) t.act('fold')
        else if (r < 0.65) t.act(l.canCheck ? 'check' : 'call')
        else t.act('raise', random() < 0.2 ? l.max : l.min + randInt(200))
      }
      expect(t.seats.reduce((s, x) => s + x.stack, 0)).toBe(before)
      expect(t.seats.reduce((s, x) => s + x.net, 0)).toBe(0)
      if (t.showdown) expect(t.board).toHaveLength(5)
    }
  }
})

it('splits side pots by who can win them', () => {
  const t = table(3)
  t.startHand()
  Object.assign(t.seats[0], { cards: parseCards('As Ad'), total: 100, stack: 0, folded: false })
  Object.assign(t.seats[1], { cards: parseCards('Ks Kd'), total: 300, stack: 0, folded: false })
  Object.assign(t.seats[2], { cards: parseCards('Qs Qd'), total: 500, stack: 0, folded: false })
  t.board = parseCards('2s 5d 8h 9c Jh')
  t.finish()
  expect(t.seats.map((s) => s.won)).toEqual([300, 400, 200])
})

it('gives the big blind the option and lets the button act first heads-up', () => {
  const t = table(2)
  t.startHand()
  expect(t.toAct).toBe(t.button)
  t.act('call')
  expect(t.toAct).toBe(t.blinds.bb)
  expect(t.legal().canCheck).toBe(true)
  t.act('check')
  expect(t.streetOver).toBe(true)
  t.nextStreet()
  expect(t.toAct).toBe(t.blinds.bb)
})

it('bots play full hands and equity is sane', () => {
  const t = table(5)
  const seen = {}
  for (let h = 0; h < 400; h++) {
    if (t.seats[0].stack < 10) t.seats[0].stack = 1000
    t.seats[0].style = style
    t.startHand()
    while (t.phase !== 'done') {
      if (t.streetOver) { t.nextStreet(); continue }
      const d = botDecision(t)
      const k = `${t.phase}:${d.type}`
      seen[k] = (seen[k] ?? 0) + 1
      t.act(d.type, d.to)
    }
    seen[t.showdown ? 'showdown' : 'fold-out'] = (seen[t.showdown ? 'showdown' : 'fold-out'] ?? 0) + 1
  }
  console.log(seen)
  expect(equity(parseCards('As Ad'), [], 1, 4000)).toBeGreaterThan(0.82)
  expect(equity(parseCards('7s 2d'), [], 1, 4000)).toBeLessThan(0.4)
})
