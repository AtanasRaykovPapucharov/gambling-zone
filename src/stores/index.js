import { defineStore } from '#q-app'
import { createPinia } from 'pinia'
import { persistPlugin } from './persist.js'

export default defineStore(() => {
  const pinia = createPinia()
  pinia.use(persistPlugin)
  return pinia
})
