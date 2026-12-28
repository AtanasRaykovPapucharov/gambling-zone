// Game Book Hub (отделен файл заради Content-Security-Policy: script-src 'self')
// пазачът (middleware.js) слага ?gbh_c=1 при пренасочване от служебния адрес – махаме го от адреса
;(function () {
  try {
    var u = new URL(location.href)
    if (u.searchParams.has('gbh_c')) {
      u.searchParams.delete('gbh_c')
      history.replaceState(history.state, '', u.pathname + u.search + u.hash)
    }
  } catch (e) {}
})()
