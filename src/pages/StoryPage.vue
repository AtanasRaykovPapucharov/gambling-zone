<template>
  <main v-if="story.run" class="reader" :class="[`size${settings.size}`, { playing: node.game && begun }]">
    <div class="stage" :class="{ wide: !!card }">
      <SceneView :name="image" :weather="WEATHER[node.img]" :shake="node.game?.type === 'fall' && begun" />
    </div>
    <div class="veil" :class="{ off: card }" />

    <header>
      <q-btn flat round icon="arrow_back" :to="{ name: 'title' }" :aria-label="$t('story.hud.menu')"><q-tooltip>{{ $t('story.hud.menu') }}</q-tooltip></q-btn>
      <time class="display">{{ node.time }}</time>
      <span class="ch">{{ $t(`story.chapter.${node.ch}`) }}</span>
      <q-space />
      <span v-if="story.run.flags.reveal" class="dev" :title="$t('story.hud.dev')"><i>{{ $t('story.hud.dev') }}</i><b class="display">{{ story.run.dev }}</b></span>
      <button type="button" class="bond" :aria-label="`${partner}, ${$t('story.hud.trust')} ${story.run.trust}/10`" @click="journal = true">
        <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" /><circle cx="24" cy="24" r="21" class="arc" pathLength="10" :stroke-dasharray="`${story.run.trust} 10`" /></svg>
        <img :src="SCENES[story.run.hero === 'm' ? 'her' : 'him']" alt="" :class="{ dark: story.run.hero === 'f' }">
        <span>{{ partner }}</span>
      </button>
      <q-btn flat round icon="auto_stories" :aria-label="$t('story.hud.journal')" @click="journal = true"><span v-if="fresh" class="dot" /><q-tooltip>{{ $t('story.hud.journal') }}</q-tooltip></q-btn>
      <q-btn flat round :icon="settings.ambient ? 'volume_up' : 'volume_off'" :aria-label="$t(settings.ambient ? 'story.hud.soundOff' : 'story.hud.soundOn')" @click="toggleSound" />
    </header>

    <transition name="card">
      <button v-if="card" type="button" class="chapter" @click="card = ''">
        <span class="no">{{ rt(tm('story.chapter.n')[CHAPTERS.indexOf(card)]) }}</span>
        <strong class="display">{{ $t(`story.chapter.${card}`) }}</strong>
        <span class="go">{{ $t('story.chapter.go') }}</span>
      </button>
    </transition>

    <div v-if="book" v-show="!card" class="prose">
      <article ref="page" :key="step" tabindex="-1">
        <p v-if="echo" class="echo">{{ echo }}</p>
        <ul v-if="notes.length" class="notes" role="status">
          <li v-for="n in notes" :key="n.text" :class="n.kind">
            <button v-if="n.kind === 'clue'" type="button" @click="journal = true">{{ n.text }}</button><template v-else>{{ n.text }}</template>
          </li>
        </ul>
        <h1 v-if="node.ending" class="display ending">{{ page_.title }}</h1>
        <h1 v-else class="sr">{{ $t(`story.chapter.${node.ch}`) }}, {{ node.time }}</h1>
        <p v-for="(line, i) in told" :key="i"><template v-for="(s, j) in line" :key="j"><em v-if="j % 2">{{ s }}</em><template v-else>{{ s }}</template></template></p>
      </article>

      <StoryGame v-if="node.game" :key="`g${step}`" :type="node.game.type" :title="page_.game.title" :lead="page_.game.lead" @begin="begun = true" @done="played" />

      <EndPanel v-else-if="node.ending" :line="page_.line" :rare="rare" @journal="journal = true" />

      <ol v-else class="options-list" :class="{ known: story.run.flags.reveal }">
        <li v-for="c in story.choices" :key="c.id">
          <button type="button" @click="pick(c)">
            <span class="say"><small v-if="c.role">{{ $t('story.hud.byRole', { role: $t(`story.${story.run.hero === 'm' ? 'role' : 'roleF'}.${story.run.role}`) }) }}</small>{{ label(c.id) }}</span>
            <span class="odds display" :title="story.run.flags.reveal ? $t('story.hud.oddsHelp') : undefined" :aria-hidden="!story.run.flags.reveal">{{ story.run.flags.reveal ? $t('story.hud.odds', { n: c.odds }) : `${c.odds}%` }}</span>
          </button>
        </li>
      </ol>
    </div>

    <JournalPanel v-model="journal" />
  </main>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import SceneView, { SCENES, preloadScene } from '@/components/ui/SceneView.vue'
