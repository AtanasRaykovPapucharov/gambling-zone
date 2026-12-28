<template>
  <main v-if="story.run" class="reader" :class="[`size${settings.size}`, `at-${settings.look.side}`, `is-${settings.look.paper}`, { playing: node.game && begun }]">
    <div class="stage" :class="{ wide: !!card }">
      <SceneView :name="image" :weather="WEATHER[node.img]" :shake="node.game?.type === 'fall' && begun" />
    </div>
    <div class="veil" :class="{ off: card }" />

    <header>
      <q-btn flat round icon="arrow_back" :to="{ name: 'title' }" :aria-label="$t('story.hud.menu')"><q-tooltip>{{ $t('story.hud.menu') }}</q-tooltip></q-btn>
      <time class="display">{{ node.time }}</time>
      <span class="ch">{{ $t(`story.chapter.${node.ch}`) }}<span class="steps" aria-hidden="true"><i v-for="c in CHAPTERS" :key="c" :class="{ past: CHAPTERS.indexOf(c) <= CHAPTERS.indexOf(node.ch) }" /></span></span>
      <q-space />
      <span v-if="story.run.flags.reveal" class="dev"><small>{{ $t('story.hud.dev') }}</small><b class="display">{{ story.run.dev }}<i>/10</i></b><q-tooltip>{{ $t('story.journal.dev') }}</q-tooltip></span>
      <span class="you"><img :src="SCENES[mine === 'm' ? 'him' : 'her']" alt="" :class="{ dark: mine === 'm' }"><span><small>{{ $t('story.hud.you') }}</small><b>{{ me }}</b></span></span>
      <button :key="story.run.trust" type="button" class="bond" :class="moved" :aria-label="`${$t('story.hud.trusts', { name: partner })} ${$t('story.hud.outOf', { n: story.run.trust })}`" @click="journal = true">
        <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" /><circle cx="24" cy="24" r="21" class="arc" pathLength="10" :stroke-dasharray="`${story.run.trust} 10`" /><text x="24" y="31">{{ story.run.trust }}</text></svg>
        <span class="gt-sm"><small>{{ $t('story.hud.trusts', { name: partner }) }}</small><b>{{ $t('story.hud.outOf', { n: story.run.trust }) }}</b></span><b class="lt-md">{{ partner }}</b>
        <q-tooltip>{{ $t('story.journal.trust', { name: partner }) }}</q-tooltip>
      </button>
      <q-btn flat round icon="auto_stories" :aria-label="$t('story.hud.journal')" @click="journal = true"><span v-if="fresh" class="dot" /><q-tooltip>{{ $t('story.hud.journal') }}</q-tooltip></q-btn>
      <q-btn flat round icon="palette" :aria-label="$t('story.look.open')" @click="lookOpen = !lookOpen"><q-tooltip>{{ $t('story.look.open') }}</q-tooltip></q-btn>
      <q-btn v-if="$q.screen.gt.xs" flat round :icon="settings.ambient ? 'volume_up' : 'volume_off'" :aria-label="$t(settings.ambient ? 'story.hud.soundOff' : 'story.hud.soundOn')" @click="toggleSound" />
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
        <p v-for="(line, i) in told.slice(0, shown)" :key="i" :class="{ opening: i === 0 && opening }"><template v-for="(s, j) in line" :key="j"><em v-if="j % 2">{{ s }}</em><template v-else>{{ s }}</template></template></p>
      </article>

      <div v-if="tip && (tip !== 'start' || whole)" class="tip" role="note"><q-icon name="lightbulb" size="22px" /><span>{{ $t(`story.tip.${tip}`, { hero: me, partner, role }) }}</span><q-btn flat dense no-caps :label="$t('story.tip.ok')" @click="settings.tips = [...settings.tips, tip]" /></div>

      <button v-if="!whole" type="button" class="more" @click="more">{{ $t('story.hud.more') }}<q-icon name="expand_more" size="26px" /></button>

      <StoryGame v-else-if="node.game" :key="`g${step}`" :type="node.game.type" :title="page_.game.title" :lead="page_.game.lead" @begin="begun = true" @done="played" />

      <EndPanel v-else-if="node.ending" :line="page_.line" :rare="rare" @journal="journal = true" />

      <ol v-else class="options-list" :class="{ known: story.run.flags.reveal, chosen: picked }">
        <li v-for="c in story.choices" :key="c.id">
          <button type="button" :class="{ picked: picked === c.id }" @click="pick(c)">
            <span class="say"><small v-if="c.role">{{ $t('story.hud.byRole', { role: role }) }}</small>{{ label(c.id) }}</span>
            <span class="odds display" :title="story.run.flags.reveal ? $t('story.hud.oddsHelp') : undefined" :aria-hidden="!story.run.flags.reveal">{{ story.run.flags.reveal ? $t('story.hud.odds', { n: c.odds }) : `${c.odds}%` }}</span>
          </button>
        </li>
      </ol>
    </div>

    <JournalPanel v-model="journal" :say="say" />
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
import { lookOpen } from '@/composables/useLook.js'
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
const mine = computed(() => story.run.hero)
const me = computed(() => t(`story.names.${mine.value}`))
const partner = computed(() => t(`story.names.${mine.value === 'm' ? 'f' : 'm'}`))
const role = computed(() => t(`story.${mine.value === 'm' ? 'role' : 'roleF'}.${story.run.role ?? 'none'}`))
const page_ = computed(() => book.value[node.value.id])
const ctx = computed(() => teller(story.run, { m: t('story.names.m'), f: t('story.names.f') }))
const told = computed(() => page_.value.p(ctx.value).filter(Boolean).map((p) => p.replace(/(\d)-(?=\p{L})/gu, '$1\u2060-\u2060').split('*')))
// The text comes in parts of a few paragraphs, so that the scene stays in view and nothing is a wall of words.
const PART = 480
const parts = computed(() => {
  const ends = []
  let size = 0
  told.value.forEach((line, i) => {
    size += line.join('').length
    if (size >= PART) { ends.push(i + 1); size = 0 }
  })
  const n = told.value.length
  if (size && size < PART * 0.45 && ends.length) ends[ends.length - 1] = n // no lonely last line
  else if (ends.at(-1) !== n) ends.push(n)
  return ends
})
const shown = ref(99)
const whole = computed(() => shown.value >= told.value.length)
const opening = computed(() => node.value.id === story.run.saves[node.value.ch]?.node && !echo.value.startsWith('–'))
const picked = ref('')
const moved = ref('') // the trust ring reacts for a moment

