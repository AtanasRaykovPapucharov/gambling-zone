import { watch } from 'vue'
import { defineBoot } from '#q-app'
import { Lang } from 'quasar'
import langBg from 'quasar/lang/bg.js'
import langEn from 'quasar/lang/en-US.js'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'
import { useSettingsStore } from '@/stores/settings.js'

const quasarLang = { bg: langBg, 'en-US': langEn }

export default defineBoot(({ app, store }) => {
  const settings = useSettingsStore(store)
  const i18n = createI18n({
    legacy: false,
    globalInjection: true,
    locale: settings.locale,
    fallbackLocale: 'en-US',
    messages,
  })
  app.use(i18n)

  // One switch drives our texts, Quasar's own labels and the page language.
  watch(() => settings.locale, (locale) => {
    i18n.global.locale.value = locale
    Lang.set(quasarLang[locale])
    document.documentElement.lang = locale
    document.title = i18n.global.t('app.title')
  }, { immediate: true })
})
