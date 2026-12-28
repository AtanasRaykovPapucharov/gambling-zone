import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { seeded, setRandomSource } from '@/engines/rng.js'
import { parseCards, makeDeck } from '@/engines/cards.js'
import { score, score3, bestFive } from '@/engines/pokerHands.js'
import { Blackjack, advise, handValue } from '@/engines/blackjack.js'
import { ALL_SPOTS, SPOTS, LINE_SPOTS, WHEEL, settleRoulette } from '@/engines/roulette.js'
import { BaccaratShoe, settleBaccarat } from '@/engines/baccarat.js'
import { resolveRoll } from '@/engines/craps.js'
import { sicboWin } from '@/engines/sicbo.js'
import { War, TIE_PAYS } from '@/engines/war.js'
import { BIG_SIX, SEGMENTS, bigSixPays } from '@/engines/bigsix.js'
import { ANTE_BONUS, PAIR_PLUS, dealThree, settleThree, shouldPlay } from '@/engines/threecard.js'
import { dealCaribbean, settleCaribbean, shouldRaise } from '@/engines/caribbean.js'
import { VideoPoker, suggestHold, vpResult } from '@/engines/videopoker.js'
import { slotReturn, spinStops, windowAt, evaluateSpin, FREE_MULTIPLIER } from '@/engines/slots.js'
import { kenoReturn } from '@/engines/keno.js'
import { crashPoint } from '@/engines/crash.js'
import { PLINKO_RISKS, PLINKO_ROWS, plinkoReturn } from '@/engines/plinko.js'
import { minesMultiplier, safeChance } from '@/engines/mines.js'

beforeAll(() => setRandomSource(seeded(20261226)))
afterAll(() => setRandomSource(null))

const near = (value, target, tolerance) => {
  expect(value).toBeGreaterThan(target - tolerance)
  expect(value).toBeLessThan(target + tolerance)
}

describe('poker hands', () => {
  it('orders the categories', () => {
    const hands = [
      'As Kd 9h 7c 3s', '2s 2d 9h 7c 3s', '2s 2d 3h 3c 9s', '2s 2d 2h 7c 3s', 'As 2d 3h 4c 5s',
      '2s 5s 9s Js Ks', '2s 2d 2h 3c 3s', '2s 2d 2h 2c 3s', 'As 2s 3s 4s 5s', 'As Ks Qs Js 10s',
    ].map((h) => score(parseCards(h)))
    hands.forEach((s, i) => expect(s >> 20).toBe(i))
  })
  it('compares kickers and picks the best five of seven', () => {
    expect(score(parseCards('As Ad Kh 7c 3s'))).toBeGreaterThan(score(parseCards('Ah Ac Qh 7d 3d')))
    expect(score(parseCards('6s 5d 4h 3c 2s'))).toBeGreaterThan(score(parseCards('As 2d 3h 4c 5s')))
    const seven = parseCards('Ks Kd Kh 4c 4s 9d 9c')
    expect(score(seven)).toBe(score(parseCards('Ks Kd Kh 9d 9c')))
    expect(bestFive(seven).filter((c) => c.r === 9)).toHaveLength(2)
  })
  it('has the known number of five-card hands in each category', () => {
    const d = makeDeck()
    const n = new Array(10).fill(0)
    for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let c = b + 1; c < 52; c++)
      for (let e = c + 1; e < 52; e++) for (let f = e + 1; f < 52; f++) n[score([d[a], d[b], d[c], d[e], d[f]]) >> 20]++
    expect(n).toEqual([1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 36, 4])
  })
})

describe('blackjack', () => {
  it('values soft and hard hands', () => {
    expect(handValue(parseCards('As 6d'))).toEqual({ total: 17, soft: true })
    expect(handValue(parseCards('As 6d Kc'))).toEqual({ total: 17, soft: false })
    expect(handValue(parseCards('As Ad'))).toEqual({ total: 12, soft: true })
  })
  it('returns about 99.6% with the built-in basic strategy', () => {
    const g = new Blackjack()
    let returned = 0
    const N = 3_000_000
    for (let i = 0; i < N; i++) {
      g.deal(1)
      if (g.phase === 'insurance') g.takeInsurance(0)
      while (g.phase === 'play') g[advise(g)]()
      while (g.phase === 'dealer') g.dealerStep()
      returned += g.settle().returned - g.hands.reduce((s, h) => s + h.bet, 0)
    }
    console.log('blackjack', returned / N)
    near(returned / N, -0.0043, 0.0025)
  })
})

