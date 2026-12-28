<template>
  <q-list class="set">
    <q-item v-for="k in ['ambient', 'sound', 'motion']" :key="k" tag="label">
      <q-item-section>
        <q-item-label>{{ $t(`story.set.${k}`) }}</q-item-label>
        <q-item-label v-if="k === 'motion'" caption>{{ $t('story.set.motionNote') }}</q-item-label>
      </q-item-section>
      <q-item-section side><q-toggle v-model="settings[k]" color="primary" :aria-label="$t(`story.set.${k}`)" /></q-item-section>
    </q-item>
    <q-item v-if="reading">
      <q-item-section>{{ $t('story.journal.size') }}</q-item-section>
      <q-item-section side><q-btn-toggle v-model="settings.size" flat dense no-caps color="white" toggle-color="primary" :options="tm('story.journal.sizes').map((label, value) => ({ label: rt(label), value }))" /></q-item-section>
    </q-item>
    <q-item v-if="reading">
      <q-item-section>{{ $t('story.set.language') }}</q-item-section>
      <q-item-section side><q-btn-toggle v-model="settings.locale" flat dense no-caps color="white" toggle-color="primary" :options="[{ label: 'БГ', value: 'bg' }, { label: 'EN', value: 'en-US' }]" /></q-item-section>
    </q-item>
    <q-item v-close-popup clickable @click="lookOpen = true"><q-item-section>{{ $t('story.look.open') }}</q-item-section><q-item-section side><q-icon name="palette" color="primary" /></q-item-section></q-item>
  </q-list>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { lookOpen } from '@/composables/useLook.js'
import { useSettingsStore } from '@/stores/settings.js'

defineProps({ reading: Boolean })
const settings = useSettingsStore()
const { tm, rt } = useI18n()
</script>

<style scoped>.set { min-width: 270px; } .q-item { padding-left: 14px; padding-right: 10px; }</style>
