<template>
  <GameShell game="war" :result="r.result" :hint="$t(phase === 'tie' ? 'war.tieAsk' : 'war.hint')">
    <div class="duel">
      <CardHand :cards="cards.player" :slots="1" :label="$t('table.you')" />
      <CardHand :cards="cards.dealer" :slots="1" :label="$t('table.dealer')" />
    </div>
    <TablePrint :lines="[$t('war.print1'), $t('war.print2')]" />
    <template #controls>
      <div v-if="phase === 'tie'" class="choices">
        <q-btn unelevated color="primary" no-caps :label="$t('war.go', { n: money(paid.bet) })" @click="war(true)" />
        <q-btn outline no-caps :label="$t('war.surrender', { n: money(paid.bet / 2) })" @click="war(false)" />
      </div>
      <div v-else class="bar">
        <BetAmount v-model="bet" :disabled="r.busy.value" />
        <SideBet v-model="tie" :label="$t('war.tieBet')" :disabled="r.busy.value" />
        <q-btn unelevated color="primary" class="go" no-caps :label="$t('table.deal')" :disable="r.busy.value" @click="deal" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import BetAmount from '@/components/game/BetAmount.vue'
import SideBet from '@/components/game/SideBet.vue'
import TablePrint from '@/components/ui/TablePrint.vue'
import CardHand from '@/components/ui/CardHand.vue'
import { TIE_PAYS, War } from '@/engines/war.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money } = useFormat()
const r = useRound('war')
const game = new War()
const phase = ref('bet')
const bet = ref(25)
const tie = ref(null)
const paid = reactive({ bet: 0, tie: 0 })
const cards = reactive({ player: [], dealer: [] })

async function deal() {
  const side = tie.value ?? 0
  if (!bet.value) { r.stake(0); return }
  if (!r.stake(bet.value + side)) return
  Object.assign(paid, { bet: bet.value, tie: side })
  r.busy.value = true
  r.say('')
  Object.assign(cards, { player: [], dealer: [] })
  const d = game.deal()
  await r.sleep(150)
  cards.player = [d.player]
  r.sound('card')
  await r.sleep(450)
  cards.dealer = [d.dealer]
  r.sound('card')
  await r.sleep(300)
  r.busy.value = false
  if (d.result === 'tie') { phase.value = 'tie'; return }
  r.settle(d.result === 'win' ? paid.bet * 2 : 0, t(`outcome.${d.result}`))
}

async function war(go) {
  const tieBack = paid.tie * (TIE_PAYS + 1)
  if (!go) {
    phase.value = 'bet'
    r.settle(paid.bet / 2 + tieBack, t('war.surrendered'))
    return
  }
  if (!r.stake(paid.bet)) return
  phase.value = 'bet'
  r.busy.value = true
  const w = game.battle()
  await r.sleep(300)
  cards.player = [...cards.player, w.player]
  r.sound('card')
  await r.sleep(700)
  cards.dealer = [...cards.dealer, w.dealer]
  r.sound('card')
  await r.sleep(400)
  r.settle((w.win ? paid.bet * 3 : 0) + tieBack, t(w.win ? 'war.won' : 'war.lost'))
  r.busy.value = false
}
</script>

<style lang="scss" scoped>
.duel { display: flex; justify-content: center; gap: 40px; --card: clamp(88px, min(22vw, 24vh), 176px); }
</style>
