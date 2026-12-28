<template>
  <router-view />
  <LookPanel v-model="lookOpen" />
</template>

<script setup>
import { defineAsyncComponent, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'
import { lookOpen } from '@/composables/useLook.js'

const LookPanel = defineAsyncComponent(() => import('@/components/ui/LookPanel.vue'))
const settings = useSettingsStore()

// Every choice becomes a data attribute; css/looks.scss does the rest.
watch(() => settings.look, (look) => {
  for (const [k, v] of Object.entries(look)) document.documentElement.dataset[k] = v
}, { deep: true, immediate: true })
</script>
