<template>
  <GameShell game="holdem" :result="r.result" :hint="seated ? '' : $t('holdem.hint')" wide>
    <div v-if="!seated" class="join">
      <h2 class="display">{{ $t('holdem.sit') }}</h2>
      <p>{{ $t('holdem.about') }}</p>
      <div class="opt"><span>{{ $t('holdem.rivals') }}</span>
        <q-btn-toggle v-model="rivals" unelevated class="seg" toggle-color="primary" toggle-text-color="dark" :options="[1, 2, 3, 4, 5].map((v) => ({ label: String(v), value: v }))" /></div>
      <div class="opt"><span>{{ $t('holdem.buyIn') }}</span>
        <q-btn-toggle v-model="buyIn" unelevated class="seg" toggle-color="primary" toggle-text-color="dark" :options="[500, 1000, 2000].map((v) => ({ label: money(v), value: v }))" /></div>
      <ul class="lineup"><li v-for="b in BOTS" :key="b.name"><SymbolIcon :name="EMBLEM[b.name]" size="58" /><b>{{ $t(`holdem.bots.${b.name}.name`) }}</b><span>{{ $t(`holdem.bots.${b.name}.trait`) }}</span></li></ul>
    </div>

    <div v-else class="ring" :class="`n${view.seats.length - 1}`">
      <div class="oval" aria-hidden="true" />
      <div
        v-for="s in view.seats.slice(1)" :key="s.id" class="seat"
        :class="[`at-${place(s.id)}`, { turn: view.toAct === s.id, out: s.folded, winner: view.phase === 'done' && s.net > 0 }]"
      >
        <div class="cards"><template v-if="s.cards.length">
          <PlayingCard v-for="(c, i) in s.cards" :key="`${view.handNo}-${i}`" :card="c" :hidden="!(view.showdown && !s.folded)" :lit="isLit(s, c)" />
        </template></div>
        <div class="plate">
          <SymbolIcon :name="EMBLEM[s.name]" size="38" />
          <div><b>{{ $t(`holdem.bots.${s.name}.name`) }}</b><span class="stack">{{ money(s.stack) }}</span></div>
          <span v-if="view.button === s.id" class="btn" :title="$t('holdem.button')">D</span>
          <q-tooltip>{{ $t(`holdem.bots.${s.name}.trait`) }}</q-tooltip>
        </div>
        <div class="act">{{ action(s) }}</div>
      </div>

      <template v-for="s in view.seats.slice(1)" :key="`b${s.id}`">
        <div v-if="s.bet > 0 && view.phase !== 'done'" class="wager" :class="`at-${place(s.id)}`"><ChipToken :amount="s.bet" />{{ money(s.bet) }}</div>
      </template>

      <div class="middle">
        <div class="pot">{{ $t('holdem.pot') }} <b class="display">{{ money(view.pot) }}</b></div>
        <div class="board"><PlayingCard v-for="(c, i) in view.board" :key="`${view.handNo}-${i}`" :card="c" :lit="winnerCards.includes(c)" /><div v-for="i in 5 - view.board.length" :key="`x${i}`" class="slot" /></div>
      </div>

      <div class="me" :class="{ turn: view.toAct === 0, out: view.seats[0].folded, winner: view.phase === 'done' && view.seats[0].net > 0 }">
        <div v-if="view.seats[0].bet > 0 && view.phase !== 'done'" class="wager mine-bet"><ChipToken :amount="view.seats[0].bet" />{{ money(view.seats[0].bet) }}</div>
        <div class="cards"><PlayingCard v-for="(c, i) in view.seats[0].cards" :key="`${view.handNo}-${i}`" :card="c" :lit="isLit(view.seats[0], c)" /></div>
        <div class="mine">
          <div class="who"><b>{{ $t('table.you') }}</b><span v-if="view.button === 0" class="btn" :title="$t('holdem.button')">D</span> <span class="stack">{{ money(view.seats[0].stack) }}</span></div>
          <div class="made">{{ handName || (view.seats[0].hand ? '' : action(view.seats[0])) }}</div>
          <div v-if="odds" class="odds">{{ odds }}</div>
        </div>
      </div>
    </div>

    <template #controls>
      <div v-if="!seated" class="bar"><q-btn unelevated color="primary" class="go" no-caps :label="$t('holdem.join', { n: money(buyIn) })" @click="sit" /></div>
      <div v-else-if="view.toAct === 0" class="play">
        <div class="choices moves">
          <q-btn outline no-caps :label="$t('table.fold')" @click="act('fold')" />
          <q-btn unelevated color="primary" no-caps :label="legal.canCheck ? $t('holdem.check') : $t('holdem.call', { n: money(legal.toCall) })" @click="act(legal.canCheck ? 'check' : 'call')" />
          <q-btn
            v-if="legal.canRaise" unelevated color="accent" no-caps
            :label="raiseTo >= legal.max ? $t('holdem.allin', { n: money(legal.max) }) : $t(view.current ? 'holdem.raiseTo' : 'holdem.betTo', { n: money(raiseTo) })" @click="act('raise', raiseTo)"
          />
          <q-btn flat no-caps icon="lightbulb" class="tip" :class="{ on: coach }" :aria-pressed="coach" :label="$t('holdem.coach')" :aria-label="$t('holdem.coach')" @click="coach = !coach" />
        </div>
        <div v-if="legal.canRaise && legal.max > legal.min" class="size">
          <q-slider v-model="raiseTo" :min="legal.min" :max="legal.max" :step="1" color="accent" :aria-label="$t('holdem.size')" />
          <div class="presets"><q-btn v-for="p in presets" :key="p.key" flat dense no-caps :label="$t(`holdem.${p.key}`)" @click="raiseTo = p.to" /></div>
        </div>
      </div>
      <div v-else-if="view.phase === 'done'" class="bar">
        <q-btn outline no-caps class="tool" :label="$t('holdem.leave', { n: money(view.seats[0].stack) })" @click="leave" />
        <q-btn v-if="view.seats[0].stack < seatBuyIn / 2" :outline="view.seats[0].stack >= 10" :unelevated="view.seats[0].stack < 10" :color="view.seats[0].stack < 10 ? 'accent' : undefined" :text-color="view.seats[0].stack < 10 ? 'dark' : undefined" no-caps class="tool" :label="$t('holdem.rebuy', { n: money(seatBuyIn) })" @click="rebuy" />
        <q-btn v-if="view.seats[0].stack >= 10" unelevated color="primary" class="go" no-caps :label="$t('holdem.nextHand')" @click="hand" />
      </div>
      <div v-else class="bar wait">{{ $t('holdem.waiting') }}</div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import ChipToken from '@/components/ui/ChipToken.vue'
