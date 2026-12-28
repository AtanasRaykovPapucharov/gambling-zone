<template>
  <q-dialog v-model="open" :aria-label="$t(`games.${game}.name`)" @hide="done">
    <q-card class="quick">
      <GameThumb :game="game" class="pic" />
      <div class="in">
        <h2 class="display">{{ $t(`games.${game}.name`) }}</h2>
        <p class="goal">{{ $t(`info.${game}.goal`) }}</p>
        <h3>{{ $t('lobby.quick.how') }}</h3>
        <ol><li v-for="i in 3" :key="i">{{ $t(`info.${game}.how[${i - 1}]`) }}</li></ol>
        <div class="acts">
          <q-btn v-close-popup autofocus unelevated color="primary" size="lg" no-caps :label="$t('lobby.quick.play')" />
          <q-btn v-close-popup flat no-caps :label="$t('lobby.quick.more')" @click="$emit('rules')" />
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import GameThumb from '@/components/ui/GameThumb.vue'
import { useSettingsStore } from '@/stores/settings.js'

// The first visit to a game starts with its rules in three lines.
const props = defineProps({ game: { type: String, required: true } })
defineEmits(['rules'])
const settings = useSettingsStore()
const open = ref(false)
onMounted(() => { open.value = !settings.met.includes(props.game) && !settings.seen.includes(props.game) })
function done() { if (!settings.met.includes(props.game)) settings.met = [...settings.met, props.game] }
</script>

<style lang="scss" scoped>
.quick { width: 560px; max-width: 94vw; overflow: hidden auto; border-radius: 12px; }
.pic { width: 100%; height: 190px; mask-image: linear-gradient(180deg, #000 55%, transparent); }
.in { padding: 0 26px 24px; margin-top: -44px; position: relative; }
h2 { font-size: 46px; margin: 0 0 6px; }
h3 { font-size: 17px; font-weight: 700; line-height: 1.3; color: var(--amber); margin: 0 0 4px; }
.goal { font-size: 18px; line-height: 1.42; margin: 0 0 12px; }
ol { margin: 0 0 18px; padding-left: 22px; font-size: 16.5px; line-height: 1.42; li { margin-bottom: 6px; } li::marker { color: var(--amber); font-weight: 700; } }
.acts { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; .q-btn:first-child { min-width: 150px; } }
@media (max-width: 599px) { .pic { height: 140px; } .in { padding: 0 18px 18px; } h2 { font-size: 38px; } .goal { font-size: 17px; } }
</style>
