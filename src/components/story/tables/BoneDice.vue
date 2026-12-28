<template>
  <div class="bone">
    <div class="dice"><DieFace v-for="(d, i) in dice" :key="i" :value="d" :rolling="rolling" /></div>
    <div class="calls">
      <q-btn v-for="k in ['small', 'big']" :key="k" :outline="call !== k" :unelevated="call === k" :color="call === k ? 'primary' : undefined" no-caps :disable="!!call" @click="roll(k)">
        <span><b>{{ $t(`story.game.dice.${k}`) }}</b><small>{{ $t(`story.game.dice.${k}Note`) }}</small></span>
      </q-btn>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import DieFace from '@/components/ui/DieFace.vue'
import { randInt } from '@/engines/rng.js'
import { useTable } from '@/composables/useTable.js'

const emit = defineEmits(['begin', 'end'])
const { t } = useI18n()
const { sound, sleep } = useTable()
const dice = ref([2, 5, 3])
const rolling = ref(false)
const call = ref('')
const throwDice = () => { dice.value = dice.value.map(() => 1 + randInt(6)) }

async function roll(k) {
  call.value = k
  emit('begin')
  rolling.value = true
  for (let i = 0; i < 11; i++) {
    throwDice()
    sound('tick')
    await sleep(70 + i * 14)
  }
  throwDice()
  rolling.value = false
  sound('chip')
  await sleep(600)
  const n = dice.value.reduce((a, b) => a + b, 0)
  const won = (n >= 11) === (k === 'big')
  emit('end', won ? 'win' : 'lose', t(`story.game.dice.${won ? 'win' : 'lose'}`, { n }))
}
</script>

<style lang="scss" scoped>
.dice { --die: clamp(72px, 29cqw, 128px); display: flex; justify-content: center; gap: 8px; margin-bottom: 14px; }
.calls { display: flex; gap: 12px; justify-content: center; .q-btn { flex: 1; max-width: 220px; min-height: 64px; } b, small { display: block; line-height: 1.2; } b { font-size: 20px; } small { font-size: 15px; font-weight: 500; } }
</style>
