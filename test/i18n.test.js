import { readFileSync, readdirSync } from 'node:fs'
import { expect, it } from 'vitest'
import bg from '@/i18n/bg/index.js'
import en from '@/i18n/en-US/index.js'
import { GAMES } from '@/data/games.js'

const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]))
const B = new Map(flat(bg))
const E = new Map(flat(en))

it('both languages have the same keys and the same placeholders', () => {
  expect([...B.keys()].sort()).toEqual([...E.keys()].sort())
  const slots = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join()
  for (const [k, v] of B) {
    expect(slots(v), k).toBe(slots(E.get(k)))
    if (k === 'bigsix.stops' || k === 'story.archive.reached') continue // the plurals
    expect(v, k).not.toMatch(/[|@]/)
    expect(E.get(k), k).not.toMatch(/[|@]/)
  }
})

it('every game has rules and strategy', () => {
  for (const g of GAMES) for (const m of [bg, en]) {
    expect(m.info[g.id].how.length, g.id).toBeGreaterThan(2)
    expect(m.info[g.id].tips.length, g.id).toBeGreaterThan(1)
    expect(m.games[g.id].name).toBeTruthy()
  }
})

it('every literal key used in the code exists', () => {
  const files = readdirSync('src', { recursive: true }).filter((f) => /\.(vue|js)$/.test(f) && !f.includes('i18n'))
  const missing = []
  for (const f of files) {
    const code = readFileSync(`src/${f}`, 'utf8')
    for (const [, k] of code.matchAll(/\bt\('([\w.]+)'/g)) if (!B.has(k) && !B.has(`${k}.0`)) missing.push(`${f}: ${k}`)
  }
  expect(missing).toEqual([])
})

it('every icon named in a template is bundled', () => {
  const known = readFileSync('src/boot/icons.js', 'utf8')
  const files = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.vue'))
  for (const f of files) {
    const text = readFileSync(`src/${f}`, 'utf8')
    const used = [...text.matchAll(/<q-icon name="(\w+)"|<q-btn[^>]*?[\s:]icon="([^"]+)"/g)].flatMap((m) => (m[1] ? [m[1]] : /^\w+$/.test(m[2]) ? [m[2]] : [...m[2].matchAll(/'(\w+)'/g)].map((x) => x[1])))
    for (const name of used) expect(known, `${f}: ${name}`).toContain(`${name}: mat`)
  }
})
