// Each language is its own download: a reader never pays for the other one.
const books = { bg: () => import('./bg/index.js'), 'en-US': () => import('./en/index.js') }
const ready = {}

export const loadBook = (locale) => (ready[locale] ??= (books[locale] ?? books['en-US'])().then((m) => m.default).catch((e) => { delete ready[locale]; throw e }))