import SymbolIcon from '@/components/ui/SymbolIcon.vue'
import PlayingCard from '@/components/ui/PlayingCard.vue'
import { Holdem, botDecision, equity } from '@/engines/holdem.js'
import { shuffle } from '@/engines/rng.js'
import { CATEGORY_KEYS, score } from '@/engines/pokerHands.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const BOTS = [
  { name: 'boris', style: { tight: 0.9, aggression: 0.35, bluff: 0.05 } },
  { name: 'mila', style: { tight: 0.45, aggression: 0.95, bluff: 0.5 } },
  { name: 'viktor', style: { tight: 0.05, aggression: 0.2, bluff: 0.05 } },
  { name: 'elena', style: { tight: 0.65, aggression: 0.7, bluff: 0.25 } },
  { name: 'rado', style: { tight: 0.3, aggression: 0.7, bluff: 1 } },
]

const EMBLEM = { boris: 'bell', mila: 'pepper', viktor: 'grapes', elena: 'sunflower', rado: 'cherry' }
// Where each rival sits round the table, clockwise from the player's left.
const PLACES = { 1: ['t'], 2: ['tl', 'tr'], 3: ['l', 't', 'r'], 4: ['l', 'tl', 'tr', 'r'], 5: ['l', 'tl', 't', 'tr', 'r'] }