function deal() { shown.value = settings.look.pace === 'beats' ? parts.value[0] : told.value.length }

async function more() {
  if (whole.value) return
  const from = shown.value
  shown.value = parts.value.find((n) => n > from) ?? told.value.length
  await nextTick()
  const line = page.value?.querySelectorAll('p:not(.echo)')[from]
  if (!line) return
  const gap = line.getBoundingClientRect().top - innerHeight * (innerWidth < 900 ? 0.32 : 0.42)
  // With the last part come the answers: bring them into view too, but never push the new lines off the top.
  const end = whole.value ? page.value.parentElement.getBoundingClientRect().bottom - innerHeight - 40 : 0
  const by = Math.min(Math.max(gap, end), line.getBoundingClientRect().top - 84)
  if (by > 0) window.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

/** One hint at a time, each shown until it has been read. */
const tip = computed(() => {
  const run = story.run
  const due = [['start', !run.path.length], ['role', !!run.role && node.value.id === 'open'], ['trust', run.trust !== 3], ['journal', run.clues.length > 1], ['odds', !!run.flags.reveal && node.value.id !== 'vision']]
  return due.find(([id, now]) => now && !settings.tips.includes(id))?.[0] ?? ''
})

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
  const first = !book.value
  book.value = await loadBook(locale)
  if (first) deal()
  else shown.value = told.value.length
  ahead()
}, { immediate: true })
watch(journal, (open) => { if (open) fresh.value = false })
watch(step, (_, old) => { if (old && book.value) { begun.value = false; deal(); ahead() } })
watch(() => settings.look.pace, (pace) => { if (pace === 'all' && book.value) shown.value = told.value.length })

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
  moved.value = now.trust > was.trust ? 'rise' : now.trust < was.trust ? 'sink' : ''
  echo.value = said
  if (NODES[now.node].ch !== NODES[was.node].ch) openChapter(NODES[now.node].ch)
  if (settings.sound) play('page')
  window.scrollTo(0, 0)
  await nextTick()
  page.value?.focus({ preventScroll: true })
}

