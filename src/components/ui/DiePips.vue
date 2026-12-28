<template>
  <span class="die" role="img" :aria-label="String(value)">
    <i v-for="p in PIPS[value]" :key="p" :style="{ gridArea: AREA[p] }" />
  </span>
</template>

<script setup>
defineProps({
  value: { type: Number, required: true },
})
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }
const AREA = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, `${Math.ceil(n / 3)} / ${((n - 1) % 3) + 1}`]))
</script>

<style lang="scss" scoped>
.die {
  --d: var(--die, 28px);
  width: var(--d);
  height: var(--d);
  padding: calc(var(--d) * 0.13);
  border-radius: calc(var(--d) * 0.14);
  background: linear-gradient(150deg, #fff, #d9d8d2);
  display: inline-grid;
  grid-template: repeat(3, 1fr) / repeat(3, 1fr);
  place-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.45);
  i { width: 72%; aspect-ratio: 1; border-radius: 50%; background: #14181a; }
}
</style>
