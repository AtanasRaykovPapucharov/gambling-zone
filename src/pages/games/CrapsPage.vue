<template>
  <GameShell game="craps" :result="r.result" :hint="point ? $t('craps.hintPoint', { n: point }) : $t('craps.hintComeOut')" wide>
    <div class="top">
      <div class="dice"><DieFace v-for="(d, i) in dice" :key="i" :value="d" :rolling="rolling" :color="i ? 'red' : 'white'" /></div>
      <div class="puck" :class="{ set: point }">{{ point ? $t('craps.pointIs', { n: point }) : $t('craps.comeOut') }}</div>
    </div>

    <div class="layout">
      <div class="group">
        <h2>{{ $t('craps.line') }}</h2>
        <div class="cells two">
          <button v-for="id in ['pass', 'dontPass', 'passOdds', 'dontOdds']" :key="id" type="button" class="spot" :class="{ closed: !can(id) && !bets[id] }" :disabled="r.busy.value || !can(id)" @click="add(id)">
            <strong>{{ $t(`craps.${id}`) }}</strong><small>{{ $t(`craps.pay.${id}`) }}</small>
            <ChipToken v-if="bets[id]" :amount="bets[id]" class="on" />
          </button>
        </div>
      </div>
      <div class="group">
        <h2>{{ $t('craps.place') }} <small v-if="!point">{{ $t('craps.off') }}</small></h2>
        <div class="cells six">
          <button v-for="n in POINTS" :key="n" type="button" class="spot" :class="{ point: n === point }" :disabled="r.busy.value" @click="add(`place${n}`)">
            <strong class="big">{{ n }}</strong><small>{{ { 4: '9:5', 5: '7:5', 6: '7:6', 8: '7:6', 9: '7:5', 10: '9:5' }[n] }}</small>
            <ChipToken v-if="bets[`place${n}`]" :amount="bets[`place${n}`]" class="on" />
          </button>
        </div>
      </div>
      <div class="group">
        <h2>{{ $t('craps.oneRoll') }}</h2>
        <div class="cells three">
          <button v-for="id in ['field', 'any7', 'anyCraps']" :key="id" type="button" class="spot" :disabled="r.busy.value" @click="add(id)">
            <strong>{{ $t(`craps.${id}`) }}</strong><small>{{ $t(`craps.pay.${id}`) }}</small>
            <ChipToken v-if="bets[id]" :amount="bets[id]" class="on" />
          </button>
        </div>
      </div>
      <div class="group">
        <h2>{{ $t('craps.hard') }} <small v-if="!point">{{ $t('craps.off') }}</small></h2>
        <div class="cells four">
          <button v-for="n in [4, 6, 8, 10]" :key="n" type="button" class="spot" :disabled="r.busy.value" @click="add(`hard${n}`)">
            <strong>{{ n / 2 }} + {{ n / 2 }}</strong><small>{{ HARD_PAYS[n] }}:1</small>
            <ChipToken v-if="bets[`hard${n}`]" :amount="bets[`hard${n}`]" class="on" />
          </button>
        </div>
      </div>
    </div>

    <template #controls>
      <div class="bar">
        <ChipTray v-model="chip" select :disabled="r.busy.value" />
        <div class="sum"><span>{{ $t('bet.onTable') }}</span><b>{{ money(total) }}</b></div>
          <q-btn outline no-caps class="tool" icon="undo" :label="$q.screen.gt.xs ? $t('craps.takeBack') : undefined" :aria-label="$t('craps.takeBack')" :disable="r.busy.value || !removable" @click="takeBack" />
          <q-btn unelevated color="primary" no-caps class="go" :label="$t('craps.roll')" :disable="r.busy.value || !total" @click="roll" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import ChipTray from '@/components/ui/ChipTray.vue'
