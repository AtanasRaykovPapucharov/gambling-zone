<template>
  <q-layout view="hHh lpr fff">
    <q-header class="top" :class="game ? `in-game felt-${game.cat}` : ''">
      <q-toolbar>
        <template v-if="game">
          <q-btn flat round icon="arrow_back" :to="{ name: 'lobby' }" :aria-label="$t('nav.lobby')" />
          <h1 class="display name">{{ $t(`games.${game.id}.name`) }}</h1>
        </template>
        <template v-else>
          <HubBack />
          <router-link :to="{ name: 'title' }" class="brand" :aria-label="`${$t('app.name')}, ${$t('nav.home')}`"><AppMark size="32" /><span class="display">{{ $t('app.name') }}</span></router-link>
          <q-btn v-if="$q.screen.gt.sm" flat no-caps :to="{ name: 'lobby' }" exact-active-class="here" :label="$t('nav.casino')" />
          <q-btn v-if="$q.screen.gt.sm" flat no-caps :to="{ name: 'archive' }" exact-active-class="here" :label="$t('nav.archive')" />
        </template>
        <q-space />
        <q-btn v-if="story.run && $q.screen.gt.sm" flat no-caps no-wrap icon="auto_stories" class="tale" :to="{ name: 'story' }" :label="$t('nav.story')" />

        <q-btn v-if="game" flat no-caps icon="help_outline" no-wrap class="rules" :label="$q.screen.width >= 860 ? $t('nav.rules') : undefined" :aria-label="$t('nav.rules')" @click="showRules">
          <span v-if="!settings.seen.includes(game.id)" class="dot" />
        </q-btn>

        <q-btn flat no-caps no-wrap class="balance" :title="$t('wallet.title')">
          <CountUp class="amount" :value="wallet.balance" />
          <span class="gt-sm unit">{{ $t('wallet.credits') }}</span>
          <q-menu anchor="bottom right" self="top right">
            <div class="wallet-menu">
              <p>{{ $t('wallet.about') }}</p>
              <q-btn
                v-close-popup unelevated color="primary" no-caps class="full-width"
                :label="$t('wallet.topUp', { n: money(START_CREDITS) })" :disable="!wallet.canTopUp" @click="wallet.topUp()"
              />
              <p v-if="!wallet.canTopUp" class="muted q-mt-sm q-mb-none">{{ $t('wallet.topUpWhen', { n: money(TOP_UP_BELOW) }) }}</p>
            </div>
          </q-menu>
        </q-btn>

        <q-btn-toggle v-if="$q.screen.gt.xs" v-model="settings.locale" flat dense no-caps toggle-color="primary" :aria-label="$t('nav.language')" :options="LANGS" />

        <q-btn v-if="$q.screen.gt.xs" flat round icon="palette" :aria-label="$t('story.look.open')" @click="lookOpen = !lookOpen"><q-tooltip>{{ $t('story.look.open') }}</q-tooltip></q-btn>

        <q-btn flat round icon="tune" :aria-label="$t('nav.settings')">
          <q-menu anchor="bottom right" self="top right">
            <q-list class="settings">
              <q-item v-if="$q.screen.lt.sm">
                <q-item-section>{{ $t('nav.language') }}</q-item-section>
                <q-item-section side><q-btn-toggle v-model="settings.locale" flat dense no-caps color="white" toggle-color="primary" :options="LANGS" /></q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section>{{ $t('nav.sound') }}</q-item-section>
                <q-item-section side><q-toggle v-model="settings.sound" color="primary" :aria-label="$t('nav.sound')" /></q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section>
                  <q-item-label>{{ $t('nav.fast') }}</q-item-label>
                  <q-item-label caption>{{ $t('nav.fastNote') }}</q-item-label>
                </q-item-section>
                <q-item-section side><q-toggle v-model="settings.fast" color="primary" :aria-label="$t('nav.fast')" /></q-item-section>
              </q-item>
              <q-item v-if="$q.platform.is.desktop"><q-item-section><q-item-label caption>{{ $t('nav.space') }}</q-item-label></q-item-section></q-item>
              <q-item v-close-popup clickable @click="lookOpen = true"><q-item-section>{{ $t('story.look.open') }}</q-item-section><q-item-section side><q-icon name="palette" color="primary" /></q-item-section></q-item>
              <q-separator dark />
              <q-item v-if="story.run && $q.screen.lt.md" v-close-popup clickable :to="{ name: 'story' }"><q-item-section>{{ $t('nav.story') }}</q-item-section></q-item>
              <q-item v-if="$q.screen.lt.md" v-close-popup clickable :to="{ name: 'lobby' }"><q-item-section>{{ $t('nav.casino') }}</q-item-section></q-item>
              <q-item v-if="$q.screen.lt.md" v-close-popup clickable :to="{ name: 'archive' }"><q-item-section>{{ $t('nav.archive') }}</q-item-section></q-item>
              <q-item v-close-popup clickable :to="{ name: 'stats' }"><q-item-section>{{ $t('nav.stats') }}</q-item-section></q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view v-slot="{ Component, route: r }">
        <component :is="Component" :key="r.name" />
      </router-view>
    </q-page-container>

    <GameInfoDialog v-if="game" v-model="rules" :game="game.id" />
    <QuickStart v-if="game" :key="game.id" :game="game.id" @rules="showRules" />
  </q-layout>
