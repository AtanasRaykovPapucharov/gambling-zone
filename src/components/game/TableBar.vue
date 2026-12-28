<template>
  <div class="bar">
    <ChipTray v-model="chip" select :disabled="disabled" />
    <div class="sum"><span>{{ $t('bet.onTable') }}</span><b>{{ money(b.total.value) }}</b></div>
    <q-btn outline icon="undo" class="tool" :aria-label="$t('bet.undo')" :disable="disabled || !b.canUndo.value" @click="b.undo()"><q-tooltip>{{ $t('bet.undo') }}</q-tooltip></q-btn>
    <q-btn v-if="b.canRepeat.value" outline no-caps class="tool" icon="replay" :label="$q.screen.gt.xs ? $t('bet.repeat') : undefined" :aria-label="$t('bet.repeat')" :disable="disabled" @click="b.repeat()" />
    <q-btn v-else outline no-caps class="tool" icon="delete_outline" :label="$q.screen.gt.xs ? $t('bet.clear') : undefined" :aria-label="$t('bet.clear')" :disable="disabled || !b.total.value" @click="b.clear()" />
    <q-btn unelevated color="primary" no-caps class="go" :label="action" :disable="disabled || !b.total.value" @click="$emit('go')" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import ChipTray from '@/components/ui/ChipTray.vue'
import { useFormat } from '@/composables/useFormat.js'

const props = defineProps({
  b: { type: Object, required: true }, // from useBets()
  action: { type: String, required: true },
  disabled: Boolean,
})
defineEmits(['go'])
const { money } = useFormat()
const chip = computed({
  get: () => props.b.chip.value,
  set: (v) => props.b.pick(v),
})
</script>

<style lang="scss" scoped>
.sum { min-width: 92px; text-align: center; line-height: 1.1; span { display: block; font-size: 13px; opacity: 0.85; } b { font-family: var(--display); font-size: 27px; } }
.tool { min-height: 52px; padding: 0 14px; }
@media (max-width: 599px) {
  .sum { min-width: 58px; }
  .tool { padding: 0 10px; }
}
</style>
