<template>
  <GameShell game="crash" :result="r.result" :hint="phase === 'fly' ? '' : $t('crash.hint')">
    <div class="screen" :class="phase">
      <div class="sky" :style="{ transform: `translate(${-Math.min(18, seconds * 0.5)}%, ${Math.min(18, seconds * 0.45)}%)` }" />
      <svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">
        <line v-for="g in grid" :key="g.v" x1="0" x2="600" :y1="g.y" :y2="g.y" />
        <path :d="curve + ' L' + end.x + ' 300 L0 300Z'" class="area" />
        <path :d="curve" class="curve" />
        <line v-if="aim" x1="0" x2="600" :y1="aim" :y2="aim" class="aim" />
      </svg>
      <span v-for="g in grid" :key="`t${g.v}`" class="tick" :style="{ top: `${(g.y / 300) * 100}%` }">{{ times(g.v) }}</span>
      <div class="rocket" :style="{ left: `max(64px, ${end.x / 6}%)`, top: `min(100% - 46px, ${end.y / 3}%)` }"><SymbolIcon v-if="phase !== 'crashed'" name="ship" size="100%" /></div>
      <div class="now display" role="timer">{{ times(shown) }}</div>
      <div class="state">{{ phase === 'crashed' ? $t('crash.crashed') : cashed ? $t('crash.out', { x: times(cashed) }) : '' }}</div>
    </div>
    <div class="history" role="group" :aria-label="$t('table.history')"><span v-for="(h, i) in history" :key="i" :class="{ good: h >= 2 }">{{ times(h) }}</span></div>
    <template #controls>
      <div class="bar">
        <BetAmount v-model="bet" :disabled="phase === 'fly'" />
        <SideBet v-model="auto" :label="$t('crash.auto')" :min="1.01" :step="0.01" :placeholder="$t('crash.manual')" :disabled="phase === 'fly'" />
        <q-btn v-if="phase === 'fly' && !cashed" unelevated color="accent" class="go" no-caps :label="$t('crash.cash', { n: money(paid * now) })" @click="cash(now)" />
        <q-btn v-else unelevated color="primary" class="go" no-caps :label="$t('crash.start')" :disable="phase === 'fly'" @click="start" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import BetAmount from '@/components/game/BetAmount.vue'
import SideBet from '@/components/game/SideBet.vue'
import SymbolIcon from '@/components/ui/SymbolIcon.vue'
import { GROWTH, crashPoint, multiplierAt, secondsTo } from '@/engines/crash.js'
import { round2 } from '@/engines/rng.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money, times } = useFormat()
const r = useRound('crash')
const bet = ref(25)
const paid = ref(0)
const auto = ref(2)
const phase = ref('idle') // idle | fly | crashed
const now = ref(1)
const seconds = ref(0)
const cashed = ref(0)
const history = ref([])
let point = 1
let frame = 0
let from = 0

const shown = computed(() => now.value)
const span = computed(() => ({ t: Math.max(8, seconds.value * 1.15), m: Math.max(2, now.value * 1.2) }))
const at = (s) => ({ x: (s / span.value.t) * 600, y: 292 - ((Math.exp(GROWTH * s) - 1) / (span.value.m - 1)) * 270 })
const end = computed(() => at(seconds.value))
const curve = computed(() => Array.from({ length: 41 }, (_, i) => { const p = at((seconds.value * i) / 40); return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}` }).join(' '))
const grid = computed(() => {
  const step = [0.25, 0.5, 1, 2, 5, 10, 25, 50, 100, 250, 1000].find((s) => (span.value.m - 1) / s <= 5) ?? 5000
  const out = []
  for (let v = 1 + step; v < span.value.m; v += step) out.push({ v, y: at(secondsTo(v)).y })
  return out
})

// The automatic cash-out drawn as a line to reach, once it fits the scale.
const aim = computed(() => (auto.value >= 1.01 && auto.value < span.value.m ? at(secondsTo(auto.value)).y : 0))

function start() {
  if (!r.stake(bet.value)) return
  paid.value = bet.value
  point = crashPoint()
  cashed.value = 0
  phase.value = 'fly'
  r.busy.value = true
  r.say('')
  from = performance.now()
  frame = requestAnimationFrame(tick)
}

function tick() {
  const s = (performance.now() - from) / 1000
  const m = multiplierAt(s)
  const target = Number(auto.value) || 0
  if (!cashed.value && target >= 1.01 && target <= point && m >= target) cash(round2(target))
  if (m >= point) {
    now.value = point
    seconds.value = secondsTo(point)
    phase.value = 'crashed'
    r.busy.value = false
    history.value = [point, ...history.value].slice(0, 12)
    r.sound('boom')
    if (!cashed.value) r.settle(0, t('crash.lost', { x: times(point) }))
    return
  }
  now.value = m
  seconds.value = s
  frame = requestAnimationFrame(tick)
}

function cash(at) {
  if (cashed.value || phase.value !== 'fly' || at > point) return
  cashed.value = at
  r.settle(round2(paid.value * at), t('crash.out', { x: times(at) }))
}

onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<style lang="scss" scoped>
.screen { position: relative; height: clamp(230px, 50vh, 520px); background: linear-gradient(180deg, #02050f, #0a1430 58%, #3a2331 88%, #6b3a26); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; box-shadow: 0 24px 44px -10px rgba(0, 0, 0, 0.8);
  svg { position: relative; width: 100%; height: 100%; }
  line { stroke: rgba(233, 238, 240, 0.18); vector-effect: non-scaling-stroke; }
  .aim { stroke: var(--mint); stroke-width: 2px; stroke-dasharray: 8 7; }
  .curve { fill: none; stroke: var(--amber); stroke-width: 4px; vector-effect: non-scaling-stroke; }
  .area { fill: rgba(var(--accent), 0.18); }
  &.crashed { animation: jolt 0.3s; .curve { stroke: #ff8d84; } .area { fill: rgba(198, 42, 50, 0.3); } .now { color: #ffb3ac; } }
}
@keyframes jolt { 25% { transform: translate(-7px, 3px); } 50% { transform: translate(6px, -4px); } 75% { transform: translate(-3px, 2px); } }
.tick { position: absolute; left: 6px; transform: translateY(-100%); font-size: 14px; opacity: 0.8; }
.sky { position: absolute; inset: 0 -20% 0 0; margin-top: -20%; background-image: radial-gradient(1.5px 1.5px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 60% 70%, #cfe4ff, transparent), radial-gradient(1.5px 1.5px at 85% 15%, #ffe3c0, transparent), radial-gradient(1px 1px at 40% 85%, #fff, transparent), radial-gradient(1px 1px at 10% 65%, #cfe4ff, transparent); background-size: 190px 170px, 130px 150px, 260px 210px, 90px 110px, 150px 120px; opacity: 0.8; }
.rocket { position: absolute; width: clamp(64px, 9vw, 96px); transform: translate(-58%, -48%); }
.now { position: absolute; top: 14%; left: 0; right: 0; text-align: center; font-size: clamp(64px, 12vw, 108px); }
.state { position: absolute; top: calc(14% + clamp(64px, 12vw, 108px)); left: 0; right: 0; text-align: center; font-weight: 700; font-size: 18px; }
.history { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; min-height: 28px; span { padding: 2px 9px; background: rgba(2, 8, 11, 0.55); border-radius: 3px; } .good { background: #0d5a4a; } }
</style>
