<template>
  <div class="wheel" role="img" :aria-label="number === null ? undefined : String(number)" :aria-hidden="number === null">
    <img :src="bowl" alt="" width="760" height="760">
    <img ref="rotorEl" :src="rotor" alt="" width="760" height="760" class="rotor">
    <div ref="arm" class="arm"><i ref="ball" /></div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import bowl from '@/assets/art/bowl.webp'
import rotor from '@/assets/art/rotor.webp'
import { WHEEL } from '@/engines/roulette.js'

// Distances from the centre, as parts of the width of the bowl.
const TRACK = 0.385
const POCKET = 0.208
const STEP = 360 / 37

const rotorEl = ref(null)
const arm = ref(null)
const ball = ref(null)
const number = ref(null)
let turn = 14 // where the rotor and the ball stand now, in degrees
let at = turn
let frame = 0

const clamp = (x) => Math.max(0, Math.min(1, x))
const slow = (x) => 1 - (1 - x) ** 3
const soft = (x) => x * x * (3 - 2 * x)
// Falls in with two small jumps over the frets.
const drop = (x) => (x < 0.45 ? (x / 0.45) ** 2 : x < 0.75 ? 1 - 0.22 * (1 - ((x - 0.6) / 0.15) ** 2) : 1 - 0.07 * (1 - ((x - 0.875) / 0.125) ** 2))

function put(r) {
  rotorEl.value.style.transform = `rotate(${turn}deg)`
  arm.value.style.transform = `rotate(${at}deg)`
  ball.value.style.top = `${(0.5 - r) * 100}%`
}

/** Spins the wheel; the ball comes to rest in the pocket of n. */
function spin(n, ms) {
  cancelAnimationFrame(frame)
  number.value = null
  const pocket = WHEEL.indexOf(n) * STEP
  const from = turn % 360
  const start = at % 360
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches
  return new Promise((done) => {
    const finish = () => { number.value = n; done() }
    if (quick) { turn = from + 90; at = turn + pocket; put(POCKET); finish(); return }
    const t0 = performance.now()
    const step = (now) => {
      const k = clamp((now - t0) / ms)
      turn = from + 520 * slow(k)
      const free = start - 360 * 6.4 * slow(clamp(k / 0.96))
      // Once caught, the ball rides with the wheel in the pocket nearest to where it was.
      const home = turn + pocket
      const near = home + 360 * Math.round((free - home) / 360)
      at = free + (near - free) * soft(clamp((k - 0.62) / 0.16))
      put(TRACK + (POCKET - TRACK) * drop(clamp((k - 0.56) / 0.3)))
      if (k < 1) frame = requestAnimationFrame(step)
      else finish()
    }
    frame = requestAnimationFrame(step)
  })
}

onMounted(() => put(POCKET))
onBeforeUnmount(() => cancelAnimationFrame(frame))
defineExpose({ spin })
</script>

<style lang="scss" scoped>
.wheel { position: relative; width: 100%; aspect-ratio: 1; container-type: inline-size; overflow: clip; filter: drop-shadow(0 18px 26px rgba(0, 0, 0, 0.55)); }
img { position: absolute; inset: 0; width: 100%; height: 100%; }
.rotor { inset: 20.7%; width: 58.6%; height: 58.6%; will-change: transform; }
.arm { position: absolute; inset: 0; will-change: transform; }
i { position: absolute; left: 50%; width: 3.3cqw; aspect-ratio: 1; margin: -1.65cqw; border-radius: 50%; background: radial-gradient(circle at 36% 30%, #fff 0 22%, #dfe3e6 48%, #8d969c 88%); box-shadow: 0 0.7cqw 1.2cqw rgba(0, 0, 0, 0.75); }
</style>
