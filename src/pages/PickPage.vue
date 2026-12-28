<template>
  <main class="pick">
    <header>
      <q-btn flat round icon="arrow_back" :to="{ name: 'title' }" :aria-label="$t('story.pick.back')" />
      <div><h1 class="display">{{ $t('story.pick.title') }}</h1><p>{{ $t('story.pick.lead') }}</p></div>
    </header>
    <div class="pair">
      <button v-for="h in ['m', 'f']" :key="h" type="button" class="hero" @click="take(h)">
        <img :src="SCENES[h === 'm' ? 'him' : 'her']" alt="">
        <span class="card">
          <strong class="display">{{ $t(`story.pick.${h}.name`) }}</strong>
          <span class="age">{{ $t(`story.pick.${h}.age`) }}</span>
          <span class="text">{{ $t(`story.pick.${h}.text`) }}</span>
          <span class="play">{{ $t('story.pick.play', { name: $t(`story.names.${h}`) }) }}</span>
        </span>
      </button>
    </div>
    <q-dialog v-model="ask">
      <q-card style="max-width: 440px">
        <q-card-section class="text-h6">{{ $t('story.pick.replaceAsk') }}</q-card-section>
        <q-card-section class="q-pt-none">{{ $t('story.pick.replace', { name: $t(`story.names.${story.run?.hero ?? 'm'}`) }) }}</q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat no-caps :label="$t('story.pick.no')" @click="$router.push({ name: 'story' })" />
          <q-btn v-close-popup unelevated color="primary" no-caps :label="$t('story.pick.yes')" @click="begin" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { SCENES } from '@/components/ui/SceneView.vue'
import { useStoryStore } from '@/stores/story.js'
import { useAmbient } from '@/composables/useScene.js'

const story = useStoryStore()
const router = useRouter()
const ask = ref(false)
let chosen = 'm'
useAmbient(ref('city'))

function take(hero) {
  chosen = hero
  if (story.run && !story.finished && story.run.path.length) ask.value = true
  else begin()
}

function begin() {
  story.begin(chosen)
  router.push({ name: 'story' })
}
</script>

<style lang="scss" scoped>
.pick { min-height: 100svh; display: flex; flex-direction: column; background: #020507; }
header { display: flex; gap: 14px; align-items: center; padding: 18px clamp(12px, 3vw, 40px) 16px; }
h1 { font-size: clamp(32px, 4vw, 52px); margin: 0 0 4px; }
p { margin: 0; color: var(--soft); font-size: 17px; line-height: 1.35; }
.pair { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 3px; }
.hero {
  appearance: none; position: relative; overflow: hidden; border: 0; padding: 0; color: var(--text); font: inherit; text-align: left; cursor: pointer; background: #020507; min-height: 420px;
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; transition: transform 1.2s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.5s; filter: brightness(0.86); }
  &:hover img, &:focus-visible img { transform: scale(1.045); filter: brightness(1.12); }
  &:focus-visible { outline-offset: -4px; }
  &:hover .play, &:focus-visible .play { background: var(--amber); color: #160d02; }
}
.card { position: absolute; inset: auto 0 0; display: block; padding: 130px clamp(18px, 3vw, 48px) 30px; background: linear-gradient(0deg, rgba(2, 5, 7, 0.96) 30%, rgba(2, 5, 7, 0.7) 62%, transparent); }
strong { display: block; font-size: clamp(36px, 4.6vw, 64px); }
.age { display: block; color: var(--amber); font-weight: 600; margin: 4px 0 8px; }
.text { display: block; font-family: var(--prose); font-size: 17px; line-height: 1.5; max-width: 46ch; }
.play { display: inline-block; margin-top: 16px; padding: 11px 20px; border-radius: 6px; font-weight: 700; font-size: 17px; background: rgba(var(--accent), 0.16); color: var(--amber); transition: background 0.2s, color 0.2s; }
@media (max-width: 699px) {
  header { padding: 10px 8px; gap: 4px; }
  p { font-size: 15px; }
  .pair { grid-template-columns: 1fr; }
  .hero { min-height: 340px; img { object-position: 50% 38%; } }
  .card { padding: 90px 18px 18px; }
  .text { font-size: 15.5px; line-height: 1.42; }
  .play { margin-top: 10px; padding: 9px 16px; }
}
</style>
