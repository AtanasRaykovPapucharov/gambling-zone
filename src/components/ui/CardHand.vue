<template>
  <div class="hand">
    <div v-if="label || total !== null" class="hand-head">
      <span v-if="label">{{ label }}</span>
      <b v-if="total !== null" class="hand-total">{{ total }}</b>
    </div>
    <div class="hand-cards" :class="{ overlap }" :style="{ '--n': Math.max(cards.length, slots) }">
      <PlayingCard
        v-for="(c, i) in cards" :key="i" :card="c" :hidden="hidden === true || hidden === i"
        :lit="lit.includes(c)" :dim="lit.length > 0 && !lit.includes(c)"
      />
      <div v-for="i in Math.max(0, slots - cards.length)" :key="`s${i}`" class="slot" />
    </div>
    <div v-if="note" class="hand-note">{{ note }}</div>
  </div>
</template>

<script setup>
import PlayingCard from './PlayingCard.vue'

defineProps({
  cards: { type: Array, default: () => [] },
  slots: { type: Number, default: 0 },
  hidden: { type: [Boolean, Number], default: false }, // true hides all, a number hides that index
  label: { type: String, default: '' },
  total: { type: [Number, String], default: null },
  note: { type: String, default: '' },
  lit: { type: Array, default: () => [] },
  overlap: Boolean,
})
</script>

<style lang="scss" scoped>
.hand { text-align: center; }
.hand-head { display: flex; gap: 8px; justify-content: center; align-items: center; min-height: 28px; margin-bottom: 6px; }
.hand-total { background: rgba(2, 7, 10, 0.72); padding: 1px 10px; border-radius: 20px; font-size: 17px; }
.hand-cards { display: flex; justify-content: center; gap: 6px; }
.hand-cards.overlap > * + * { margin-left: calc(var(--card, 76px) * -0.52); }
.hand-note { margin-top: 6px; font-weight: 650; }
.slot {
  width: var(--card, 76px);
  height: calc(var(--card, 76px) * 1.4);
  border: 1px solid rgba(var(--glow), 0.34);
  background: rgba(0, 0, 0, 0.14);
  border-radius: calc(var(--card, 76px) * 0.075);
  flex: none;
}
</style>
