<template>
  <q-dialog v-model="open" position="right" full-height :maximized="$q.screen.lt.sm" :aria-label="$t('story.journal.title')">
    <q-card v-if="story.run" class="journal">
      <div class="head"><h2 class="display">{{ $t('story.journal.title') }}</h2><q-btn v-close-popup flat round icon="close" :aria-label="$t('story.journal.close')" /></div>
      <div class="body">
        <section class="who">
          <div><span>{{ $t('story.journal.you') }}</span><b class="display">{{ $t(`story.names.${story.run.hero}`) }}</b><i>{{ $t(`story.${story.run.hero === 'm' ? 'role' : 'roleF'}.${story.run.role ?? 'none'}`) }}</i></div>
          <div><span>{{ $t('story.journal.partner') }}</span><b class="display">{{ partner }}</b></div>
        </section>
        <section class="meters">
          <div><h3>{{ $t('story.hud.trust') }} <b>{{ story.run.trust }}/10</b></h3><div class="track"><i :style="{ width: `${story.run.trust * 10}%` }" /></div><p>{{ $t('story.journal.trust', { name: partner }) }}</p></div>
          <div v-if="story.run.flags.reveal" class="mint"><h3>{{ $t('story.hud.dev') }} <b>{{ story.run.dev }}/10</b></h3><div class="track"><i :style="{ width: `${story.run.dev * 10}%` }" /></div><p>{{ $t('story.journal.dev') }}</p></div>
        </section>
        <section>
          <h3 class="big display">{{ $t('story.journal.clues') }}</h3>
          <p v-if="!story.run.clues.length" class="muted">{{ $t('story.journal.none') }}</p>
          <dl><template v-for="c in [...story.run.clues].reverse()" :key="c"><dt>{{ $t(`story.clue.${c}.t`) }}</dt><dd>{{ $t(`story.clue.${c}.d`) }}</dd></template></dl>
        </section>
        <section v-if="night.length">
          <h3 class="big display">{{ $t('story.journal.path') }}</h3>
          <div v-for="g in night" :key="g.ch" class="leg">
            <h4>{{ $t(`story.chapter.${g.ch}`) }}</h4>
            <ol><li v-for="(s, i) in g.steps" :key="i" :class="{ bold: s.odds !== null && s.odds < 25, game: s.odds === null }"><time>{{ s.time }}</time><span>{{ s.text }}</span><b v-if="s.odds !== null && story.run.flags.reveal" class="display">{{ s.odds }}%</b></li></ol>
          </div>
        </section>
        <section>
          <h3 class="big display">{{ $t('story.journal.chapters') }}</h3>
          <ul>
            <li v-for="ch in Object.keys(story.run.saves)" :key="ch">
              <span>{{ $t(`story.chapter.${ch}`) }}</span>
              <template v-if="ask === ch"><q-btn unelevated dense color="primary" no-caps :label="$t('story.journal.again')" @click="back(ch)" /><q-btn flat dense no-caps :label="$t('story.journal.cancel')" @click="ask = ''" /></template>
              <q-btn v-else outline dense no-caps :label="$t('story.journal.again')" :aria-label="`${$t('story.journal.again')}: ${$t(`story.chapter.${ch}`)}`" @click="ask = ch" />
            </li>
          </ul>
          <p v-if="ask" class="muted" role="status">{{ $t('story.journal.againAsk') }}</p>
        </section>
        <section>
          <h3 class="big display">{{ $t('story.journal.settings') }}</h3>
          <StorySettings reading class="flush" />
        </section>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import StorySettings from './StorySettings.vue'
import { CHAPTERS, NODES } from '@/story/graph.js'
import { useStoryStore } from '@/stores/story.js'

const props = defineProps({ say: { type: Function, required: true } }) // (node, choice) -> the words of a choice
const open = defineModel({ type: Boolean })
const story = useStoryStore()
const { t } = useI18n()
const ask = ref('')
const partner = computed(() => t(`story.names.${story.run.hero === 'm' ? 'f' : 'm'}`))
watch(open, () => { ask.value = '' })

// The night so far, chapter by chapter: what was chosen, and how the games ended.
const night = computed(() => (!open.value ? [] : CHAPTERS.map((ch) => ({
  ch,
  steps: story.run.path.filter((p) => NODES[p.node].ch === ch).map((p) => ({
    odds: p.odds, time: NODES[p.node].time,
    text: p.odds !== null ? props.say(p.node, p.choice) : `${t(`story.trial.name.${NODES[p.node].game.type}`)}: ${t(`story.journal.res.${p.choice}`)}`,
  })),
})).filter((g) => g.steps.length)))

function back(ch) {
  open.value = false
  story.rewind(ch)
}
</script>

<style lang="scss" scoped>
.journal { width: 460px; max-width: 100vw; display: flex; flex-direction: column; border-radius: 0 !important; border-width: 0 0 0 1px !important; }
.head { display: flex; align-items: center; justify-content: space-between; padding: 14px 12px 10px 24px; border-bottom: 1px solid var(--line); }
h2 { font-size: 36px; margin: 0; }
.body { overflow: auto; padding: 4px 24px 30px; flex: 1; }
section { padding: 16px 0 4px; }
.who { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; span { color: var(--soft); } b { display: block; font-size: 32px; margin: 2px 0; } i { font-style: normal; color: var(--amber); } }
h3 { font-size: 17px; font-weight: 650; line-height: 1.3; margin: 0 0 6px; display: flex; justify-content: space-between; &.big { font-size: 27px; font-weight: 800; margin-bottom: 8px; } }
.meters { display: grid; gap: 14px; p { margin: 6px 0 0; color: var(--soft); line-height: 1.4; } }
.track { height: 5px; background: rgba(233, 238, 240, 0.14); i { display: block; height: 100%; background: var(--amber); transition: width 0.6s; } }
.mint { b { color: var(--mint); } .track i { background: var(--mint); } }
dl { margin: 0; } dt { font-weight: 700; font-size: 17px; line-height: 1.3; } dd { margin: 2px 0 14px; font-family: var(--prose); font-size: 16px; line-height: 1.5; color: #cfdadd; }
ul { list-style: none; margin: 0; padding: 0; li { display: flex; align-items: center; gap: 6px; min-height: 48px; border-top: 1px solid var(--line); span { flex: 1; font-size: 17px; font-weight: 600; } .q-btn { padding: 4px 10px; } } }
.leg { margin-bottom: 14px; h4 { margin: 0 0 4px; font-size: 16px; font-weight: 700; line-height: 1.3; color: var(--amber); } ol { list-style: none; margin: 0; padding: 0; } li { display: flex; gap: 12px; padding: 5px 0 5px 12px; border-left: 2px solid var(--line); line-height: 1.38; } time { color: var(--soft); font-size: 14.5px; flex: none; width: 38px; padding-top: 1px; } span { flex: 1; } b { color: var(--soft); font-size: 18px; } .bold { border-color: var(--mint); b { color: var(--mint); } } .game { font-style: italic; } }
.flush { margin: 0 -14px; }
</style>
