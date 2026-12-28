<template>
  <GameShell game="baccarat" :result="r.result" :hint="$t('baccarat.hint')">
    <div class="hands">
      <CardHand :cards="shown.player" :slots="2" :label="$t('baccarat.player')" :total="shown.player.length ? total(shown.player) : null" />
      <CardHand :cards="shown.banker" :slots="2" :label="$t('baccarat.banker')" :total="shown.banker.length ? total(shown.banker) : null" />
    </div>
    <div class="layout">
      <button v-for="id in SPOTS" :key="id" type="button" class="spot" :class="[id, { win: winners.includes(id) }]" :disabled="r.busy.value" @click="add(id)">
        <strong>{{ $t(`baccarat.${id}`) }}</strong>
        <small>{{ $t(`baccarat.pay.${id}`) }}</small>
        <ChipToken v-if="b.bets.value[id]" :amount="b.bets.value[id]" class="on" />
      </button>
    </div>
    <div class="road" role="group" :aria-label="$t('table.history')">
      <span v-for="(h, i) in history" :key="i" :class="h">{{ $t(`baccarat.mark.${h}`) }}</span>
    </div>
    <template #controls><TableBar :b="b" :action="$t('table.deal')" :disabled="r.busy.value" @go="go" /></template>
  </GameShell>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import TableBar from '@/components/game/TableBar.vue'
import CardHand from '@/components/ui/CardHand.vue'
import ChipToken from '@/components/ui/ChipToken.vue'
import { BaccaratShoe, settleBaccarat, total } from '@/engines/baccarat.js'
import { useRound } from '@/composables/useRound.js'
import { useBets } from '@/composables/useBets.js'

const SPOTS = ['playerPair', 'player', 'tie', 'banker', 'bankerPair']
const { t } = useI18n()
const r = useRound('baccarat')
const b = useBets(r)
const shoe = new BaccaratShoe()
const shown = reactive({ player: [], banker: [] })
const winners = ref([])
const history = ref([])

function add(id) {
  winners.value = []
  b.place(id)
}

async function go() {
  r.busy.value = true
  winners.value = []
  r.say('')
  Object.assign(shown, { player: [], banker: [] })
  const round = shoe.play()
  for (let i = 0; i < 3; i++) {
    for (const side of ['player', 'banker']) {
      if (!round[side][i]) continue
      await r.sleep(i === 2 ? 700 : 350)
      shown[side].push(round[side][i])
      r.sound('card')
    }
  }
  await r.sleep(400)
  const s = settleBaccarat(b.bets.value, round)
  winners.value = [round.winner, ...s.winners]
  history.value = [...history.value, round.winner].slice(-24)
  r.settle(s.returned, t(`baccarat.won.${round.winner}`, { p: round.playerTotal, b: round.bankerTotal }))
  b.finish()
  r.busy.value = false
}
</script>

<style lang="scss" scoped>
.hands { display: flex; justify-content: center; gap: 24px 64px; flex-wrap: wrap; min-height: calc(var(--card) * 1.4 + 34px); }
.layout { display: grid; grid-template-columns: 1fr 1.6fr 1fr 1.6fr 1fr; gap: 6px; }
.spot {
  min-height: 96px;
  display: grid;
  place-content: center;
  strong { font-size: 18px; line-height: 1.15; }
  small { font-size: 14px; opacity: 0.85; }
}
.on { position: absolute; right: 6px; bottom: 6px; }
.road { min-height: 26px; display: flex; flex-wrap: wrap; gap: 4px; justify-content: center;
  span { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 14px; }
  .player { background: #24509e; }
  .banker { background: #a3202a; }
  .tie { background: #0d5a4a; }
}
@media (max-width: 599px) {
  .hands { gap: 10px 20px; --card: 58px; min-height: 230px; }
  .layout { grid-template-columns: repeat(6, 1fr); }
  .spot { min-height: 76px; }
  .player, .banker { grid-column: span 3; grid-row: 1; }
  .playerPair, .tie, .bankerPair { grid-column: span 2; strong { font-size: 16px; } }
}
.road .player, .road .banker, .road .tie { grid-column: auto; }
</style>
