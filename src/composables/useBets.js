import { computed, ref } from 'vue'

const sum = (bets) => Object.values(bets).reduce((s, x) => s + x, 0)

/** Chips on a betting layout with several spots (roulette, baccarat, sic bo, money wheel). */
export function useBets(round) {
  const chip = ref(25)
  const bets = ref({})
  const last = ref({})
  const past = ref([]) // earlier layouts, for undo
  const total = computed(() => sum(bets.value))

  function place(id, amount = chip.value) {
    if (round.busy.value || !round.stake(amount)) return
    if (round.result.net !== null) round.say('') // the old result makes room for the new round
    past.value.push(bets.value)
    bets.value = { ...bets.value, [id]: (bets.value[id] ?? 0) + amount }
  }

  /** Swaps the whole layout: everything staked goes back first, then the new total is staked. */
  function swap(next) {
    round.wallet.release(round.game)
    const need = sum(next)
    bets.value = !need || round.stake(need) ? { ...next } : {}
  }

  function undo() {
    if (!past.value.length) return
    swap(past.value.pop())
  }

  function clear() {
    past.value = []
    swap({})
  }

  /** Puts last round's chips back, if the balance allows it. */
  function repeat() {
    past.value = [{}]
    swap(last.value)
    if (!total.value) past.value = []
  }

  function finish() {
    last.value = { ...bets.value }
    bets.value = {}
    past.value = []
  }

  const canRepeat = computed(() => !total.value && sum(last.value) > 0)
  const canUndo = computed(() => past.value.length > 0)
  const pick = (v) => { chip.value = v }
  return { chip, pick, bets, total, place, undo, clear, repeat, finish, canRepeat, canUndo }
}
