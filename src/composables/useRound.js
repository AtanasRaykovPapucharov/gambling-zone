import { onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { START_CREDITS, useWalletStore } from '@/stores/wallet.js'
import { useSettingsStore } from '@/stores/settings.js'
import { play } from '@/utils/sound.js'

/**
 * What every game page needs: staking, settling, the result line, pauses and sounds.
 * Unfinished stakes go back to the balance when the page closes.
 */
export function useRound(game) {
  const wallet = useWalletStore()
  const settings = useSettingsStore()
  const { t, locale } = useI18n()
  const $q = useQuasar()
  const busy = ref(false)
  const result = reactive({ text: '', net: null, big: false })
  let alive = true

  onBeforeUnmount(() => {
    alive = false
    wallet.release(game)
  })

  // A finished round is described in the language it was played in, so a switch clears it.
  watch(locale, () => { result.text = ''; result.net = null })

  const sound = (name) => { if (settings.sound) play(name) }

  // Never resolves once the page is closed, so a half-played round simply stops.
  const sleep = (ms) => new Promise((done) => {
    setTimeout(() => { if (alive) done() }, settings.fast ? ms * 0.35 : ms)
  })

  function stake(amount) {
    if (!alive) return false
    if (!wallet.stake(game, amount)) {
      const actions = amount > 0 && wallet.canTopUp
        ? [{ label: t('wallet.topUp', { n: START_CREDITS }), color: 'dark', noCaps: true, handler: () => wallet.topUp() }]
        : []
      $q.notify({ message: amount > 0 ? t('bet.notEnough') : t('bet.placeFirst'), color: 'accent', textColor: 'dark', group: 'bet', actions, timeout: actions.length ? 6000 : 2200 })
      return false
    }
    sound('chip')
    return true
  }

  // big: a win of at least four stakes, worth a small celebration
  function say(text, net = null, big = false) {
    result.big = big
    result.text = text
    result.net = net
  }

  function settle(returned, text = '') {
    const net = wallet.settle(game, returned)
    say(text, net, net > 0 && net >= (returned - net) * 4)
    if (net > 0) sound('win')
    else if (net < 0) sound('lose')
    return net
  }

  return { game, wallet, settings, busy, result, sleep, stake, settle, say, sound, isAlive: () => alive }
}
