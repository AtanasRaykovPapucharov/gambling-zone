<template><canvas ref="canvas" aria-hidden="true" /></template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import things from '@/assets/art/things.webp'

// A handful of brass coins thrown up from behind the result, turning as they fall.
const COUNT = 46
const LIFE = 2300
const canvas = ref(null)
let frame = 0

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const img = new Image()
  img.onload = () => {
    const el = canvas.value
    if (!el) return
    const k = Math.min(devicePixelRatio || 1, 2)
    const w = el.clientWidth
    const h = el.clientHeight
    el.width = w * k
    el.height = h * k
    const g = el.getContext('2d')
    const cell = img.width / 6
    const coins = Array.from({ length: COUNT }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 120, y: h - 30, vx: (Math.random() - 0.5) * Math.min(w, 900) * 0.95, vy: -h * (0.95 + Math.random() * 0.85),
      size: 20 + Math.random() * 24, spin: 5 + Math.random() * 9, tilt: Math.random() * 6, turn: (Math.random() - 0.5) * 5,
    }))
    let from = 0
    const draw = (now) => {
      from ||= now
      const s = (now - from) / 1000
      if (s * 1000 > LIFE) { g.clearRect(0, 0, el.width, el.height); return }
      g.setTransform(k, 0, 0, k, 0, 0)
      g.clearRect(0, 0, w, h)
      g.globalAlpha = Math.min(1, (LIFE - s * 1000) / 500)
      for (const c of coins) {
        g.save()
        g.translate(c.x + c.vx * s, c.y + c.vy * s + h * 1.25 * s * s)
        g.rotate(c.turn * s)
        g.scale(Math.cos(c.tilt + c.spin * s), 1)
        g.drawImage(img, cell * 4, 0, cell, cell, -c.size / 2, -c.size / 2, c.size, c.size)
        g.restore()
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
  }
  img.src = things
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<style scoped>canvas { position: absolute; left: 0; right: 0; bottom: 100%; width: 100%; height: min(60vh, 520px); pointer-events: none; z-index: 2; }</style>
