<template>
  <q-page class="lobby">
    <section class="hero">
      <SceneView name="hall" weather="dust" />
      <div class="shade" />
      <div class="in">
        <h1 class="display">{{ $t('lobby.title') }}</h1>
        <p>{{ $t('lobby.lead') }}</p>
        <q-btn unelevated color="primary" size="lg" no-caps :to="{ name: resume }" :label="$t('lobby.play', { game: $t(`games.${resume}.name`) })" />
      </div>
    </section>

    <section v-if="!wallet.totals.rounds" class="band new">
      <h2 class="display">{{ $t('lobby.newHere') }}</h2>
      <div class="firsts">
        <router-link v-for="id in ['roulette', 'blackjack', 'mines']" :key="id" :to="{ name: id }"><GameThumb :game="id" /><span><strong class="display">{{ $t(`games.${id}.name`) }}</strong>{{ $t(`lobby.first.${id}`) }}</span></router-link>
      </div>
    </section>

    <div class="views">
      <q-btn-toggle v-model="settings.lobby" no-caps unelevated class="seg" toggle-color="primary" toggle-text-color="dark" :aria-label="$t('lobby.view')" :options="[{ value: 'kind', label: $t('lobby.byKind') }, { value: 'edge', label: $t('lobby.byEdge') }]" />
    </div>

    <template v-if="settings.lobby === 'kind'">
      <section v-for="cat in CATEGORIES" :key="cat" class="band">
        <h2 class="display">{{ $t(`categories.${cat}`) }} <small>{{ $t('lobby.count', { n: GAMES.filter((x) => x.cat === cat).length }) }}</small></h2>
        <ul>
          <li v-for="g in GAMES.filter((x) => x.cat === cat)" :key="g.id">
            <router-link :to="{ name: g.id }" class="play">
              <span class="view"><GameThumb :game="g.id" /></span>
              <span class="cap">
                <strong class="display">{{ $t(`games.${g.id}.name`) }}</strong>
                <span class="short">{{ $t(`games.${g.id}.short`) }}</span>
                <span class="edge">{{ g.edge === null ? $t('lobby.noHouse') : $t('lobby.edge', { n: pct(g.edge) }) }}</span>
              </span>
            </router-link>
            <q-btn round unelevated icon="help_outline" class="help" :aria-label="$t('lobby.rulesFor', { game: $t(`games.${g.id}.name`) })" @click="show(g.id)"><q-tooltip>{{ $t('nav.rules') }}</q-tooltip></q-btn>
          </li>
        </ul>
      </section>
      <section class="band">
        <h2 class="display">{{ $t('story.trial.title') }} <small>{{ $t('lobby.count', { n: TRIALS.length }) }}</small></h2>
        <p class="lead">{{ $t('story.trial.lead') }}</p>
        <ul>
          <li v-for="g in TRIALS" :key="g.type">
            <router-link :to="{ name: 'trial', params: { type: g.type } }" class="play">
              <span class="view"><img :src="SCENES[g.img]" alt="" loading="lazy"></span>
              <span class="cap"><strong class="display">{{ $t(`story.trial.name.${g.type}`) }}</strong><span class="edge">{{ $t(`story.trial.kind.${g.type}`) }}</span></span>
            </router-link>
          </li>
        </ul>
      </section>
    </template>

    <section v-else class="ladder">
      <h2 class="display">{{ $t('lobby.edgeTitle') }}</h2>
      <p>{{ $t('lobby.edgeLead') }}</p>
      <ol>
        <li v-for="g in byEdge" :key="g.id">
          <router-link :to="{ name: g.id }" class="rung">
            <GameThumb :game="g.id" class="pic" />
            <strong class="display">{{ $t(`games.${g.id}.name`) }}</strong>
            <span class="track"><i v-if="g.edge" :style="{ width: `${(g.edge / worst) * 100}%` }" /></span>
            <span class="cost">{{ g.edge === null ? $t('lobby.noHouse') : $t('lobby.ofThousand', { n: money(Math.round(g.edge * 10000) / 10) }) }}</span>
          </router-link>
          <q-btn flat round icon="help_outline" :aria-label="$t('lobby.rulesFor', { game: $t(`games.${g.id}.name`) })" @click="show(g.id)" />
        </li>
      </ol>
    </section>

    <footer>
      <p>{{ $t('lobby.notice') }}</p>
      <p class="muted">{{ $t('lobby.care') }}</p>
    </footer>

    <GameInfoDialog v-if="info" v-model="open" :game="info" />
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import SceneView, { SCENES } from '@/components/ui/SceneView.vue'
import GameThumb from '@/components/ui/GameThumb.vue'
import GameInfoDialog from '@/components/info/GameInfoDialog.vue'
import { CATEGORIES, GAMES } from '@/data/games.js'
import { TRIALS } from '@/data/trials.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useWalletStore } from '@/stores/wallet.js'
import { useFormat } from '@/composables/useFormat.js'

