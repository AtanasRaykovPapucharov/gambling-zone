// Pure rules of the story: no Vue, no storage, no words. A run is a plain, serialisable object.
import { NODES } from './graph.js'

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
export const START = 'gate'
export const TRUST_TO_HOLD = 4 // below this the other one seems to give you up at midnight

export function newRun(hero) {
  const run = {
    hero, role: null, node: START, trust: 3, dev: 0, zhe: 0, flags: {}, lost: null,
    clues: [], path: [], res: null, saves: {},
  }
  return enter(run, START)
}

const copy = (run) => {
  const copied = JSON.parse(JSON.stringify(run))
  delete copied.saves
  return copied
}

/** What the conditions in the graph look at. */
const view = (run) => ({ ...run, betrayed: !run.flags.deal && run.trust < TRUST_TO_HOLD })

function effects(run, fx = {}) {
  if (fx.trust) run.trust = clamp(run.trust + fx.trust, 0, 10)
  if (fx.zhe) run.zhe = clamp(run.zhe + fx.zhe, -2, 6)
  if (fx.flag) run.flags[fx.flag] = true
  for (const c of [fx.clue ?? []].flat()) if (!run.clues.includes(c)) run.clues.push(c)
}

/** Arrives at a node; the first node of every chapter is remembered so it can be replayed. */
function enter(run, id) {
  run.node = id
  const node = NODES[id]
  if (!run.saves[node.ch]) run.saves[node.ch] = copy(run)
  effects(run, node.enter)
  return run
}

export function openChoices(run) {
  const s = view(run)
  return (NODES[run.node].choices ?? []).filter((c) => !c.if || c.if(s))
    .map((c) => ({ id: c.id, odds: c.odds, role: typeof c.role === 'function' ? c.role(s) : !!c.role }))
}

/** Choosing against the forecast is what makes you hard to calculate. */
export const deviation = (odds) => (odds < 10 ? 2 : odds < 25 ? 1 : 0)

export function choose(run, id) {
  const node = NODES[run.node]
  const c = node.choices?.find((x) => x.id === id)
  if (!c || (c.if && !c.if(view(run)))) return run
  run.path.push({ node: run.node, choice: id, odds: c.odds })
  run.dev = clamp(run.dev + deviation(c.odds), 0, 10)
  if (c.drop && run.flags[c.drop]) {
    delete run.flags[c.drop]
    run.flags.lostBook = true
  }
  effects(run, c.do)
  if (c.set) Object.assign(run, c.set)
  return enter(run, c.to)
}

/** A game inside the story ends: 'win', 'lose', 'tie' or, at roulette, 'zero'. */
export function finishGame(run, result) {
  const { game } = NODES[run.node]
  if (!game) return run
  run.res = result
  run.flags[game.type] = result
  run.path.push({ node: run.node, choice: result, odds: null })
  if (result === 'zero') run.dev = clamp(run.dev + 1, 0, 10)
  return enter(run, typeof game.to === 'function' ? game.to(view(run), result) : game.to)
}

/** Back to the start of a chapter, keeping the chapters before it. */
export function rewind(run, ch) {
  const save = run.saves[ch]
  if (!save) return run
  const order = Object.keys(run.saves)
  const saves = Object.fromEntries(order.slice(0, order.indexOf(ch)).map((k) => [k, run.saves[k]]))
  const back = { ...JSON.parse(JSON.stringify(save)), saves }
  return enter(back, back.node)
}

/** Everything a passage may ask about while it is being told. names: { m, f } in the reader's language. */
export function teller(run, names) {
  const v = view(run)
  const m = run.hero === 'm'
  return {
    y: (a, b) => (m ? a : b), P: m ? names.f : names.m, r: run.role, f: run.flags, lost: run.lost,
    trust: run.trust, dev: run.dev, zhe: run.zhe, res: run.res, betrayed: v.betrayed,
  }
}
