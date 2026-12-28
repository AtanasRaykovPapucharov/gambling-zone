<template>
  <div class="last">
    <p role="status">{{ note || $t('story.game.card.pick') }}</p>
    <div class="two">
      <div v-for="i in [0, 1]" :key="`${round}-${i}`" class="side" :class="{ mine: pick === i }">
        <button type="button" :disabled="pick !== null" :aria-label="$t('story.game.card.back', { n: i + 1 })" @click="take(i)"><PlayingCard :card="cards[i]" :hidden="!shown.includes(i)" /></button>
        <span>{{ pick === null ? '' : $t(`story.game.card.${pick === i ? 'mine' : 'hers'}`) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PlayingCard from '@/components/ui/PlayingCard.vue'
import { freshDeck } from '@/engines/cards.js'
import { useTable } from '@/composables/useTable.js'

const emit = defineEmits(['begin', 'end'])
const { t } = useI18n()
const { sound, sleep } = useTable()
const cards = ref(freshDeck(1).slice(0, 2))
const pick = ref(null)
const shown = ref([])
const round = ref(0)
const note = ref('')

async function take(i) {
  pick.value = i
  note.value = ''
  emit('begin')
  sound('card')
  await sleep(900)
  shown.value = [1 - i] // hers first
  sound('card')
  await sleep(1600)
  shown.value = [0, 1]
  sound('card')
  await sleep(900)
  const [me, her] = [cards.value[i].r, cards.value[1 - i].r]
  if (me === her) {
    note.value = t('story.game.card.tie')
    await sleep(1700)
    round.value++
    shown.value = []
    pick.value = null
    cards.value = freshDeck(1).slice(0, 2)
    return
  }
  const how = me > her ? 'win' : 'lose'
  sound(how)
  emit('end', how, t(`story.game.card.${how}`))
}
</script>

<style lang="scss" scoped>
.last { text-align: center; p { font-size: 18px; font-weight: 650; min-height: 26px; margin: 0 0 14px; } }
.two { --card: clamp(100px, 37cqw, 176px); display: flex; justify-content: center; gap: clamp(16px, 6cqw, 60px); }
button { appearance: none; border: 0; background: none; padding: 0; cursor: pointer; display: block; transition: transform 0.35s; border-radius: 12px; &:hover:not(:disabled) { transform: translateY(-10px); } }
.side span { display: block; margin-top: 12px; min-height: 24px; font-weight: 600; }
.mine button { transform: translateY(-8px); } .mine span { color: var(--amber); }
</style>
