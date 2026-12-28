<template>
  <GameShell game="caribbean" :result="r.result" :hint="phase === 'bet' ? $t('caribbean.hint') : ''">
    <div class="hand-size">
      <div class="dealer-row">
        <div class="lbl">{{ $t('table.dealer') }}</div>
        <div class="cards">
          <template v-if="hand">
            <PlayingCard v-for="(c, i) in hand.dealer" :key="i" :card="c" :hidden="phase === 'decide' && i > 0" />
          </template>
          <template v-else><div v-for="i in 5" :key="i" class="slot" /></template>
        </div>
        <div class="note">{{ phase === 'done' ? name(hand.dealer) : '' }}</div>
      </div>
      <TablePrint :lines="[$t('caribbean.print1'), $t('caribbean.print2')]" />
      <CardHand :cards="hand?.player ?? []" :slots="5" :label="$t('table.you')" :note="hand ? name(hand.player) : ''" />
    </div>

    <template #controls>
      <div v-if="phase === 'decide'" class="choices with-tip">
        <q-btn unelevated color="primary" no-caps :label="$t('caribbean.raise', { n: money(paid * 2) })" @click="decide(true)" />
        <q-btn outline no-caps :label="$t('table.fold')" @click="decide(false)" />
        <q-btn flat no-caps icon="lightbulb" class="tip" :label="$t('table.advice')" :aria-label="$t('table.advice')" @click="advice" />
      </div>
      <div v-else class="bar">
        <BetAmount v-model="ante" :label="$t('threecard.ante')" />
        <q-btn unelevated color="primary" class="go" no-caps :label="$t('table.deal')" @click="deal" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import BetAmount from '@/components/game/BetAmount.vue'
import CardHand from '@/components/ui/CardHand.vue'
import TablePrint from '@/components/ui/TablePrint.vue'
import PlayingCard from '@/components/ui/PlayingCard.vue'
import { dealCaribbean, settleCaribbean, shouldRaise } from '@/engines/caribbean.js'
import { CATEGORY_KEYS, score } from '@/engines/pokerHands.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money } = useFormat()
const r = useRound('caribbean')
const phase = ref('bet')
const hand = ref(null)
const ante = ref(25)
const paid = ref(0)
const name = (cards) => t(`hands.${CATEGORY_KEYS[score(cards) >> 20]}`)

function deal() {
  if (!r.stake(ante.value)) return
  paid.value = ante.value
  hand.value = dealCaribbean()
  phase.value = 'decide'
  r.say('')
  r.sound('card')
}

const advice = () => r.say(t(shouldRaise(hand.value.player, hand.value.dealer[0]) ? 'caribbean.adviceRaise' : 'caribbean.adviceFold'))

function decide(raised) {
  if (raised && !r.stake(paid.value * 2)) return
  phase.value = 'done'
  const s = settleCaribbean({ ...hand.value, ante: paid.value, raised })
  r.settle(s.returned, t(`outcome.${s.result}`))
}
</script>

<style lang="scss" scoped>
.hand-size { --card: clamp(54px, min(15vw, (100vh - 440px) / 2.8), 140px); display: grid; gap: 12px; text-align: center; }
.lbl { min-height: 28px; margin-bottom: 6px; }
.cards { display: flex; gap: 6px; justify-content: center; }
.slot { width: var(--card); height: calc(var(--card) * 1.4); border: 2px dashed rgba(233, 238, 240, 0.3); border-radius: 5px; }
.note { min-height: 24px; margin-top: 6px; font-weight: 600; }
</style>
