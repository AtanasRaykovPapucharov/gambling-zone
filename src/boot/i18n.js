import { watch } from 'vue'
import { defineBoot } from '#q-app'
import { Lang } from 'quasar'
import langBg from 'quasar/lang/bg.js'
import langEn from 'quasar/lang/en-US.js'
import { createI18n } from 'vue-i18n'
import { loadMessages } from '@/i18n'
import { useSettingsStore } from '@/stores/settings.js'

const quasarLang = { bg: langBg, 'en-US': langEn }

export default defineBoot(async ({ app, store }) => {
  const settings = useSettingsStore(store)
  const i18n = createI18n({
    legacy: false,
    globalInjection: true,
    locale: settings.locale,
    messages: { [settings.locale]: await loadMessages(settings.locale) },
  })
  app.use(i18n)

  async function use(locale) {
    try {
      if (!i18n.global.availableLocales.includes(locale)) i18n.global.setLocaleMessage(locale, await loadMessages(locale))
    } catch { // no connection: stay with the language that is already here
      settings.locale = i18n.global.locale.value
      return
    }
    if (settings.locale !== locale) return // switched again while the text was on its way
    i18n.global.locale.value = locale
    Lang.set(quasarLang[locale])
    document.documentElement.lang = locale
    document.title = i18n.global.t('app.title')
  }

  // One switch drives our texts, Quasar's own labels and the page language.
  watch(() => settings.locale, use, { immediate: true })
})
