<template>
  <svg viewBox="130 6 380 72" class="print" role="img" :aria-label="lines.join('. ')">
    <path :id="id" d="M20 26 Q320 74 620 26" fill="none" />
    <text class="main"><textPath :href="`#${id}`" startOffset="50%" text-anchor="middle">{{ lines[0] }}</textPath></text>
    <text v-if="lines[1]" class="sub" dy="22"><textPath :href="`#${id}`" startOffset="50%" text-anchor="middle">{{ lines[1] }}</textPath></text>
  </svg>
</template>

<script setup>
import { useId } from 'vue'

defineProps({ lines: { type: Array, required: true } })
const id = `print-${useId()}`
</script>

<style lang="scss" scoped>
.print { width: min(100%, 420px); display: block; margin: 0 auto; overflow: visible; }
text { font-family: var(--display); fill: rgb(var(--glow)); }
.main { font-size: 32px; font-weight: 800; fill: var(--warm); }
.sub { font-size: 21px; font-weight: 600; fill-opacity: 0.85; }
</style>
