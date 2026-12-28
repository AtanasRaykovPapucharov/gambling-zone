<template>
  <GameShell game="slots" :result="r.result" :hint="$t('slots.hint')">
    <div class="machine">
      <div class="free" :class="{ on: free > 0 }">{{ free > 0 ? $t('slots.freeLeft', { n: free }) : $t('slots.lines') }}</div>
      <div class="window">
        <div v-for="(reel, i) in reels" :key="i" class="reel">
          <div class="strip" :style="stripStyle(i)">
            <div v-for="(s, j) in reel.symbols" :key="j" class="cell" :class="{ lit: !spinning && lit.has(`${i}-${j}`), dim: !spinning && lit.size && !lit.has(`${i}-${j}`) }">
              <SymbolIcon :name="s" size="94%" />
            </div>
          </div>
        </div>
        <svg v-if="!spinning && wins.length" viewBox="0 0 50 30" preserveAspectRatio="none" class="lines" aria-hidden="true">
          <polyline v-for="w in wins" :key="w.line" :points="LINES[w.line].map((row, k) => `${k * 10 + 5},${row * 10 + 5}`).join(' ')" />
        </svg>
      </div>
      <ul class="wins">
        <li v-for="w in wins" :key="w.line">{{ $t('slots.lineWin', { n: w.line + 1, count: w.count }) }} <SymbolIcon :name="w.symbol" size="30" /> <b>{{ money(w.amount) }}</b></li>
      </ul>
    </div>
    <template #controls>
      <div class="bar">
        <div class="choose"><span>{{ $t('slots.total') }}</span>
          <q-btn-toggle v-model="bet" class="seg" :options="[10, 20, 50, 100, 250, 500].map((v) => ({ label: String(v), value: v }))" unelevated toggle-color="primary" toggle-text-color="dark" :disable="r.busy.value || auto > 0" />
        </div>
        <q-btn outline no-caps class="auto" :label="auto ? $t('slots.stop', { n: auto }) : $t('slots.auto')" :disable="!auto && r.busy.value" @click="toggleAuto" />
        <q-btn unelevated color="primary" class="go" no-caps :label="$t('slots.spin')" :disable="r.busy.value || auto > 0" @click="go" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import SymbolIcon from '@/components/ui/SymbolIcon.vue'
import { FREE_MULTIPLIER, LINES, ROWS, SCATTER, STRIPS, evaluateSpin, spinStops, windowAt } from '@/engines/slots.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money } = useFormat()
const r = useRound('slots')
const bet = ref(20)
const free = ref(0)
const auto = ref(0) // automatic spins still to come
const spinning = ref(false)
const wins = ref([])
const lit = ref(new Set())
const reels = ref([['cherry', 'rose', 'bell'], ['seven', 'grapes', 'pepper'], ['bell', 'sunflower', 'cherry'], ['grapes', 'martenitsa', 'seven'], ['pepper', 'cherry', 'sunflower']]
  .map((symbols) => ({ symbols, offset: 0, ms: 0 })))

const stripStyle = (i) => {
  const { symbols, offset, ms } = reels.value[i]
  return { transform: `translateY(${(-offset / symbols.length) * 100}%)`, transitionDuration: `${ms}ms` }
}

async function spinOnce(multiplier) {
  const stops = spinStops()
  const grid = windowAt(stops)
  wins.value = []
  lit.value = new Set()
  spinning.value = true
  // Each reel runs down its real strip and comes to rest on the drawn stop.
  reels.value = reels.value.map((old, i) => {
    const run = 14 + i * 5
    const strip = STRIPS[i]
    const filler = Array.from({ length: run }, (_, k) => strip[(stops[i] + ROWS + k) % strip.length])
    return { symbols: [...grid[i], ...filler, ...old.symbols.slice(0, ROWS)], offset: run + ROWS, ms: 0 }
  })
  await nextTick()
  await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)) })
  const pace = r.settings.fast ? 0.4 : 1
  reels.value.forEach((x, i) => { x.ms = (700 + i * 260) * pace; x.offset = 0 })
  for (let i = 0; i < 5; i++) {
    await new Promise((done) => { setTimeout(done, (i ? 260 : 700) * pace) })
    if (!r.isAlive()) return new Promise(() => {})
    r.sound('tick')
  }
  reels.value = grid.map((symbols) => ({ symbols, offset: 0, ms: 0 }))
  spinning.value = false
  const e = evaluateSpin(grid, bet.value, multiplier)
  wins.value = e.wins
  const cells = new Set()
  for (const w of e.wins) for (let k = 0; k < w.count; k++) cells.add(`${k}-${LINES[w.line][k]}`)
  if (e.scatters >= 3) grid.forEach((col, i) => col.forEach((s, j) => { if (s === SCATTER) cells.add(`${i}-${j}`) }))
  lit.value = cells
  return e
}

