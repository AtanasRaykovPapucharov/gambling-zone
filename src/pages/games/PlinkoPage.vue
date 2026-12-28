<template>
  <GameShell game="plinko" :result="r.result" :hint="$t('plinko.hint')">
    <div class="options">
      <q-btn-toggle v-model="risk" no-caps unelevated class="seg" toggle-color="primary" toggle-text-color="dark" :disable="balls.length > 0" :options="PLINKO_RISKS.map((v) => ({ value: v, label: $t(`plinko.${v}`) }))" />
      <q-btn-toggle v-model="rows" no-caps unelevated class="seg" toggle-color="primary" toggle-text-color="dark" :disable="balls.length > 0" :options="PLINKO_ROWS.map((v) => ({ value: v, label: $t('plinko.rows', { n: v }) }))" />
    </div>
    <div class="board" :style="{ '--rows': rows }">
      <svg :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
        <defs>
          <radialGradient id="peg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" /><stop offset=".45" stop-color="#b9c4ca" /><stop offset="1" stop-color="#3b464c" /></radialGradient>
        </defs>
        <template v-for="row in rows" :key="row">
          <circle v-for="k in row + 2" :key="k" :cx="pegX(row, k - 1)" :cy="pegY(row)" r="0.12" fill="url(#peg)" />
        </template>
        <svg v-for="ball in balls" :key="ball.id" x="-0.34" y="-0.34" width="0.68" height="0.68" viewBox="768 0 256 256" class="ball" :style="{ transform: `translate(${ball.x}px, ${ball.y}px)` }"><image :href="things" width="1536" height="256" /></svg>
      </svg>
      <div class="slots" :style="{ margin: `0 ${(0.5 / W) * 100}%` }">
        <span v-for="(m, i) in table" :key="i" :style="{ background: tint(m) }" :class="{ hit: hit === i }">{{ money(m) }}</span>
      </div>
    </div>
    <template #controls>
      <div class="bar">
        <BetAmount v-model="bet" />
        <q-btn unelevated color="primary" class="go" no-caps :label="$t('plinko.drop')" :disable="balls.length >= 10" @click="drop" />
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GameShell from '@/components/game/GameShell.vue'
import things from '@/assets/art/things.webp'
import BetAmount from '@/components/game/BetAmount.vue'
import { PLINKO_RISKS, PLINKO_ROWS, dropBall, plinkoTable } from '@/engines/plinko.js'
import { round2 } from '@/engines/rng.js'
import { useRound } from '@/composables/useRound.js'
import { useFormat } from '@/composables/useFormat.js'

const { t } = useI18n()
const { money, times } = useFormat()
const r = useRound('plinko')
const bet = ref(10)
const risk = ref('medium')
const rows = ref(12)
const balls = ref([])
const hit = ref(-1)
let id = 0
watch([risk, rows], () => { hit.value = -1 })

const table = computed(() => plinkoTable(rows.value, risk.value))
const W = computed(() => rows.value + 2)
const H = computed(() => rows.value * 0.78 + 1.1)
const pegX = (row, k) => W.value / 2 + k - (row + 1) / 2
const pegY = (row) => 0.4 + row * 0.78
const tint = (m) => (m >= 10 ? '#a8202a' : m >= 3 ? '#a2461a' : m >= 1 ? '#7c5210' : '#22343c')

async function drop() {
  const stake = bet.value
  if (!r.stake(stake)) return
  const multipliers = table.value
  const path = dropBall(rows.value)
  const ball = { id: id++, x: W.value / 2, y: 0.2 }
  balls.value.push(ball)
  const live = balls.value.at(-1)
  let right = 0
  await r.sleep(40)
  for (let row = 1; row <= path.length; row++) {
    live.x = W.value / 2 + right - (row - 1) / 2
    live.y = pegY(row) - 0.36
    await r.sleep(110)
    right += path[row - 1]
  }
  live.x = W.value / 2 + right - path.length / 2
  live.y = H.value - 0.2
  await r.sleep(150)
  balls.value = balls.value.filter((b) => b.id !== ball.id)
  hit.value = right
  const back = round2(stake * multipliers[right])
  const net = r.wallet.resolve('plinko', stake, back)
  r.say(t('plinko.landed', { x: times(multipliers[right]) }), net)
  r.sound(net > 0 ? 'win' : 'tick')
}
</script>

<style lang="scss" scoped>
.board { width: 100%; max-width: min(720px, 62vh); margin: 0 auto; padding: 10px 12px 14px; border-radius: 12px; border: 1px solid rgba(255, 215, 154, 0.35); background: linear-gradient(160deg, rgba(255, 255, 255, 0.07), transparent 40%), #070b0e; box-shadow: 0 24px 44px -10px rgba(0, 0, 0, 0.8), inset 0 0 50px rgba(255, 188, 104, 0.08); svg { width: 100%; display: block; } }
.ball { transition: transform 0.11s ease-in; }
.slots { display: flex; gap: 2px;
  span { flex: 1; min-width: 0; text-align: center; padding: 6px 0; font-weight: 700; font-size: clamp(10px, calc(34px - var(--rows) * 1.15px), 18px); font-family: var(--display); letter-spacing: 0.01em; border-radius: 4px; transition: transform 0.15s; }
  .hit { transform: translateY(5px); box-shadow: 0 0 0 2px var(--amber); }
}
</style>