describe('roulette', () => {
  it('gives every bet the same 1/37 house edge', () => {
    expect(new Set(WHEEL).size).toBe(37)
    expect(Object.keys(ALL_SPOTS)).toHaveLength(SPOTS.length + LINE_SPOTS.length)
    for (const id of Object.keys(ALL_SPOTS)) {
      const total = WHEEL.reduce((s, n) => s + settleRoulette({ [id]: 1 }, n).returned, 0)
      expect(total).toBeCloseTo(36, 9)
    }
  })
  it('only offers splits between neighbours', () => {
    for (const s of LINE_SPOTS.filter((x) => x.type === 'split' && x.nums[0] !== 0)) {
      expect([1, 3]).toContain(s.nums[1] - s.nums[0])
    }
  })
})

it('baccarat matches the published edges', () => {
  const shoe = new BaccaratShoe()
  const back = { player: 0, banker: 0, tie: 0, playerPair: 0 }
  const N = 1_500_000
  for (let i = 0; i < N; i++) {
    const r = shoe.play()
    for (const id of Object.keys(back)) back[id] += settleBaccarat({ [id]: 1 }, r).returned
  }
  near(back.player / N, 0.9876, 0.003)
  near(back.banker / N, 0.9894, 0.003)
  near(back.tie / N, 0.8564, 0.012)
  near(back.playerPair / N, 0.8964, 0.015)
})

describe('craps', () => {
  // Plays one bet from come-out to decision, exactly, over all 36 rolls.
  const expected = (bets, point, id) => {
    let decided = 0
    let returned = 0
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
      const r = resolveRoll(bets, point, a, b).results.find((x) => x.id === id)
      if (r) { decided++; returned += r.returned / r.stake }
    }
    return { decided, returned }
  }
  const line = (id) => {
    let ev = 0
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
      const r = resolveRoll({ [id]: 1 }, 0, a, b)
      if (r.results.length) ev += r.results[0].returned / 36
      else { const e = expected({ [id]: 1 }, r.point, id); ev += e.returned / e.decided / 36 }
    }
    return 1 - ev
  }
  it('line bets', () => {
    expect(line('pass')).toBeCloseTo(0.01414, 5)
    expect(line('dontPass')).toBeCloseTo(0.01364, 5)
  })
  it('odds are fair, side bets are not', () => {
    const edge = (id, point) => { const e = expected({ pass: 1, dontPass: 1, [id]: 1 }, point, id); return 1 - e.returned / e.decided }
    for (const p of [4, 5, 6, 8, 9, 10]) {
      expect(edge('passOdds', p)).toBeCloseTo(0, 9)
      expect(edge('dontOdds', p)).toBeCloseTo(0, 9)
    }
    expect(edge('place6', 4)).toBeCloseTo(0.01515, 4)
    expect(edge('place5', 4)).toBeCloseTo(0.04, 4)
    expect(edge('place4', 6)).toBeCloseTo(0.06667, 4)
    expect(edge('field', 0)).toBeCloseTo(0.02778, 4)
    expect(edge('any7', 0)).toBeCloseTo(0.16667, 4)
    expect(edge('anyCraps', 0)).toBeCloseTo(0.11111, 4)
    expect(edge('hard6', 4)).toBeCloseTo(0.09091, 4)
    expect(edge('hard4', 6)).toBeCloseTo(0.11111, 4)
  })
})

it('sic bo edges', () => {
  const edge = (id) => {
    let r = 0
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) r += sicboWin(id, [a, b, c])
    return -r / 216
  }
  const table = {}
  for (const id of ['small', 'odd', 'anyTriple', 'triple:3', 'double:2', 'combo:1-5', 'single:4', ...Array.from({ length: 14 }, (_, i) => `total:${i + 4}`)]) table[id] = +(100 * edge(id)).toFixed(2)
  console.log(table)
  expect(table.small).toBe(2.78)
  expect(table['combo:1-5']).toBe(2.78)
  expect(table['single:4']).toBe(7.87)
})

