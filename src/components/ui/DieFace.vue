<template><span class="die" :class="{ rolling }" role="img" :aria-label="String(value)" :style="{ backgroundImage: `url(${sheet})`, backgroundPosition: `${(value - 1) * 20}% ${color === 'red' ? 100 : 0}%` }" /></template>

<script setup>
import sheet from '@/assets/art/dice.webp'

defineProps({
  value: { type: Number, required: true },
  color: { type: String, default: 'white' },
  rolling: Boolean,
})
</script>

<style lang="scss" scoped>
.die { display: inline-block; width: var(--die, 96px); aspect-ratio: 1; background-size: 600% 200%; flex: none; filter: drop-shadow(0 9px 7px rgba(0, 0, 0, 0.5)); }
.rolling { animation: tumble 0.34s infinite linear; }
@keyframes tumble { 0% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-34%) rotate(170deg) scale(1.08); } 100% { transform: translateY(0) rotate(360deg); } }
</style>
