// Payout tables for the info dialog, built from the same constants the engines pay by.
// Each game returns [{ title?, note?, head: [], rows: [[cell, ...]] }]; a cell is text or { icon }.
import { ANTE_BONUS, PAIR_PLUS } from '@/engines/threecard.js'
import { RAISE_PAYS } from '@/engines/caribbean.js'
import { CATEGORY_KEYS, THREE_KEYS } from '@/engines/pokerHands.js'
import { BIG_SIX, bigSixPays } from '@/engines/bigsix.js'
import { TOTAL_PAYS } from '@/engines/sicbo.js'
import { FREE_SPINS, SCATTER_PAYS, SYMBOLS } from '@/engines/slots.js'
import { VP_TABLE } from '@/engines/videopoker.js'
import { KENO_PAYS, kenoReturn } from '@/engines/keno.js'
import { reachChance } from '@/engines/crash.js'
import { PLINKO_RISKS, PLINKO_ROWS, plinkoTable, slotChance } from '@/engines/plinko.js'
import { TILES, minesMultiplier } from '@/engines/mines.js'

export const PAYOUTS = {
  blackjack: ({ t, pct }) => [{
    head: [t('pays.bet'), t('pays.pay'), t('pays.edge')],
    rows: [
      [t('pays.bjNatural'), '3:2', ''],
      [t('pays.bjWin'), '1:1', pct(0.0044)],
      [t('pays.bjInsurance'), '2:1', pct(0.074)],
    ],
  }],

  threecard: ({ t, pct }) => [
    { head: [t('pays.bet'), t('pays.pay'), t('pays.edge')], rows: [[t('pays.antePlay'), '1:1', pct(0.0337)], [t('threecard.pairPlus'), '1:1 – 40:1', pct(0.0232)]] },
    {
      head: [t('pays.hand'), t('threecard.pairPlus'), t('threecard.anteBonus')],
      rows: THREE_KEYS.map((k, i) => [t(`hands.${k}`), `${PAIR_PLUS[i]}:1`, ANTE_BONUS[i] ? `${ANTE_BONUS[i]}:1` : '–']).slice(1).reverse(),
    },
  ],

  caribbean: ({ t, pct }) => [
    { head: [t('pays.bet'), t('pays.pay'), t('pays.edge')], rows: [[t('threecard.ante'), '1:1', pct(0.0522)]] },
    {
      title: t('pays.raiseTable'), head: [t('pays.hand'), t('pays.pay')],
      rows: [...CATEGORY_KEYS.map((k, i) => [t(`hands.${k}`), `${RAISE_PAYS[i]}:1`]).slice(2).reverse(), [t('pays.pairOrLess'), '1:1']],
    },
  ],

  baccarat: ({ t, pct }) => [{
    head: [t('pays.bet'), t('pays.pay'), t('pays.edge')],
    rows: [['banker', 0.0106], ['player', 0.0124], ['tie', 0.1436], ['playerPair', 0.1036], ['bankerPair', 0.1036]]
      .map(([id, e]) => [t(`baccarat.${id}`), t(`baccarat.pay.${id}`), pct(e)]),
  }],

  war: ({ t, pct }) => [{
    head: [t('pays.bet'), t('pays.pay'), t('pays.edge')],
    rows: [[t('pays.warMain'), '1:1', pct(0.029)], [t('pays.warBattle'), t('pays.warBattlePay'), ''], [t('pays.warTie'), '10:1', pct(0.1865)]],
  }],

  roulette: ({ t, pct }) => [{
    head: [t('pays.bet'), t('pays.pay'), t('pays.edge')],
    rows: [
      ['straight', '35:1'], ['split', '17:1'], ['street', '11:1'], ['trio', '11:1'], ['corner', '8:1'], ['firstFour', '8:1'], ['sixLine', '5:1'],
      ['dozen', '2:1'], ['column', '2:1'],
    ].map(([id, p]) => [t(`roulette.bets.${id}`), p, pct(1 / 37)]).concat([
      [`${t('roulette.bets.red')} / ${t('roulette.bets.black')}`, '1:1', pct(1 / 37)],
      [`${t('roulette.bets.even')} / ${t('roulette.bets.odd')}`, '1:1', pct(1 / 37)],
      ['1–18 / 19–36', '1:1', pct(1 / 37)],
    ]),
  }],

  craps: ({ t, pct }) => [{
    head: [t('pays.bet'), t('pays.pay'), t('pays.edge')],
    rows: [
      [t('craps.passOdds'), t('craps.pay.passOdds'), pct(0)],
      [t('craps.dontOdds'), t('craps.pay.dontOdds'), pct(0)],
      [t('craps.dontPass'), t('craps.pay.dontPass'), pct(0.0136)],
      [t('craps.pass'), t('craps.pay.pass'), pct(0.0141)],
      [t('pays.placeN', { a: 6, b: 8 }), '7:6', pct(0.0152)],
      [t('craps.field'), t('craps.pay.field'), pct(0.0278)],
      [t('pays.placeN', { a: 5, b: 9 }), '7:5', pct(0.04)],
      [t('pays.placeN', { a: 4, b: 10 }), '9:5', pct(0.0667)],
      [t('pays.hardN', { a: 6, b: 8 }), '9:1', pct(0.0909)],
      [t('pays.hardN', { a: 4, b: 10 }), '7:1', pct(0.1111)],
      [t('craps.anyCraps'), t('craps.pay.anyCraps'), pct(0.1111)],
      [t('craps.any7'), t('craps.pay.any7'), pct(0.1667)],
    ],
  }],

  sicbo: ({ t, pct }) => {
    const ways = {}
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) ways[a + b + c] = (ways[a + b + c] ?? 0) + 1
    return [{
      head: [t('pays.bet'), t('pays.pay'), t('pays.edge')],
      rows: [
        [t('pays.smallBig'), '1:1', pct(0.0278)],
        [t('sicbo.combo'), '6:1', pct(0.0278)],
        [t('sicbo.single'), '1, 2, 3:1', pct(0.0787)],
        [t('sicbo.anyTriple'), '30:1', pct(0.1389)],
        [t('sicbo.triple'), '180:1', pct(0.162)],
        [t('sicbo.double'), '10:1', pct(0.1852)],
        ...[4, 5, 6, 7, 8, 9, 10].map((n) => [t('pays.totalN', { a: n, b: 21 - n }), `${TOTAL_PAYS[n]}:1`, pct(1 - (ways[n] * (TOTAL_PAYS[n] + 1)) / 216)]),
      ],
    }]
  },

  bigsix: ({ t, pct }) => [{
    head: [t('pays.symbol'), t('pays.stops'), t('pays.pay'), t('pays.edge')],
    rows: Object.entries(BIG_SIX).filter(([id]) => id !== 'star')
      .map(([id, n]) => [id === 'joker' ? t('pays.joker') : id, String(n), `${bigSixPays(id)}:1`, pct(1 - (n * (bigSixPays(id) + 1)) / 54)]),
  }],

  slots: ({ t, money, times }) => [
    {
      title: t('pays.perLine'), note: t('pays.wildNote'), head: [t('pays.symbol'), '3', '4', '5'],
      rows: Object.entries(SYMBOLS).filter(([, s]) => s.pays[3]).map(([icon, s]) => [{ icon }, ...[3, 4, 5].map((n) => times(s.pays[n]))]),
    },
    {
      title: t('pays.scatter'), head: [t('pays.symbol'), '3', '4', '5'],
      rows: [[{ icon: 'martenitsa' }, ...[3, 4, 5].map((n) => times(SCATTER_PAYS[n]))], [t('pays.free'), ...[3, 4, 5].map((n) => money(FREE_SPINS[n]))]],
    },
  ],

  videopoker: ({ t, times }) => [{
    head: [t('pays.hand'), t('pays.perUnit')], rows: VP_TABLE.map(([k, p]) => [t(`hands.${k}`), times(p)]),
  }],

  keno: ({ t, pct, times }) => [{
    head: [t('pays.picks'), t('pays.returns'), t('pays.most')],
    rows: Object.keys(KENO_PAYS).map((n) => [n, pct(kenoReturn(n)), times(Math.max(...KENO_PAYS[n]))]),
  }],

  crash: ({ t, pct, times }) => [{
    head: [t('pays.target'), t('pays.reach'), t('pays.edge')],
    rows: [1.2, 1.5, 2, 3, 5, 10, 50, 100].map((x) => [times(x), pct(reachChance(x)), pct(0.01)]),
  }],

  plinko: ({ t, times, money }) => PLINKO_ROWS.map((rows) => ({
    title: t('plinko.rows', { n: rows }), head: [t('pays.risk'), t('keno.pays'), t('pays.edgeSlot')],
    rows: PLINKO_RISKS.map((k) => {
      const table = plinkoTable(rows, k)
      return [t(`plinko.${k}`), `${times(Math.min(...table))} – ${times(Math.max(...table))}`, t('keno.oneIn', { n: money(Math.round(1 / (2 * slotChance(rows, 0)))) })]
    }),
  })),

  mines: ({ t, times }) => [{
    head: [t('pays.openedMines'), ...[1, 3, 5, 8].map((n) => t('pays.after', { n }))],
    rows: [1, 3, 5, 8, 12].map((m) => [String(m), ...[1, 3, 5, 8].map((o) => (o <= TILES - m ? times(minesMultiplier(m, o)) : '–'))]),
  }],
}
