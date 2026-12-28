<template>
  <q-dialog v-model="open" position="right" full-height :maximized="$q.screen.lt.sm" :seamless="$q.screen.gt.sm" :aria-label="$t('story.look.title')">
    <q-card class="look">
      <div class="head"><h2 class="display">{{ $t('story.look.title') }}</h2><q-btn v-close-popup unelevated color="primary" no-caps :label="$t('story.look.close')" /></div>

      <div class="sample">
        <div class="cloth shell" :class="look.table === 'auto' ? 'felt-cards' : ''"><PlayingCard :card="{ r: 12, s: 2 }" /><PlayingCard :card="{ r: 9, s: 3 }" /><PlayingCard /></div>
        <p class="text"><template v-for="(s, i) in $t('story.look.sample').split('*')" :key="i"><em v-if="i % 2">{{ s }}</em><template v-else>{{ s }}</template></template><b>{{ $t('story.look.sampleBtn') }}</b></p>
      </div>

      <div class="body">
        <h3 class="display">{{ $t('story.look.presets') }}</h3>
        <div class="presets">
          <button v-for="(p, id) in PRESETS" :key="id" type="button" :class="{ on: active === id }" :aria-pressed="active === id" @click="use(p)">
            <span class="dab" :data-dab="p.theme ?? 'amber'" :data-page="p.paper ?? 'night'"><i>Аа</i></span>{{ $t(`story.look.preset.${id}`) }}
          </button>
        </div>

        <section v-for="(keys, g) in GROUPS" :key="g">
          <h3 class="display">{{ $t(`story.look.group.${g}`) }}</h3>
          <div v-for="k in keys" :key="k" class="line" role="radiogroup" :aria-label="$t(`story.look.${k}.label`)">
            <span class="name">{{ $t(`story.look.${k}.label`) }}</span>
            <div class="opts" :class="k">
              <button v-for="v in LOOK[k]" :key="v" type="button" role="radio" :aria-checked="look[k] === v" :class="{ on: look[k] === v }" :data-dab="k === 'theme' ? v : undefined" :data-cloth="k === 'table' ? v : undefined" :aria-label="PICTURES.includes(k) ? $t(`story.look.${k}.${v}`) : undefined" @click="look[k] = v">
                <img v-if="k === 'back'" :src="BACKS[v]" alt=""><template v-else-if="!PICTURES.includes(k)">{{ $t(`story.look.${k}.${v}`) }}</template>
              </button>
            </div>
            <span v-if="PICTURES.includes(k)" class="now">{{ $t(`story.look.${k}.${look[k]}`) }}</span>
          </div>
          <div v-if="g === 'reading'" class="line" role="radiogroup" :aria-label="$t('story.journal.size')">
            <span class="name">{{ $t('story.journal.size') }}</span>
            <div class="opts"><button v-for="(l, i) in tm('story.journal.sizes')" :key="i" type="button" role="radio" :aria-checked="settings.size === i" :class="{ on: settings.size === i }" @click="settings.size = i">{{ rt(l) }}</button></div>
          </div>
          <q-item v-if="g === 'scene'" tag="label" class="motion"><q-item-section><q-item-label>{{ $t('story.set.motion') }}</q-item-label><q-item-label caption>{{ $t('story.set.motionNote') }}</q-item-label></q-item-section><q-item-section side><q-toggle v-model="settings.motion" color="primary" :aria-label="$t('story.set.motion')" /></q-item-section></q-item>
        </section>
        <q-btn flat no-caps class="q-mt-md" icon="restart_alt" :label="$t('story.look.reset')" @click="use({}); settings.size = 1; settings.motion = true" />
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PlayingCard from './PlayingCard.vue'
import obol from '@/assets/backs/obol.svg'
import vitosha from '@/assets/backs/vitosha.svg'
import martenitsa from '@/assets/backs/martenitsa.svg'
import tyche from '@/assets/backs/tyche.svg'
import { DEFAULT_LOOK, LOOK, PRESETS } from '@/data/looks.js'
import { useSettingsStore } from '@/stores/settings.js'

const BACKS = { obol, vitosha, martenitsa, tyche }
const GROUPS = { colour: ['theme'], reading: ['paper', 'font', 'leading', 'side', 'pace'], scene: ['film'], casino: ['table', 'back', 'face', 'suits'] }
const PICTURES = ['theme', 'table', 'back'] // shown as swatches, named underneath

