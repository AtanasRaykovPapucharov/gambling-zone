<template>
  <section class="chart">
    <h3>{{ $t('dialog.chart.title') }}</h3>
    <ul class="legend"><li v-for="c in ['H', 'S', 'D', 'DS', 'P']" :key="c"><i :class="c">{{ $t(`dialog.chart.mark.${c}`) }}</i>{{ $t(`dialog.chart.${c}`) }}</li></ul>
    <div class="scroll">
      <table v-for="part in PARTS" :key="part.kind">
        <caption>{{ $t(`dialog.chart.${part.kind}`) }}</caption>
        <thead><tr><th :aria-label="$t('table.you')" /><th v-for="u in UPS" :key="u" scope="col">{{ u === 11 ? 'A' : u }}</th></tr></thead>
        <tbody>
          <tr v-for="row in part.rows" :key="row.label"><th scope="row">{{ row.label }}</th><td v-for="u in UPS" :key="u" :class="strategyCode(part.kind, row.value, u)">{{ $t(`dialog.chart.mark.${strategyCode(part.kind, row.value, u)}`) }}</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
import { strategyCode } from '@/engines/blackjack.js'

const UPS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
const row = (label, value) => ({ label, value })
const PARTS = [
  { kind: 'hard', rows: [row('17+', 17), row('13–16', 13), row('12', 12), row('11', 11), row('10', 10), row('9', 9), row('5–8', 8)] },
  { kind: 'soft', rows: [row('A 8+', 19), row('A 7', 18), row('A 6', 17), row('A 4–5', 15), row('A 2–3', 13)] },
  { kind: 'pair', rows: [row('A A', 11), row('10 10', 10), row('9 9', 9), row('8 8', 8), row('7 7', 7), row('6 6', 6), row('5 5', 5), row('4 4', 4), row('2–3', 3)] },
]
</script>

<style lang="scss" scoped>
.chart { margin-top: 26px; }
h3 { font-size: 19px; font-weight: 750; margin: 0 0 8px; line-height: 1.3; }
.legend { list-style: none; display: flex; flex-wrap: wrap; gap: 6px 18px; padding: 0; margin: 0 0 12px; li { display: flex; gap: 6px; align-items: center; } i { width: 30px; text-align: center; font-style: normal; font-weight: 700; line-height: 26px; } }
.scroll { overflow-x: auto; }
table { border-collapse: separate; border-spacing: 2px; width: 100%; max-width: 660px; margin-bottom: 14px; table-layout: fixed; }
caption { text-align: left; font-weight: 700; padding: 4px 0; }
th { font-weight: 700; padding: 3px 0; }
tbody th, thead th:first-child { width: 58px; text-align: left; white-space: nowrap; }
td { text-align: center; font-weight: 700; padding: 4px 0; }
.H { background: #26404d; }
.S { background: #9c232c; color: #fff; }
.D { background: #1c6b4a; color: #fff; }
.DS { background: #20607a; color: #fff; }
.P { background: #ffb65c; color: #160d02; }
</style>
