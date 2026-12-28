<template>
  <h3>{{ $t('dialog.ranking') }}</h3>
  <ol>
    <li v-for="h in HANDS" :key="h.key">
      <strong>{{ $t(`hands.${h.key}`) }}</strong>
      <span class="cards"><PlayingCard v-for="(c, i) in h.cards" :key="i" :card="c" :dim="i >= h.uses" /></span>
    </li>
  </ol>
</template>

<script setup>
import PlayingCard from '@/components/ui/PlayingCard.vue'
import { parseCards } from '@/engines/cards.js'

// uses: how many of the five cards make the hand; the rest are kickers.
const HANDS = [
  ['royalFlush', 'As Ks Qs Js 10s', 5], ['straightFlush', '9h 8h 7h 6h 5h', 5], ['quads', 'Qs Qh Qd Qc 4s', 4],
  ['fullHouse', 'Kh Kd Ks 8c 8h', 5], ['flush', 'Ad Jd 8d 6d 3d', 5], ['straight', '10c 9d 8s 7h 6c', 5],
  ['trips', '7s 7d 7h Kc 2d', 3], ['twoPair', 'Jh Jc 5s 5d Ah', 4], ['pair', 'As Ah 9c 6d 3s', 2], ['highCard', 'Ah Qs 9d 6c 3h', 1],
].map(([key, cards, uses]) => ({ key, uses, cards: parseCards(cards) }))
</script>

<style lang="scss" scoped>
h3 { font-size: 19px; font-weight: 750; margin: 0 0 8px; line-height: 1.3; }
ol { list-style: none; padding: 0; margin: 0; }
li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid var(--line); }
.cards { --card: clamp(36px, 9vw, 46px); display: flex; gap: 4px; }
</style>
