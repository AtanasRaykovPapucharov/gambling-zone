<template><img :src="THUMBS[game]" alt="" width="560" height="420" loading="lazy" decoding="async"></template>

<script>
const files = import.meta.glob('@/assets/thumbs/*.webp', { eager: true, import: 'default', query: '?url' })
const THUMBS = Object.fromEntries(Object.entries(files).map(([p, url]) => [p.split('/').pop().replace('.webp', ''), url]))
</script>

<script setup>
defineProps({ game: { type: String, required: true } })
</script>

<style scoped>img { display: block; width: 100%; height: 100%; object-fit: cover; background: var(--panel); }</style>