const open = defineModel({ type: Boolean })
const { tm, rt } = useI18n()
const settings = useSettingsStore()
const look = computed(() => settings.look)
const use = (preset) => { settings.look = { ...DEFAULT_LOOK, ...preset } }
const active = computed(() => Object.keys(PRESETS).find((id) => Object.entries({ ...DEFAULT_LOOK, ...PRESETS[id] }).every(([k, v]) => look.value[k] === v)))
</script>

<style lang="scss" scoped>
.look { width: 420px; max-width: 100vw; display: flex; flex-direction: column; border-radius: 0 !important; border-width: 0 0 0 1px !important; box-shadow: -20px 0 60px rgba(0, 0, 0, 0.6) !important; pointer-events: auto; }
.head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px 12px 22px; }
h2 { font-size: 34px; margin: 0; }
h3 { font-size: 25px; margin: 0 0 10px; }
.sample { display: grid; grid-template-columns: 1fr 1fr; flex: none; }
.cloth { --card: 60px; display: flex; justify-content: center; align-items: center; padding: 14px 0; background: radial-gradient(circle at 50% 30%, var(--felt), var(--felt-deep)); > * + * { margin-left: -20px; } }
.text { margin: 0; padding: 14px 16px; background: rgb(var(--page)); color: var(--type); font-family: var(--face); line-height: calc(var(--lead) - 0.2); font-size: 15px; em { color: var(--type-em); } b { display: block; margin-top: 6px; color: var(--type-act); } }
.body { overflow: auto; flex: 1; padding: 18px 22px 26px; }
section { margin-top: 22px; }
.presets { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px;
  button { appearance: none; border: 0; background: none; color: var(--soft); font: inherit; font-size: 15px; padding: 0; cursor: pointer; &.on { color: var(--amber); } }
}
.dab { display: grid; place-items: center; height: 56px; margin-bottom: 5px; border-radius: 6px; border: 1px solid var(--line); border-bottom: 5px solid var(--dab); background: #060d13; i { font-style: normal; font-family: var(--prose); font-size: 21px; color: #e9eef0; } &[data-page='paper'] { background: #f1ebde; i { color: #221b13; } } }
.on .dab { outline: 2px solid var(--amber); outline-offset: 2px; }
.line { margin-bottom: 14px; }
.name { display: block; margin-bottom: 6px; font-size: 16px; }
.now { color: var(--soft); font-size: 15px; display: block; margin-top: 6px; }
.opts { display: flex; flex-wrap: wrap; gap: 6px;
  button { appearance: none; flex: 1 1 auto; min-height: 42px; padding: 6px 12px; border-radius: 6px; border: 1px solid var(--line); background: rgba(3, 9, 13, 0.55); color: var(--text); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; &:hover { border-color: var(--amber); } &.on { background: var(--amber); border-color: var(--amber); color: #160d02; } }
}
.theme button, .table button { flex: 0 0 44px; min-height: 0; height: 44px; padding: 0; border-radius: 50%; border: 0; background: var(--dab); &.on { background: var(--dab); outline: 2px solid #fff; outline-offset: 3px; } }
.table button { background: radial-gradient(circle at 50% 32%, var(--c1), var(--c2)); border: 1px solid rgba(255, 255, 255, 0.25); &.on { background: radial-gradient(circle at 50% 32%, var(--c1), var(--c2)); } }
.back button { flex: 0 0 60px; padding: 0; min-height: 0; border: 0; border-radius: 6px; overflow: hidden; line-height: 0; img { width: 100%; } &.on { outline: 3px solid var(--amber); outline-offset: 2px; } }
.theme, .table, .back { gap: 11px; padding: 3px; }
[data-dab='amber'] { --dab: #ffb65c; } [data-dab='ruby'] { --dab: #ff8a7f; } [data-dab='violet'] { --dab: #c9adff; } [data-dab='azure'] { --dab: #8cc0ff; } [data-dab='mint'] { --dab: #8ff0cf; } [data-dab='silver'] { --dab: #dfe6ea; }
[data-cloth='auto'] { --c1: #0b3034; --c2: #3b0e15; } [data-cloth='emerald'] { --c1: #0f6143; --c2: #06271b; } [data-cloth='burgundy'] { --c1: #7a1a27; --c2: #27080c; } [data-cloth='navy'] { --c1: #1d418c; --c2: #091632; } [data-cloth='graphite'] { --c1: #4b555c; --c2: #14181b; } [data-cloth='sand'] { --c1: #94723f; --c2: #2d2212; }
.table [data-cloth='auto'], .table [data-cloth='auto'].on { background: conic-gradient(#0b3034 0 25%, #191d49 0 50%, #2e2110 0 75%, #5a141f 0); }
.motion { padding: 0; }
</style>
