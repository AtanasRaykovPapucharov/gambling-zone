<template>
  <section class="end">
    <p class="line">{{ line }}</p>
    <dl>
      <div><dt>{{ $t('story.end.choices') }}</dt><dd class="display">{{ odds.length }}</dd></div>
      <div><dt>{{ $t('story.end.against') }}</dt><dd class="display">{{ odds.filter((n) => n < 25).length }}</dd></div>
      <div><dt>{{ $t('story.end.avg') }}</dt><dd class="display">{{ Math.round(odds.reduce((a, b) => a + b, 0) / odds.length) }}%</dd></div>
      <div><dt>{{ $t('story.end.clues') }}</dt><dd class="display">{{ story.run.clues.length }}/{{ CLUES.length }}</dd></div>
    </dl>
    <p v-if="rare" class="rare">{{ $t('story.end.rare') }}: <b>{{ rare.text }}</b> ({{ rare.odds }}%)</p>
    <p class="of">{{ $t('story.end.of', { n: Object.keys(story.endings).length }) }}</p>
    <div class="acts">
      <q-btn unelevated color="primary" no-caps size="lg" :to="{ name: 'pick' }" :label="$t('story.end.again')" />
      <q-btn outline no-caps size="lg" :label="$t('story.end.chapter')" @click="$emit('journal')" />
      <q-btn flat no-caps size="lg" :to="{ name: 'archive' }" :label="$t('story.end.archive')" />
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { CLUES } from '@/story/graph.js'
import { useStoryStore } from '@/stores/story.js'

defineProps({ line: { type: String, required: true }, rare: { type: Object, default: null } })
defineEmits(['journal'])
const story = useStoryStore()
const odds = computed(() => story.run.path.map((p) => p.odds).filter((n) => n !== null))
</script>

<style lang="scss" scoped>
.end { border-top: 1px solid var(--line); margin-top: 14px; padding-top: 20px; }
.line { font-family: var(--prose); font-style: italic; font-size: 21px; line-height: 1.45; color: var(--type-em); margin: 0 0 18px; }
dl { display: flex; flex-wrap: wrap; gap: 8px 34px; margin: 0 0 14px; dt { color: var(--soft); } dd { margin: 0; font-size: 38px; } }
.rare { font-size: 17px; line-height: 1.45; margin: 0 0 6px; }
.of { color: var(--type-note); font-size: 17px; margin: 0 0 18px; }
.acts { display: flex; flex-wrap: wrap; gap: 10px; }
@media (max-width: 599px) { .acts .q-btn { flex: 1 1 100%; } dl { gap: 8px 26px; } }
</style>