it('casino war', () => {
  const w = new War()
  let net = 0
  let ties = 0
  const N = 3_000_000
  for (let i = 0; i < N; i++) {
    const r = w.deal()
    if (r.result === 'win') net++
    else if (r.result === 'lose') net--
    else { ties++; net += w.battle().win ? 1 : -2 }
  }
  console.log('war', net / N, 'tie bet', (ties / N) * (TIE_PAYS + 1) - 1)
  near(net / N, -0.0288, 0.002)
})

it('big six edges', () => {
  expect(SEGMENTS).toHaveLength(54)
  for (const [id, n] of Object.entries(BIG_SIX)) {
    expect(SEGMENTS.filter((s) => s === id)).toHaveLength(n)
    console.log(id, (100 * (1 - (n * (bigSixPays(id) + 1)) / 54)).toFixed(2))
  }
})

it('three card poker', () => {
  const d = makeDeck()
  let pp = 0
  let hands = 0
  const n = new Array(6).fill(0)
  for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let c = b + 1; c < 52; c++) {
    const cat = score3([d[a], d[b], d[c]]) >> 20
    n[cat]++; hands++; pp += PAIR_PLUS[cat]
  }
  expect(n).toEqual([16440, 3744, 1096, 720, 52, 48])
  expect(pp / hands).toBeCloseTo(-0.0232, 3)
  expect(ANTE_BONUS).toHaveLength(6)
  let net = 0
  const N = 3_000_000
  for (let i = 0; i < N; i++) {
    const h = dealThree()
    const played = shouldPlay(h.player)
    net += settleThree({ ...h, ante: 1, pairPlus: 0, played }).returned - (played ? 2 : 1)
  }
  console.log('three card', net / N)
  near(net / N, -0.0337, 0.004)
})

it('caribbean stud', () => {
  let net = 0
  const N = 3_000_000
  for (let i = 0; i < N; i++) {
    const h = dealCaribbean()
    const raised = shouldRaise(h.player, h.dealer[0])
    net += settleCaribbean({ ...h, ante: 1, raised }).returned - (raised ? 3 : 1)
  }
  console.log('caribbean', net / N)
  near(net / N, -0.0522, 0.006)
})

it('video poker with the suggested holds', () => {
  const v = new VideoPoker()
  let back = 0
  const N = 3_000_000
  for (let i = 0; i < N; i++) {
    v.deal()
    v.draw(suggestHold(v.cards).hold)
    back += vpResult(v.cards).pays
  }
  console.log('video poker', back / N)
  near(back / N, 0.9946, 0.012)
  expect(vpResult(parseCards('Js Jd 3h 4c 5s')).key).toBe('jacks')
  expect(vpResult(parseCards('10s 10d 3h 4c 5s')).key).toBe(null)
  expect(suggestHold(parseCards('As Ks Qs Js 2s')).rule).toBe('royal4')
  expect(suggestHold(parseCards('Js Jd Ks Qs 2h')).rule).toBe('highPair')
})

it('slots return is what we publish', () => {
  const r = slotReturn()
  console.log('slots', r)
  near(r.total, 0.96, 0.01)
  let back = 0
  const N = 2_000_000
  for (let i = 0; i < N; i++) {
    let free = 0
    let e = evaluateSpin(windowAt(spinStops()), 10)
    back += e.returned
    free += e.freeSpins
    while (free-- > 0) {
      e = evaluateSpin(windowAt(spinStops()), 10, FREE_MULTIPLIER)
      back += e.returned
      free += e.freeSpins
    }
  }
  near(back / N / 10, r.total, 0.02)
})

it('keno, plinko, crash and mines', () => {
  for (let i = 1; i <= 10; i++) near(kenoReturn(i), 0.935, 0.02)
  for (const r of PLINKO_ROWS) for (const k of PLINKO_RISKS) near(plinkoReturn(r, k), 0.99, 0.002)
  const N = 1_000_000
  let hit = 0
  for (let i = 0; i < N; i++) if (crashPoint() >= 2) hit++
  near((hit / N) * 2, 0.99, 0.004)
  for (let m = 1; m <= 24; m++) for (let o = 1; o <= 25 - m; o++) {
    const ev = minesMultiplier(m, o) * safeChance(m, o)
    expect(ev).toBeLessThanOrEqual(0.9901)
    expect(ev).toBeGreaterThan(0.975)
  }
})
