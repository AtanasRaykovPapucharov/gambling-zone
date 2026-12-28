<template>
  <div class="bet-amount">
    <ChipTray :disabled="disabled" @add="(c) => $emit('update:modelValue', modelValue + c)" />
    <div class="field" :class="{ off: disabled }">
      <q-btn flat no-caps class="step" :label="$t('bet.half')" :aria-label="$t('bet.halfLong')" :disable="disabled" @click="set(modelValue / 2)" />
      <label>
        <span>{{ label || $t('bet.amount') }}</span>
        <input
          :value="modelValue" type="number" inputmode="numeric" min="0" step="1" :disabled="disabled"
          @input="(e) => $emit('update:modelValue', clean(e.target.value))" @blur="(e) => { e.target.value = modelValue }" @focus="(e) => e.target.select()"
        >
      </label>
      <q-btn flat no-caps class="step" :label="$t('bet.double')" :aria-label="$t('bet.doubleLong')" :disable="disabled" @click="set(modelValue * 2)" />
      <q-btn flat class="step x" icon="close" :disable="disabled || !modelValue" :aria-label="$t('bet.clear')" @click="$emit('update:modelValue', 0)" />
    </div>
  </div>
</template>

<script setup>
import ChipTray from '@/components/ui/ChipTray.vue'
import { useWalletStore } from '@/stores/wallet.js'

defineProps({
  modelValue: { type: Number, required: true },
  label: { type: String, default: '' },
  disabled: Boolean,
})
const emit = defineEmits(['update:modelValue'])
const wallet = useWalletStore()
const clean = (v) => Math.max(0, Math.min(1e9, Math.floor(Number(v) || 0)))
// Halving and doubling stay between one credit and what the balance can cover.
const set = (v) => emit('update:modelValue', Math.max(1, Math.min(Math.floor(v), Math.max(1, Math.floor(wallet.balance)))))
</script>

<style lang="scss" scoped>
.bet-amount { display: contents; }
.field {
  display: flex;
  align-items: stretch;
  height: 52px;
  width: 262px;
  background: #0a161d;
  border: 1px solid rgba(190, 225, 232, 0.24);
  border-radius: 6px;
  &:focus-within { box-shadow: 0 0 0 2px var(--amber); }
  &.off { opacity: 0.55; }
}
label { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: text;
  span { font-size: 13px; line-height: 1.1; opacity: 0.85; white-space: nowrap; }
}
input {
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: var(--text);
  text-align: center;
  font-family: var(--display);
  font-weight: 800;
  font-size: 27px;
  line-height: 1;
  outline: none;
  appearance: textfield;
  &::-webkit-inner-spin-button { display: none; }
}
.step { min-width: 46px; padding: 0 6px; font-size: 18px; }
.x { min-width: 38px; }
@media (max-width: 599px) { .field { flex: 1 1 200px; width: auto; } .step { min-width: 40px; } .x { min-width: 32px; padding: 0 2px; } }
</style>