async function pick(c) {
  if (picked.value) return
  picked.value = c.id
  const said = label(c.id)
  if (settings.sound) play('chip')
  // The other answers fade first, so it is clear what was chosen.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise((done) => { setTimeout(done, 420) })
  picked.value = ''
  if (story.run) turn(() => story.choose(c.id), said)
}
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
  if (!whole.value) { if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && !e.target.closest?.('button, a')) { e.preventDefault(); more() } return }
  const c = !node.value.game && !node.value.ending && story.choices[Number(e.key) - 1]
  if (c) pick(c)
}
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => { clearTimeout(timer); removeEventListener('keydown', onKey) })
</script>

<style lang="scss" scoped>
.reader { min-height: 100vh; min-height: 100svh; --bar: 58px; }
.stage { position: fixed; inset: var(--bar) 0 28px; overflow: hidden; transition: right 0.9s cubic-bezier(0.3, 0, 0.1, 1), left 0.9s cubic-bezier(0.3, 0, 0.1, 1); }
.at-right .stage:not(.wide) { right: 26vw; mask-image: linear-gradient(90deg, #000 58%, transparent); }
.at-left .stage:not(.wide) { left: 26vw; mask-image: linear-gradient(270deg, #000 58%, transparent); }
.veil { position: fixed; inset: 0; pointer-events: none; transition: opacity 0.6s; &.off { opacity: 0; } }
.at-right .veil { background: linear-gradient(270deg, rgba(var(--page), 0.95) 44%, rgba(var(--page), 0.55) 54%, transparent 66%); }
.at-left .veil { background: linear-gradient(90deg, rgba(var(--page), 0.95) 44%, rgba(var(--page), 0.55) 54%, transparent 66%); }

header { position: fixed; inset: 0 0 auto; z-index: 5; height: var(--bar); display: flex; align-items: center; gap: 6px; padding: 0 10px 0 6px; background: #000; color: var(--text); }
time { font-size: 30px; color: var(--amber); margin-left: 4px; }
.ch { margin-left: 8px; color: var(--soft); font-size: 17px; line-height: 1.1; }
.steps { display: flex; gap: 3px; margin-top: 5px; i { width: 16px; height: 3px; background: rgba(233, 238, 240, 0.2); &.past { background: var(--amber); } } }
small { display: block; color: var(--soft); font-size: 13px; line-height: 1.15; }
header b { display: block; font-weight: 700; font-size: 17px; line-height: 1.15; }
.dev { margin-right: 16px; b { color: var(--mint); font-size: 24px; line-height: 0.9; } i { font-style: normal; font-size: 0.6em; opacity: 0.7; } }
.you { display: flex; align-items: center; gap: 9px; margin-right: 14px; img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; object-position: 30% 26%; border: 2px solid var(--amber); &.dark { filter: brightness(1.7); } } }
.bond { appearance: none; border: 0; border-left: 1px solid var(--line); background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; display: flex; align-items: center; gap: 9px; padding: 4px 10px 4px 14px; position: relative;
  &:hover b { color: var(--amber); }
  svg { width: 42px; height: 42px; fill: none; stroke: rgba(233, 238, 240, 0.2); stroke-width: 4; }
  circle { transform: rotate(-90deg); transform-origin: 50%; }
  .arc { stroke: var(--amber); }
  text { fill: var(--text); stroke: none; font-family: var(--display); font-weight: 800; font-size: 22px; text-anchor: middle; }
  &.rise svg { animation: beat 0.9s 2; } &.sink svg { animation: shiver 0.5s 2; .arc { stroke: var(--red); } }
}
@keyframes beat { 35% { transform: scale(1.28); filter: drop-shadow(0 0 10px var(--amber)); } }
@keyframes shiver { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.dot { position: absolute; top: 7px; right: 7px; width: 9px; height: 9px; border-radius: 50%; background: var(--mint); }

.chapter { appearance: none; border: 0; position: fixed; inset: var(--bar) 0 28px; width: 100%; z-index: 4; color: var(--text); font: inherit; cursor: pointer; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-end; text-align: left; padding: 0 clamp(22px, 6vw, 90px) clamp(40px, 9vh, 90px); background: linear-gradient(0deg, rgba(2, 5, 8, 0.88), transparent 62%);
  .no { font-family: var(--prose); font-size: clamp(18px, 2vw, 26px); font-style: italic; }
  strong { font-size: clamp(72px, 15vw, 210px); margin: 2px 0 14px -4px; animation: rise 1.6s cubic-bezier(0.1, 0.7, 0.1, 1); }
  .go { color: var(--amber); font-weight: 650; font-size: 17px; }
}
@keyframes rise { from { transform: scale(1.09); opacity: 0; } }
.card-leave-active { transition: opacity 0.6s; }
.card-leave-to { opacity: 0; }

.prose { position: relative; isolation: isolate; width: min(47vw, 720px); padding: calc(var(--bar) + 11vh) clamp(24px, 4vw, 64px) 90px; min-height: 100svh; color: var(--type); --soft: var(--type-soft); --line: var(--type-line); }
.at-right .prose { margin-left: auto; padding-left: 24px; }
.at-left .prose { margin-right: auto; padding-right: 24px; }
.at-center .prose { margin: 0 auto; width: min(92vw, 780px); padding-top: calc(var(--bar) + 6vh); background: linear-gradient(180deg, transparent, rgba(var(--page), 0.9) 8vh); }
.at-center.is-paper .prose { background: linear-gradient(180deg, transparent 5vh, rgb(var(--page)) 5vh); box-shadow: 0 9vh 90px rgba(0, 0, 0, 0.5); padding-top: calc(var(--bar) + 9vh); }
.playing .prose { width: min(54vw, 860px); }
.at-center.playing .prose { width: min(92vw, 860px); }
article { outline: none; font-family: var(--face); font-size: var(--read); line-height: var(--lead); hanging-punctuation: first; hyphens: auto;
  p { margin: 0 0 0.85em; max-width: 36em; animation: in 0.6s ease-out backwards; }
  em { color: var(--type-em); }
}
.opening::first-letter { font-family: var(--display); font-weight: 800; font-size: 3.7em; line-height: 0.72; float: left; padding: 0.07em 0.08em 0 0; color: var(--type-act); }
.size0 { --read: 17px; } .size1 { --read: 19px; } .size2 { --read: 22px; }
@keyframes in { from { opacity: 0; transform: translateY(14px); } }
.ending { font-size: clamp(56px, 7vw, 100px); color: var(--type-act); margin: 0 0 18px -3px; hyphens: none; }
.echo { color: var(--type-act); font-style: italic; }
.notes { list-style: none; margin: 0 0 1em; padding: 0; font-family: 'Sofia Sans Variable', sans-serif; font-size: 16px; line-height: 1.4; color: var(--soft);
  li { padding-left: 16px; position: relative; &::before { content: ''; position: absolute; left: 0; top: 7px; width: 7px; height: 7px; border-radius: 50%; background: currentColor; } }
  .up { color: var(--type-act); } .down { color: #ff8f85; } .dev, .clue { color: var(--type-note); }
  button { appearance: none; border: 0; background: none; padding: 3px 0; font: inherit; color: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; text-align: left; }
}
.is-paper .down { color: #a3202a; }
.tip { display: flex; align-items: center; gap: 12px; margin: 6px 0 14px; padding: 10px 8px 10px 14px; border-radius: 8px; background: color-mix(in srgb, var(--type-note) 13%, transparent); font-size: 16px; line-height: 1.38; animation: in 0.6s 0.3s ease-out backwards; .q-icon { color: var(--type-note); } span { flex: 1; } .q-btn { color: var(--type-note); } }
.more { appearance: none; border: 0; background: none; color: var(--type-act); font: inherit; font-weight: 700; font-size: 18px; cursor: pointer; min-height: 52px; padding: 8px 26px 8px 0; display: flex; align-items: center; gap: 6px; .q-icon { animation: nod 1.8s infinite; } &:hover { text-decoration: underline; text-underline-offset: 5px; text-decoration-thickness: 2px; } }
@keyframes nod { 50% { transform: translateY(5px); } }
.options-list { list-style: none; margin: 10px 0 0; padding: 0; animation: in 0.6s ease-out;
  li { border-top: 1px solid var(--line); &:last-child { border-bottom: 1px solid var(--line); } }
  button { appearance: none; border: 0; background: linear-gradient(90deg, color-mix(in srgb, var(--type-act) 20%, transparent), transparent) no-repeat 0 0 / 0 100%; color: inherit; font: inherit; cursor: pointer; text-align: left; width: 100%; min-height: 60px; padding: 13px 6px 13px 14px; display: flex; align-items: center; gap: 18px; position: relative; font-size: calc(var(--read) - 0.5px); line-height: 1.35; font-weight: 550; transition: background-size 0.25s, padding 0.2s, opacity 0.3s;
    &::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--type-act); transform: scaleY(0); transition: transform 0.2s; }
    &:hover, &:focus-visible, &.picked { background-size: 100% 100%; padding-left: 20px; &::before { transform: none; } }
  }
  &.chosen button:not(.picked) { opacity: 0.18; }
  .picked { color: var(--type-act); }
  small { color: var(--type-note); font-size: 14.5px; font-weight: 500; margin-bottom: 1px; }
  .say { flex: 1; }
  .odds { flex: none; font-size: 21px; color: var(--type-note); opacity: 0.36; font-weight: 600; }
  &.known .odds { opacity: 1; font-size: 24px; }
}
/* On paper the games keep their own dark table. */

.is-paper .prose :deep(.story-game) { background: var(--night); color: var(--text); --soft: #aebfc6; --line: rgba(190, 225, 232, 0.17); padding: 20px; border: 0; border-radius: 12px; box-shadow: 0 18px 40px -12px rgba(0, 0, 0, 0.55); }

@media (max-width: 1199px) { .you img { display: none; } }
@media (min-width: 1700px) and (min-height: 850px) { .size0 { --read: 19px; } .size1 { --read: 22px; } .size2 { --read: 25px; } .prose { width: min(47vw, 880px); } }
@media (max-width: 899px) {
  .reader { --bar: 54px; }
  .at-right .stage, .at-left .stage, .at-center .stage { &:not(.wide) { inset: var(--bar) 0 auto; height: 50svh; mask-image: linear-gradient(180deg, #000 62%, transparent); } &.wide { bottom: 0; } }
  .at-right .veil, .at-left .veil { background: rgb(var(--page)); z-index: -1; }
  header { padding: 0; gap: 0; }
  time { font-size: 25px; margin: 0 0 0 -2px; }
  .ch { display: none; }
  .dev small { display: none; }
  .dev { margin-right: 8px; b { font-size: 22px; } }
  .you { margin-right: 8px; b { color: var(--amber); } }
  header b { font-size: 16px; }
  .bond { padding: 2px 4px 2px 8px; gap: 6px; svg { width: 36px; height: 36px; } }
  .chapter { inset: var(--bar) 0 0; }
  .reader .prose, .reader.playing .prose, .reader.is-paper .prose { width: 100%; max-width: 680px; margin: 0 auto; padding: calc(var(--bar) + 33svh) 20px 34px; background: none; box-shadow: none;
    &::before { content: ''; position: absolute; z-index: -1; left: 0; right: 0; bottom: 0; top: calc(var(--bar) + 17svh); background: linear-gradient(180deg, transparent, rgba(var(--page), 0.84) 15svh, rgb(var(--page)) 27svh); }
  }
  .size0 { --read: 16px; } .size1 { --read: 18px; } .size2 { --read: 21px; }
}
@media (max-width: 599px) { .dev i { display: none; } header :deep(.q-btn) { width: 38px; min-width: 38px; min-height: 44px; } }
@media (min-width: 680px) and (max-width: 899px) { .prose::before { left: -50vw !important; right: -50vw !important; } .reader { overflow-x: clip; } }
@media (max-width: 899px) and (max-height: 480px) { .reader .stage { height: 100svh !important; } .reader .prose { padding-top: calc(var(--bar) + 20svh) !important; } }
</style>
