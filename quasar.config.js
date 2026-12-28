// https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from '#q-app'

export default defineConfig(() => ({
  boot: ['i18n'],
  css: ['app.scss'],
  extras: ['material-icons'],

  build: {
    vueRouterMode: 'hash', // 'history' needs a server rewrite to index.html
    // publicPath: '/casino/',
  },

  devServer: { open: true },

  framework: {
    config: {
      dark: true,
      notify: { position: 'top', timeout: 2200 },
    },
    lang: 'bg',
    plugins: ['Notify'],
  },

  animations: [],
}))
