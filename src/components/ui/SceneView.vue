<template>
  <div class="scene" aria-hidden="true">
    <img :src="SCENES[name]" alt="" class="still" :style="{ objectPosition: `${focus * 100}% 50%` }">
    <canvas v-if="live" ref="canvas" :class="{ ready }" />
  </div>
</template>

<script>
const files = import.meta.glob('@/assets/scenes/*.webp', { eager: true, import: 'default', query: '?url' })
const maps = import.meta.glob('@/assets/depth/*.webp', { eager: true, import: 'default', query: '?url' })
const byName = (all) => Object.fromEntries(Object.entries(all).map(([p, url]) => [p.split('/').pop().replace('.webp', ''), url]))
export const SCENES = byName(files)
/** The same frames at 480 px, for lists and portraits. */
export const SMALL = byName(import.meta.glob('@/assets/small/*.webp', { eager: true, import: 'default', query: '?url' }))
const DEPTHS = byName(maps)

/** Fetches a scene ahead of time, so the next page opens without a flash. */
export function preloadScene(name) {
  if (!SCENES[name] || navigator.connection?.saveData) return
  for (const src of [SCENES[name], DEPTHS[name]].filter(Boolean)) { const i = new Image(); i.src = src }
}
</script>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'

/**
 * A rendered frame given depth again: a small shader shifts near things more than far ones as
 * the pointer (or the phone) moves, and adds snow or rain. Falls back to the plain picture.
 */
const props = defineProps({
  name: { type: String, required: true },
  weather: { type: String, default: '' }, // 'snow' | 'rain' | 'dust' | ''
  focus: { type: Number, default: 0.5 }, // which part of the width a narrow screen keeps
  shake: Boolean,
  title: { type: Array, default: null }, // words that stand in the picture, behind whatever is near
})
const settings = useSettingsStore()

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'
const FRAG = `precision highp float;varying vec2 v;
uniform sampler2D a,da,b,db,txt;uniform float words;float dz;uniform float mixv,t,aspA,aspB,asp,zoom,weather,focus;uniform vec2 sh;
vec2 fit(vec2 u,float ia){vec2 s=asp>ia?vec2(1.,ia/asp):vec2(asp/ia,1.);vec2 c=vec2(clamp(focus,s.x*.5,1.-s.x*.5),.5);return (u-.5)*s*zoom+c;}
vec3 look(sampler2D i,sampler2D d,float ia){vec2 u=fit(v,ia);vec2 q=u;for(int k=0;k<4;k++){float z=texture2D(d,q).r;q=u+sh*(z-.45);}dz=texture2D(d,q).r;return texture2D(i,clamp(q,.002,.998)).rgb;}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float flakes(vec2 u,float s,float sp,float r){u.x*=asp;u=u*s+vec2(sin(t*.3+s)*.4,t*sp);vec2 c=floor(u),f=fract(u)-.5;float n=h(c);f+=vec2(sin(t*(.4+n)+n*6.),cos(n*9.))*.28;return smoothstep(r,0.,length(f))*step(.62,n);}
float drops(vec2 u,float s,float sp){u.x*=asp;u=vec2(u.x*s+u.y*s*.10,u.y*s*.055+t*sp);vec2 c=floor(u);float n=h(c);vec2 f=fract(u);return step(.80,n)*smoothstep(.06,0.,abs(f.x-.5))*smoothstep(0.,.5,f.y)*smoothstep(1.,.6,f.y);}
void main(){vec3 c=look(a,da,aspA);if(words>0.){float k=texture2D(txt,v+sh*.12).r*(1.-smoothstep(.40,.50,dz));c=mix(c,vec3(1.,.955,.88)*(.80+.20*v.y),k*words);}if(mixv>0.)c=mix(c,look(b,db,aspB),smoothstep(0.,1.,mixv));
if(weather>.5&&weather<1.5)c+=vec3(.75,.85,.95)*(flakes(v,9.,.55,.10)*.55+flakes(v+.3,17.,.75,.13)*.4+flakes(v+.7,30.,.95,.16)*.25);
else if(weather>1.5&&weather<2.5)c+=vec3(.6,.72,.8)*(drops(v,60.,2.3)*.30+drops(v+.37,110.,3.1)*.18);
else if(weather>2.5)c+=vec3(1.,.82,.6)*(flakes(v,7.,-.05,.05)*.35+flakes(v+.4,15.,-.08,.07)*.2);
gl_FragColor=vec4(c,1.);}`

