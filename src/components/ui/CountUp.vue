<template><span :class="flash" @animationend="flash = ''">{{ money(shown) }}</span></template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useFormat } from '@/composables/useFormat.js'

const props = defineProps({ value: { type: Number, required: true } })
const { money } = useFormat()
const shown = ref(props.value)
const flash = ref('')
let frame = 0

watch(() => props.value, (to, from) => {
  cancelAnimationFrame(frame)
  const start = shown.value
  if (to < from || matchMedia('(prefers-reduced-motion: reduce)').matches) { shown.value = to; return }
  flash.value = 'up'
  const t0 = performance.now()
  const step = (now) => {
    const k = Math.min(1, (now - t0) / 550)
    shown.value = k === 1 ? to : Math.round(start + (to - start) * (1 - (1 - k) ** 3))
    if (k < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<style scoped>
.up { display: inline-block; animation: up 0.55s; }
@keyframes up { 30% { transform: scale(1.16); } }
</style>
