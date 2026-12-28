<template>
  <div class="tray" role="group" :aria-label="$t(select ? 'bet.pickChip' : 'bet.addChips')">
    <button
      v-for="c in chips" :key="c" type="button" class="closed" :disabled="disabled"
      :class="{ on: select && modelValue === c }" :aria-pressed="select ? modelValue === c : undefined"
      :aria-label="`${select ? '' : '+'}${c}`" @click="$emit(select ? 'update:modelValue' : 'add', c)"
    >
      <ChipToken :amount="c" />
    </button>
  </div>
</template>

<script setup>
import ChipToken from './ChipToken.vue'

defineProps({
  modelValue: { type: Number, default: 0 },
  select: Boolean, // pick one chip, or add chips one click at a time
  disabled: Boolean,
  chips: { type: Array, default: () => [5, 25, 100, 500, 1000] },
})
defineEmits(['update:modelValue', 'add'])
</script>

<style lang="scss" scoped>
.tray { display: flex; gap: 4px; }
button {
  --chip: 48px;
  background: none;
  border: 0;
  padding: 3px;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.12s;
  &:hover:not(:disabled) { transform: translateY(-3px); }
  &.on { box-shadow: 0 0 0 2px var(--amber), 0 0 18px rgba(var(--accent), 0.5); }
}
@media (max-width: 420px) { button { --chip: 42px; padding: 2px; } }
</style>
