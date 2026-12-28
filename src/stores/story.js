import { defineStore } from 'pinia'
import { NODES } from '@/story/graph.js'
import { choose, finishGame, newRun, openChoices, rewind } from '@/story/engine.js'
import { reportEnding } from '../hub.js'

export const useStoryStore = defineStore('story', {
  state: () => ({
    run: null,
    endings: {}, // ending id -> how many times it was reached
    known: [], // every clue ever found, across all playthroughs
  }),

  getters: {
    node: (s) => (s.run ? { id: s.run.node, ...NODES[s.run.node] } : null),
    choices: (s) => (s.run ? openChoices(s.run) : []),
    finished: (s) => !!s.run && !!NODES[s.run.node].ending,
  },

  actions: {
    begin(hero) { this.run = newRun(hero); this.note() },
    choose(id) { this.run = choose(structuredCloneSafe(this.run), id); this.note() },
    finishGame(result) { this.run = finishGame(structuredCloneSafe(this.run), result); this.note() },
    rewind(ch) { this.run = rewind(structuredCloneSafe(this.run), ch) },
    leave() { this.run = null },
    note() {
      const { ending } = NODES[this.run.node]
      if (ending) {
        if (!this.endings[ending]) reportEnding(ending) // Game Book Hub: откритият финал в профила
        this.endings[ending] = (this.endings[ending] ?? 0) + 1
      }
      const fresh = this.run.clues.filter((c) => !this.known.includes(c))
      if (fresh.length) this.known.push(...fresh)
    },
  },

  persist: {
    key: 'story',
    pick: ['run', 'endings', 'known'],
    // A save from an older version may point at a passage that no longer exists.
    after: (store) => { if (store.run && !NODES[store.run.node]) store.run = null },
  },
})

const structuredCloneSafe = (o) => JSON.parse(JSON.stringify(o))
