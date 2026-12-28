import { onBeforeUnmount, onMounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'
import { ambient } from '@/utils/ambient.js'

/** Keeps the background sound in step with the scene. Browsers allow it only after a first touch. */
export function useAmbient(scene) {
  const settings = useSettingsStore()
  let awake = !!navigator.userActivation?.hasBeenActive
  const tune = () => ambient(awake && settings.ambient && !document.hidden ? scene.value : null)
  const wake = () => { awake = true; tune() }
  watch([scene, () => settings.ambient], tune)
  onMounted(() => {
    addEventListener('pointerdown', wake, { once: true })
    addEventListener('keydown', wake, { once: true })
    document.addEventListener('visibilitychange', tune)
    tune()
  })
  onBeforeUnmount(() => {
    removeEventListener('pointerdown', wake)
    removeEventListener('keydown', wake)
    document.removeEventListener('visibilitychange', tune)
    ambient(null)
  })
}
