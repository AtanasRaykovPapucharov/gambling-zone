<template>
  <div class="three">
    <div class="score"><span>{{ $t('story.game.blackjack.score') }}</span><b class="display">{{ $t('story.game.blackjack.me') }} {{ mine }}</b><b class="display">{{ $t('story.game.blackjack.her') }} {{ hers }}</b></div>
    <CardHand :cards="g.dealer" :slots="2" :hidden="g.hideHole && g.dealer.length ? 1 : false" :label="$t('story.game.blackjack.her')" :total="dealerTotal" />
    <CardHand :cards="hand" :slots="2" :overlap="hand.length > 3" :label="$t('story.game.blackjack.me')" :total="hand.length ? handValue(hand).total : null" />
    <div class="note" role="status">{{ note || (no ? $t('story.game.blackjack.round', { n: no }) : '') }}</div>
    <div v-if="!over" class="choices">
      <template v-if="g.phase === 'play'">
        <q-btn unelevated color="primary" no-caps :label="$t('story.game.blackjack.hit')" :disable="busy" @click="move('hit')" />
        <q-btn outline no-caps :label="$t('story.game.blackjack.stand')" :disable="busy" @click="move('stand')" />
      </template>
      <q-btn v-else unelevated color="primary" class="go" no-caps :label="$t(no ? 'story.game.blackjack.next' : 'story.game.blackjack.deal')" :disable="busy" @click="deal" />
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import CardHand from '@/components/ui/CardHand.vue'
import { Blackjack, cardValue, handValue } from '@/engines/blackjack.js'
import { useTable } from '@/composables/useTable.js'

const emit = defineEmits(['begin', 'end'])
const { t } = useI18n()
const { sound, sleep } = useTable()
const g = reactive(new Blackjack())
const no = ref(0)
const mine = ref(0)
const hers = ref(0)
const note = ref('')
const busy = ref(false)
const over = ref(false)
const hand = computed(() => g.hands[0]?.cards ?? [])
const dealerTotal = computed(() => (!g.dealer.length ? null : g.hideHole ? cardValue(g.dealer[0]) : handValue(g.dealer).total))

function deal() {
  if (!no.value) emit('begin')
  no.value++
  note.value = ''
  g.deal(1)
  sound('card')
  if (g.phase === 'insurance') g.takeInsurance(0) // nobody insures anything at this table
  after()
}

function move(id) {
  g[id]()
  sound('card')
  after()
}

async function after() {
  if (g.phase === 'play') return
  busy.value = true
  await sleep(600)
  while (g.dealerStep()) { sound('card'); await sleep(750) }
  const { result } = g.settle().hands[0]
  if (result === 'win' || result === 'blackjack') mine.value++
  else if (result !== 'push') hers.value++
  note.value = t(`story.game.blackjack.${result === 'push' ? 'handPush' : result === 'win' || result === 'blackjack' ? 'handWin' : 'handLose'}`)
  const left = 3 - no.value
  if (!left || Math.abs(mine.value - hers.value) > left) {
    over.value = true
    await sleep(700)
    const how = mine.value > hers.value ? 'win' : mine.value < hers.value ? 'lose' : 'tie'
    sound(how === 'win' ? 'win' : 'lose')
    emit('end', how, t(`story.game.blackjack.${how}`))
  }
  busy.value = false
}
</script>

<style lang="scss" scoped>
.three { --card: clamp(70px, min(22cqw, 13vh), 116px); display: grid; gap: 10px; }
.score { display: flex; flex-wrap: wrap; gap: 4px 22px; align-items: baseline; justify-content: center; span { color: var(--soft); } b { font-size: 26px; } }
.note { min-height: 26px; text-align: center; font-weight: 650; font-size: 18px; }
</style>
