import { defineBoot } from '#q-app'

// After a new version is published, a tab left open still asks for files that are gone.
// Loading the page again picks up the new ones; progress is in localStorage, so nothing is lost.
export default defineBoot(() => {
  window.addEventListener('vite:preloadError', (e) => {
    const now = Date.now()
    try {
      if (now - Number(sessionStorage.getItem('zone:reloaded') ?? 0) < 60000) return // it did not help: let the error show
      sessionStorage.setItem('zone:reloaded', now)
    } catch { return }
    e.preventDefault()
    location.reload()
  })
})