import ChipToken from '@/components/ui/ChipToken.vue'
import DieFace from '@/components/ui/DieFace.vue'
import { HARD_PAYS, POINTS, canPlace, canRemove, oddsLimit, resolveRoll } from '@/engines/craps.js'
import { randInt } from '@/engines/rng.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money } = useFormat()
const r = useRound('craps')
const chip = ref(25)
const bets = ref({})
const point = ref(0)
const dice = ref([3, 4])
const rolling = ref(false)
const total = computed(() => Object.values(bets.value).reduce((s, x) => s + x, 0))
const can = (id) => canPlace(id, bets.value, point.value)
const removable = computed(() => Object.keys(bets.value).some((id) => canRemove(id, point.value)))

function add(id) {
  let amount = chip.value
  if (r.result.net !== null) r.say('')
  if (id === 'passOdds' || id === 'dontOdds') {
    amount = Math.min(amount, oddsLimit(id, bets.value, point.value) - (bets.value[id] ?? 0))
    if (amount <= 0) { r.say(t('craps.oddsMax')); return }
  }
  if (r.stake(amount)) bets.value = { ...bets.value, [id]: (bets.value[id] ?? 0) + amount }
}

function takeBack() {
  const keep = Object.fromEntries(Object.entries(bets.value).filter(([id]) => !canRemove(id, point.value)))
  const kept = Object.values(keep).reduce((s, x) => s + x, 0)
  r.wallet.release('craps')
  if (kept) r.wallet.stake('craps', kept)
  bets.value = keep
}

async function roll() {
  r.busy.value = true
  rolling.value = true
  r.say('')
  for (let i = 0; i < 6; i++) {
    dice.value = [1 + randInt(6), 1 + randInt(6)]
    r.sound('tick')
    await r.sleep(90)
  }
  dice.value = [1 + randInt(6), 1 + randInt(6)]
  rolling.value = false
  const before = point.value
  const res = resolveRoll(bets.value, before, ...dice.value)
  point.value = res.point
  bets.value = res.bets
  const staked = res.results.reduce((s, x) => s + x.stake, 0)
  const back = res.results.reduce((s, x) => s + x.returned, 0)
  let text = t('craps.rolled', { n: res.sum })
  if (!before && res.point) text += `. ${t('craps.newPoint')}`
  else if (before && res.sum === before) text += `. ${t('craps.madePoint')}`
  else if (before && res.sum === 7) text += `. ${t('craps.sevenOut')}`
  const net = staked ? r.wallet.resolve('craps', staked, back) : null
  r.say(text, net)
  if (net > 0) r.sound('win')
  else if (net < 0) r.sound('lose')
  // Winning place and hardway bets stay up, as at a real table.
  for (const x of res.results) {
    if (x.returned > x.stake && /^(place|hard)/.test(x.id) && r.wallet.stake('craps', x.stake)) bets.value = { ...bets.value, [x.id]: x.stake }
  }
  r.busy.value = false
}
</script>

<style lang="scss" scoped>
.sum { min-width: 92px; text-align: center; line-height: 1.1; span { display: block; font-size: 13px; opacity: 0.85; } b { font-family: var(--display); font-size: 27px; } }
.tool { min-height: 52px; }
.top { display: flex; justify-content: center; align-items: center; gap: 28px; flex-wrap: wrap; }
.dice { display: flex; gap: 6px; --die: 112px; }
.puck { padding: 8px 18px; border-radius: 30px; background: #0b1013; border: 1px solid var(--line); font-weight: 700; &.set { background: linear-gradient(160deg, #fff, #cfd4d6); color: #0b1116; } }
.layout { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 28px; }
h2 { font-size: 17px; font-weight: 700; margin: 0 0 6px; line-height: 1.3; small { font-weight: 400; } }
.cells { display: grid; gap: 5px; }
.two { grid-template-columns: 1fr 1fr; }
.three { grid-template-columns: repeat(3, 1fr); }
.four { grid-template-columns: repeat(4, 1fr); }
.six { grid-template-columns: repeat(3, 1fr); }
.spot { min-height: 62px; display: grid; place-content: center; strong { line-height: 1.15; } small { font-size: 14px; opacity: 0.9; } }
.big { font-size: 24px; font-family: var(--display); }
.point { border: 3px solid var(--amber); }
.on { position: absolute; right: 4px; bottom: 4px; }
@media (max-width: 759px) { .layout { grid-template-columns: 1fr; } }
</style>
