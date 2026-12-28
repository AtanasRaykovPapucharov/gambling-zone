<template>
  <q-page class="archive">
    <h1 class="display">{{ $t('story.archive.title') }}</h1>
    <section>
      <h2 class="display">{{ $t('story.archive.endings') }} <b>{{ Object.keys(story.endings).length }}/{{ ENDINGS.length }}</b></h2>
      <p>{{ $t('story.archive.endLead') }}</p>
      <ul class="ends">
        <li v-for="e in ENDINGS" :key="e" :class="{ found: story.endings[e] }">
          <img :src="SCENES[NODES[`end_${e}`].img]" alt="" loading="lazy">
          <div>
            <template v-if="story.endings[e]">
              <strong class="display">{{ book?.[`end_${e}`].title }}</strong>
              <span>{{ book?.[`end_${e}`].line }}</span>
              <small>{{ $t('story.archive.reached', story.endings[e], { n: story.endings[e] }) }}</small>
            </template>
            <template v-else><strong class="display">?</strong><span>{{ $t(`story.endings.${e}`) }}</span></template>
          </div>
        </li>
      </ul>
    </section>
    <section>
      <h2 class="display">{{ $t('story.archive.clues') }} <b>{{ story.known.length }}/{{ CLUES.length }}</b></h2>
      <p>{{ $t('story.archive.clueLead') }}</p>
      <dl>
        <div v-for="c in CLUES" :key="c" :class="{ missing: !story.known.includes(c) }">
          <template v-if="story.known.includes(c)"><dt>{{ $t(`story.clue.${c}.t`) }}</dt><dd>{{ $t(`story.clue.${c}.d`) }}</dd></template>
          <dt v-else>{{ $t('story.archive.hidden') }}</dt>
        </div>
      </dl>
    </section>
    <q-btn unelevated color="primary" size="lg" no-caps :to="{ name: story.run ? 'story' : 'pick' }" :label="$t('story.archive.play')" />
  </q-page>
</template>

<script setup>
import { shallowRef, watch } from 'vue'
import { SCENES } from '@/components/ui/SceneView.vue'
import { CLUES, ENDINGS, NODES } from '@/story/graph.js'
import { loadBook } from '@/story/load.js'
import { useStoryStore } from '@/stores/story.js'
import { useSettingsStore } from '@/stores/settings.js'

const story = useStoryStore()
const settings = useSettingsStore()
const book = shallowRef(null)
watch(() => settings.locale, async (l) => { if (Object.keys(story.endings).length) book.value = await loadBook(l) }, { immediate: true })
</script>

<style lang="scss" scoped>
.archive { max-width: 1240px; margin: 0 auto; padding: 36px 24px 48px; }
h1 { font-size: clamp(48px, 7vw, 84px); margin: 0 0 20px; }
h2 { font-size: 38px; margin: 0 0 4px; b { color: var(--mint); margin-left: 6px; } }
section { margin-bottom: 36px; }
p { font-size: 17px; color: var(--soft); margin: 0 0 16px; }
.ends { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 14px;
  li { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: #020507; }
  img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) brightness(0.3) blur(5px); transform: scale(1.06); }
  .found img { filter: none; }
  div { position: absolute; inset: auto 0 0; padding: 60px 16px 14px; background: linear-gradient(0deg, rgba(2, 5, 7, 0.95) 40%, transparent); }
  strong { display: block; font-size: 32px; color: var(--soft); margin-bottom: 4px; }
  .found strong { color: var(--amber); }
  span { display: block; line-height: 1.35; } small { font-size: 14px; color: var(--soft); }
}
dl { margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 0 32px; div { border-top: 1px solid var(--line); padding: 12px 0 16px; } dt { font-weight: 700; font-size: 18px; } dd { margin: 3px 0 0; font-family: var(--prose); font-size: 16px; line-height: 1.5; color: #cfdadd; } .missing dt { font-weight: 400; color: #8d9fa7; } }
@media (max-width: 599px) { .archive { padding: 22px 16px 32px; } }
</style>
