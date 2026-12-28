<template>
  <q-page class="trial">
    <div class="scene-box"><SceneView :name="trial.img" weather="dust" :shake="trial.type === 'fall' && begun" /></div>
    <div v-if="book" class="panel">
      <StoryGame :key="round" :type="trial.type" :title="book[trial.node].game.title" :lead="book[trial.node].game.lead" :go="$t('story.trial.again')" free @begin="begun = true" @done="again" />
    </div>
  </q-page>
</template>

<script setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import SceneView from '@/components/ui/SceneView.vue'
import StoryGame from '@/components/story/StoryGame.vue'
import { TRIALS } from '@/data/trials.js'
import { loadBook } from '@/story/load.js'
import { useSettingsStore } from '@/stores/settings.js'

const settings = useSettingsStore()
const type = useRoute().params.type
const trial = computed(() => TRIALS.find((x) => x.type === type))
const book = shallowRef(null)
const round = ref(0)
const begun = ref(false)
watch(() => settings.locale, async (l) => { book.value = await loadBook(l) }, { immediate: true })

function again() {
  begun.value = false
  round.value++
}
</script>

<style lang="scss" scoped>
.trial { display: grid; place-items: center; padding: 28px 16px 40px; }
.scene-box { position: absolute; inset: 0; opacity: 0.55; }
.panel { position: relative; width: min(100%, 820px); padding: 4px 26px 14px; border-radius: 14px; background: rgba(6, 13, 19, 0.88); border: 1px solid var(--line); box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6); :deep(.story-game) { border: 0; margin: 0; } }
@media (max-width: 599px) { .trial { padding: 12px 8px 20px; } .panel { padding: 0 14px 10px; } }
</style>
