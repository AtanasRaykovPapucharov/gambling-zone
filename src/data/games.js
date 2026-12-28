// cat picks the lobby band and the felt colour. edge is the house edge with best play
// (null: no house, you play against other people at the table).
export const CATEGORIES = ['cards', 'table', 'machine', 'quick']

export const GAMES = [
  { id: 'blackjack', cat: 'cards', edge: 0.0044, page: 'BlackjackPage' },
  { id: 'holdem', cat: 'cards', edge: null, page: 'HoldemPage' },
  { id: 'threecard', cat: 'cards', edge: 0.0337, page: 'ThreeCardPage' },
  { id: 'caribbean', cat: 'cards', edge: 0.0522, page: 'CaribbeanPage' },
  { id: 'baccarat', cat: 'cards', edge: 0.0106, page: 'BaccaratPage' },
  { id: 'war', cat: 'cards', edge: 0.029, page: 'WarPage' },
  { id: 'roulette', cat: 'table', edge: 0.027, page: 'RoulettePage' },
  { id: 'craps', cat: 'table', edge: 0.0136, page: 'CrapsPage' },
  { id: 'sicbo', cat: 'table', edge: 0.0278, page: 'SicBoPage' },
  { id: 'bigsix', cat: 'table', edge: 0.1111, page: 'BigSixPage' },
  { id: 'slots', cat: 'machine', edge: 0.0465, page: 'SlotsPage' },
  { id: 'videopoker', cat: 'machine', edge: 0.0054, page: 'VideoPokerPage' },
  { id: 'keno', cat: 'machine', edge: 0.05, page: 'KenoPage' },
  { id: 'crash', cat: 'quick', edge: 0.01, page: 'CrashPage' },
  { id: 'plinko', cat: 'quick', edge: 0.01, page: 'PlinkoPage' },
  { id: 'mines', cat: 'quick', edge: 0.01, page: 'MinesPage' },
]
