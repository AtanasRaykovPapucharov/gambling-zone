import { defineBoot } from '#q-app'
import {
  matArrowBack, matAutoStories, matBackspace, matClose, matDeleteOutline, matExpandMore, matHelpOutline, matLightbulb,
  matPalette, matReplay, matRestartAlt, matShuffle, matTune, matUndo, matVolumeOff, matVolumeUp,
} from '@quasar/extras/material-icons'

// Only the icons in use, drawn as SVG: the full icon font is 128 KB. A new icon has to be added here.
export const ICONS = {
  arrow_back: matArrowBack, auto_stories: matAutoStories, backspace: matBackspace, close: matClose, delete_outline: matDeleteOutline, expand_more: matExpandMore,
  help_outline: matHelpOutline, lightbulb: matLightbulb, palette: matPalette, replay: matReplay, restart_alt: matRestartAlt, shuffle: matShuffle, tune: matTune, undo: matUndo,
  volume_off: matVolumeOff, volume_up: matVolumeUp,
}

export default defineBoot(({ app }) => {
  app.config.globalProperties.$q.iconMapFn = (name) => (ICONS[name] ? { icon: ICONS[name] } : undefined)
})
