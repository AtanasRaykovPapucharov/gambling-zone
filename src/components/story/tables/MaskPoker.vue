<template>
  <div class="masks">
    <div class="meta"><span>{{ $t('story.game.holdem.hand', { n: Math.max(1, no) }) }}</span><b>{{ $t('story.game.holdem.goal', { n: money(STACK) }) }}</b></div>
    <div class="rivals">
      <div v-for="s in view.seats.slice(1)" :key="s.id" class="seat" :class="{ turn: view.toAct === s.id, out: s.folded, won: done && s.won > 0 }">
        <svg viewBox="0 0 48 60" class="face" :class="s.name" aria-hidden="true"><path d="M24 3C11 3 5 11 5 24c0 15 9 33 19 33s19-18 19-33C43 11 37 3 24 3Z" /><path class="eye" d="M10 25c3-4 8-4 11 0-3 3-8 3-11 0ZM27 25c3-4 8-4 11 0-3 3-8 3-11 0Z" /><path class="mouth" d="M18 44c4 2 8 2 12 0" /></svg>
        <div class="info"><b>{{ $t(`story.game.holdem.${s.name}`) }}</b><span class="stack">{{ money(s.stack) }}</span><span class="act">{{ action(s) }}</span></div>
        <div class="cards"><PlayingCard v-for="(c, i) in s.cards" :key="`${no}-${i}`" :card="c" :hidden="!(view.showdown && !s.folded)" :lit="isLit(s, c)" /></div>
      </div>
    </div>
    <div class="table">
      <div class="pot">{{ $t('holdem.pot') }} <b class="display">{{ money(view.pot) }}</b></div>
      <div class="board"><PlayingCard v-for="(c, i) in view.board" :key="`${no}-${i}`" :card="c" :lit="best.includes(c)" /><div v-for="i in 5 - view.board.length" :key="`x${i}`" class="slot" /></div>
    </div>
    <div class="me" :class="{ out: view.seats[0].folded && no, won: done && view.seats[0].won > 0 }">
      <div class="cards"><PlayingCard v-for="(c, i) in view.seats[0].cards" :key="`${no}-${i}`" :card="c" :lit="isLit(view.seats[0], c)" /><template v-if="!view.seats[0].cards.length"><div class="slot" /><div class="slot" /></template></div>
      <div><b>{{ $t('table.you') }}</b> <span class="stack">{{ money(view.seats[0].stack) }}</span><div class="act">{{ made || action(view.seats[0]) }}</div></div>
    </div>
    <div v-if="!over" class="choices">
      <template v-if="view.toAct === 0">
        <q-btn outline no-caps :label="$t('table.fold')" @click="act('fold')" />
        <q-btn unelevated color="primary" no-caps :label="legal.canCheck ? $t('holdem.check') : $t('holdem.call', { n: money(legal.toCall) })" @click="act(legal.canCheck ? 'check' : 'call')" />
        <q-btn v-if="legal.canRaise && half < legal.max" outline no-caps :label="$t(view.current ? 'holdem.raiseTo' : 'holdem.betTo', { n: money(half) })" @click="act('raise', half)" />
        <q-btn v-if="legal.canRaise" outline no-caps :label="$t('holdem.allin', { n: money(legal.max) })" @click="act('raise', legal.max)" />
      </template>
      <q-btn v-else-if="!no || done" unelevated color="primary" class="go" no-caps :label="$t(no ? 'story.game.holdem.next' : 'story.game.holdem.start')" @click="hand" />
      <div v-else class="wait">{{ $t('holdem.waiting') }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PlayingCard from '@/components/ui/PlayingCard.vue'
import { Holdem, botDecision } from '@/engines/holdem.js'
import { CATEGORY_KEYS, score } from '@/engines/pokerHands.js'
import { useTable } from '@/composables/useTable.js'
import { useFormat } from '@/composables/useFormat.js'

const STACK = 1000
const GOAL = STACK * 2
const HANDS = 8

const emit = defineEmits(['begin', 'end'])
const { t } = useI18n()
const { money } = useFormat()
const { sound, sleep } = useTable()
const table = new Holdem({
  bots: [{ name: 'black', style: { tight: 0.5, aggression: 0.8, bluff: 0.5 } }, { name: 'white', style: { tight: 0.2, aggression: 0.35, bluff: 0.15 } }],
  buyIn: STACK, smallBlind: 25, bigBlind: 50, rebuy: false,
})
const no = ref(0)
const over = ref(false)
const view = ref(null)
const legal = ref({})
const done = computed(() => view.value.phase === 'done')

function sync() {
  view.value = {
    seats: table.seats.map((s) => ({ ...s, cards: [...s.cards] })), board: [...table.board], pot: table.phase === 'done' ? table.potSize : table.pot,
    phase: table.phase, toAct: table.toAct, current: table.current ?? 0, showdown: table.showdown,
  }
}
sync()

const half = computed(() => Math.min(legal.value.max, Math.max(legal.value.min, Math.round((view.value.current + (view.value.pot + legal.value.toCall) * 0.6) / 25) * 25)))
const best = computed(() => {
  if (!view.value.showdown) return []
  const top = view.value.seats.filter((s) => s.hand && s.won > 0).sort((a, b) => b.hand.score - a.hand.score)[0]
  return top ? top.hand.cards : []
})
const isLit = (s, c) => s.won > 0 && best.value.includes(c)
const made = computed(() => {
  const me = view.value.seats[0]
  return !me.folded && view.value.board.length >= 3 ? t(`hands.${CATEGORY_KEYS[score([...me.cards, ...view.value.board]) >> 20]}`) : ''
})

function action(s) {
  if (done.value) {
    if (s.hand) return t(`hands.${CATEGORY_KEYS[s.hand.score >> 20]}`)
    if (s.won > 0) return t('holdem.takes')
  }
  return s.last ? t(`holdem.did.${s.last.type}`, { n: money(s.last.amount ?? 0) }) : ''
}

function hand() {
  if (!no.value) emit('begin')
  no.value++
  if (no.value === 5) { table.sb = 50; table.bb = 100 } // the night gets shorter
  table.startHand()
  sound('card')
  sync()
  run()
}

function act(type, to) {
  if (table.toAct !== 0) return
  table.act(type, to)
  sound(type === 'fold' || type === 'check' ? 'card' : 'chip')
  sync()
  run()
}

async function run() {
  while (table.phase !== 'done') {
    const quick = table.seats[0].folded ? 0.35 : 1
    if (table.streetOver) {
      await sleep(800 * quick)
      table.nextStreet()
      sound('card')
      sync()
    } else if (table.toAct === 0) {
      legal.value = table.legal()
      return
    } else {
      await sleep((600 + Math.random() * 500) * quick)
      const d = botDecision(table)
      table.act(d.type, d.to)
      sound(d.type === 'fold' || d.type === 'check' ? 'card' : 'chip')
      sync()
    }
  }
  const [me, ...rest] = table.seats
  const won = me.stack >= GOAL || rest.every((s) => s.stack <= 0) || (no.value >= HANDS && me.stack > STACK)
  if (won || me.stack <= 0 || no.value >= HANDS) {
    over.value = true
    await sleep(1100)
    sound(won ? 'win' : 'lose')
    emit('end', won ? 'win' : 'lose', t(`story.game.holdem.${won ? 'win' : 'lose'}`))
  }
}
</script>

<style lang="scss" scoped>
.masks { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
.meta { display: flex; justify-content: center; gap: 24px; b { color: var(--mint); } }
.rivals { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.seat { --card: 46px; display: grid; grid-template-columns: 40px 1fr auto; gap: 10px; align-items: center; padding: 8px 10px; background: rgba(3, 9, 13, 0.6); border: 1px solid var(--line); border-radius: 8px; }
.face { width: 40px; path:first-child { fill: #e8e3d8; } .eye { fill: #0b0f12; } .mouth { fill: none; stroke: #a3352f; stroke-width: 2.4; stroke-linecap: round; } &.black { path:first-child { fill: #1a1f24; stroke: #5b6a73; stroke-width: 1.4; } .eye { fill: #ffb65c; } } }
.info { line-height: 1.2; min-width: 0; b, span { display: block; } }
.stack { color: var(--amber); font-weight: 700; }
.act { min-height: 20px; font-size: 15px; color: var(--soft); line-height: 1.25; }
.cards, .board { display: flex; gap: 4px; justify-content: center; }
.turn, .won { border-color: var(--amber); } .won { box-shadow: 0 0 22px rgba(var(--accent), 0.25); } .out { opacity: 0.55; }
.table { --card: clamp(42px, 15cqw, 82px); padding: 12px 10px 16px; border-radius: 90px; background: radial-gradient(ellipse at 50% 30%, #7a1a22, #3f0b11 75%); border: 6px solid #0b0f12; box-shadow: 0 0 0 1px rgba(var(--accent), 0.5), inset 0 0 40px rgba(0, 0, 0, 0.5); }
.pot { text-align: center; margin-bottom: 8px; b { font-size: 26px; color: var(--amber); } }
.slot { width: var(--card); height: calc(var(--card) * 1.4); border: 1px dashed rgba(233, 238, 240, 0.28); border-radius: 6px; }
.me { --card: clamp(58px, 18cqw, 86px); display: flex; gap: 18px; align-items: center; justify-content: center; font-size: 18px; > div:last-child { min-width: 150px; } }
.wait { min-height: 52px; display: grid; place-items: center; color: var(--soft); grid-column: 1 / -1; }
@container (max-width: 540px) { .seat { --card: 34px; grid-template-columns: 26px 1fr; gap: 6px; padding: 8px; .cards { grid-column: 1 / -1; justify-content: flex-start; } .face { width: 26px; } .info { font-size: 14.5px; } } .table { border-radius: 60px; } }
</style>
