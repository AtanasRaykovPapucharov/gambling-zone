// Everything heard in the app is synthesised here, so the project ships no audio files.
let ctx = null
let noise = null

export function audio() {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  return { ctx, noise }
}

// tone: [frequency, start, length, wave, volume]; hiss: [centre frequency, start, length, sharpness, volume]
const TONES = {
  chip: [[3100, 0, 0.05, 'sine', 0.05], [4700, 0, 0.03, 'sine', 0.03], [3500, 0.045, 0.05, 'sine', 0.03]],
  win: [[523, 0, 0.5, 'sine', 0.06], [659, 0.09, 0.5, 'sine', 0.06], [784, 0.18, 0.7, 'sine', 0.06], [1568, 0.18, 0.5, 'sine', 0.015]],
  lose: [[196, 0, 0.35, 'sine', 0.09], [147, 0.14, 0.5, 'sine', 0.09]],
  boom: [[74, 0, 0.7, 'sine', 0.25], [46, 0.02, 0.9, 'sine', 0.25]],
  page: [[392, 0, 0.5, 'sine', 0.018]],
}
const HISS = {
  chip: [[4200, 0, 0.018, 3, 0.16], [3600, 0.045, 0.016, 3, 0.1]],
  card: [[2400, 0, 0.07, 0.8, 0.1], [900, 0.05, 0.03, 1, 0.12]],
  tick: [[2900, 0, 0.012, 6, 0.22]],
  boom: [[180, 0, 0.6, 0.6, 0.5]],
  page: [[1500, 0, 0.12, 0.7, 0.03]],
}

export function play(name) {
  try {
    const { ctx: c } = audio()
    const shape = (at, length, volume) => {
      const g = c.createGain()
      const t = c.currentTime + at
      g.gain.setValueAtTime(volume, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + length)
      g.connect(c.destination)
      return [g, t]
    }
    for (const [freq, at, length, type, volume] of TONES[name] ?? []) {
      const [g, t] = shape(at, length, volume)
      const o = c.createOscillator()
      o.type = type
      o.frequency.value = freq
      o.connect(g)
      o.start(t)
      o.stop(t + length)
    }
    for (const [freq, at, length, q, volume] of HISS[name] ?? []) {
      const [g, t] = shape(at, length, volume)
      const s = c.createBufferSource()
      const f = c.createBiquadFilter()
      s.buffer = noise
      f.type = 'bandpass'
      f.frequency.value = freq
      f.Q.value = q
      s.connect(f).connect(g)
      s.start(t, Math.random())
      s.stop(t + length)
    }
  } catch { /* no audio available */ }
}