const { t } = useI18n()
const { money, pct } = useFormat()
const r = useRound('holdem')
const rivals = ref(3)
const buyIn = ref(1000)
const seatBuyIn = ref(1000)
const seated = ref(false)
const coach = ref(false)
const raiseTo = ref(0)
const odds = ref('')
const view = ref(null)
const legal = ref({ toCall: 0, canCheck: true, canRaise: false, min: 0, max: 0 })
let table = null
let handNo = 0

// The engine works on plain objects; the page renders a snapshot after every step.
function sync() {
  view.value = {
    seats: table.seats.map((s) => ({ ...s, cards: [...s.cards] })),
    board: [...table.board], pot: table.phase === 'done' ? table.potSize : table.pot, phase: table.phase, toAct: table.toAct,
    button: table.button, current: table.current, showdown: table.showdown, handNo,
  }
  // Leaving in the middle of a hand forfeits only what is already in the pot.
  const me = table.seats[0]
  r.wallet.setOpen('holdem', me.stack, table.phase === 'done' || table.phase === 'idle' ? 0 : me.total)
}

const place = (id) => PLACES[view.value.seats.length - 1][id - 1]

const handName = computed(() => {
  const v = view.value
  if (!v?.seats[0].cards.length || v.seats[0].folded || v.board.length < 3) return ''
  return t(`hands.${CATEGORY_KEYS[score([...v.seats[0].cards, ...v.board]) >> 20]}`)
})
const winnerCards = computed(() => {
  const v = view.value
  if (!v?.showdown) return []
  const best = [...v.seats].filter((s) => s.hand && s.won > 0).sort((a, b) => b.hand.score - a.hand.score)[0]
  return best ? best.hand.cards : []
})
const isLit = (s, c) => winnerCards.value.includes(c) && s.won > 0

function action(s) {
  const v = view.value
  if (v.phase === 'done') {
    if (s.hand) return t(`hands.${CATEGORY_KEYS[s.hand.score >> 20]}`)
    if (s.won > 0) return t('holdem.takes')
  }
  if (!s.last) return ''
  return t(`holdem.did.${s.last.type}`, { n: money(s.last.amount ?? 0) })
}

const presets = computed(() => {
  const v = view.value
  const l = legal.value
  const size = (share) => Math.min(l.max, Math.max(l.min, Math.round(v.current + (v.pot + l.toCall) * share)))
  return [{ key: 'min', to: l.min }, { key: 'halfPot', to: size(0.5) }, { key: 'fullPot', to: size(1) }, { key: 'max', to: l.max }]
})

function sit() {
  if (!r.stake(buyIn.value)) return
  const bots = shuffle([...BOTS]).slice(0, rivals.value)
  seatBuyIn.value = buyIn.value
  table = new Holdem({ bots, buyIn: buyIn.value, smallBlind: 5, bigBlind: 10 })
  sync()
  seated.value = true
  hand()
}

/** Tops the stack up to the original buy-in between hands. */
function rebuy() {
  const need = seatBuyIn.value - table.seats[0].stack
  if (!r.stake(need)) return
  table.seats[0].stack += need
  r.say('')
  sync()
}

function hand() {
  handNo++
  r.busy.value = true
  r.say('')
  table.startHand()
  r.sound('card')
  sync()
  run()
}

function act(type, to) {
  if (table?.toAct !== 0) return
  odds.value = ''
  table.act(type, to)
  r.sound(type === 'fold' ? 'card' : 'chip')
  sync()
  run()
}

