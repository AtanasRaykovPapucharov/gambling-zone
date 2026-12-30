// https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from '#q-app'

// Social networks want a full address for the preview picture. Vercel tells us the domain during the build;
// elsewhere set SITE_URL, for example SITE_URL=https://example.com npm run build
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const site = (process.env.SITE_URL ?? (domain ? `https://${domain}` : '')).replace(/\/$/, '')

// Most visits start at the title page, in Bulgarian. Without this the browser would find out about
// these files one after another, with a round trip for each step.
let base = '/'
const FIRST = [/pages\/TitlePage\.vue$/, /i18n\/bg\/index\.js$/]
const preloadFirstPage = {
  name: 'preload-first-page',
  configResolved(conf) { base = conf.base },
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      const chunks = Object.values(bundle ?? {}).filter((f) => f.type === 'chunk')
      const wanted = new Set()
      const add = (file) => {
        const c = chunks.find((x) => x.fileName === file)
        if (!c || c.isEntry || wanted.has(file)) return
        wanted.add(file)
        c.imports.forEach(add)
      }
      chunks.filter((c) => c.facadeModuleId && FIRST.some((r) => r.test(c.facadeModuleId.split('?')[0]))).forEach((c) => add(c.fileName))
      return [...wanted].map((file) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `${base}${file}` }, injectTo: 'head' }))
    },
  },
}

export default defineConfig(() => ({
  boot: ['gbh', 'update', 'i18n', 'icons'], // 'gbh' първи: прогресът от облака на хъба идва преди store-овете
  css: ['app.scss'],
  htmlVariables: { site },

  build: {
    // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
    viteVuePluginOptions: {
      template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } }
    },
    vueRouterMode: 'hash', // 'history' needs a server rewrite to index.html
    publicPath: './', // Game Book Hub: работи и под gamebookhub.com/gamblingzone/
    extendViteConf(conf) {
      // Fonts and pictures stay separate files: inlined, every visitor would download them, needed or not.
      conf.build.assetsInlineLimit = (file) => (/\.(woff2|webp)$/.test(file) ? false : undefined)
      conf.plugins.push(preloadFirstPage)
    },
  },

  devServer: { open: true },

  framework: {
    config: {
      dark: true,
      notify: { position: 'top', timeout: 2200 },
    },
    iconSet: 'svg-material-icons',
    lang: 'bg',
    plugins: ['Notify'],
  },

  animations: [],
}))