import StoryGame from '@/components/story/StoryGame.vue'
import EndPanel from '@/components/story/EndPanel.vue'
import JournalPanel from '@/components/story/JournalPanel.vue'
import { CHAPTERS, NODES } from '@/story/graph.js'
import { teller } from '@/story/engine.js'
import { loadBook } from '@/story/load.js'
import { useStoryStore } from '@/stores/story.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useAmbient } from '@/composables/useScene.js'
import { play } from '@/utils/sound.js'

const WEATHER = { city: 'snow', street: 'snow', dawn: 'snow', pawn: 'dust', archive: 'dust', tunnel: 'dust', core: 'dust', garden: 'dust' }

const { t, tm, rt } = useI18n()
const router = useRouter()
const story = useStoryStore()
const settings = useSettingsStore()
const book = shallowRef(null)
const page = ref(null)
const journal = ref(false)
const fresh = ref(false) // a clue the reader has not looked at yet
const card = ref('') // the chapter whose title card is up
const echo = ref('')
const notes = ref([])
const begun = ref(false)
let timer = 0
const step = computed(() => `${story.run?.path.length}${story.run?.node}`)
const node = computed(() => story.node)
// The keepsakes belong to the partner, so this scene depends on who is reading.
const image = computed(() => (node.value.img !== 'him' ? node.value.img : story.run.hero === 'm' ? 'her' : 'him'))
const partner = computed(() => t(`story.names.${story.run.hero === 'm' ? 'f' : 'm'}`))
const page_ = computed(() => book.value[node.value.id])
const ctx = computed(() => teller(story.run, { m: t('story.names.m'), f: t('story.names.f') }))
const told = computed(() => page_.value.p(ctx.value).filter(Boolean).map((p) => p.replace(/(\d)-(?=\p{L})/gu, '$1\u2060-\u2060').split('*')))
const rare = computed(() => {
  const least = story.run.path.filter((p) => p.odds !== null).sort((a, b) => a.odds - b.odds)[0]
  return least ? { odds: least.odds, text: say(least.node, least.choice) } : null
})

function say(id, choice) {
  const c = book.value[id].c[choice]
  return typeof c === 'function' ? c(ctx.value) : c
}
const label = (choice) => say(node.value.id, choice)

useAmbient(computed(() => (story.run ? node.value.img : 'city')))
if (!story.run) router.replace({ name: 'pick' })
else if (!story.run.path.length) openChapter('gate')

watch(() => settings.locale, async (locale) => {
  echo.value = ''
  notes.value = []
  book.value = await loadBook(locale)
  ahead()
}, { immediate: true })
watch(journal, (open) => { if (open) fresh.value = false })
watch(step, (_, old) => { if (old) { begun.value = false; ahead() } })

function openChapter(ch) {
  clearTimeout(timer)
  card.value = ch
  timer = setTimeout(() => { card.value = '' }, 4200)
}

/** Compares the run before and after a step, and tells the reader what changed. */
async function turn(act, said) {
  const was = story.run
  act()
  if (!story.run) return
  const out = []
  const now = story.run
  if (now.trust !== was.trust) out.push({ kind: now.trust > was.trust ? 'up' : 'down', text: t(`story.hud.${now.trust > was.trust ? 'up' : 'down'}`, { name: partner.value }) })
  if (now.dev > was.dev && now.flags.reveal) out.push({ kind: 'dev', text: t('story.hud.strange') })
  for (const c of now.clues.filter((x) => !was.clues.includes(x))) { out.push({ kind: 'clue', text: t('story.hud.clue', { name: t(`story.clue.${c}.t`) }) }); fresh.value = true }
  notes.value = out
  echo.value = said
  if (NODES[now.node].ch !== NODES[was.node].ch) openChapter(NODES[now.node].ch)
  if (settings.sound) play('page')
  window.scrollTo(0, 0)
  await nextTick()
  page.value?.focus({ preventScroll: true })
}

const pick = (c) => turn(() => story.choose(c.id), label(c.id))
const played = (result) => turn(() => story.finishGame(result), '')

