import { defineStore } from 'pinia'

const guess = () => (typeof navigator !== 'undefined' && !/^bg/i.test(navigator.language) ? 'en-US' : 'bg')

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    locale: guess(),
    sound: true,
    ambient: true, // the drone and weather under the story
    motion: true, // depth, snow and rain in the scenes
    size: 1, // text size in the story: 0, 1 or 2
    fast: false,
    seen: [], // games whose rules have been opened
    lobby: 'kind', // kind | edge
  }),
  persist: { key: 'settings', pick: ['locale', 'sound', 'ambient', 'motion', 'size', 'fast', 'seen', 'lobby'] },
})