// A picture without a depth map stays flat: one grey pixel.
const FLAT = 'data:image/gif;base64,R0lGODlhAQABAIAAAHNzcwAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw=='
const canvas = ref(null)
const ready = ref(false)
const live = ref(true)
const still = !settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches

let gl = null
let u = {}
let frame = 0
let last = 0
let current = null
let incoming = null
let blend = 0
let dead = false
const aim = { x: 0, y: 0 }
const at = { x: 0, y: 0 }

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
function texture(img, unit = 5) {
  const tx = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, tx)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
  for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val)
  return tx
}
async function fetchScene(name) {
  const [img, dep] = await Promise.all([load(SCENES[name]), load(DEPTHS[name] ?? FLAT)])
  if (dead || !gl) return null
  return { name, tex: texture(img), depth: texture(dep), ratio: img.width / img.height }
}
const free = (s) => { if (s && gl) { gl.deleteTexture(s.tex); gl.deleteTexture(s.depth) } }

function start() {
  gl = canvas.value?.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) { live.value = false; return false }
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const pr = gl.createProgram()
  gl.attachShader(pr, compile(gl.VERTEX_SHADER, VERT))
  gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; live.value = false; return false }
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(pr, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0)
  u = Object.fromEntries(['a', 'da', 'b', 'db', 'mixv', 't', 'aspA', 'aspB', 'asp', 'zoom', 'weather', 'focus', 'sh', 'txt', 'words'].map((k) => [k, gl.getUniformLocation(pr, k)]))
  ;['a', 'da', 'b', 'db', 'txt'].forEach((k, i) => gl.uniform1i(u[k], i))
  return true
}

function size() {
  const el = canvas.value
  if (!el || !gl) return
  const dpr = Math.min(devicePixelRatio || 1, 1.5)
  const w = Math.round(el.clientWidth * dpr)
  const hgt = Math.round(el.clientHeight * dpr)
  if (el.width !== w || el.height !== hgt) { el.width = w; el.height = hgt; gl.viewport(0, 0, w, hgt); lettering() }
}

/** Draws the title into a texture the size of the view; the shader puts it into the scene. */
let words = null
function lettering() {
  if (!gl || !props.title) return
  const { width: w, height: hgt } = canvas.value
  const c = document.createElement('canvas')
  c.width = w
  c.height = hgt
  const g = c.getContext('2d')
  g.fillRect(0, 0, w, hgt)
  g.fillStyle = '#fff'
  const stacked = w / hgt < 1.05
  const lines = (stacked ? props.title : [props.title.join(' ')]).map((x) => x.toUpperCase())
  g.font = `850 100px ${getComputedStyle(document.documentElement).getPropertyValue('--display')}`
  const wide = Math.max(...lines.map((x) => g.measureText(x).width))
  // On a wide screen the words stand in the gap of the skyline, so they are placed in the picture's own coordinates.
  const ia = current?.ratio ?? 16 / 9
  const asp = w / hgt
  const X = (x) => ((x - 0.5) / ((asp > ia ? 1 : asp / ia) * 0.955) + 0.5) * w
  const Y = (y) => ((y - 0.5) / ((asp > ia ? ia / asp : 1) * 0.955) + 0.5) * hgt
  const left = Math.max(w * 0.045, X(0.122))
  const room = stacked ? w * 0.88 : X(0.735) - left
  const px = Math.min((100 * room) / wide, hgt * (stacked ? 0.17 : 0.4))
  g.font = g.font.replace(/[\d.]+px/, `${px}px`)
  g.textAlign = stacked ? 'center' : 'left'
  lines.forEach((x, i) => g.fillText(x, stacked ? w / 2 : left, stacked ? hgt * 0.115 + px * (0.5 + i * 0.8) : Y(0.445)))
  if (words) gl.deleteTexture(words)
  words = texture(c, 4)
}

