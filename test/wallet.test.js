import { beforeEach, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { START_CREDITS, useWalletStore } from '@/stores/wallet.js'

beforeEach(() => setActivePinia(createPinia()))

it('moves stakes out and winnings in', () => {
  const w = useWalletStore()
  expect(w.stake('x', 100)).toBe(true)
  expect(w.balance).toBe(START_CREDITS - 100)
  expect(w.settle('x', 250)).toBe(150)
  expect(w.balance).toBe(START_CREDITS + 150)
  expect(w.stats.x).toEqual({ rounds: 1, wagered: 100, returned: 250, best: 150 })
})

it('refuses stakes above the balance and refunds an abandoned round', () => {
  const w = useWalletStore()
  expect(w.stake('x', START_CREDITS + 1)).toBe(false)
  expect(w.stake('x', 0)).toBe(false)
  w.stake('x', 400)
  w.releaseAll()
  expect(w.balance).toBe(START_CREDITS)
  expect(w.stats.x).toBeUndefined()
})

it('counts chips left in a poker pot as lost when the player walks away', () => {
  const w = useWalletStore()
  w.stake('holdem', 1000)
  w.setOpen('holdem', 940, 60)
  w.releaseAll()
  expect(w.balance).toBe(START_CREDITS - 60)
  expect(w.stats.holdem.wagered - w.stats.holdem.returned).toBe(60)
  w.releaseAll()
  expect(w.stats.holdem.rounds).toBe(1)
})
