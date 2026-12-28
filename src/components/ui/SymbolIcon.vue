<template><span class="sym" :style="style" aria-hidden="true" /></template>

<script setup>
import { computed } from 'vue'
import symbols from '@/assets/art/symbols.webp'
import things from '@/assets/art/things.webp'

// Rendered objects cut from two sheets: eight slot symbols (4 x 2) and six small things (6 x 1).
const SLOTS = ['rose', 'seven', 'bell', 'sunflower', 'pepper', 'grapes', 'cherry', 'martenitsa']
const THINGS = ['crystal', 'mine', 'ship', 'ball', 'coin']
const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 48 },
})
const style = computed(() => {
  const s = typeof props.size === 'number' || /^\d+$/.test(props.size) ? `${props.size}px` : props.size
  const i = SLOTS.indexOf(props.name)
  if (i >= 0) return { width: s, backgroundImage: `url(${symbols})`, backgroundSize: '400% 200%', backgroundPosition: `${((i % 4) / 3) * 100}% ${i < 4 ? 0 : 100}%` }
  return { width: s, backgroundImage: `url(${things})`, backgroundSize: '600% 100%', backgroundPosition: `${(THINGS.indexOf(props.name) / 5) * 100}% 0` }
})
</script>

<style scoped>
.sym { display: inline-block; aspect-ratio: 1; background-repeat: no-repeat; vertical-align: middle; flex: none; }
</style>
