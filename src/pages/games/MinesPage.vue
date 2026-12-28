<template>
  <GameShell game="mines" :result="r.result" :hint="phase === 'play' ? $t('mines.hintPlay') : $t('mines.hint')">
    <div class="options mines-n"><span>{{ $t('mines.count', { n: mines }) }}</span><q-slider v-model="mines" :min="1" :max="24" color="accent" :disable="phase === 'play'" :aria-label="$t('mines.countLabel')" /></div>
    <div class="stats">
      <div>{{ $t('mines.now') }} <b class="display">{{ times(multiplier) }}</b></div>
      <div>{{ $t('mines.next') }} <b class="display">{{ opened < TILES - mines ? times(minesMultiplier(mines, opened + 1)) : '–' }}</b></div>
      <div>{{ $t('mines.chance') }} <b class="display">{{ pct((TILES - mines - opened) / (TILES - opened)) }}</b></div>
    </div>
    <div class="grid">
      <button v-for="(s, i) in tiles" :key="i" type="button" :class="s" :disabled="phase !== 'play' || s !== 'shut'" :aria-label="$t(`mines.tile.${s === 'shut' ? 'shut' : s.includes('mine') ? 'mine' : 'gem'}`, { n: i + 1 })" @click="open(i)">
        <SymbolIcon v-if="s === 'gem' || s === 'gem off'" name="crystal" size="92%" />
        <SymbolIcon v-else-if="s !== 'shut'" name="mine" size="92%" />
      </button>
    </div>
    <template #controls>
      <div class="bar">
        <template v-if="phase === 'play'">
          <q-btn unelevated color="accent" class="go" no-caps :label="$t('mines.cash', { n: money(paid * multiplier) })" :disable="!opened" @click="cash" />
        </template>
        <template v-else>
          <BetAmount v-model="bet" />
          <q-btn unelevated color="primary" class="go" no-caps :label="$t('mines.start')" @click="start" />
        </template>
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import BetAmount from '@/components/game/BetAmount.vue'
import SymbolIcon from '@/components/ui/SymbolIcon.vue'
import { TILES, layMines, minesMultiplier } from '@/engines/mines.js'
import { round2 } from '@/engines/rng.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money, times, pct } = useFormat()
const r = useRound('mines')
const bet = ref(25)
const paid = ref(0)
const mines = ref(3)
const phase = ref('bet')
const opened = ref(0)
const tiles = ref(Array(TILES).fill('shut'))
let field = []
const multiplier = computed(() => minesMultiplier(mines.value, opened.value))

// A new number of mines means a new field: the finished one no longer matches the odds shown.
watch(mines, () => {
  opened.value = 0
  tiles.value = Array(TILES).fill('shut')
})

function start() {
  if (!r.stake(bet.value)) return
  paid.value = bet.value
  field = layMines(mines.value)
  tiles.value = Array(TILES).fill('shut')
  opened.value = 0
  phase.value = 'play'
  r.say('')
}

function open(i) {
  if (field[i]) {
    tiles.value[i] = 'mine hit'
    reveal()
    r.sound('boom')
    r.settle(0, t('mines.boom'))
    return
  }
  tiles.value[i] = 'gem'
  opened.value++
  r.sound('chip')
  if (opened.value === TILES - mines.value) cash()
}

function cash() {
  const back = round2(paid.value * multiplier.value)
  reveal()
  r.settle(back, t('mines.cashed', { x: times(multiplier.value) }))
}

function reveal() {
  phase.value = 'bet'
  tiles.value = tiles.value.map((s, i) => (s === 'shut' ? (field[i] ? 'mine off' : 'gem off') : s))
}
</script>

<style lang="scss" scoped>
.stats { display: flex; flex-wrap: wrap; gap: 6px 28px; justify-content: center; b { font-size: 25px; } }
.grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 9px; width: min(100%, 50vh, 560px); min-width: min(100%, 300px); margin: 0 auto;
  button { aspect-ratio: 1; border: 1px solid rgba(255, 215, 154, 0.2); border-radius: 6px; background: rgba(0, 0, 0, 0.55); display: grid; place-items: center; cursor: pointer; padding: 0; transition: background 0.15s, transform 0.12s, box-shadow 0.12s;
    &.shut { background: linear-gradient(155deg, #4a5257, #23292d 55%, #14181b); box-shadow: 0 6px 0 #07090a, 0 10px 12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.28);
      &:hover:not(:disabled) { background: linear-gradient(155deg, #6a6254, #393128 55%, #221c15); transform: translateY(2px); box-shadow: 0 4px 0 #07090a, inset 0 1px 0 rgba(255, 255, 255, 0.3); } }
    &.gem { background: radial-gradient(circle, rgba(159, 245, 228, 0.3), rgba(0, 0, 0, 0.6) 75%); animation: open 0.28s; }
    &.hit { background: radial-gradient(circle, #ff6a4d, #7d1410 75%); animation: open 0.28s; }
    &.off .sym { opacity: 0.38; }
  }
}
.mines-n { flex-wrap: nowrap; width: min(100%, 420px); margin: 0 auto; span { white-space: nowrap; min-width: 82px; } }
@keyframes open { from { transform: rotateY(90deg); } }
</style>
