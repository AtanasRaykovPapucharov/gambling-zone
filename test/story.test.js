import { describe, expect, it } from 'vitest'
import { CHAPTERS, CLUES, ENDINGS, NODES, ROLES } from '@/story/graph.js'
import { choose, finishGame, newRun, openChoices, rewind, teller } from '@/story/engine.js'
import { seeded } from '@/engines/rng.js'
import bg from '@/story/bg/index.js'
import en from '@/story/en/index.js'

const RESULTS = { roulette: ['win', 'lose', 'zero'], dice: ['win', 'lose'], blackjack: ['win', 'lose', 'tie'], holdem: ['win', 'lose'], mines: ['win', 'lose'], fall: ['win', 'lose'], card: ['win', 'lose'] }
const LANGS = [[bg, { m: 'Явор', f: 'Ния' }], [en, { m: 'Yavor', f: 'Nia' }]]
const BROKEN = /undefined|\bnull\b|NaN|\[object|\$\{| {2}/

function play(rnd, hero, visit) {
  let run = newRun(hero)
  for (let i = 0; i < 80; i++) {
    const node = NODES[run.node]
    visit?.(run, node)
    if (node.ending) return run
    if (node.game) { const r = RESULTS[node.game.type]; run = finishGame(run, r[Math.floor(rnd() * r.length)]); continue }
    const open = openChoices(run)
    if (!open.length) throw new Error(`dead end at ${run.node}`)
    run = choose(run, open[Math.floor(rnd() * open.length)].id)
  }
  throw new Error('the story does not end')
}

describe('the story', () => {
  it('has the same passages, choices, games and endings in both languages', () => {
    expect(Object.keys(bg).sort()).toEqual(Object.keys(NODES).sort())
    expect(Object.keys(en).sort()).toEqual(Object.keys(NODES).sort())
    for (const [id, node] of Object.entries(NODES)) for (const [book] of LANGS) {
      expect(Object.keys(book[id].c ?? {}).sort(), id).toEqual((node.choices ?? []).map((c) => c.id).sort())
      expect(!!book[id].game, id).toBe(!!node.game)
      expect(!!book[id].title, id).toBe(!!node.ending)
      expect(CHAPTERS).toContain(node.ch)
      for (const c of [node.enter?.clue ?? [], ...(node.choices ?? []).map((x) => x.do?.clue ?? [])].flat(2)) expect(CLUES).toContain(c)
    }
  })

  it('never dead-ends, reaches every passage and ending, and always reads cleanly', () => {
    const rnd = seeded(2135)
    const seen = new Set()
    const endings = {}
    const roles = new Set()
    for (let i = 0; i < 6000; i++) {
      const hero = i % 2 ? 'f' : 'm'
      const run = play(rnd, hero, (r) => {
        seen.add(r.node)
        if (i % 5) return
        for (const [book, names] of LANGS) {
          const t = teller(r, names)
          const told = book[r.node].p(t).filter(Boolean)
          expect(told.length, r.node).toBeGreaterThan(1)
          for (const p of told) expect(p, r.node).not.toMatch(BROKEN)
          for (const c of openChoices(r)) {
            const label = book[r.node].c[c.id]
            const text = typeof label === 'function' ? label(t) : label
            expect(text, `${r.node}.${c.id}`).toBeTruthy()
            expect(text).not.toMatch(BROKEN)
          }
        }
      })
      endings[NODES[run.node].ending] = (endings[NODES[run.node].ending] ?? 0) + 1
      roles.add(run.role)
    }
    console.log(endings)
    expect([...seen].sort()).toEqual(Object.keys(NODES).sort())
    expect(Object.keys(endings).sort()).toEqual([...ENDINGS].sort())
    expect([...roles].sort()).toEqual([...ROLES].sort())
  })

  it('lets every role reach the best ending', () => {
    const rnd = seeded(5)
    const found = {}
    for (let i = 0; i < 60000 && Object.keys(found).length < 14; i++) {
      const run = play(rnd, i % 2 ? 'f' : 'm')
      if (run.node === 'end_dawn') found[run.hero + run.role] = true
    }
    expect(Object.keys(found)).toHaveLength(14)
  })

  it('replays a chapter from its first page', () => {
    let run = newRun('f')
    for (const id of ['work', 'dealer', 'table', 'swap']) run = choose(run, id)
    expect(run.role).toBe('dealer')
    expect(run.dev).toBe(2)
    run = rewind(run, 'red')
    expect(run.node).toBe('open')
    expect(run.role).toBe('dealer')
    expect(run.dev).toBe(0)
    expect(run.path).toHaveLength(2)
    run = rewind(choose(run, 'look'), 'gate')
    expect(run.role).toBe(null)
    expect(Object.keys(run.saves)).toEqual(['gate'])
  })
})

describe('details that must stay true', () => {
  it('loses the notebook only when there was one', () => {
    const at = (flags) => ({ ...newRun('m'), node: 'tram_roof', flags })
    expect(choose(at({ notebook: true }), 'catch').flags).toMatchObject({ lostBook: true, caught: true })
    expect(choose(at({ notebook: true }), 'catch').flags.notebook).toBeUndefined()
    expect(choose(at({}), 'catch').flags.lostBook).toBeUndefined()
  })

  it('has a name for every appearance option in both languages', async () => {
    const { LOOK, PRESETS, DEFAULT_LOOK } = await import('@/data/looks.js')
    for (const lang of ['bg', 'en-US']) {
      const { look } = (await import(`../src/i18n/${lang}/story.js`)).default
      for (const [k, options] of Object.entries(LOOK)) for (const v of options) expect(look[k][v], `${lang} ${k}.${v}`).toBeTruthy()
      for (const id of Object.keys(PRESETS)) expect(look.preset[id]).toBeTruthy()
    }
    for (const p of [DEFAULT_LOOK, ...Object.values(PRESETS)]) for (const [k, v] of Object.entries(p)) expect(LOOK[k]).toContain(v)
  })
})
