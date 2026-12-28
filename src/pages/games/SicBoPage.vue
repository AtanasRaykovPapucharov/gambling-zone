<template>
  <GameShell game="sicbo" :result="r.result" :hint="$t('sicbo.hint')" wide>
    <div class="dice"><DieFace v-for="(d, i) in dice" :key="i" :value="d" :rolling="rolling" /></div>
    <div class="layout">
      <div class="row main">
        <button v-for="id in ['small', 'odd', 'even', 'big']" :key="id" v-bind="spot(id)" @click="add(id)">
          <strong>{{ $t(`sicbo.${id}`) }}</strong><small>{{ $t(`sicbo.sub.${id}`) }}</small>
          <ChipToken v-if="bets[id]" :amount="bets[id]" class="on" />
        </button>
      </div>
      <h2>{{ $t('sicbo.totals') }}</h2>
      <div class="row totals">
        <button v-for="n in totals" :key="n" v-bind="spot(`total:${n}`)" @click="add(`total:${n}`)">
          <strong class="big">{{ n }}</strong><small>{{ TOTAL_PAYS[n] }}:1</small>
          <ChipToken v-if="bets[`total:${n}`]" :amount="bets[`total:${n}`]" class="on" />
        </button>
      </div>
      <div class="cols">
        <div>
          <h2>{{ $t('sicbo.single') }}</h2>
          <div class="row six">
            <button v-for="n in 6" :key="n" v-bind="spot(`single:${n}`)" @click="add(`single:${n}`)">
              <DiePips :value="n" /><ChipToken v-if="bets[`single:${n}`]" :amount="bets[`single:${n}`]" class="on" />
            </button>
          </div>
          <h2>{{ $t('sicbo.double') }} <small>10:1</small></h2>
          <div class="row six">
            <button v-for="n in 6" :key="n" v-bind="spot(`double:${n}`)" @click="add(`double:${n}`)">
              <DiePips :value="n" /><DiePips :value="n" /><ChipToken v-if="bets[`double:${n}`]" :amount="bets[`double:${n}`]" class="on" />
            </button>
          </div>
        </div>
        <div>
          <h2>{{ $t('sicbo.triple') }} <small>180:1</small></h2>
          <div class="row six">
            <button v-for="n in 6" :key="n" v-bind="spot(`triple:${n}`)" @click="add(`triple:${n}`)">
              <strong class="big">{{ n }}{{ n }}{{ n }}</strong><ChipToken v-if="bets[`triple:${n}`]" :amount="bets[`triple:${n}`]" class="on" />
            </button>
          </div>
          <h2>{{ $t('sicbo.anyTriple') }} <small>30:1</small></h2>
          <div class="row">
            <button v-bind="spot('anyTriple')" @click="add('anyTriple')">
              <strong>{{ $t('sicbo.anyTriple') }}</strong><ChipToken v-if="bets.anyTriple" :amount="bets.anyTriple" class="on" />
            </button>
          </div>
        </div>
      </div>
      <h2>{{ $t('sicbo.combo') }} <small>6:1</small></h2>
      <div class="row combos">
        <button v-for="c in combos" :key="c" v-bind="spot(`combo:${c}`)" @click="add(`combo:${c}`)">
          <strong>{{ c.replace('-', ' + ') }}</strong><ChipToken v-if="bets[`combo:${c}`]" :amount="bets[`combo:${c}`]" class="on" />
        </button>
      </div>
    </div>
    <template #controls><TableBar :b="b" :action="$t('sicbo.roll')" :disabled="r.busy.value" @go="go" /></template>
  </GameShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import GameShell from '@/components/game/GameShell.vue'
import TableBar from '@/components/game/TableBar.vue'
import ChipToken from '@/components/ui/ChipToken.vue'
import DieFace from '@/components/ui/DieFace.vue'
import DiePips from '@/components/ui/DiePips.vue'
import { TOTAL_PAYS, settleSicbo, sicboWin } from '@/engines/sicbo.js'
import { randInt } from '@/engines/rng.js'
import { useRound } from '@/composables/useRound.js'
import { useBets } from '@/composables/useBets.js'

const r = useRound('sicbo')
const b = useBets(r)
const bets = computed(() => b.bets.value)
const dice = ref([1, 3, 5])
const rolling = ref(false)
const rolled = ref(false) // light up what the last roll paid, until the next bet
const totals = Array.from({ length: 14 }, (_, i) => i + 4)
const combos = []
for (let i = 1; i <= 6; i++) for (let j = i + 1; j <= 6; j++) combos.push(`${i}-${j}`)

const spot = (id) => ({
  type: 'button',
  class: ['spot', { win: rolled.value && sicboWin(id, dice.value) > 0 }],
  disabled: r.busy.value,
})

function add(id) {
  rolled.value = false
  b.place(id)
}

async function go() {
  r.busy.value = true
  rolling.value = true
  rolled.value = false
  r.say('')
  for (let i = 0; i < 8; i++) {
    dice.value = dice.value.map(() => 1 + randInt(6))
    r.sound('tick')
    await r.sleep(95)
  }
  dice.value = dice.value.map(() => 1 + randInt(6))
  rolling.value = false
  rolled.value = true
  const s = settleSicbo(b.bets.value, dice.value)
  r.settle(s.returned, `${dice.value.join(' + ')} = ${dice.value.reduce((a, x) => a + x, 0)}`)
  b.finish()
  r.busy.value = false
}
</script>

<style lang="scss" scoped>
.dice { display: flex; gap: 6px; justify-content: center; --die: 112px; margin: -8px 0; }
.row { display: grid; gap: 4px; }
.main { grid-template-columns: repeat(4, 1fr); .spot { min-height: 72px; } }
.totals { grid-template-columns: repeat(14, 1fr); }
.six { grid-template-columns: repeat(6, 1fr); }
.combos { grid-template-columns: repeat(15, 1fr); .spot { min-height: 44px; padding: 4px 2px; } }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 28px; }
h2 { font-size: 16px; font-weight: 700; line-height: 1.3; margin: 10px 0 4px; }
.spot { display: flex; flex-wrap: wrap; gap: 0 3px; flex-direction: row; justify-content: center; align-content: center; align-items: center; padding: 6px 2px; strong, small { width: 100%; text-align: center; line-height: 1.2; } small { font-size: 14px; } }
.big { font-family: var(--display); font-size: 22px; }
.on { position: absolute; right: 2px; bottom: 2px; --chip: 26px; }
@media (max-width: 759px) {
  .dice { --die: 84px; }
  .totals { grid-template-columns: repeat(7, 1fr); }
  .cols { grid-template-columns: 1fr; }
  .combos { grid-template-columns: repeat(5, 1fr); }
  .main { .spot { min-height: 60px; } small { font-size: 13px; } }
}
</style>