// Going back to a chapter from the notebook also starts with its title card.
watch(() => story.run?.path.length, (n, old) => {
  if (story.run && n < old) { echo.value = ''; notes.value = []; window.scrollTo(0, 0); openChapter(node.value.ch) }
})

/** Fetches the pictures that may come next. */
function ahead() {
  if (!story.run) return
  const { choices, game } = NODES[story.run.node]
  const next = [...(choices ?? []).map((c) => c.to), typeof game?.to === 'string' ? game.to : null].filter(Boolean)
  new Set(next.map((id) => NODES[id].img)).forEach((name) => preloadScene(name === 'him' && story.run.hero === 'm' ? 'her' : name))
}

function toggleSound() {
  const on = !settings.ambient
  settings.ambient = on
  settings.sound = on
}

// Number keys pick the choices from top to bottom.
function onKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !book.value || document.querySelector('.q-dialog, .q-menu')) return
  if (card.value) { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); card.value = '' } return }
  const c = !node.value.game && !node.value.ending && story.choices[Number(e.key) - 1]
  if (c) pick(c)
}
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => { clearTimeout(timer); removeEventListener('keydown', onKey) })
</script>

<style lang="scss" scoped>
.reader { min-height: 100vh; min-height: 100svh; --bar: 56px; }
.stage { position: fixed; inset: var(--bar) 0 28px; overflow: hidden; transition: right 0.9s cubic-bezier(0.3, 0, 0.1, 1); right: 26vw;
  mask-image: linear-gradient(90deg, #000 58%, transparent); &.wide { right: 0; mask-image: none; }
}
.veil { position: fixed; inset: 0; pointer-events: none; background: linear-gradient(270deg, rgba(6, 13, 19, 0.94) 44%, rgba(6, 13, 19, 0.55) 54%, transparent 66%); transition: opacity 0.6s; &.off { opacity: 0; } }
header { position: fixed; inset: 0 0 auto; z-index: 5; height: var(--bar); display: flex; align-items: center; gap: 6px; padding: 0 14px 0 8px; background: #000; }
time { font-size: 30px; color: var(--amber); margin-left: 6px; }
.ch { margin-left: 8px; color: var(--soft); font-size: 17px; }
.dev { display: flex; align-items: center; gap: 8px; margin-right: 12px; color: var(--mint); i { font-style: normal; font-size: 15px; } b { font-size: 28px; } }
.bond { appearance: none; border: 0; background: none; color: var(--text); font: inherit; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 9px; padding: 4px 8px 4px 4px; position: relative; border-radius: 30px;
  &:hover { background: rgba(233, 238, 240, 0.09); }
  svg { width: 44px; height: 44px; transform: rotate(-90deg); fill: none; stroke: rgba(233, 238, 240, 0.2); stroke-width: 3; }
  .arc { stroke: var(--amber); transition: stroke-dasharray 0.8s; }
  img { position: absolute; left: 10px; top: 10px; width: 32px; height: 32px; border-radius: 50%; object-fit: cover; object-position: 30% 26%; &.dark { filter: brightness(1.7); } }
}
.dot { position: absolute; top: 7px; right: 7px; width: 9px; height: 9px; border-radius: 50%; background: var(--mint); }

.chapter { appearance: none; border: 0; position: fixed; inset: var(--bar) 0 28px; width: 100%; z-index: 4; color: var(--text); font: inherit; cursor: pointer; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-end; text-align: left; padding: 0 clamp(22px, 6vw, 90px) clamp(40px, 9vh, 90px); background: linear-gradient(0deg, rgba(2, 5, 8, 0.88), transparent 62%);
  .no { font-family: var(--prose); font-size: clamp(18px, 2vw, 26px); font-style: italic; }
  strong { font-size: clamp(72px, 15vw, 210px); margin: 2px 0 14px -4px; animation: rise 1.6s cubic-bezier(0.1, 0.7, 0.1, 1); }
  .go { color: var(--amber); font-weight: 650; font-size: 17px; }
}
@keyframes rise { from { transform: scale(1.09); opacity: 0; } }
.card-leave-active { transition: opacity 0.6s; }
.card-leave-to { opacity: 0; }

.prose { position: relative; isolation: isolate; width: min(47vw, 720px); margin-left: auto; padding: calc(var(--bar) + 8vh) clamp(24px, 4vw, 64px) 70px 24px; min-height: 100svh; display: flex; flex-direction: column; justify-content: center; }
.playing .prose { width: min(54vw, 860px); }
article { outline: none; font-family: var(--prose); font-size: var(--read); line-height: 1.62; animation: in 0.55s ease-out; hanging-punctuation: first; hyphens: auto;
  p { margin: 0 0 0.85em; max-width: 36em; }
  em { color: #ffd9a6; }
}
.size0 { --read: 17px; } .size1 { --read: 19px; } .size2 { --read: 22px; }
@keyframes in { from { opacity: 0; transform: translateY(10px); } }
.ending { font-size: clamp(56px, 7vw, 100px); color: var(--amber); margin: 0 0 18px -3px; hyphens: none; }
.echo { color: var(--amber); font-style: italic; }
.notes { list-style: none; margin: 0 0 1em; padding: 0; font-family: 'Sofia Sans Variable', sans-serif; font-size: 16px; line-height: 1.4; color: var(--soft);
  li { padding-left: 16px; position: relative; &::before { content: ''; position: absolute; left: 0; top: 7px; width: 7px; height: 7px; border-radius: 50%; background: currentColor; } }
  .up { color: var(--amber); } .down { color: #ff8f85; } .dev, .clue { color: var(--mint); }
  button { appearance: none; border: 0; background: none; padding: 3px 0; font: inherit; color: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; text-align: left; }
}
.options-list { list-style: none; margin: 10px 0 0; padding: 0;
  li { border-top: 1px solid var(--line); &:last-child { border-bottom: 1px solid var(--line); } }
  button { appearance: none; border: 0; background: linear-gradient(90deg, rgba(255, 182, 92, 0.16), transparent) no-repeat 0 0 / 0 100%; color: var(--text); font: inherit; cursor: pointer; text-align: left; width: 100%; min-height: 60px; padding: 13px 6px 13px 14px; display: flex; align-items: center; gap: 18px; position: relative; font-size: calc(var(--read) - 0.5px); line-height: 1.35; font-weight: 550; transition: background-size 0.25s, padding 0.2s;
    &::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--amber); transform: scaleY(0); transition: transform 0.2s; }
    &:hover, &:focus-visible { background-size: 100% 100%; padding-left: 20px; &::before { transform: none; } }
  }
  small { display: block; color: var(--mint); font-size: 14.5px; font-weight: 500; margin-bottom: 1px; }
  .say { flex: 1; }
  .odds { flex: none; font-size: 21px; color: rgba(159, 245, 228, 0.34); font-weight: 600; }
  &.known .odds { color: var(--mint); font-size: 24px; }
}

@media (min-width: 1700px) and (min-height: 850px) { .size0 { --read: 19px; } .size1 { --read: 22px; } .size2 { --read: 25px; } .prose { width: min(47vw, 880px); } }
@media (max-width: 899px) {
  .reader { --bar: 52px; }
  .stage { inset: var(--bar) 0 auto; height: 50svh; mask-image: linear-gradient(180deg, #000 62%, transparent); &.wide { height: auto; bottom: 0; mask-image: none; } }
  .veil { display: none; }
  header { padding: 0 4px 0 0; gap: 0; }
  time { font-size: 26px; margin-left: 2px; }
  .ch, .bond span, .dev i { display: none; }
  .dev { margin-right: 4px; b { font-size: 24px; } }
  .chapter { inset: var(--bar) 0 0; }
  .prose, .playing .prose { width: 100%; max-width: 680px; margin: 0 auto; padding: calc(var(--bar) + 33svh) 20px 34px; min-height: 100svh; justify-content: flex-start;
    &::before { content: ''; position: absolute; z-index: -1; left: 0; right: 0; bottom: 0; top: calc(var(--bar) + 17svh); background: linear-gradient(180deg, transparent, rgba(6, 13, 19, 0.84) 15svh, var(--night) 27svh); }
  }
  .size0 { --read: 16px; } .size1 { --read: 18px; } .size2 { --read: 21px; }
  article { line-height: 1.56; }
}
@media (min-width: 680px) and (max-width: 899px) { .prose::before { left: -50vw; right: -50vw; } .reader { overflow-x: clip; } }
@media (max-width: 899px) and (max-height: 480px) { .stage { height: 100svh; } .prose, .playing .prose { padding-top: calc(var(--bar) + 20svh); } }
</style>
