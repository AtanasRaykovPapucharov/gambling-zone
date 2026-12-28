<template><span class="chip" :class="{ pale: tier === 4 }" :style="{ backgroundImage: `url(${sheet})`, backgroundPosition: `${tier * 25}% 0` }"><span>{{ short }}</span></span></template>

<script setup>
import { computed } from 'vue'
import sheet from '@/assets/art/chips.webp'

const props = defineProps({ amount: { type: Number, required: true } })
const tier = computed(() => Math.max(0, [5, 25, 100, 500, 1000].findLastIndex((t) => props.amount >= t)))
const short = computed(() => {
  const n = props.amount
  if (n >= 10000) return `${Math.floor(n / 1000)}k`
  if (n >= 1000) return `${Math.floor(n / 100) / 10}k`
  return Math.floor(n * 10) / 10
})
</script>

<style lang="scss" scoped>
.chip {
  --size: var(--chip, 34px);
  width: var(--size); height: var(--size); display: inline-grid; place-items: center; flex: none; background-size: 500% 100%; border-radius: 50%; filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
  span { font-family: var(--display); font-weight: 800; font-size: calc(var(--size) * 0.36); line-height: 1; color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7); }
  &.pale span { color: #1c1003; text-shadow: none; }
}
</style>
