<template>
  <q-page class="shell" :class="`felt-${cat}`">
    <div class="room" aria-hidden="true"><div class="table" /></div>
    <div class="felt" :class="{ wide }"><slot /></div>
    <div class="note"><span v-if="hint && !result?.text && result?.net == null" class="hint">{{ hint }}</span></div>

    <div class="dock">
      <WinBurst v-if="result?.big" :key="result.net" />
      <div class="result" role="status">
        <div v-if="result?.text || result?.net != null" :key="`${result.text}${result.net}`" class="ticket" :class="{ won: result.net > 0 }">
          <span v-if="result.text">{{ result.text }}</span>
          <b v-if="result.net != null">{{ net(result.net) }}</b>
        </div>
      </div>
      <div ref="rail" class="rail"><slot name="controls" /></div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import WinBurst from '@/components/ui/WinBurst.vue'
import { GAMES } from '@/data/games.js'
import { useFormat } from '@/composables/useFormat.js'

const props = defineProps({
  game: { type: String, required: true },
  result: { type: Object, default: null },
  hint: { type: String, default: '' },
  wide: Boolean,
})
const { net } = useFormat()
const rail = ref(null)
const cat = computed(() => GAMES.find((g) => g.id === props.game).cat)

// The space bar presses the main button (deal, spin, roll) unless a control has the focus.
function onKey(e) {
  if (e.code !== 'Space' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
  if (document.querySelector('.q-dialog, .q-menu')) return
  if (e.target instanceof Element && e.target.closest('button, a, input, textarea, [role=slider], [role=switch], [role=radio]')) return
  const go = rail.value?.querySelector('.go:not([disabled])')
  if (!go) return
  e.preventDefault()
  go.click()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style lang="scss" scoped>
.shell { display: flex; flex-direction: column; position: relative; }
.room { position: absolute; inset: 0; overflow: hidden; background: #03070a url('@/assets/art/hall-soft.webp') top center / max(100%, 900px) auto no-repeat; }
/* The far edge of the table: leather, a brass inlay, then cloth under a lamp. */
.table {
  position: absolute;
  inset: 26px -14% -30px;
  border-radius: 50% 50% 0 0 / 170px;
  border: 17px solid #0a0f13;
  border-top-color: #1c252b;
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .22 -.06'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),
    radial-gradient(ellipse 52% 62% at 50% 30%, rgba(var(--glow), 0.17), transparent 78%),
    radial-gradient(ellipse 72% 88% at 50% 26%, var(--felt), var(--felt-deep) 92%);
  box-shadow: 0 -10px 44px rgba(0, 0, 0, 0.75), inset 0 0 0 2px rgba(217, 162, 90, 0.75), inset 0 22px 38px rgba(0, 0, 0, 0.55);
}
.felt {
  --card: clamp(64px, min(9vw, (100vh - 460px) / 2.8), 150px);
  position: relative;
  flex: 1;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  overflow-x: clip; /* the corners of a turning wheel */
  padding: 64px 40px 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
  &.wide { max-width: 1560px; }
}
.dock { position: sticky; bottom: 0; z-index: 5; }
/* The hint sits under the table; the result floats over the same strip, so nothing jumps. */
.note { min-height: 54px; z-index: 1; padding: 0 28px 10px; display: flex; align-items: flex-end; justify-content: center; text-align: center; position: relative; }
.result { position: absolute; left: 0; right: 0; bottom: 100%; padding: 0 12px 10px; display: flex; justify-content: center; text-align: center; pointer-events: none; }
.hint { padding: 5px 18px; border-radius: 20px; background: rgba(2, 7, 10, 0.6); font-size: 16px; line-height: 1.3; }
.ticket {
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
  display: flex;
  flex-wrap: wrap;
  gap: 0 14px;
  align-items: center;
  justify-content: center;
  padding: 6px 20px;
  background: rgba(2, 7, 10, 0.88);
  border-radius: 30px;
  font-size: 18px;
  line-height: 1.3;
  font-weight: 600;
  animation: show 0.22s ease-out;
  b { font-family: var(--display); font-weight: 800; font-size: 27px; line-height: 1.15; }
}
.won { background: var(--amber); color: #160d02; box-shadow: 0 0 44px rgba(var(--accent), 0.5); animation: win 0.5s cubic-bezier(0.2, 1.4, 0.4, 1); b { font-size: 34px; } }
.rail { background: linear-gradient(180deg, #14212a, #070d12 60%); padding: 12px 16px max(12px, env(safe-area-inset-bottom)); border-top: 1px solid rgba(217, 162, 90, 0.6); box-shadow: 0 -14px 30px rgba(0, 0, 0, 0.45); }
@keyframes show { from { opacity: 0; transform: translateY(8px); } }
@keyframes win { from { transform: scale(0.7); } }
@media (max-width: 759px) {
  .table { inset: 10px -22% -20px; border-width: 11px; border-radius: 50% 50% 0 0 / 90px; }
  .felt { --card: clamp(64px, min(23vw, (100vh - 510px) / 2.8), 116px); padding: 34px 14px 8px; gap: 12px; }
  .note { min-height: 48px; padding: 0 22px 8px; }
  .result { padding-bottom: 8px; }
  .hint, .ticket { font-size: 15px; }
  .ticket b { font-size: 24px; }
  .won b { font-size: 28px; }
  .rail { padding: 8px 10px 10px; }
}
@media (min-width: 760px) and (max-height: 780px) {
  .table { top: 8px; border-width: 13px; border-radius: 50% 50% 0 0 / 120px; }
  .felt { padding-top: 36px; gap: 11px; }
  .note { min-height: 46px; padding-bottom: 7px; }
  .rail { padding-top: 9px; padding-bottom: 9px; }
}
/* A phone on its side has no room for a docked rail. */
@media (max-height: 480px) { .dock { position: relative; } }
</style>
