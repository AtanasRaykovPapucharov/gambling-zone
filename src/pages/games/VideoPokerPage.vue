<template>
  <GameShell game="videopoker" :result="r.result" :hint="phase === 'bet' ? $t('videopoker.hint') : $t('videopoker.hintHold')">
    <table class="pays">
      <tbody>
        <tr v-for="[key, pays] in VP_TABLE" :key="key" :class="{ on: current === key }">
          <td>{{ $t(`hands.${key}`) }}</td><td>{{ money(pays * (paid || bet)) }}</td>
        </tr>
      </tbody>
    </table>
    <div class="cards">
      <button v-for="i in 5" :key="i" type="button" class="hold" :class="{ held: held[i - 1] }" :disabled="phase !== 'hold'" :aria-pressed="held[i - 1]" @click="held[i - 1] = !held[i - 1]">
        <PlayingCard :key="`${i}-${cards[i - 1]?.r}-${cards[i - 1]?.s}`" :card="cards[i - 1] ?? null" />
        <span class="tag">{{ held[i - 1] ? $t('videopoker.held') : '' }}</span>
      </button>
    </div>
    <template #controls>
      <div v-if="phase === 'hold'" class="choices with-tip vp">
        <q-btn unelevated color="primary" class="go" no-caps :label="$t('videopoker.draw')" @click="draw" />
        <q-btn flat no-caps icon="lightbulb" class="tip" :label="$t('table.advice')" :aria-label="$t('table.advice')" @click="advice" />
      </div>
      <div v-else class="bar">
        <BetAmount v-model="bet" />
        <q-btn unelevated color="primary" class="go" no-caps :label="$t('table.deal')" @click="deal" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import BetAmount from '@/components/game/BetAmount.vue'
import PlayingCard from '@/components/ui/PlayingCard.vue'
import { VP_TABLE, VideoPoker, suggestHold, vpResult } from '@/engines/videopoker.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money } = useFormat()
const r = useRound('videopoker')
const vp = new VideoPoker()
const phase = ref('bet')
const cards = ref([])
const held = ref([false, false, false, false, false])
const bet = ref(25)
const paid = ref(0)
const current = computed(() => (cards.value.length ? vpResult(cards.value).key : null))

function deal() {
  if (!r.stake(bet.value)) return
  paid.value = bet.value
  held.value = held.value.map(() => false)
  vp.deal()
  cards.value = vp.cards
  phase.value = 'hold'
  r.say('')
  r.sound('card')
}

function advice() {
  const s = suggestHold(cards.value)
  held.value = s.hold
  r.say(t(`videopoker.rule.${s.rule}`))
}

function draw() {
  vp.draw(held.value)
  cards.value = vp.cards
  r.sound('card')
  phase.value = 'bet'
  const res = vpResult(vp.cards)
  r.settle(paid.value * res.pays, res.key ? t(`hands.${res.key}`) : t('videopoker.nothing'))
  paid.value = 0
}
</script>

<style lang="scss" scoped>
.pays {
  margin: 0 auto;
  border-collapse: collapse;
  width: min(100%, 520px);
  background: rgba(2, 8, 11, 0.55);
  td { padding: 3px 14px; &:last-child { text-align: right; font-weight: 700; } }
  .on { background: var(--amber); color: #160d02; font-weight: 700; }
}
.cards { --card: clamp(54px, min(16.6vw, 20vh), 150px); display: flex; justify-content: center; gap: clamp(4px, 1vw, 12px); }
.hold { background: none; border: 0; padding: 0; color: inherit; font: inherit; cursor: pointer; border-radius: 8px; transition: transform 0.15s; &:disabled { cursor: default; } &.held { transform: translateY(-8px); } }
.tag { display: block; min-height: 26px; margin-top: 6px; font-weight: 700; color: var(--amber); }
@media (max-width: 599px) {
  .vp { grid-template-columns: 1fr 52px !important; }
  .vp .tip { grid-column: 2; }
}
@media (min-width: 900px) and (max-height: 860px) {
  .pays { width: 100%; max-width: 860px; tbody { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 22px; } tr { display: flex; justify-content: space-between; } }
}
</style>
