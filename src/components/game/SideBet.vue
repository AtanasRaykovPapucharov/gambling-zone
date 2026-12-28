<template>
  <label class="side">
    <span>{{ label }}</span>
    <input
      :value="modelValue ?? ''" type="number" :inputmode="step < 1 ? 'decimal' : 'numeric'" :min="min" :step="step" :disabled="disabled" :placeholder="placeholder"
      @change="(e) => $emit('update:modelValue', clean(e.target))" @focus="(e) => e.target.select()"
    >
  </label>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Number, default: null },
  label: { type: String, required: true },
  min: { type: Number, default: 0 },
  step: { type: Number, default: 1 },
  placeholder: { type: String, default: '0' },
  disabled: Boolean,
})
defineEmits(['update:modelValue'])

// Empty means "no side bet"; anything else is pulled up to the smallest allowed value.
function clean(el) {
  const raw = Number(el.value)
  const v = el.value === '' || !Number.isFinite(raw) ? null : Math.max(props.min, props.step < 1 ? Math.round(raw * 100) / 100 : Math.floor(raw))
  el.value = v ?? ''
  return v
}
</script>

<style lang="scss" scoped>
.side { height: 52px; width: 172px; padding: 5px 10px; background: #0a161d;
  border: 1px solid rgba(190, 225, 232, 0.24); border-radius: 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: text;
  &:focus-within { box-shadow: 0 0 0 2px var(--amber); }
  &:has(:disabled) { opacity: 0.55; }
  span { font-size: 13px; line-height: 1.1; opacity: 0.85; white-space: nowrap; }
}
input { width: 100%; padding: 0; border: 0; background: none; outline: none; color: var(--text); text-align: center; font-family: var(--display); font-weight: 800; font-size: 27px; line-height: 1; appearance: textfield; &::-webkit-inner-spin-button { display: none; } &::placeholder { color: rgba(233, 238, 240, 0.6); } }
@media (max-width: 599px) { .side { flex: 1 1 120px; width: auto; } }
</style>