async function run() {
  while (table.phase !== 'done') {
    const quick = table.seats[0].folded ? 0.45 : 1
    if (table.streetOver) {
      await r.sleep(800 * quick)
      table.nextStreet()
      if (table.phase !== 'done') r.sound('card')
      sync()
    } else if (table.toAct === 0) {
      legal.value = table.legal()
      raiseTo.value = legal.value.min
      advise()
      return
    } else {
      await r.sleep((550 + Math.random() * 500) * quick)
      const d = botDecision(table)
      table.act(d.type, d.to)
      r.sound(d.type === 'fold' || d.type === 'check' ? 'card' : 'chip')
      sync()
    }
  }
  finish()
}

function finish() {
  const me = table.seats[0]
  r.wallet.record('holdem', me.total, me.won)
  const winners = table.seats.filter((s) => s.won > 0 && s.net > 0)
  const names = winners.map((s) => (s.human ? t('table.you') : t(`holdem.bots.${s.name}.name`))).join(', ')
  r.say(winners.length ? t('holdem.winner', { who: names }) : t('outcome.push'), me.net)
  if (me.net > 0) r.sound('win')
  if (me.stack < 10) r.say(t('holdem.broke'), me.net)
  r.busy.value = false
}

function leave() {
  r.wallet.release('holdem')
  seated.value = false
  view.value = null
  table = null
  r.say('')
}

function advise() {
  odds.value = ''
  if (!coach.value || !table || table.toAct !== 0) return
  const eq = equity(table.seats[0].cards, table.board, table.live.length - 1, 1500)
  const l = table.legal()
  odds.value = l.toCall
    ? t('holdem.oddsCall', { eq: pct(Math.round(eq * 100) / 100), need: pct(Math.round((l.toCall / (table.pot + l.toCall)) * 100) / 100) })
    : t('holdem.oddsFree', { eq: pct(Math.round(eq * 100) / 100) })
}
watch(coach, advise)
</script>

