<template>
  <q-page class="stats">
    <h1 class="display">{{ $t('nav.stats') }}</h1>
    <template v-if="rows.length">
      <dl>
        <div><dt>{{ $t('stats.net') }}</dt><dd class="display">{{ net(wallet.totals.returned - wallet.totals.wagered) }}</dd></div>
        <div><dt>{{ $t('stats.wagered') }}</dt><dd class="display">{{ money(wallet.totals.wagered) }}</dd></div>
        <div><dt>{{ $t('stats.rounds') }}</dt><dd class="display">{{ money(wallet.totals.rounds) }}</dd></div>
      </dl>
      <p>{{ $t('stats.lead') }}</p>
      <q-table
        :rows="rows" :columns="columns" row-key="id" flat dark hide-pagination :grid="$q.screen.lt.md" :pagination="{ rowsPerPage: 0 }" class="grid"
      />
      <q-btn outline no-caps color="white" class="q-mt-lg" :label="$t('stats.reset')" @click="ask = true" />
    </template>
    <template v-else>
      <p>{{ $t('stats.empty') }}</p>
      <q-btn unelevated color="primary" no-caps :to="{ name: 'lobby' }" :label="$t('stats.pick')" />
    </template>

    <q-dialog v-model="ask">
      <q-card style="max-width: 420px">
        <q-card-section class="text-h6">{{ $t('stats.resetAsk') }}</q-card-section>
        <q-card-section class="q-pt-none">{{ $t('stats.resetText', { n: money(START_CREDITS) }) }}</q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat no-caps :label="$t('stats.cancel')" />
          <q-btn v-close-popup unelevated color="primary" no-caps :label="$t('stats.reset')" @click="wallet.reset()" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { START_CREDITS, useWalletStore } from '@/stores/wallet.js'
import { GAMES } from '@/data/games.js'
import { useFormat } from '@/composables/useFormat.js'

const wallet = useWalletStore()
const { t } = useI18n()
const { money, net, pct } = useFormat()
const ask = ref(false)

const rows = computed(() => GAMES.filter((g) => wallet.stats[g.id]).map((g) => {
  const s = wallet.stats[g.id]
  return { id: g.id, name: t(`games.${g.id}.name`), ...s, net: s.returned - s.wagered, actual: s.wagered ? s.returned / s.wagered : 0, expected: g.edge === null ? null : 1 - g.edge }
}))

const columns = computed(() => [
  { name: 'name', field: 'name', label: t('stats.game'), align: 'left', sortable: true },
  { name: 'rounds', field: 'rounds', label: t('stats.rounds'), sortable: true, format: money },
  { name: 'wagered', field: 'wagered', label: t('stats.wagered'), sortable: true, format: money },
  { name: 'net', field: 'net', label: t('stats.net'), sortable: true, format: net },
  { name: 'best', field: 'best', label: t('stats.best'), sortable: true, format: money },
  { name: 'actual', field: 'actual', label: t('stats.actual'), sortable: true, format: pct },
  { name: 'expected', field: 'expected', label: t('stats.expected'), sortable: true, format: (v) => (v === null ? t('stats.none') : pct(v)) },
])
</script>

<style lang="scss" scoped>
.stats { max-width: 1160px; margin: 0 auto; padding: 32px 24px; }
h1 { font-size: clamp(46px, 6vw, 76px); margin: 0 0 14px; }
p { max-width: 70ch; font-size: 17px; }
dl { display: flex; flex-wrap: wrap; gap: 10px 48px; margin: 0 0 18px; dt { font-size: 16px; } dd { margin: 0; font-size: 40px; color: var(--amber); } }
.grid { background: transparent; :deep(th), :deep(td) { font-size: 16px; } }
</style>
