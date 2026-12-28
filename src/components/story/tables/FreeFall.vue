<template>
  <div class="fall" :class="state">
    <div class="cabin">
      <div v-for="n in 7" :key="n" class="rib" :style="{ transform: `translateY(${(((n - 1) * 100 + ribs) % 700) - 100}px)` }" />
      <div class="door" :style="{ transform: `translateY(${door}%)`, opacity: door > 160 || door < -160 ? 0 : 1 }"><i /></div>
      <div class="frame" :class="{ ok: aligned }" />
      <div class="floor-no"><span>{{ $t('story.game.fall.floor') }}</span><b class="display">{{ Math.max(0, Math.round(level)) }}</b></div>
    </div>
    <p role="status">{{ missed ? $t('story.game.fall.missed') : $t('story.game.fall.help') }}</p>
    <q-btn v-if="state === 'wait'" unelevated color="primary" class="go" no-caps :label="$t('story.game.fall.start')" @click="start" />
    <q-btn v-else-if="state === 'drop'" unelevated color="negative" text-color="dark" class="go jump" no-caps :label="$t('story.game.fall.jump')" @click="jump" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTable } from '@/composables/useTable.js'

// Lit doorways rise past the cabin, each faster than the one before. Seconds: when, and for how long.
const DOORS = [[1.6, 1.9], [4.3, 1.55], [6.6, 1.25], [8.5, 1.0], [10.1, 0.82]]
const LAST = 11.4
const REACH = 26 // how far from the frame a jump still lands, in percent of its height

const emit = defineEmits(['begin', 'end'])
const { t } = useI18n()
const { sound, sleep } = useTable()
const state = ref('wait') // wait | drop | caught | lost
const door = ref(200)
const ribs = ref(0)
const level = ref(43)
const missed = ref(false)
const aligned = computed(() => state.value === 'drop' && Math.abs(door.value) < REACH)
let tries = 2
let from = 0
let frame = 0

function start() {
  emit('begin')
  state.value = 'drop'
  sound('boom')
  from = performance.now()
  frame = requestAnimationFrame(tick)
}

function tick(now) {
  const s = (now - from) / 1000
  ribs.value = -(120 * s + 95 * s * s) % 700 + 700
  level.value = 43 - 0.115 * s * s
  const d = DOORS.find(([at, length]) => s >= at && s <= at + length)
  door.value = d ? 150 - ((s - d[0]) / d[1]) * 300 : 200
  if (s > LAST) finish('lose')
  else frame = requestAnimationFrame(tick)
}

function jump() {
  if (state.value !== 'drop') return
  if (Math.abs(door.value) < REACH) { finish('win'); return }
  sound('tick')
  missed.value = true
  tries--
  if (!tries) finish('lose')
}

async function finish(how) {
  cancelAnimationFrame(frame)
  state.value = how === 'win' ? 'caught' : 'lost'
  sound(how === 'win' ? 'win' : 'boom')
  await sleep(800)
  emit('end', how, t(`story.game.fall.${how}`))
}

function onKey(e) {
  if (e.code !== 'Space' || e.repeat || state.value !== 'drop') return
  e.preventDefault()
  jump()
}
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => { cancelAnimationFrame(frame); removeEventListener('keydown', onKey) })
</script>

<style lang="scss" scoped>
.fall { text-align: center; p { margin: 12px 0; font-size: 17px; } }
.cabin { position: relative; height: clamp(260px, 42vh, 380px); overflow: hidden; border-radius: 6px; background: linear-gradient(90deg, #05090c, #18242b 22%, #0c1419 50%, #18242b 78%, #05090c); border: 1px solid var(--line); }
.rib { position: absolute; inset: 0 0 auto; height: 12px; background: linear-gradient(180deg, #33454f, #0a1115); box-shadow: 0 5px 14px rgba(0, 0, 0, 0.7); opacity: 0.8; }
.drop .rib { filter: blur(1.5px); }
.door, .frame { position: absolute; left: 50%; top: 14%; width: min(46%, 220px); height: 72%; margin-left: calc(min(46%, 220px) / -2); }
.door { background: linear-gradient(180deg, #ffe9c6, #ffbe6e 62%, #9a5320 63%, #57280f); box-shadow: 0 0 70px rgba(255, 190, 110, 0.65); i { position: absolute; left: 12%; right: 12%; bottom: 0; height: 26%; background: linear-gradient(180deg, #8f1c24, #4d0c12); clip-path: polygon(28% 0, 72% 0, 100% 100%, 0 100%); } }
.frame { border: 3px solid rgba(233, 238, 240, 0.65); border-radius: 3px; &.ok { border-color: var(--mint); box-shadow: 0 0 30px var(--mint); } }
.floor-no { position: absolute; right: 16px; top: 10px; text-align: right; span { display: block; color: var(--soft); font-size: 15px; } b { font-size: 60px; color: var(--red); } }
.drop .cabin { animation: judder 0.13s infinite; }
@keyframes judder { 25% { transform: translate(1.5px, -1px); } 75% { transform: translate(-1.5px, 1.5px); } }
.lost .cabin { filter: brightness(0.25); } .caught .cabin { box-shadow: 0 0 60px rgba(255, 190, 110, 0.4); }
.jump { min-width: 220px; min-height: 60px; font-size: 22px; }
</style>
