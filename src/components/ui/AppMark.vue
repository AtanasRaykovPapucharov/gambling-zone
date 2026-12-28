<template>
  <svg viewBox="0 0 40 40" :width="size" :height="size" aria-hidden="true">
    <path d="M20 3.5A16.5 16.5 0 1 0 36.5 20" fill="none" stroke="var(--amber)" stroke-width="3.4" stroke-linecap="round" />
    <path d="M20 11a9 9 0 1 0 9 9" fill="none" stroke="#9FF5E4" stroke-width="1.8" stroke-linecap="round" />
    <circle cx="31.7" cy="8.3" r="3.3" fill="#fff" />
  </svg>
</template>

<script setup>
defineProps({ size: { type: [Number, String], default: 34 } })
</script>
