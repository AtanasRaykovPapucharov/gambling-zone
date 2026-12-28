// Every random decision in the casino goes through here.
// The default source is the browser's crypto generator; tests swap in a fast seeded one.
const buf = new Uint32Array(1024)
let pos = buf.length

function cryptoRandom() {
  if (pos + 2 > buf.length) {
    globalThis.crypto.getRandomValues(buf)
    pos = 0
  }
  const hi = buf[pos++] >>> 5
  const lo = buf[pos++] >>> 6
  return (hi * 67108864 + lo) / 9007199254740992
}

let source = cryptoRandom

export const random = () => source()
export const randInt = (n) => Math.floor(source() * n)
export const setRandomSource = (fn) => { source = fn ?? cryptoRandom }

export function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randInt(i + 1)
    const t = list[i]
    list[i] = list[j]
    list[j] = t
  }
  return list
}

// Seeded generator (mulberry32) for tests and simulations.
export function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100