</template>

<script setup>
import HubBack from '@/components/HubBack.vue'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppMark from '@/components/ui/AppMark.vue'
import CountUp from '@/components/ui/CountUp.vue'
import QuickStart from '@/components/game/QuickStart.vue'
import GameInfoDialog from '@/components/info/GameInfoDialog.vue'
import { GAMES } from '@/data/games.js'
import { START_CREDITS, TOP_UP_BELOW, useWalletStore } from '@/stores/wallet.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useStoryStore } from '@/stores/story.js'
import { lookOpen } from '@/composables/useLook.js'
import { useFormat } from '@/composables/useFormat.js'

const LANGS = [{ label: 'БГ', value: 'bg' }, { label: 'EN', value: 'en-US' }]
const wallet = useWalletStore()
const settings = useSettingsStore()
const story = useStoryStore()
const route = useRoute()
const { money } = useFormat()
const game = computed(() => GAMES.find((g) => g.id === route.name))
const rules = ref(false)
watch(() => route.name, () => { rules.value = false })

function showRules() {
  if (!settings.seen.includes(game.value.id)) settings.seen = [...settings.seen, game.value.id]
  rules.value = true
}
</script>

<style lang="scss" scoped>
.top { background: #03070a; color: var(--text); }
.here { color: var(--amber); }
.tale { color: var(--mint); }
.q-toolbar { min-height: 56px; gap: 4px; padding: 0 12px; }
.brand { display: flex; align-items: center; gap: 10px; color: inherit; text-decoration: none; font-size: 30px; margin-right: 14px; }
.name { font-size: 32px; margin: 0 0 0 4px; min-width: 0; line-height: 1; }
.rules { position: relative; }
.dot { position: absolute; top: 5px; left: 34px; width: 10px; height: 10px; border-radius: 50%; background: var(--amber); }
.balance { padding: 4px 10px; flex: none; }
.amount { font-family: var(--display); font-weight: 800; font-size: 28px; color: var(--amber); line-height: 1; }
.unit { margin-left: 6px; font-weight: 500; }
.wallet-menu { width: 270px; padding: 16px; }
.settings { min-width: 260px; }
@media (max-width: 599px) {
  .q-toolbar { padding: 0 4px; gap: 0; min-height: 52px; }
  .brand { font-size: 27px; gap: 8px; padding-left: 8px; }
  .name { font-size: 25px; margin: 0; }
  .rules { min-width: 44px; padding: 0 8px; }
  .dot { left: auto; right: 6px; }
  .balance { padding: 4px 6px; }
  .amount { font-size: 24px; }
}
</style>
