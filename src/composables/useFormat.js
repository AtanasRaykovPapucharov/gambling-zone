import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export function useFormat() {
  const { locale } = useI18n()
  const plain = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 2, useGrouping: 'always' }))
  const signed = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 2, signDisplay: 'exceptZero', useGrouping: 'always' }))
  const percent = computed(() => new Intl.NumberFormat(locale.value, { style: 'percent', maximumFractionDigits: 2 }))
  return {
    money: (n) => plain.value.format(n),
    net: (n) => signed.value.format(n),
    pct: (n) => percent.value.format(n),
    times: (n) => `${plain.value.format(n)}×`,
  }
}