const wallet = useWalletStore()
const settings = useSettingsStore()
const { money, pct } = useFormat()
const byEdge = [...GAMES].sort((a, b) => (a.edge ?? 0) - (b.edge ?? 0))
const worst = Math.max(...GAMES.map((g) => g.edge ?? 0))
const resume = computed(() => (GAMES.some((g) => g.id === wallet.lastGame) ? wallet.lastGame : 'blackjack'))
const open = ref(false)
const info = ref(null)

function show(id) {
  if (!settings.seen.includes(id)) settings.seen = [...settings.seen, id]
  info.value = id
  open.value = true
}
</script>

<style lang="scss" scoped>
.lobby { --side: max(24px, calc((100% - 1320px) / 2)); }
.hero { position: relative; min-height: min(62vh, 560px); display: flex; align-items: flex-end; overflow: hidden; }
.shade { position: absolute; inset: 0; background: linear-gradient(0deg, var(--night), rgba(6, 13, 19, 0.5) 46%, transparent 76%); }
.in { position: relative; padding: 0 var(--side) 30px; width: 100%; p { font-size: 19px; line-height: 1.45; margin: 0 0 20px; max-width: 54ch; } }
h1 { font-size: clamp(52px, 8.5vw, 116px); margin: 0 0 12px -3px; }
.views { padding: 6px var(--side) 0; }
.band { padding: 26px var(--side) 12px; }
h2 { font-size: 40px; margin: 0 0 14px; small { font-family: 'Sofia Sans Variable', sans-serif; font-weight: 500; font-size: 17px; color: var(--soft); margin-left: 6px; } }
.lead { color: var(--soft); font-size: 17px; margin: -8px 0 14px; }
.new { padding-bottom: 18px; }
.firsts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; a { display: grid; grid-template-columns: 116px 1fr; gap: 14px; align-items: center; color: inherit; text-decoration: none; padding: 10px; background: var(--panel); border-radius: 10px; line-height: 1.35; &:hover { background: var(--raised); strong { color: var(--amber); } } img { border-radius: 6px; height: 88px; } strong { font-size: 26px; } } }
ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 26px 16px; li { position: relative; } }
.view { display: block; aspect-ratio: 4 / 3; overflow: hidden; background: #020507; }
.play { display: block; color: inherit; text-decoration: none;
.view img { width: 100%; height: 100%; object-fit: cover; }
  img { transition: transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.3s; }
  &:hover img { transform: scale(1.07); filter: brightness(1.15); }
  &:hover strong { color: var(--amber); }
}
.cap { display: block; padding: 11px 2px 0; }
strong { font-size: 30px; display: block; margin-bottom: 3px; transition: color 0.2s; }
.short, .edge { display: block; line-height: 1.3; }
.edge { margin-top: 3px; font-size: 15px; color: var(--warm); }
.help { position: absolute; top: 6px; right: 6px; background: rgba(2, 5, 7, 0.55) !important; }
.ladder { padding: 28px max(24px, calc((100% - 1060px) / 2)) 30px; p { font-size: 17px; margin: 0 0 14px; max-width: 70ch; color: var(--soft); } h2 { margin-bottom: 6px; } }
ol { list-style: none; margin: 0; padding: 0; li { display: flex; align-items: center; gap: 4px; border-bottom: 1px solid var(--line); } }
.rung { flex: 1; min-width: 0; display: grid; grid-template-columns: 76px 220px 1fr 200px; gap: 16px; align-items: center; padding: 7px 0; color: inherit; text-decoration: none; strong { font-size: 26px; margin: 0; } &:hover strong { color: var(--amber); } }
.pic { width: 76px; height: 54px; }
.track { height: 7px; background: rgba(233, 238, 240, 0.12); i { display: block; height: 100%; min-width: 3px; background: linear-gradient(90deg, var(--amber), var(--red)); } }
.cost { font-weight: 650; }
footer { padding: 26px var(--side) 40px; p { margin: 0 0 6px; max-width: 75ch; } }
@media (max-width: 899px) {
  .lobby { --side: 16px; }
  .firsts { grid-template-columns: 1fr; gap: 8px; }
  .rung { grid-template-columns: 64px 1fr auto; gap: 4px 12px; .pic { grid-row: 1 / 3; width: 64px; height: 48px; } .track { grid-column: 2 / 4; } .cost { font-size: 15px; grid-column: 3; grid-row: 1; text-align: right; max-width: 130px; line-height: 1.15; } strong { font-size: 23px; } }
  .ladder { padding: 22px 16px; }
}
@media (max-width: 599px) { ul { grid-template-columns: 1fr 1fr; gap: 20px 10px; } .cap { padding: 8px 1px 0; } strong { font-size: 23px; line-height: 1; } .short { display: none; } .edge { font-size: 14px; line-height: 1.2; } .in p { font-size: 17px; } }
</style>