/** Ten spins in a row; stops by itself on free spins, or when the balance runs out. */
async function toggleAuto() {
  if (auto.value) { auto.value = 0; return }
  auto.value = 10
  while (auto.value > 0) {
    const e = await go()
    if (!e || e.freeSpins) break
    auto.value = Math.max(0, auto.value - 1)
    if (auto.value) await r.sleep(650)
  }
  auto.value = 0
}

async function go() {
  if (!r.stake(bet.value)) return null
  r.busy.value = true
  r.say('')
  const first = await spinOnce(1)
  let total = first.returned
  let played = 0
  free.value = first.freeSpins
  while (free.value > 0) {
    r.say(t('slots.freeRound', { n: money(total) }))
    await r.sleep(900)
    free.value--
    played++
    const e = await spinOnce(FREE_MULTIPLIER)
    total += e.returned
    free.value += e.freeSpins
  }
  r.settle(total, played ? t('slots.afterFree', { n: played, sum: money(total) }) : total ? t('slots.paid', { sum: money(total) }) : t('slots.none'))
  r.busy.value = false
  return first
}
</script>

<style lang="scss" scoped>
.auto { min-height: 52px; min-width: 148px; }
.machine { max-width: min(860px, 86vh); width: 100%; margin: 0 auto; }
.free { width: 74%; margin: 0 auto; border-radius: 10px 10px 0 0; text-align: center; padding: 7px; background: rgba(2, 8, 11, 0.55); &.on { background: var(--amber); color: #160d02; font-weight: 700; } }
.window { border: 9px solid; border-color: var(--warm) #a8672b #7a4518 #d8954a; border-radius: 14px; box-shadow: 0 26px 50px -8px rgba(0, 0, 0, 0.8), 0 0 60px rgba(150, 163, 255, 0.16), inset 0 0 0 3px #05080b; position: relative; display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; background: #020406; padding: 8px; }
.reel { position: relative; overflow: hidden; background: #171b33; aspect-ratio: 1 / 3; border-radius: 4px;
  /* the reel is a drum: it falls into shadow above and below */
  &::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0, 0, 4, 0.82), transparent 24%, rgba(255, 255, 255, 0.05) 48%, transparent 74%, rgba(0, 0, 4, 0.86)); pointer-events: none; }
}
.strip { transition: transform cubic-bezier(0.2, 0.75, 0.3, 1.03); will-change: transform; }
.cell { aspect-ratio: 1; display: grid; place-items: center; transition: opacity 0.2s; &.dim { opacity: 0.32; } &.lit { background: radial-gradient(circle, rgba(255, 190, 104, 0.42), transparent 72%); .sym { animation: pulse 0.5s 2; } } }
@keyframes pulse { 50% { transform: scale(1.14); } }
.lines { position: absolute; inset: 8px; width: calc(100% - 16px); height: calc(100% - 16px); pointer-events: none;
  polyline { fill: none; stroke: var(--amber); stroke-width: 3px; vector-effect: non-scaling-stroke; stroke-linejoin: round; opacity: 0.85; }
}
.wins { list-style: none; margin: 10px 0 0; padding: 0; min-height: 30px; display: flex; flex-wrap: wrap; gap: 4px 20px; justify-content: center; li { display: flex; gap: 6px; align-items: center; } }
.choose { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; justify-content: center; }
</style>
