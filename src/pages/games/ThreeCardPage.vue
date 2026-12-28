<template>
  <GameShell game="threecard" :result="r.result" :hint="phase === 'bet' ? $t('threecard.hint') : ''">
    <CardHand :cards="hand?.dealer ?? []" :slots="3" :hidden="phase === 'decide'" :label="$t('table.dealer')" :note="phase === 'done' ? name(hand.dealer) : ''" />
    <TablePrint :lines="[$t('threecard.print1'), $t('threecard.print2')]" />
    <CardHand :cards="hand?.player ?? []" :slots="3" :label="$t('table.you')" :note="hand ? name(hand.player) : ''" />
    <div class="stakes">
      <span v-if="hand">{{ $t('threecard.ante') }} <b>{{ money(paid.ante) }}</b></span>
      <span v-if="paid.plus">{{ $t('threecard.pairPlus') }} <b>{{ money(paid.plus) }}</b></span>
      <span v-if="played">{{ $t('threecard.play') }} <b>{{ money(paid.ante) }}</b></span>
    </div>

    <template #controls>
      <div v-if="phase === 'decide'" class="choices with-tip">
        <q-btn unelevated color="primary" no-caps :label="$t('threecard.playFor', { n: money(paid.ante) })" @click="decide(true)" />
        <q-btn outline no-caps :label="$t('table.fold')" @click="decide(false)" />
        <q-btn flat no-caps icon="lightbulb" class="tip" :label="$t('table.advice')" :aria-label="$t('table.advice')" @click="advice" />
      </div>
      <div v-else class="bar">
        <BetAmount v-model="ante" :label="$t('threecard.ante')" />
        <SideBet v-model="plus" :label="$t('threecard.pairPlusOpt')" />
        <q-btn unelevated color="primary" class="go" no-caps :label="$t('table.deal')" @click="deal" />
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
import { dealThree, settleThree, shouldPlay } from '@/engines/threecard.js'
import { THREE_KEYS, score3 } from '@/engines/pokerHands.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money, net } = useFormat()
const r = useRound('threecard')
const phase = ref('bet')
const hand = ref(null)
const ante = ref(25)
const plus = ref(null)
const played = ref(false)
const paid = reactive({ ante: 0, plus: 0 })
const name = (cards) => t(`hands.${THREE_KEYS[score3(cards) >> 20]}`)

function deal() {
  const side = plus.value ?? 0
  if (!ante.value) { r.stake(0); return }
  if (!r.stake(ante.value + side)) return
  Object.assign(paid, { ante: ante.value, plus: side })
  played.value = false
  hand.value = dealThree()
  phase.value = 'decide'
  r.say('')
  r.sound('card')
}

const advice = () => r.say(t(shouldPlay(hand.value.player) ? 'threecard.advicePlay' : 'threecard.adviceFold'))

function decide(play) {
  if (play && !r.stake(paid.ante)) return
  played.value = play
  phase.value = 'done'
  const s = settleThree({ ...hand.value, ante: paid.ante, pairPlus: paid.plus, played: play })
  const extra = []
  if (s.bonus) extra.push(`${t('threecard.anteBonus')} ${net(s.bonus)}`)
  if (s.pairPlus) extra.push(`${t('threecard.pairPlus')} ${net(s.pairPlus - paid.plus)}`)
  r.settle(s.returned, [t(`outcome.${s.result}`), ...extra].join('. '))
}
</script>

<style lang="scss" scoped>
.stakes { min-height: 24px; display: flex; gap: 20px; justify-content: center; }
</style>
