// Everything the reader can restyle. Each option becomes a data attribute on <html>, and
// css/looks.scss turns the attributes into colours and shapes.
export const LOOK = {
  theme: ['amber', 'ruby', 'violet', 'azure', 'mint', 'silver'],
  paper: ['night', 'sepia', 'paper'],
  font: ['serif', 'sans'],
  leading: ['tight', 'normal', 'airy'],
  side: ['right', 'center', 'left'],
  pace: ['beats', 'all'],
  film: ['natural', 'warm', 'cold', 'noir'],
  table: ['auto', 'emerald', 'burgundy', 'navy', 'graphite', 'sand'],
  back: ['obol', 'vitosha', 'martenitsa', 'tyche'],
  suits: ['two', 'four'],
  face: ['pips', 'large'],
}

export const DEFAULT_LOOK = {
  theme: 'amber', paper: 'night', font: 'serif', leading: 'normal', side: 'right', pace: 'beats', film: 'natural',
  table: 'auto', back: 'obol', suits: 'two', face: 'pips',
}

/** Whole looks to start from; anything can be changed afterwards. */
export const PRESETS = {
  cinema: {},
  book: { theme: 'ruby', paper: 'paper', side: 'center', leading: 'airy', pace: 'all', film: 'warm', table: 'sand', back: 'martenitsa' },
  noir: { theme: 'silver', film: 'noir', table: 'graphite', back: 'obol', side: 'left' },
  neon: { theme: 'violet', film: 'cold', font: 'sans', table: 'navy', back: 'tyche', suits: 'four' },
  mountain: { theme: 'azure', film: 'cold', table: 'emerald', back: 'vitosha', paper: 'night' },
}
