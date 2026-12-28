import { defineStore } from 'pinia'
import { DEFAULT_LOOK, LOOK } from '@/data/looks.js'

// Bulgarian for Bulgarian browsers, and for everyone else who is in Bulgaria.
function guess() {
  if (typeof navigator === 'undefined') return 'bg'
  if (/^bg/i.test(navigator.language)) return 'bg'
  return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Sofia' ? 'bg' : 'en-US'
}

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    locale: guess(),
    sound: true,
    ambient: true, // the drone and weather under the story
    motion: true, // depth, snow and rain in the scenes
    size: 1, // text size in the story: 0, 1 or 2
    fast: false,
    look: { ...DEFAULT_LOOK },
    tips: [], // hints the reader has already dismissed
    seen: [], // games whose rules have been opened
    met: [], // games that have been introduced
    lobby: 'kind', // kind | edge
  }),
  persist: {
    key: 'settings',
    pick: ['locale', 'sound', 'ambient', 'motion', 'size', 'fast', 'look', 'tips', 'seen', 'met', 'lobby'],
    // Options that do not exist (any more) fall back to the default.
    after: (store) => { store.look = Object.fromEntries(Object.entries(DEFAULT_LOOK).map(([k, v]) => [k, LOOK[k].includes(store.look?.[k]) ? store.look[k] : v])) },
  },
})
