<template>
  <section class="matrix">
    <h3>{{ $t('dialog.matrix.title') }}</h3>
    <p>{{ $t('dialog.matrix.about') }}</p>
    <ul><li v-for="n in [1, 2, 3, 0]" :key="n"><i :class="`t${n}`" />{{ $t(`dialog.matrix.t${n}`) }}</li></ul>
    <div class="grid">
      <span v-for="c in CELLS" :key="c.label" :class="`t${c.tier}`">{{ c.label }}</span>
    </div>
  </section>
</template>

<script setup>
import { openingTier } from '@/engines/holdem.js'

const L = { 14: 'A', 13: 'K', 12: 'Q', 11: 'J', 10: 'T' }
const name = (r) => L[r] ?? String(r)
const CELLS = []
for (let a = 14; a >= 2; a--) for (let b = 14; b >= 2; b--) {
  const hi = Math.max(a, b)
  const lo = Math.min(a, b)
  const suited = b < a
  CELLS.push({ label: name(hi) + name(lo) + (hi === lo ? '' : suited ? 's' : 'o'), tier: openingTier(hi, lo, suited) })
}
</script>

<style lang="scss" scoped>
.matrix { margin-top: 26px; }
h3 { font-size: 19px; font-weight: 750; margin: 0 0 4px; line-height: 1.3; }
p { margin: 0 0 10px; max-width: 70ch; }
ul { list-style: none; padding: 0; margin: 0 0 12px; display: flex; flex-wrap: wrap; gap: 4px 18px; li { display: flex; gap: 6px; align-items: center; } i { width: 20px; height: 20px; } }
.grid { display: grid; grid-template-columns: repeat(13, 1fr); gap: 2px; max-width: 640px;
  span { text-align: center; padding: 6px 0; font-weight: 650; font-size: clamp(11px, 2.6vw, 15px); line-height: 1.2; letter-spacing: -0.01em; }
}
.t1 { background: #1c6b4a; color: #fff; }
.t2 { background: #ffb65c; color: #160d02; }
.t3 { background: #7a5a2c; color: #fff; }
.t0 { background: #182b36; color: #a4b6be; }
</style>
