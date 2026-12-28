<template>
  <GameShell game="bigsix" :result="r.result" :hint="$t('bigsix.hint')">
    <div class="wheel-wrap">
      <div class="pointer" />
      <img :src="big" alt="" width="760" height="760" class="wheel" :style="{ transform: `rotate(${angle}deg)`, transitionDuration: `${ms}ms` }">
    </div>
    <div class="layout">
      <button v-for="id in ids" :key="id" type="button" class="spot" :class="{ win: won === id }" :disabled="r.busy.value" @click="add(id)">
        <strong class="display">{{ mark(id) }}</strong>
        <small>{{ bigSixPays(id) }}:1</small>
        <small>{{ $t('bigsix.stops', BIG_SIX[id]) }}</small>
        <ChipToken v-if="b.bets.value[id]" :amount="b.bets.value[id]" class="on" />
      </button>
    </div>
    <template #controls><TableBar :b="b" :action="$t('bigsix.spin')" :disabled="r.busy.value" @go="go" /></template>
  </GameShell>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import TableBar from '@/components/game/TableBar.vue'
import ChipToken from '@/components/ui/ChipToken.vue'
import big from '@/assets/art/big.webp'
import { BIG_SIX, SEGMENTS, bigSixPays, settleBigSix } from '@/engines/bigsix.js'
import { randInt } from '@/engines/rng.js'
import { useRound } from '@/composables/useRound.js'
import { useBets } from '@/composables/useBets.js'

const ids = ['1', '2', '5', '10', '20', 'joker', 'star']
const mark = (id) => ({ joker: 'J', star: '★' }[id] ?? id)

const { t } = useI18n()
const r = useRound('bigsix')
const b = useBets(r)
const angle = ref(0)
const ms = ref(0)
const won = ref(null)

function add(id) {
  won.value = null
  b.place(id)
}

async function go() {
  r.busy.value = true
  won.value = null
  r.say('')
  const stop = randInt(54)
  const target = -(stop * 360) / 54
  ms.value = r.settings.fast ? 1200 : 4000
  angle.value = angle.value - 360 * 4 + ((target - angle.value) % 360)
  await new Promise((done) => { setTimeout(done, ms.value + 200) })
  if (!r.isAlive()) return
  won.value = SEGMENTS[stop]
  r.settle(settleBigSix(b.bets.value, won.value), t('bigsix.landed', { n: mark(won.value) }))
  b.finish()
  r.busy.value = false
}
</script>

<style lang="scss" scoped>
.wheel-wrap { position: relative; width: min(100%, 50vh, 520px); margin: 0 auto; }
.wheel { width: 100%; height: auto; display: block; transition: transform cubic-bezier(0.12, 0.6, 0.12, 1); }
.wheel { filter: drop-shadow(0 16px 22px rgba(0, 0, 0, 0.55)); }
.pointer { position: absolute; z-index: 1; top: -12px; left: 50%; width: 26px; height: 44px; margin-left: -13px; background: linear-gradient(90deg, #fff1d8, #c98a3f 60%, #7a4518); clip-path: polygon(0 0, 100% 0, 100% 34%, 50% 100%, 0 34%); }
.layout { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
.spot { min-height: 92px; display: grid; place-content: center; strong { font-size: 32px; } small { font-size: 14px; line-height: 1.25; } }
.on { position: absolute; right: 4px; top: 4px; }
@media (max-width: 599px) { .wheel-wrap { width: 76%; } .layout { grid-template-columns: repeat(4, 1fr); } .spot { min-height: 76px; } }
</style>