<style lang="scss" scoped>
.join { text-align: center; h2 { font-size: 46px; margin: 0 0 10px; } p { max-width: 56ch; margin: 0 auto 20px; font-size: 17px; line-height: 1.45; } }
.opt { display: flex; flex-wrap: wrap; gap: 8px 16px; justify-content: center; align-items: center; margin-bottom: 14px; }
.lineup { list-style: none; margin: 26px auto 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 14px 30px;
  li { width: 118px; line-height: 1.25; } b, span { display: block; } .sym { margin: 0 auto 4px; } span:last-child { font-size: 15px; opacity: 0.9; }
}
.ring { position: relative; width: 100%; height: clamp(430px, 59vh, 640px); }
.oval { position: absolute; inset: 11% 6% 7%; border-radius: 999px; background: radial-gradient(ellipse at 50% 32%, #14575a, #08282c 78%); border: 16px solid #10171b; border-top-color: #263037; box-shadow: 0 0 0 1px rgba(var(--accent), 0.4), inset 0 0 0 2px rgba(217, 162, 90, 0.75), inset 0 14px 40px rgba(0, 0, 0, 0.5), 0 34px 50px -8px rgba(0, 0, 0, 0.75); }
.seat { --card: 48px; position: absolute; width: 156px; transform: translate(-50%, -50%); text-align: center; line-height: 1.2; }
.at-l { left: 9%; top: 48%; }
.at-tl { left: 25%; top: 17%; }
.at-t { left: 50%; top: 13%; }
.at-tr { left: 75%; top: 17%; }
.at-r { left: 91%; top: 48%; }
.cards { display: flex; justify-content: center; gap: 3px; min-height: calc(var(--card) * 1.4); }
.plate { position: relative; z-index: 1; margin-top: -10px; display: flex; align-items: center; gap: 8px; padding: 5px 10px; background: rgba(3, 8, 12, 0.88); border: 2px solid transparent; border-radius: 6px; text-align: left;  b, .stack { display: block; line-height: 1.15; } }
.stack { font-weight: 700; color: var(--warm); }
.turn .plate { border-color: var(--amber); }
.winner .plate { background: var(--amber); color: #160d02; .stack { color: inherit; } }
.out { .cards { opacity: 0.22; } .plate { opacity: 0.66; } }
.act { display: inline-block; min-height: 20px; margin-top: 3px; padding: 0 8px; font-size: 15px; font-weight: 600; background: rgba(2, 8, 11, 0.55); border-radius: 3px; &:empty { background: none; } }
.btn { width: 21px; height: 21px; border-radius: 50%; background: var(--text); color: #160d02; font-size: 13px; font-weight: 800; display: inline-grid; place-items: center; }
.plate .btn { position: absolute; right: -8px; top: -8px; }
.wager { position: absolute; z-index: 1; transform: translate(-50%, -50%); display: flex; align-items: center; gap: 5px; font-weight: 700; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6); animation: drop 0.2s;
  &.at-l { left: 23%; top: 50%; } &.at-tl { left: 34%; top: 33%; } &.at-t { left: 61%; top: 19%; } &.at-tr { left: 66%; top: 33%; } &.at-r { left: 77%; top: 50%; }
  &.mine-bet { left: 40px; top: -22px; }
}
@keyframes drop { from { opacity: 0; } }
.middle { position: absolute; left: 50%; top: 49%; transform: translate(-50%, -50%); text-align: center; }
.board { --card: min(104px, 9.6vh); display: flex; gap: 6px; justify-content: center; }
.slot { width: var(--card); height: calc(var(--card) * 1.4); border: 2px dashed rgba(233, 238, 240, 0.25); border-radius: 5px; }
.pot { margin-bottom: 4px; b { font-size: 28px; color: var(--amber); } }
.me { --card: min(112px, 11vh); position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); display: flex; gap: 16px; align-items: center; padding: 8px 16px; background: rgba(3, 8, 12, 0.88); border: 2px solid transparent; border-radius: 8px;
  &.turn { border-color: var(--amber); } &.winner { box-shadow: 0 0 0 3px var(--amber); }
}
.mine { width: 236px; }
.who { display: flex; gap: 8px; align-items: center; font-size: 19px; }
.made { font-size: 17px; font-weight: 650; min-height: 24px; }
.odds { font-size: 15px; line-height: 1.3; }
.play { display: flex; flex-wrap: wrap; gap: 6px 26px; justify-content: center; align-items: center; }
.size { width: min(100%, 320px); }
.presets { display: flex; justify-content: space-between; }
.tip.on { color: var(--amber); }
.tool { min-height: 52px; }
.wait { min-height: 52px; opacity: 0.85; }
@media (max-width: 899px) {
  .ring { height: auto; display: flex; flex-direction: column; gap: 10px; }
  .oval, .wager { display: none; }
  .ring::before { content: ''; order: 0; display: none; }
  .seat, .middle, .me { position: static; transform: none; width: auto; }
  .ring { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 10px 5px; }
  .n1 { --n: 1; } .n2 { --n: 2; } .n3 { --n: 3; } .n4 { --n: 4; } .n5 { --n: 5; }
  .middle, .me { grid-column: 1 / -1; }
  .middle { background: radial-gradient(ellipse at 50% 32%, #14575a, #08282c 78%); border: 8px solid #10171b; box-shadow: 0 0 0 1px rgba(var(--accent), 0.5), 0 18px 30px -8px rgba(0, 0, 0, 0.7); border-radius: 70px; padding: 8px 10px 14px; }
  .board { --card: clamp(44px, 13.4vw, 84px); gap: 4px; }
  .seat { --card: clamp(27px, 7.4vw, 48px); font-size: 14px; }
  .plate { flex-direction: column; gap: 0; padding: 4px 2px; margin-top: -6px; text-align: center;  }
  .act { font-size: 13px; padding: 1px 3px; min-height: 34px; }
  .me { --card: clamp(60px, 17vw, 92px); justify-content: center; gap: 12px; padding: 8px; }
  .mine { width: auto; flex: 0 1 236px; min-height: 92px; }
}
@media (max-width: 599px) { .moves { grid-template-columns: 1fr 1fr 1fr 48px; .tip { grid-column: 4; } } }
</style>
