<template>
  <GameShell game="blackjack" :result="r.result" :hint="hint">
    <CardHand :cards="g.dealer" :slots="2" :hidden="g.hideHole && g.dealer.length ? 1 : false" :label="$t('table.dealer')" :total="dealerTotal" />
    <TablePrint :lines="[$t('blackjack.print1'), $t('blackjack.print2')]" />
    <div class="hands">
      <div v-for="(h, i) in shownHands" :key="i" class="spot-hand" :class="[{ active: g.phase === 'play' && i === g.active && g.hands.length > 1 }, outcomes[i]?.result]">
        <CardHand
          :cards="h.cards" :slots="2" :overlap="h.cards.length > 2 || g.hands.length > 1"
          :label="g.hands.length > 1 ? $t('blackjack.hand', { n: i + 1 }) : $t('table.you')"
          :total="h.cards.length ? totalText(h) : null" :note="outcomes[i] && g.hands.length > 1 ? $t(`blackjack.${outcomes[i].result}`) : ''"
        />
        <div class="stake"><template v-if="h.bet"><ChipToken :amount="h.bet" /> {{ money(h.bet) }}</template></div>
      </div>
    </div>

    <template #controls>
      <div v-if="g.phase === 'insurance'" class="choices">
        <span class="ask">{{ $t('blackjack.insuranceAsk', { n: money(bet / 2) }) }}</span>
        <q-btn outline no-caps :label="$t('blackjack.insuranceYes')" :disable="r.wallet.balance < bet / 2" @click="insure(true)" />
        <q-btn unelevated color="primary" no-caps :label="$t('blackjack.insuranceNo')" @click="insure(false)" />
      </div>
      <div v-else-if="g.phase === 'play' || g.phase === 'dealer'" class="choices with-tip" style="--rows: 2">
        <q-btn v-for="a in moves" :key="a.id" :unelevated="a.id === 'hit' || a.id === 'stand'" :outline="a.id !== 'hit' && a.id !== 'stand'"
          :color="a.id === 'hit' || a.id === 'stand' ? 'primary' : undefined" no-caps :disable="!a.on || r.busy.value"
          :label="$t(`blackjack.${a.id}`)" @click="move(a.id)" />
        <q-btn flat no-caps icon="lightbulb" class="tip" :label="$t('table.advice')" :aria-label="$t('table.advice')" :disable="g.phase !== 'play' || r.busy.value" @click="advice" />
      </div>
      <div v-else class="bar">
        <BetAmount v-model="bet" :disabled="r.busy.value" />
        <q-btn unelevated color="primary" class="go" no-caps :label="$t('table.deal')" :disable="r.busy.value" @click="deal" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import BetAmount from '@/components/game/BetAmount.vue'
import CardHand from '@/components/ui/CardHand.vue'
import TablePrint from '@/components/ui/TablePrint.vue'
import ChipToken from '@/components/ui/ChipToken.vue'
import { Blackjack, advise, cardValue, handValue } from '@/engines/blackjack.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money } = useFormat()
const r = useRound('blackjack')
const g = reactive(new Blackjack())
const bet = ref(25)
const outcomes = ref([])
const hint = computed(() => (g.phase === 'bet' ? t('blackjack.hint') : ''))

const shownHands = computed(() => (g.hands.length ? g.hands : [{ cards: [], bet: 0 }]))
const totalText = (h) => {
  const { total, soft } = handValue(h.cards)
  return soft && total < 21 && !h.done ? `${total - 10}/${total}` : total
}
const dealerTotal = computed(() => {
  if (!g.dealer.length) return null
  return g.hideHole ? cardValue(g.dealer[0]) : handValue(g.dealer).total
})
const canPay = computed(() => g.hands.length > 0 && r.wallet.balance >= (g.hands[g.active]?.bet ?? Infinity))
const moves = computed(() => [
  { id: 'hit', on: g.phase === 'play' },
  { id: 'stand', on: g.phase === 'play' },
  { id: 'double', on: g.canDouble && canPay.value },
  { id: 'split', on: g.canSplit && canPay.value },
])

function deal() {
  if (!r.stake(bet.value)) return
  outcomes.value = []
  r.say('')
  g.deal(bet.value)
  r.sound('card')
  after()
}

function insure(yes) {
  const cost = bet.value / 2
  g.takeInsurance(yes && r.stake(cost) ? cost : 0)
  after()
}

function move(id) {
  r.say('')
  if ((id === 'double' || id === 'split') && !r.stake(g.hand.bet)) return
  g[id]()
  r.sound('card')
  after()
}

function advice() {
  const best = advise(g, canPay.value)
  const { total } = handValue(g.hand.cards)
  r.say(t('blackjack.adviceIs', { move: t(`blackjack.${best}`), you: total, dealer: cardValue(g.dealer[0]) === 11 ? 'A' : cardValue(g.dealer[0]) }))
}

async function after() {
  if (g.phase === 'dealer') {
    r.busy.value = true
    await r.sleep(500)
    while (g.dealerStep()) {
      r.sound('card')
      await r.sleep(600)
    }
  }
  if (g.phase !== 'done') return
  r.busy.value = true
  await r.sleep(350)
  const s = g.settle()
  outcomes.value = s.hands
  let text = g.hands.length === 1 ? t(`blackjack.${s.hands[0].result}`) : t('table.roundOver')
  if (g.insurance) text += `. ${t(g.dealerBlackjack() ? 'blackjack.insuranceWon' : 'blackjack.insuranceLost')}`
  r.settle(s.returned, text)
  r.busy.value = false
}
</script>

<style lang="scss" scoped>
.hands { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 24px; }
.spot-hand { padding: 6px 10px 10px; border-radius: 6px; border: 2px solid transparent; }
.spot-hand.active { border-color: var(--amber); }
.win, .blackjack { background: rgba(var(--accent), 0.22); border-color: var(--amber) !important; }
.ask { align-self: center; font-size: 18px; grid-column: 1 / -1; text-align: center; }
.stake { margin-top: 8px; min-height: 30px; display: flex; justify-content: center; align-items: center; gap: 8px; font-weight: 700; }
</style>
