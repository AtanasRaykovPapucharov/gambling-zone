<template>
  <div
    class="playing-card" :class="[card ? `s${card.s}` : '', { red: card && isRed(card), dim, lit }]" role="img"
    :aria-label="faceUp ? `${rankLabel(card.r)} ${$t(`suits.${card.s}`)}` : $t('table.hiddenCard')"
  >
    <div class="turn" :class="{ down: !faceUp }">
      <div class="face">
        <template v-if="faceUp">
          <span class="corner">{{ rankLabel(card.r) }}<small>{{ SUITS[card.s] }}</small></span>
          <span class="big">{{ SUITS[card.s] }}</span>
          <span v-if="card.r >= 11 && card.r <= 13" class="court"><span v-for="i in 2" :key="i">{{ rankLabel(card.r) }}<small>{{ SUITS[card.s] }}</small></span></span>
          <span v-else class="art"><i v-for="(p, i) in pips" :key="i" :class="{ flip: p[1] > 50, ace: card.r === 14 }" :style="{ left: `${p[0]}%`, top: `${p[1]}%` }">{{ SUITS[card.s] }}</i></span>
          <span class="corner end">{{ rankLabel(card.r) }}<small>{{ SUITS[card.s] }}</small></span>
        </template>
      </div>
      <div class="face back" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { SUITS, isRed, rankLabel } from '@/engines/cards.js'

const props = defineProps({
  card: { type: Object, default: null },
  hidden: Boolean,
  dim: Boolean,
  lit: Boolean,
})
const faceUp = computed(() => !!props.card && !props.hidden)

// The traditional pip layouts, as percentages of the middle of the card.
const L = 18
const C = 50
const R = 82
const col = (x, ...ys) => ys.map((y) => [x, y])
const sides = (...ys) => [...col(L, ...ys), ...col(R, ...ys)]
const PIPS = {
  14: col(C, 50),
  2: col(C, 8, 92),
  3: col(C, 8, 50, 92),
  4: sides(8, 92),
  5: [...sides(8, 92), [C, 50]],
  6: sides(8, 50, 92),
  7: [...sides(8, 50, 92), [C, 29]],
  8: [...sides(8, 50, 92), [C, 29], [C, 71]],
  9: [...sides(8, 36, 64, 92), [C, 50]],
  10: [...sides(8, 36, 64, 92), [C, 22], [C, 78]],
}
const pips = computed(() => PIPS[props.card.r] ?? [])
</script>

<style lang="scss" scoped>
.playing-card {
  --w: var(--card, 76px);
  --ink: #12171b;
  width: var(--w);
  height: calc(var(--w) * 1.4);
  flex: none;
  container-type: inline-size;
  perspective: 700px;
  color: var(--ink);
  animation: deal 0.32s cubic-bezier(0.2, 0.7, 0.3, 1);
  transition: transform 0.15s, opacity 0.15s;
  user-select: none;
}
.red { --ink: #c01f2b; }
.turn { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform 0.45s cubic-bezier(0.4, 0.1, 0.3, 1); }
.down { transform: rotateY(180deg); }
.face {
  position: absolute;
  inset: 0;
  background: linear-gradient(152deg, #fff 0 34%, #f3f1ec 62%, #e2e2e0);
  border-radius: calc(var(--w) * 0.075);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.8), 0 1px 1px rgba(0, 0, 0, 0.45), 0 7px 13px -2px rgba(0, 0, 0, 0.5);
  backface-visibility: hidden;
}
.back { transform: rotateY(180deg); background: #0c242a var(--card-back) center / cover; box-shadow: inset 0 0 0 1px rgba(255, 215, 154, 0.35), 0 7px 13px -2px rgba(0, 0, 0, 0.5); }
.dim { opacity: 0.45; }
.lit .face { box-shadow: 0 0 0 3px var(--amber), 0 0 24px rgba(var(--accent), 0.55); }
.corner {
  position: absolute;
  top: 4%;
  left: 6%;
  min-width: 18%;
  font-family: var(--display);
  font-weight: 800;
  font-size: calc(var(--w) * 0.42);
  line-height: 0.85;
  text-align: center;
  small { display: block; font-size: 0.62em; line-height: 1; }
}
small, .big, i { font-family: Arial, 'Segoe UI Symbol', 'Noto Sans Symbols2', sans-serif; font-style: normal; }
.big { position: absolute; right: 8%; bottom: 2%; font-size: calc(var(--w) * 0.62); line-height: 1.1; }
.art, .court, .corner.end { display: none; }

/* With enough room a card gets its real pips, and courts their double-headed plate. */
@container (min-width: 84px) {
  .big { display: none; }
  .corner { font-size: calc(var(--w) * 0.25); left: 5%; top: 3.5%; min-width: 14%; }
  .corner.end { display: block; left: auto; right: 5%; top: auto; bottom: 3.5%; transform: rotate(180deg); }
  .art { display: block; position: absolute; inset: 12% 24%; }
  i { position: absolute; font-size: calc(var(--w) * 0.24); line-height: 1; transform: translate(-50%, -50%); }
  i.flip { transform: translate(-50%, -50%) rotate(180deg); }
  i.ace { font-size: calc(var(--w) * 0.62); }
  .court { display: block; position: absolute; inset: 9% 22%; border-radius: calc(var(--w) * 0.03); overflow: hidden; box-shadow: inset 0 0 0 1.5px var(--ink);
    > span { position: absolute; inset: 0; clip-path: polygon(0 0, 100% 0, 100% 36%, 0 64%); background: var(--ink); color: #fff; font-family: var(--display); font-weight: 800; font-size: calc(var(--w) * 0.58); line-height: 1; text-align: left; padding: 2% 0 0 11%; }
    > span + span { transform: rotate(180deg); background: none; color: var(--ink); }
    small { position: absolute; right: 9%; top: 7%; font-size: 0.42em; line-height: 1; }
  }
}
:global(:root[data-face='large'] .playing-card .art), :global(:root[data-face='large'] .playing-card .court), :global(:root[data-face='large'] .playing-card .corner.end) { display: none !important; }
:global(:root[data-face='large'] .playing-card .big) { display: block !important; }
:global(:root[data-face='large'] .playing-card .corner) { font-size: calc(var(--w) * 0.42) !important; top: 4% !important; left: 6% !important; }
@keyframes deal {
  from { transform: translate(70px, -110px) rotate(12deg); opacity: 0; }
}
</style>
