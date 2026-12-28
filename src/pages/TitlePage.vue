<template>
  <main class="title felt-cards">
    <SceneView name="city" weather="snow" :title="tm('story.lines')" class="view" />
    <div class="shade" />
    <HubBack float />
    <h1 class="sr">{{ $t('story.title') }}</h1>

    <div class="corner">
      <q-btn-toggle v-model="settings.locale" flat dense no-caps toggle-color="primary" :aria-label="$t('nav.language')" :options="LANGS" />
      <q-btn flat round icon="palette" :aria-label="$t('story.look.open')" @click="lookOpen = !lookOpen"><q-tooltip>{{ $t('story.look.open') }}</q-tooltip></q-btn>
      <q-btn flat round icon="tune" :aria-label="$t('story.menu.settings')"><q-menu anchor="bottom right" self="top right"><StorySettings /></q-menu></q-btn>
    </div>

    <div class="foot">
      <p class="tagline">{{ $t('story.tagline') }}</p>
      <nav>
        <router-link v-if="story.run" :to="{ name: 'story' }" class="item main">
          <b class="display">{{ $t('story.menu.resume') }}</b><span>{{ $t('story.menu.resumeAt', { hero: $t(`story.names.${story.run.hero}`), chapter: $t(`story.chapter.${story.node.ch}`) }) }}</span>
        </router-link>
        <router-link :to="{ name: 'pick' }" class="item" :class="{ main: !story.run }">
          <b class="display">{{ $t('story.menu.begin') }}</b><span>{{ $t('story.menu.beginNote') }}</span>
        </router-link>
        <router-link :to="{ name: 'lobby' }" class="item">
          <b class="display">{{ $t('story.menu.casino') }}</b><span>{{ $t('story.menu.casinoNote') }}</span>
        </router-link>
        <router-link :to="{ name: 'archive' }" class="item">
          <b class="display">{{ $t('story.menu.archive') }}</b><span>{{ $t('story.menu.archiveNote', { e: Object.keys(story.endings).length, c: story.known.length, all: CLUES.length }) }}</span>
        </router-link>
      </nav>
      <p class="adult">{{ $t('story.adult') }}</p>
    </div>
  </main>
</template>

<script setup>
import HubBack from '@/components/HubBack.vue'
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import SceneView, { preloadScene } from '@/components/ui/SceneView.vue'
import StorySettings from '@/components/story/StorySettings.vue'
import { CLUES } from '@/story/graph.js'
import { loadBook } from '@/story/load.js'
import { useStoryStore } from '@/stores/story.js'
import { useSettingsStore } from '@/stores/settings.js'
import { lookOpen } from '@/composables/useLook.js'
import { useAmbient } from '@/composables/useScene.js'

const LANGS = [{ label: 'БГ', value: 'bg' }, { label: 'EN', value: 'en-US' }]
const { tm } = useI18n()
const story = useStoryStore()
const settings = useSettingsStore()
useAmbient(ref('city'))

// While the reader looks at the title, fetch what comes next.
onMounted(() => {
  setTimeout(() => {
    loadBook(settings.locale).catch(() => {})
    if (story.node) preloadScene(story.node.img)
    else ['him', 'her'].forEach(preloadScene)
  }, 1200)
})
</script>

<style lang="scss" scoped>
.title { position: relative; min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }
.view { position: absolute; }
.shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(6, 13, 19, 0.98) 12%, rgba(6, 13, 19, 0.82) 30%, transparent 56%); pointer-events: none; }
.corner { position: absolute; top: 14px; right: 16px; display: flex; gap: 6px; align-items: center; z-index: 1; }
.foot { position: relative; padding: 0 clamp(20px, 5vw, 72px) 26px; }
.tagline { margin: 0 0 22px; max-width: 40ch; font-family: var(--prose); font-size: clamp(18px, 1.6vw, 22px); line-height: 1.45; text-wrap: balance; }
nav { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0 28px; }
.item {
  display: block; padding: 14px 0 16px; color: var(--text); text-decoration: none; border-top: 2px solid rgba(233, 238, 240, 0.35); transition: border-color 0.2s;
  b { display: block; font-size: 34px; margin-bottom: 5px; transition: color 0.2s; }
  span { color: var(--soft); font-size: 16px; line-height: 1.3; }
  &.main { border-color: var(--amber); b { color: var(--amber); } }
  &:hover { border-color: var(--amber); b { color: var(--amber); } }
}
.adult { margin: 12px 0 0; font-size: 14px; color: var(--soft); }
@media (min-width: 1700px) and (min-height: 850px) { .tagline { font-size: 26px; } .item { b { font-size: 44px; } span { font-size: 19px; } } .adult { font-size: 16px; } }
@media (max-width: 699px) {
  .shade { background: linear-gradient(0deg, rgba(6, 13, 19, 0.98) 30%, rgba(6, 13, 19, 0.72) 52%, transparent 68%); }
  nav { grid-template-columns: 1fr; }
  .tagline { margin-bottom: 14px; }
  .item { padding: 10px 0 11px; display: flex; align-items: baseline; justify-content: space-between; gap: 12px; border-top-width: 1px; b { font-size: 28px; margin: 0; } span { font-size: 14px; text-align: right; } }
  .foot { padding-bottom: 16px; }
}
@media (max-height: 520px) and (min-width: 700px) { .tagline { display: none; } }
</style>
