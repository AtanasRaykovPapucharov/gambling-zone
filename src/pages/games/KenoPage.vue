<template>
  <GameShell game="keno" :result="r.result" :hint="picks.length ? $t('keno.picked', { n: picks.length, max: 10 }) : $t('keno.hint')" wide>
    <div class="cols">
      <div class="board">
        <button v-for="n in KENO_MAX" :key="n" type="button" :disabled="r.busy.value" :aria-pressed="picks.includes(n)"
          :class="{ pick: picks.includes(n), drawn: drawn.includes(n), hit: picks.includes(n) && drawn.includes(n) }" @click="toggle(n)">{{ n }}</button>
      </div>
      <div class="side">
        <table v-if="picks.length">
          <thead><tr><th>{{ $t('keno.hits') }}</th><th>{{ $t('keno.pays') }}</th><th>{{ $t('keno.chance') }}</th></tr></thead>
          <tbody>
            <tr v-for="x in table" :key="x.hits" :class="{ on: done && x.hits === hits }"><td>{{ x.hits }}</td><td>{{ times(x.pays) }}</td><td>{{ x.chance }}</td></tr>
          </tbody>
        </table>
        <p v-else class="muted">{{ $t('keno.side') }}</p>
      </div>
    </div>
    <template #controls>
      <div class="bar">
        <BetAmount v-model="bet" :disabled="r.busy.value" />
          <q-btn outline no-caps class="tool" icon="shuffle" :label="$q.screen.gt.xs ? $t('keno.quick') : undefined" :aria-label="$t('keno.quick')" :disable="r.busy.value" @click="quick" />
          <q-btn outline class="tool" icon="backspace" :aria-label="$t('keno.clear')" :disable="r.busy.value || !picks.length" @click="clear" />
          <q-btn unelevated color="primary" no-caps class="go" :label="$t('keno.draw')" :disable="r.busy.value || !picks.length" @click="go" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import BetAmount from '@/components/game/BetAmount.vue'
import { KENO_MAX, KENO_PAYS, drawKeno, hitChance } from '@/engines/keno.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money, times, pct } = useFormat()
const r = useRound('keno')
const bet = ref(10)
const picks = ref([])
const drawn = ref([])
const done = ref(false)
const hits = computed(() => picks.value.filter((n) => drawn.value.includes(n)).length)
const table = computed(() => KENO_PAYS[picks.value.length].map((pays, h) => {
  const c = hitChance(picks.value.length, h)
  return { hits: h, pays, chance: c >= 0.001 ? pct(c) : t('keno.oneIn', { n: money(Math.round(1 / c)) }) }
}).filter((x) => x.pays).reverse())

function toggle(n) {
  if (done.value) { drawn.value = []; done.value = false }
  if (picks.value.includes(n)) picks.value = picks.value.filter((x) => x !== n)
  else if (picks.value.length < 10) picks.value = [...picks.value, n]
  else r.say(t('keno.max'))
}

function quick() {
  drawn.value = []
  done.value = false
  picks.value = drawKeno().slice(0, picks.value.length || 8)
}

function clear() {
  picks.value = []
  drawn.value = []
  done.value = false
}

async function go() {
  if (!r.stake(bet.value)) return
  r.busy.value = true
  drawn.value = []
  done.value = false
  r.say('')
  for (const n of drawKeno()) {
    drawn.value = [...drawn.value, n]
    r.sound(picks.value.includes(n) ? 'chip' : 'tick')
    await r.sleep(110)
  }
  done.value = true
  r.settle(bet.value * KENO_PAYS[picks.value.length][hits.value], t('keno.result', { hits: hits.value, picks: picks.value.length }))
  r.busy.value = false
}
</script>

<style lang="scss" scoped>
.cols { display: grid; grid-template-columns: 1fr 280px; gap: 28px; align-items: start; }
.board { display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px;
  button { appearance: none; border: 0; height: clamp(34px, (100vh - 320px) / 8, 84px); background: linear-gradient(160deg, rgba(255, 255, 255, 0.09), rgba(0, 0, 0, 0.35)); color: var(--text); font: inherit; font-weight: 650; font-size: 17px; cursor: pointer; border-radius: 3px; padding: 0;
    &:hover:not(:disabled) { box-shadow: inset 0 0 0 2px var(--amber); }
    &.drawn { background: radial-gradient(circle at 36% 28%, #cfd6ff, #6470c4 45%, #2c3478); }
    &.pick { background: linear-gradient(160deg, #fff, #cfd8dc); color: #0b1116; }
    &.hit { background: radial-gradient(circle at 36% 28%, #fff1d8, #ffb65c 50%, #a8672b); color: #160d02; animation: hit 0.3s; }
  }
}
@keyframes hit { 50% { transform: scale(1.22); } }
.tool { min-height: 52px; }
table { width: 100%; border-collapse: collapse; th, td { text-align: right; padding: 5px 0 5px 8px; white-space: nowrap; } th { font-weight: 600; } .on { background: var(--amber); color: #160d02; font-weight: 700; } }
@media (max-width: 899px) {
  .cols { grid-template-columns: 1fr; gap: 12px; }
  .board { gap: 3px; button { height: 34px; font-size: 15px; } }
}
</style>
