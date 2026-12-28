<template>
  <q-dialog v-model="open" :maximized="$q.screen.lt.sm" :aria-label="$t(`games.${game}.name`)">
    <q-card class="book" :class="`felt-${info.cat}`">
      <div class="head">
        <GameThumb :game="game" class="pic" />
        <div>
          <h2 class="display">{{ $t(`games.${game}.name`) }}</h2>
          <p>{{ info.edge === null ? $t('dialog.edgeNone') : $t('dialog.edgeBest', { n: pct(info.edge) }) }}</p>
        </div>
        <q-btn v-close-popup flat round icon="close" :aria-label="$t('dialog.close')" />
      </div>

      <q-tabs v-model="tab" no-caps align="left" active-color="primary" indicator-color="primary" class="tabs">
        <q-tab name="how" :label="$t('dialog.how')" />
        <q-tab name="pays" :label="$t(game === 'holdem' ? 'dialog.hands' : 'dialog.pays')" />
        <q-tab name="strategy" :label="$t('dialog.strategy')" />
      </q-tabs>

      <q-tab-panels v-model="tab" class="panels">
        <q-tab-panel name="how">
          <p class="goal"><strong>{{ $t('dialog.goal') }}.</strong> {{ $t(`info.${game}.goal`) }}</p>
          <ol><li v-for="(_, i) in tm(`info.${game}.how`)" :key="i">{{ $t(`info.${game}.how[${i}]`) }}</li></ol>
        </q-tab-panel>

        <q-tab-panel name="pays">
          <HandRanking v-if="game === 'holdem'" />
          <PayTable v-for="(p, i) in payouts" v-else :key="i" :table="p" />
        </q-tab-panel>

        <q-tab-panel name="strategy">
          <section v-for="(_, i) in tm(`info.${game}.tips`)" :key="i" class="tip">
            <h3>{{ $t(`info.${game}.tips[${i}].t`) }}</h3>
            <p>{{ $t(`info.${game}.tips[${i}].d`) }}</p>
          </section>
          <BlackjackChart v-if="game === 'blackjack'" />
          <HoldemMatrix v-if="game === 'holdem'" />
          <template v-if="game === 'videopoker'">
            <h3>{{ $t('dialog.vpOrder') }}</h3>
            <ol class="order"><li v-for="k in VP_ORDER" :key="k">{{ $t(`videopoker.rule.${k}`) }}</li></ol>
          </template>
          <p v-if="info.edge !== null" class="truth">{{ $t('dialog.truth') }}</p>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GameThumb from '@/components/ui/GameThumb.vue'
import PayTable from './PayTable.vue'
import HandRanking from './HandRanking.vue'
import BlackjackChart from './BlackjackChart.vue'
import HoldemMatrix from './HoldemMatrix.vue'
import { GAMES } from '@/data/games.js'
import { PAYOUTS } from '@/data/payouts.js'
import { useFormat } from '@/composables/useFormat.js'

const VP_ORDER = ['royal4', 'made', 'trips', 'sf4', 'twoPair', 'highPair', 'royal3', 'flush4', 'lowPair', 'straight4', 'highSuited2', 'sf3', 'high2', 'tenSuited', 'high1', 'none']

const props = defineProps({ game: { type: String, required: true } })
const open = defineModel({ type: Boolean })
const tab = ref('how')
const { t, tm } = useI18n()
const fmt = useFormat()
const { pct } = fmt
const info = computed(() => GAMES.find((g) => g.id === props.game))
const payouts = computed(() => PAYOUTS[props.game]?.({ t, ...fmt }) ?? [])
watch(() => props.game, () => { tab.value = 'how' })
</script>

<style lang="scss" scoped>
.book { width: 860px; max-width: 94vw; max-height: 90vh; display: flex; flex-direction: column; background: var(--panel); border-radius: 8px; overflow: hidden; }
.q-dialog__inner--maximized .book { max-width: 100vw; max-height: 100%; }
.head { display: flex; align-items: center; gap: 18px; padding: 0 14px 0 0; background: linear-gradient(90deg, #020507, var(--felt)); flex: none; > div { flex: 1; } p { margin: 4px 0 0; color: var(--warm); } }
.pic { width: 148px; height: 100px; flex: none; mask-image: linear-gradient(90deg, #000 60%, transparent); }
h2 { font-size: 38px; margin: 0; }
.tabs { :deep(.q-tab__label) { font-size: 16px; font-weight: 650; } border-bottom: 1px solid var(--line); flex: none; }
.panels { background: transparent; color: inherit; overflow: auto; flex: 1; font-size: 17px; line-height: 1.5; }
.q-tab-panel { padding: 20px 24px 28px; }
.goal { font-size: 19px; max-width: 64ch; }
ol { padding-left: 24px; margin: 0; max-width: 70ch; li { margin-bottom: 10px; padding-left: 4px; } li::marker { font-weight: 700; color: var(--amber); } }
.order li { margin-bottom: 3px; }
h3 { font-size: 19px; font-weight: 750; line-height: 1.3; margin: 0 0 3px; }
.tip { max-width: 70ch; margin-bottom: 16px; p { margin: 0; } }
.truth { margin: 22px 0 0; padding: 12px 16px; background: var(--raised); max-width: 74ch; }
@media (max-width: 599px) {
  .head { padding: 0 6px 0 0; gap: 10px; }
  .pic { width: 92px; height: 76px; }
  h2 { font-size: 28px; }
  .q-tab-panel { padding: 16px 14px 24px; }
}
</style>
