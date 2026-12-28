<template>
  <section class="story-game felt-cards" :aria-label="title">
    <h2 class="display">{{ title }}</h2>
    <p class="lead">{{ lead }}</p>
    <component :is="TABLES[type]" @begin="start" @end="end" />
    <div class="after" role="status">
      <template v-if="result">
        <strong>{{ text }}</strong>
        <q-btn ref="go" unelevated color="primary" class="go" no-caps :label="$t('story.game.go')" @click="$emit('done', result)" />
      </template>
      <q-btn v-else-if="!begun" flat no-caps class="chance" :label="$t('story.game.chance')" @click="$emit('done', chance(type))" />
    </div>
  </section>
</template>

<script setup>
import { defineAsyncComponent, nextTick, ref } from 'vue'
import { chance } from '@/story/chance.js'

const TABLES = {
  roulette: defineAsyncComponent(() => import('./tables/LastSpin.vue')),
  dice: defineAsyncComponent(() => import('./tables/BoneDice.vue')),
  blackjack: defineAsyncComponent(() => import('./tables/ThreeHands.vue')),
  holdem: defineAsyncComponent(() => import('./tables/MaskPoker.vue')),
  mines: defineAsyncComponent(() => import('./tables/AlarmFloor.vue')),
  fall: defineAsyncComponent(() => import('./tables/FreeFall.vue')),
  card: defineAsyncComponent(() => import('./tables/LastCard.vue')),
}

defineProps({ type: { type: String, required: true }, title: { type: String, required: true }, lead: { type: String, required: true } })
const emit = defineEmits(['begin', 'done'])
const begun = ref(false)
const result = ref('')
const text = ref('')
const go = ref(null)

function start() {
  begun.value = true
  emit('begin')
}

async function end(how, said) {
  result.value = how
  text.value = said
  await nextTick()
  go.value?.$el.focus({ preventScroll: true })
  go.value?.$el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
</script>

<style lang="scss" scoped>
.story-game { border-top: 1px solid var(--line); margin-top: 8px; padding-top: 20px; }
h2 { font-size: clamp(32px, 3.4vw, 46px); margin: 0 0 6px; color: var(--amber); }
.lead { margin: 0 0 18px; font-size: 17px; line-height: 1.45; color: var(--soft); max-width: 56ch; }
.after { min-height: 60px; margin-top: 16px; display: flex; flex-wrap: wrap; gap: 10px 22px; align-items: center; justify-content: center; strong { font-size: 20px; line-height: 1.3; } }
.chance { color: var(--mint); }
</style>
