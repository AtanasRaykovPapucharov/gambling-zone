<template>
  <div class="spin">
    <RouletteWheel ref="wheel" class="w" />
    <div class="side">
      <p id="spin-pick">{{ $t('story.game.roulette.pick') }}</p>
      <div class="spots" role="radiogroup" aria-labelledby="spin-pick">
        <button v-for="s in SPOTS" :key="s.id" type="button" role="radio" class="spot" :class="[s.id, { on: pick === s.id, win: landed !== null && s.nums(landed) }]" :aria-checked="pick === s.id" :disabled="busy" @click="put(s.id)">
          {{ s.id === 'zero' ? '0' : $t(`roulette.bets.${s.id}`) }}
          <img v-if="pick === s.id" :src="token" alt="" class="tok">
        </button>
      </div>
      <q-btn unelevated color="primary" class="go" no-caps :label="$t('story.game.roulette.spin')" :disable="!pick || busy" @click="go" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import RouletteWheel from '@/components/game/RouletteWheel.vue'
import token from '@/assets/art/token.webp'
import { colorOf } from '@/engines/roulette.js'
import { randInt } from '@/engines/rng.js'
import { useTable } from '@/composables/useTable.js'

const SPOTS = [
  { id: 'red', nums: (n) => colorOf(n) === 'red' }, { id: 'black', nums: (n) => colorOf(n) === 'black' },
  { id: 'even', nums: (n) => n > 0 && n % 2 === 0 }, { id: 'odd', nums: (n) => n % 2 === 1 },
  { id: 'low', nums: (n) => n > 0 && n < 19 }, { id: 'high', nums: (n) => n > 18 }, { id: 'zero', nums: (n) => n === 0 },
]
const emit = defineEmits(['begin', 'end'])
const { t } = useI18n()
const { sound, isAlive } = useTable()
const wheel = ref(null)
const pick = ref('')
const busy = ref(false)
const landed = ref(null)

function put(id) {
  pick.value = id
  sound('chip')
}

async function go() {
  busy.value = true
  emit('begin')
  const n = randInt(37)
  await wheel.value.spin(n, 6500) // the last spin takes its time, whatever the settings say
  if (!isAlive()) return
  landed.value = n
  const how = n === 0 ? 'zero' : SPOTS.find((s) => s.id === pick.value).nums(n) ? 'win' : 'lose'
  sound(how === 'win' ? 'win' : 'tick')
  emit('end', how, t(`story.game.roulette.${how}`, { n }))
}
</script>

<style lang="scss" scoped>
.spin { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(230px, 1fr); gap: 28px; align-items: center; }
.w { max-width: 460px; margin: 0 auto; }
.side { display: grid; gap: 12px; p { margin: 0; font-weight: 650; font-size: 18px; } }
.spots { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.spot { min-height: 50px; font-weight: 650; font-size: 17px; }
.red:not(.win) { background: #8f1c24; } .black:not(.win) { background: #101417; } .zero { grid-column: 1 / -1; &:not(.win) { background: #0d5a4a; } }
.on { outline: 2px solid var(--amber); outline-offset: -2px; }
.tok { position: absolute; right: 5px; top: 50%; width: 40px; transform: translateY(-50%); filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.6)); animation: land 0.25s ease-in; }
@keyframes land { from { transform: translateY(-120%) scale(1.5); opacity: 0; } }
@container (max-width: 480px) { .spin { grid-template-columns: minmax(0, 1fr); gap: 16px; } .w { max-width: 320px; } .spots { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
