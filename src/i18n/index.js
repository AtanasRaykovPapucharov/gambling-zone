// One language is about 60 KB of text, so only the chosen one is downloaded.
const packs = { bg: () => import('./bg/index.js'), 'en-US': () => import('./en-US/index.js') }

export const loadMessages = (locale) => packs[locale]().then((m) => m.default)
