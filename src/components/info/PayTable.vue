<template>
  <div class="wrap">
    <h3 v-if="table.title">{{ table.title }}</h3>
    <p v-if="table.note">{{ table.note }}</p>
    <div class="scroll">
      <table>
        <thead><tr><th v-for="(h, i) in table.head" :key="i">{{ h }}</th></tr></thead>
        <tbody>
          <tr v-for="(row, i) in table.rows" :key="i">
            <td v-for="(c, j) in row" :key="j"><SymbolIcon v-if="c.icon" :name="c.icon" size="44" /><template v-else>{{ c }}</template></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import SymbolIcon from '@/components/ui/SymbolIcon.vue'

defineProps({ table: { type: Object, required: true } })
</script>

<style lang="scss" scoped>
.wrap + .wrap { margin-top: 24px; }
h3 { font-size: 19px; font-weight: 750; line-height: 1.3; margin: 0 0 6px; }
p { margin: 0 0 8px; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th { font-weight: 700; border-bottom: 1px solid var(--amber); vertical-align: bottom; }
th, td { padding: 7px 10px; text-align: right; line-height: 1.3; &:first-child { text-align: left; padding-left: 0; } }
td { border-bottom: 1px solid var(--line); }
@media (max-width: 599px) { th, td { padding: 7px 5px; } }
</style>
