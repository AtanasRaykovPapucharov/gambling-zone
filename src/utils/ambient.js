// A quiet bed of sound under each scene: a low chord, the weather or the crowd, and now and
// then the four notes of the number five tram.
import { audio } from './sound.js'

const MOODS = {
  city: { root: 55, chord: [1, 1.5, 2.4], air: ['lowpass', 420, 0.5, 0.05] },
  street: { root: 49, chord: [1, 1.5, 2.4], air: ['lowpass', 700, 0.4, 0.045] },
  hall: { root: 65.4, chord: [1, 1.5, 2.25], air: ['bandpass', 520, 0.7, 0.05] },
  wheel: { root: 58.3, chord: [1, 1.5, 2.25], air: ['bandpass', 480, 0.7, 0.04] },
  shaft: { root: 41.2, chord: [1, 1.06, 2], air: ['bandpass', 160, 1.4, 0.12] },
  tunnel: { root: 43.6, chord: [1, 1.5, 2], air: ['bandpass', 900, 3, 0.02] },
  pawn: { root: 61.7, chord: [1, 1.2, 1.8], air: ['lowpass', 260, 0.4, 0.04] },
  masks: { root: 46.2, chord: [1, 1.414, 2.12], air: ['bandpass', 380, 0.6, 0.03] },
  captain: { root: 51.9, chord: [1, 1.2, 2], air: ['bandpass', 120, 4, 0.09] },
  archive: { root: 73.4, chord: [1, 1.5, 3], air: ['highpass', 5200, 0.4, 0.006] },
  garden: { root: 65.4, chord: [1, 1.25, 1.5], air: ['lowpass', 900, 0.3, 0.02] },
  core: { root: 55, chord: [1, 1.5, 2.52], air: ['bandpass', 640, 1.2, 0.035] },
  dawn: { root: 65.4, chord: [1, 1.25, 1.875], air: ['lowpass', 1200, 0.3, 0.03] },
}
const MOTIF = [659.3, 784, 880, 659.3]

let bus = null
let now = null
let timer = 0

function start() {
  const { ctx } = audio()
  const out = ctx.createGain()
  out.gain.value = 0.9
  const room = ctx.createConvolver()
  const tail = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = tail.getChannelData(ch)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2
  }
  room.buffer = tail
  const wet = ctx.createGain()
  wet.gain.value = 0.35
  room.connect(wet).connect(out)
  out.connect(ctx.destination)
  bus = { ctx, out, room }
}

function voice(name) {
  const { ctx, noise } = audio()
  const m = MOODS[name] ?? MOODS.city
  const g = ctx.createGain()
  g.gain.value = 0
  g.connect(bus.out)
  g.connect(bus.room)
  const parts = []
  m.chord.forEach((k, i) => {
    for (const cents of [-5, 6]) {
      const o = ctx.createOscillator()
      const level = ctx.createGain()
      o.type = i ? 'sine' : 'triangle'
      o.frequency.value = m.root * k
      o.detune.value = cents
      level.gain.value = 0.034 / (i + 1)
      const slow = ctx.createOscillator()
      const depth = ctx.createGain()
      slow.frequency.value = 0.04 + Math.random() * 0.06
      depth.gain.value = level.gain.value * 0.6
      slow.connect(depth).connect(level.gain)
      o.connect(level).connect(g)
      o.start()
      slow.start()
      parts.push(o, slow)
    }
  })
  const [type, freq, q, volume] = m.air
  const wind = ctx.createBufferSource()
  const f = ctx.createBiquadFilter()
  const v = ctx.createGain()
  const gust = ctx.createOscillator()
  const sweep = ctx.createGain()
  wind.buffer = noise
  wind.loop = true
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  v.gain.value = volume
  gust.frequency.value = 0.07
  sweep.gain.value = freq * 0.35
  gust.connect(sweep).connect(f.frequency)
  wind.connect(f).connect(v).connect(g)
  wind.start()
  gust.start()
  parts.push(wind, gust)
  return { name, g, parts }
}

function motif() {
  const { ctx } = bus
  MOTIF.forEach((freq, i) => {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    const t = ctx.currentTime + i * 0.62
    o.type = 'sine'
    o.frequency.value = freq
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.012, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8)
    o.connect(g)
    g.connect(bus.out)
    g.connect(bus.room)
    o.start(t)
    o.stop(t + 1.9)
  })
  timer = setTimeout(motif, 38000 + Math.random() * 40000)
}

function fade(v, to, seconds) {
  const t = bus.ctx.currentTime
  v.g.gain.cancelScheduledValues(t)
  v.g.gain.setValueAtTime(v.g.gain.value, t)
  v.g.gain.linearRampToValueAtTime(to, t + seconds)
  if (!to) setTimeout(() => { v.parts.forEach((p) => p.stop()); v.g.disconnect() }, seconds * 1000 + 100)
}

/** Moves to the sound of a scene, or to silence when called without one. */
export function ambient(name) {
  try {
    if (!name) {
      clearTimeout(timer)
      timer = 0
      if (now) fade(now, 0, 1.2)
      now = null
      return
    }
    if (now?.name === name) return
    if (!bus) start()
    const next = voice(name)
    fade(next, 1, 2.5)
    if (now) fade(now, 0, 2.5)
    now = next
    if (!timer) timer = setTimeout(motif, 9000)
  } catch { /* no audio available */ }
}