function draw(now) {
  if (dead) return
  frame = 0
  if (!still) next()
  if (now - last < 30 && !still) return // about thirty frames a second is plenty for a slow drift
  const dt = Math.min(100, now - last)
  last = now
  if (!gl || !current) return
  size()
  at.x += (aim.x - at.x) * 0.06
  at.y += (aim.y - at.y) * 0.06
  const s = now / 1000
  const jolt = props.shake ? Math.sin(s * 47) * 0.004 + Math.sin(s * 71) * 0.003 : 0
  const bind = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex) }
  if (incoming) {
    blend = still ? 1 : Math.min(1, blend + dt / 900)
    if (blend >= 1) { free(current); current = incoming; incoming = null; blend = 0 }
  }
  const other = incoming ?? current
  bind(0, current.tex); bind(1, current.depth); bind(2, other.tex); bind(3, other.depth)
  gl.uniform1f(u.words, words && current.name === props.name ? 1 : 0)
  gl.uniform1f(u.mixv, incoming ? blend : 0)
  gl.uniform1f(u.aspA, current.ratio)
  gl.uniform1f(u.aspB, other.ratio)
  gl.uniform1f(u.asp, canvas.value.width / Math.max(1, canvas.value.height))
  gl.uniform1f(u.t, s % 1000)
  gl.uniform1f(u.zoom, 0.955 - 0.012 * Math.sin(s * 0.07))
  gl.uniform1f(u.focus, props.focus)
  gl.uniform1f(u.weather, still ? 0 : { snow: 1, rain: 2, dust: 3 }[props.weather] ?? 0)
  gl.uniform2f(u.sh, at.x * 0.022 + Math.sin(s * 0.21) * 0.007 + jolt, at.y * 0.014 + Math.cos(s * 0.17) * 0.004 + jolt)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  ready.value = true
}
const next = () => { if (!frame && !dead && !document.hidden) frame = requestAnimationFrame(draw) }

let wanted = ''
async function show(name) {
  wanted = name
  try {
    const s = await fetchScene(name)
    if (!s || wanted !== name) { free(s); return }
    if (!current) current = s
    else { free(incoming); incoming = s; blend = 0 }
    next()
  } catch { live.value = false }
}

const onPointer = (e) => { aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = -((e.clientY / innerHeight) * 2 - 1) }
const onTilt = (e) => { if (e.gamma == null) return; aim.x = Math.max(-1, Math.min(1, e.gamma / 28)); aim.y = Math.max(-1, Math.min(1, (e.beta - 42) / 34)) }
const onVisible = () => { if (!document.hidden) { last = performance.now(); next() } }
const onLost = (e) => { e.preventDefault(); live.value = false }

onMounted(() => {
  if (!start()) return
  canvas.value.addEventListener('webglcontextlost', onLost)
  show(props.name)
  if (props.title) document.fonts?.load('800 100px "Sofia Sans Extra Condensed Variable"', props.title.join('')).then(() => { if (!dead && gl) { lettering(); next() } })
  if (still) { addEventListener('resize', next); return }
  addEventListener('pointermove', onPointer, { passive: true })
  addEventListener('deviceorientation', onTilt)
  document.addEventListener('visibilitychange', onVisible)
})
watch(() => props.name, (n) => { if (gl) show(n) })
watch(() => props.title, () => { lettering(); next() })
onBeforeUnmount(() => {
  dead = true
  cancelAnimationFrame(frame)
  removeEventListener('resize', next)
  removeEventListener('pointermove', onPointer)
  removeEventListener('deviceorientation', onTilt)
  document.removeEventListener('visibilitychange', onVisible)
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
})
</script>

<style lang="scss" scoped>
.scene { position: absolute; inset: 0; overflow: hidden; background: var(--night); }
.still, canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.still { object-fit: cover; }
canvas { opacity: 0; transition: opacity 0.4s; }
canvas.ready { opacity: 1; }
</style>
