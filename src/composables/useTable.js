import { onBeforeUnmount } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'
import { play } from '@/utils/sound.js'

/** Pauses and sounds for a game played for something other than credits. */
export function useTable() {
  const settings = useSettingsStore()
  let alive = true
  onBeforeUnmount(() => { alive = false })
  return {
    settings,
    sound: (name) => { if (settings.sound) play(name) },
    // Never resolves once the page is closed, so a half-played round simply stops.
    sleep: (ms) => new Promise((done) => { setTimeout(() => { if (alive) done() }, settings.fast ? ms * 0.35 : ms) }),
    isAlive: () => alive,
  }
}
