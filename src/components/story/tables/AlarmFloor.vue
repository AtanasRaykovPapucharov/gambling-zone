<template>
  <div class="hallway">
    <div class="floor">
      <button v-for="(s, i) in tiles" :key="i" type="button" :class="s" :disabled="over || s !== 'shut'" :aria-label="name(i)" @click="step(i)">
        <template v-if="s === 'safe'">{{ near(i) || '' }}</template>
      </button>
    </div>
    <p class="left"><b class="display">{{ $t('story.game.mines.left', { n: NEED - opened }) }}</b> {{ $t('story.game.mines.flag') }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { TILES, layMines } from '@/engines/mines.js'
import { useTable } from '@/composables/useTable.js'

const NEED = 8
const ALARMS = 5
const emit = defineEmits(['begin', 'end'])
const { t } = useI18n()
const { sound, sleep } = useTable()
const tiles = ref(Array(TILES).fill('shut'))
const opened = ref(0)
const over = ref(false)
let field = null

const around = (i) => {
  const x = i % 5
  const y = Math.floor(i / 5)
  const out = []
  for (let a = x - 1; a <= x + 1; a++) for (let b = y - 1; b <= y + 1; b++) if (a >= 0 && a < 5 && b >= 0 && b < 5 && (a !== x || b !== y)) out.push(b * 5 + a)
  return out
}
const near = (i) => around(i).filter((n) => field[n]).length
const name = (i) => (tiles.value[i] === 'safe' ? t('story.game.mines.tileSafe', { n: i + 1, k: near(i) }) : t(`story.game.mines.${tiles.value[i] === 'shut' ? 'tile' : 'tileBoom'}`, { n: i + 1 }))

async function step(i) {
  if (!field) {
    emit('begin')
    do field = layMines(ALARMS); while (field[i]) // the first step is always clean
  }
  if (field[i]) {
    over.value = true
    tiles.value = tiles.value.map((s, n) => (n === i ? 'alarm hit' : field[n] ? 'alarm' : s))
    sound('boom')
    await sleep(900)
    emit('end', 'lose', t('story.game.mines.boom'))
    return
  }
  tiles.value[i] = 'safe'
  opened.value++
  sound('tick')
  if (opened.value < NEED) return
  over.value = true
  tiles.value = tiles.value.map((s, n) => (field[n] ? 'alarm' : s))
  sound('win')
  await sleep(700)
  emit('end', 'win', t('story.game.mines.win'))
}
</script>

<style lang="scss" scoped>
.hallway { perspective: 900px; overflow-x: clip; text-align: center; }
.floor { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; width: min(88%, 480px); margin: -14px auto 0; transform: rotateX(34deg); transform-style: preserve-3d; padding: 12px; background: linear-gradient(0deg, rgba(159, 245, 228, 0.13), rgba(159, 245, 228, 0.02)); }
button { appearance: none; aspect-ratio: 1; border: 1px solid rgba(159, 245, 228, 0.24); border-radius: 4px; cursor: pointer; padding: 0; color: var(--mint); font-family: var(--display); font-weight: 800; font-size: clamp(26px, 8cqw, 40px); background: linear-gradient(160deg, #1b2b33, #0a1318 60%); box-shadow: 0 7px 0 #04080a, inset 0 1px 0 rgba(255, 255, 255, 0.12); transition: transform 0.18s, background 0.3s, box-shadow 0.18s;
  &:hover:not(:disabled) { border-color: var(--amber); background: linear-gradient(160deg, #2a3f49, #101d24 60%); }
  &.safe { background: radial-gradient(circle, rgba(159, 245, 228, 0.3), rgba(159, 245, 228, 0.09)); border-color: rgba(159, 245, 228, 0.65); transform: translateY(5px); box-shadow: 0 2px 0 #04080a, 0 0 18px rgba(159, 245, 228, 0.25); }
  &.alarm { background: radial-gradient(circle, rgba(255, 90, 77, 0.55), rgba(255, 90, 77, 0.12)); border-color: var(--red); }
  &.hit { background: var(--red); box-shadow: 0 0 60px var(--red); }
}
.left { margin: 8px 0 0; font-size: 16px; color: var(--soft); b { color: var(--mint); font-size: 24px; margin-right: 10px; } }
@media (prefers-reduced-motion: reduce) { .floor { transform: none; margin-top: 0; } }
</style>
