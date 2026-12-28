<template>
  <GameShell game="roulette" :result="r.result" :hint="aimed ? aimed : $t('roulette.hint')" wide>
    <div class="stage" :class="{ vertical }">
    <div class="top">
      <RouletteWheel ref="wheel" class="wheel-wrap" />
      <div class="last">
        <div class="number display" :class="number === null ? 'none' : colorOf(number)">{{ number }}</div>
        <div class="history" role="group" :aria-label="$t('table.history')">
          <span v-for="(n, i) in history" :key="i" :class="colorOf(n)">{{ n }}</span>
        </div>
      </div>
    </div>

    <div class="layout" :class="{ vertical }">
      <button
        v-for="s in [...SPOTS, ...LINE_SPOTS]" :key="s.id" type="button" class="cell"
        :class="[s.type, s.type === 'straight' ? colorOf(s.nums[0]) : '', { line: s.w < 1, win: winners.includes(s.id), hover: hot.includes(s.nums[0]) && s.type === 'straight' }]"
        :style="box(s)" :disabled="r.busy.value" :aria-label="label(s)" :tabindex="s.w < 1 ? -1 : 0"
        @click="add(s.id)" @mouseenter="aim(s)" @focus="aim(s)" @mouseleave="aim(null)" @blur="aim(null)"
      >
        <span v-if="s.type === 'straight'">{{ s.nums[0] }}</span>
        <span v-else-if="s.type === 'column'">2:1</span>
        <span v-else-if="s.type === 'red' || s.type === 'black'" class="diamond" :class="s.type" />
        <span v-else-if="s.w >= 1" class="txt">{{ s.type === 'dozen' ? `${s.nums[0]}–${s.nums[11]}` : $t(`roulette.short.${s.type}`) }}</span>
        <ChipToken v-if="b.bets.value[s.id]" :amount="b.bets.value[s.id]" class="on" />
      </button>
    </div>

    </div>

    <template #controls><TableBar :b="b" :action="$t('roulette.spin')" :disabled="r.busy.value" @go="go" /></template>
  </GameShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import GameShell from '@/components/game/GameShell.vue'
import TableBar from '@/components/game/TableBar.vue'
import RouletteWheel from '@/components/game/RouletteWheel.vue'
import ChipToken from '@/components/ui/ChipToken.vue'
import { LINE_SPOTS, SPOTS, WHEEL, colorOf, returnFor, settleRoulette } from '@/engines/roulette.js'
import { randInt } from '@/engines/rng.js'
import { useRound } from '@/composables/useRound.js'
import { useBets } from '@/composables/useBets.js'

const { t } = useI18n()
const $q = useQuasar()
const r = useRound('roulette')
const b = useBets(r)
const number = ref(null)
const history = ref([])
const winners = ref([])
const hot = ref([])
const wheel = ref(null)
const aimed = ref('')
const vertical = computed(() => $q.screen.width < 1000)

// The layout is defined in grid units; on phones it is turned upright.
function box(s) {
  const p = (v, of) => `${(v / of) * 100}%`
  return vertical.value
    ? { top: p(s.x, 14), left: p(5 - s.y - s.h, 5), height: p(s.w, 14), width: p(s.h, 5) }
    : { left: p(s.x, 14), top: p(s.y, 5), width: p(s.w, 14), height: p(s.h, 5) }
}

const label = (s) => (s.type === 'straight' ? String(s.nums[0])
  : `${t(`roulette.bets.${s.type}`)}${s.nums.length <= 12 ? ` ${s.nums.length <= 4 ? s.nums.join(', ') : `${s.nums[0]}–${s.nums.at(-1)}`}` : ''}`)

// Under the pointer: which numbers the bet covers and what it pays.
function aim(s) {
  hot.value = !s || s.type === 'straight' ? [] : s.nums
  aimed.value = s ? t('roulette.aim', { bet: label(s), pays: returnFor(s) - 1 }) : ''
}

function add(id) {
  winners.value = []
  b.place(id)
}

async function go() {
  r.busy.value = true
  winners.value = []
  r.say('')
  const n = WHEEL[randInt(37)]
  await wheel.value.spin(n, r.settings.fast ? 1500 : 5200)
  if (!r.isAlive()) return
  number.value = n
  history.value = [n, ...history.value].slice(0, 14)
  const s = settleRoulette(b.bets.value, n)
  winners.value = [...s.winners, `straight:${n}-${n}-1`]
  r.settle(s.returned, `${n} ${n ? t(`roulette.${colorOf(n)}`) : ''}`)
  b.finish()
  r.busy.value = false
}
</script>

<style lang="scss" scoped>
.stage { display: grid; grid-template-columns: clamp(300px, 28vw, 470px) 1fr; gap: 38px; align-items: center; &.vertical { grid-template-columns: 1fr; gap: 14px; } }
.top { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.vertical .top { flex-direction: row; justify-content: center; }
.vertical .wheel-wrap { width: min(54vw, 250px); }
.none { visibility: hidden; }
.last { display: flex; gap: 12px; width: 100%; min-height: 78px; align-items: center; }
.vertical .last { width: 120px; flex-direction: column; align-items: flex-start; }
.number { font-size: 60px; width: 100px; flex: none; text-align: center; padding: 10px 0 6px; background: rgba(2, 8, 11, 0.55); border-radius: 4px; }
.red { background: #9c1f28; }
.black { background: #0e1215; }
.green { background: #0d5a4a; }
.history { display: flex; flex-wrap: wrap; gap: 3px; flex: 1; align-content: flex-start; min-height: 53px;
  span { width: 25px; height: 25px; display: grid; place-items: center; font-size: 14px; border-radius: 2px; align-self: start; }
}
.layout { position: relative; width: 100%; margin: 0 auto; aspect-ratio: 14 / 5.4; }
.layout.vertical { aspect-ratio: 5 / 8.6; max-width: 440px; margin: 0 auto; }
.cell {
  position: absolute;
  appearance: none;
  border: 1px solid rgba(255, 224, 186, 0.5);
  color: #fff;
  font: inherit;
  font-weight: 700;
  font-size: clamp(15px, 1.7vw, 20px);
  padding: 0;
  cursor: pointer;
  display: grid;
  place-items: center;
  &:not(.red):not(.black):not(.green) { background: transparent; }
  &.straight.green { background: #0d5a4a; }
  &.red.line, &.black.line { background: transparent; }
  &.red:not(.straight), &.black:not(.straight) { background: transparent; }
  &:hover:not(:disabled), &.hover { filter: brightness(1.35); box-shadow: inset 0 0 0 2px var(--amber); }
  &:disabled { cursor: default; }
  &.win { box-shadow: inset 0 0 0 4px var(--amber); }
  &.line { border: 0; z-index: 2; border-radius: 40%; &:hover:not(:disabled) { background: rgba(var(--accent), 0.75) !important; } }
}
.diamond { width: 26px; height: 26px; transform: rotate(45deg); border: 1px solid var(--text); }
.on { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 3; pointer-events: none; }
.vertical .txt { font-size: 15px; writing-mode: vertical-rl; }
</style>
