// Small Pinia plugin: a store with `persist: { key, pick }` is kept in localStorage.
export function persistPlugin({ store, options }) {
  const cfg = options.persist
  if (!cfg) return
  const key = `zone:${cfg.key}`
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved) store.$patch(Object.fromEntries(cfg.pick.filter((k) => k in saved).map((k) => [k, saved[k]])))
  } catch { /* storage blocked or damaged: start fresh */ }
  store.$subscribe((_, state) => {
    try {
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(cfg.pick.map((k) => [k, state[k]]))))
    } catch { /* private mode: the session still works, it is just not saved */ }
  }, { detached: true, flush: 'sync' })
  cfg.after?.(store) // last, so that what it changes is saved too
}
