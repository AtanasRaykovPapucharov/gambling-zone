/**
 * The story as a graph, without any words: what follows what, what it costs and when it is open.
 * The words live in ./bg and ./en under the same ids.
 *
 * odds  how likely Tyche thinks you are to choose this, in percent. Picking what she does not
 *       expect raises `dev` (deviation): the number decides which endings are within reach.
 * do    effects: { trust, dev, zhe (the captain's regard), flag, clue }
 * if    when the choice is offered; role: a choice only that role gets
 */
const role = (...r) => (s) => r.includes(s.role)
const has = (f) => (s) => !!s.flags[f]

export const CHAPTERS = ['gate', 'red', 'yesterday', 'upper', 'zero']
export const ROLES = ['dealer', 'manager', 'inspector', 'gambler', 'tycoon', 'owner', 'grifter']
export const ENDINGS = ['dawn', 'law', 'fire', 'oblivion', 'zero', 'house', 'line', 'price']
export const CLUES = ['note', 'rotunda', 'token', 'hands', 'notebook', 'nought', 'harmonica', 'stork', 'levellers', 'market', 'equation', 'order', 'son', 'concession', 'rounding']

const roleChoice = (id, odds) => ({ id, odds, to: 'open', set: { role: id } })

export const NODES = {
  // ---------------------------------------------------------------- the gate
  gate: { ch: 'gate', img: 'city', time: '18:02', choices: [
    { id: 'work', odds: 61, to: 'gate_work' }, { id: 'guest', odds: 27, to: 'gate_guest' }, { id: 'home', odds: 12, to: 'gate_home' },
  ] },
  gate_work: { ch: 'gate', img: 'street', time: '18:20', choices: [roleChoice('dealer', 48), roleChoice('manager', 33), roleChoice('inspector', 4)] },
  gate_guest: { ch: 'gate', img: 'street', time: '18:20', choices: [roleChoice('gambler', 57), roleChoice('tycoon', 29)] },
  gate_home: { ch: 'gate', img: 'city', time: '18:20', choices: [roleChoice('owner', 52), roleChoice('grifter', 6)] },

  // ---------------------------------------------------------------- red
  open: { ch: 'red', img: 'hall', time: '19:10', enter: { clue: 'note' }, choices: [
    { id: 'table', odds: 88, to: 'table37' }, { id: 'look', odds: 31, to: 'look' },
  ] },
  look: { ch: 'red', img: 'hall', time: '19:22', enter: { clue: 'rotunda' }, choices: [{ id: 'go', odds: 90, to: 'table37' }] },
  table37: { ch: 'red', img: 'wheel', time: '19:40', choices: [
    { id: 'left', odds: 82, to: 'sava' }, { id: 'swap', odds: 9, to: 'sava', do: { flag: 'swap' } }, { id: 'stand', odds: 24, to: 'sava', do: { flag: 'stood' } },
  ] },
  sava: { ch: 'red', img: 'wheel', time: '19:46', choices: [
    { id: 'who', odds: 58, to: 'stake', do: { flag: 'askedWho' } }, { id: 'why', odds: 41, to: 'stake', do: { flag: 'askedWhy' } },
    { id: 'hands', odds: 13, to: 'stake', do: { flag: 'sawHands', clue: 'hands' }, if: role('dealer', 'grifter', 'gambler'), role: true },
  ] },
  stake: { ch: 'red', img: 'wheel', time: '19:52', enter: { clue: 'token' }, game: { type: 'roulette', to: 'fall' } },
  fall: { ch: 'red', img: 'wheel', time: '19:57', choices: [
    { id: 'help', odds: 65, to: 'captain1', do: { flag: 'called', zhe: 1 } },
    { id: 'notebook', odds: 38, to: 'captain1', do: { flag: 'notebook', clue: 'notebook' } },
    { id: 'hand', odds: 16, to: 'captain1', do: { flag: 'hand', trust: 1, clue: 'nought' } },
  ] },
  captain1: { ch: 'red', img: 'hall', time: '20:05', choices: [
    { id: 'lie', odds: 71, to: 'corridor' }, { id: 'truth', odds: 44, to: 'corridor', do: { zhe: 1, flag: 'toldTruth' } },
    { id: 'cover', odds: 18, to: 'corridor', do: { trust: 2, flag: 'covered' } },
    { id: 'badge', odds: 11, to: 'corridor', do: { zhe: 2, flag: 'badge' }, if: role('inspector'), role: true },
    { id: 'order', odds: 35, to: 'corridor', do: { zhe: -1, flag: 'ordered' }, if: role('owner', 'manager'), role: true },
  ] },
  corridor: { ch: 'red', img: 'shaft', time: '20:20', choices: [
    { id: 'half', odds: 78, to: 'token' }, { id: 'ask', odds: 49, to: 'token', do: { flag: 'asked' } }, { id: 'open', odds: 21, to: 'token', do: { trust: 2, flag: 'honest' } },
  ] },
  token: { ch: 'red', img: 'him', time: '20:31', enter: { clue: 'harmonica' }, choices: [
    { id: 'front', odds: 67, to: 'street' }, { id: 'kitchen', odds: 30, to: 'street', do: { flag: 'kitchen' }, if: role('manager', 'dealer', 'owner'), role: true },
    { id: 'wait', odds: 14, to: 'street', do: { trust: 1, flag: 'waited' } },
  ] },

  // ---------------------------------------------------------------- yesterday
  street: { ch: 'yesterday', img: 'street', time: '20:45', enter: { clue: 'stork' }, choices: [
    { id: 'tram', odds: 64, to: 'tram' }, { id: 'under', odds: 22, to: 'tunnel' }, { id: 'turn', odds: 7, to: 'fight' },
  ] },
  tram: { ch: 'yesterday', img: 'street', time: '20:58', choices: [
    { id: 'brake', odds: 46, to: 'tram_brake' }, { id: 'roof', odds: 23, to: 'tram_roof' },
    { id: 'lift', odds: 9, to: 'tram_lift', if: role('grifter', 'dealer'), role: true },
  ] },
  tram_brake: { ch: 'yesterday', img: 'street', time: '21:04', enter: { clue: 'levellers', flag: 'hurt' }, choices: [{ id: 'go', odds: 91, to: 'pawn' }] },
  tram_roof: { ch: 'yesterday', img: 'street', time: '21:04', enter: { clue: 'levellers' }, choices: [
    { id: 'catch', odds: 37, to: 'pawn', do: { trust: 2, flag: 'caught' }, drop: 'notebook' },
    { id: 'keep', odds: 55, to: 'pawn', do: { trust: -1, flag: 'let' } },
  ] },
  tram_lift: { ch: 'yesterday', img: 'street', time: '21:04', enter: { clue: 'levellers', flag: 'glove' }, choices: [{ id: 'go', odds: 88, to: 'pawn' }] },
  fight: { ch: 'yesterday', img: 'street', time: '20:55', enter: { clue: 'levellers', flag: 'hurt' }, choices: [
    { id: 'mercy', odds: 19, to: 'pawn', do: { trust: 1, flag: 'mercy' } }, { id: 'press', odds: 62, to: 'pawn', do: { flag: 'pressed' } },
  ] },
  tunnel: { ch: 'yesterday', img: 'tunnel', time: '20:59', enter: { flag: 'lazarka' }, game: { type: 'dice', to: 'dice_after' } },
  dice_after: { ch: 'yesterday', img: 'tunnel', time: '21:14', choices: [
    { id: 'stay', odds: 12, to: 'pawn', do: { trust: 1, flag: 'heard' } }, { id: 'go', odds: 84, to: 'pawn' },
  ] },
  pawn: { ch: 'yesterday', img: 'pawn', time: '21:30', choices: [
    { id: 'partner', odds: 52, to: 'pawn_partner', do: { trust: -1, flag: 'plost' } },
    { id: 'mine', odds: 17, to: 'pawn_mine' },
    { id: 'steal', odds: 26, to: 'pawn_steal', do: { flag: 'stole' } },
    { id: 'sign', odds: 39, to: 'pawn_sign', do: { flag: 'signed' }, if: role('tycoon', 'owner'), role: true },
  ] },
  pawn_mine: { ch: 'yesterday', img: 'pawn', time: '21:36', choices: [
    { id: 'voice', odds: 45, to: 'vision', set: { lost: 'voice' }, do: { trust: 1 } }, { id: 'snow', odds: 40, to: 'vision', set: { lost: 'snow' }, do: { trust: 1 } },
    { id: 'last', odds: 8, to: 'vision', set: { lost: 'last' }, do: { trust: 2 } },
  ] },
  pawn_partner: { ch: 'yesterday', img: 'pawn', time: '21:36', choices: [{ id: 'on', odds: 90, to: 'vision' }] },
  pawn_steal: { ch: 'yesterday', img: 'pawn', time: '21:36', choices: [{ id: 'on', odds: 90, to: 'vision' }] },
  pawn_sign: { ch: 'yesterday', img: 'pawn', time: '21:36', choices: [{ id: 'on', odds: 90, to: 'vision' }] },
  vision: { ch: 'yesterday', img: 'masks', time: '21:50', enter: { clue: 'market', flag: 'reveal' }, choices: [{ id: 'on', odds: 97, to: 'confront' }] },
  confront: { ch: 'yesterday', img: 'pawn', time: '22:08', enter: { clue: ['equation', 'order'] }, choices: [
    { id: 'blame', odds: 57, to: 'grab', do: { trust: -1, flag: 'blamed' } }, { id: 'own', odds: 15, to: 'grab', do: { trust: 2, flag: 'owned' } },
    { id: 'walk', odds: 34, to: 'alone', do: { trust: -2, flag: 'walked' } },
  ] },
  alone: { ch: 'yesterday', img: 'street', time: '22:15', choices: [
    { id: 'back', odds: 20, to: 'grab', do: { trust: 2, flag: 'cameBack' } }, { id: 'drink', odds: 53, to: 'grab', do: { flag: 'drank' } },
  ] },
  grab: { ch: 'yesterday', img: 'captain', time: '22:25', enter: { clue: 'son' }, game: { type: 'blackjack', to: 'captain2' } },
  captain2: { ch: 'yesterday', img: 'captain', time: '22:44', choices: [
    { id: 'silent', odds: 59, to: 'back' }, { id: 'son', odds: 23, to: 'back', do: { zhe: 2, flag: 'spokeSon' } },
    { id: 'case', odds: 31, to: 'back', do: { zhe: 1, flag: 'case' }, if: (s) => s.role === 'inspector' || s.flags.notebook, role: (s) => s.role === 'inspector' },
  ] },

  // ---------------------------------------------------------------- the upper hall
  back: { ch: 'upper', img: 'city', time: '22:58', enter: { clue: 'concession' }, choices: [
    { id: 'ball', odds: 63, to: 'ball' }, { id: 'vault', odds: 32, to: 'vault' }, { id: 'under', odds: 5, to: 'under' },
  ] },
  under: { ch: 'upper', img: 'tunnel', time: '23:06', enter: { flag: 'under' }, choices: [{ id: 'on', odds: 89, to: 'vault' }] },
  ball: { ch: 'upper', img: 'masks', time: '23:06', choices: [
    { id: 'accept', odds: 49, to: 'poker', do: { flag: 'deal' } }, { id: 'bluff', odds: 28, to: 'poker', do: { flag: 'bluff' } },
    { id: 'refuse', odds: 21, to: 'poker', do: { trust: 1, flag: 'refused' } },
    { id: 'buy', odds: 16, to: 'poker', do: { flag: 'bought' }, if: role('tycoon'), role: true },
  ] },
  poker: { ch: 'upper', img: 'masks', time: '23:14', game: { type: 'holdem', to: 'poker_after' } },
  poker_after: { ch: 'upper', img: 'masks', time: '23:24', choices: [{ id: 'on', odds: 86, to: 'archive' }] },
  vault: { ch: 'upper', img: 'archive', time: '23:18', game: { type: 'mines', to: 'archive' } },
  archive: { ch: 'upper', img: 'archive', time: '23:30', choices: [
    { id: 'own', odds: 66, to: 'line_own' }, { id: 'partner', odds: 41, to: 'line_partner' }, { id: 'none', odds: 6, to: 'line_none', do: { trust: 1, flag: 'unread' } },
  ] },
  line_own: { ch: 'upper', img: 'archive', time: '23:33', choices: [{ id: 'take', odds: 60, to: 'martin', do: { flag: 'tookLine' } }, { id: 'break', odds: 18, to: 'martin', do: { flag: 'brokeLine' } }] },
  line_partner: { ch: 'upper', img: 'archive', time: '23:33', choices: [{ id: 'tell', odds: 25, to: 'martin', do: { trust: 2, flag: 'toldLine' } }, { id: 'hide', odds: 68, to: 'martin', do: { trust: -1, flag: 'hidLine' } }] },
  line_none: { ch: 'upper', img: 'archive', time: '23:33', choices: [{ id: 'on', odds: 80, to: 'martin' }] },
  martin: { ch: 'upper', img: 'captain', time: '23:41', choices: [
    { id: 'song', odds: 14, to: 'martin2', do: { flag: 'martin', trust: 1 } }, { id: 'truth', odds: 56, to: 'martin2', do: { flag: 'martinTold' } },
    { id: 'leave', odds: 30, to: 'martin2', do: { flag: 'martinLeft' } },
  ] },
  martin2: { ch: 'upper', img: 'captain', time: '23:47', choices: [{ id: 'on', odds: 92, to: 'lift' }] },
  lift: { ch: 'upper', img: 'shaft', time: '23:51', game: { type: 'fall', to: 'midnight' } },
  midnight: { ch: 'upper', img: 'hall', time: '00:00', choices: [
    { id: 'deliver', odds: 47, to: 'end_price', if: has('deal') }, { id: 'break', odds: 11, to: 'garden', do: { trust: 2, flag: 'brokeDeal' }, if: has('deal') },
    { id: 'forgive', odds: 13, to: 'garden', do: { trust: 2, flag: 'forgave' }, if: (s) => !s.flags.deal && s.betrayed },
    { id: 'hate', odds: 69, to: 'garden', do: { trust: -1, flag: 'hated' }, if: (s) => !s.flags.deal && s.betrayed },
    { id: 'together', odds: 27, to: 'garden', do: { trust: 1, flag: 'together' }, if: (s) => !s.flags.deal && !s.betrayed },
    { id: 'split', odds: 52, to: 'garden', do: { flag: 'split' }, if: (s) => !s.flags.deal && !s.betrayed },
  ] },

  // ---------------------------------------------------------------- zero
  garden: { ch: 'zero', img: 'garden', time: '00:40', choices: [
    { id: 'mercy', odds: 43, to: 'garden2', do: { flag: 'argMercy' } }, { id: 'mother', odds: 28, to: 'garden2', do: { flag: 'argDead' } },
    { id: 'listen', odds: 19, to: 'garden2', do: { flag: 'argListen' } },
  ] },
  garden2: { ch: 'zero', img: 'garden', time: '01:05', choices: [
    { id: 'throne', odds: 45, to: 'end_house' }, { id: 'who', odds: 33, to: 'crypt', do: { flag: 'askedZero' } },
    { id: 'deed', odds: 10, to: 'crypt', do: { flag: 'deed' }, if: role('owner'), role: true },
    { id: 'cup', odds: 8, to: 'crypt', do: { flag: 'cup' } },
  ] },
  crypt: { ch: 'zero', img: 'core', time: '02:20', enter: { clue: 'rounding' }, choices: [
    { id: 'ask', odds: 50, to: 'crypt2', do: { flag: 'askedWant' } }, { id: 'thank', odds: 3, to: 'crypt2', do: { flag: 'thanked' } }, { id: 'curse', odds: 47, to: 'crypt2', do: { flag: 'cursed' } },
  ] },
  crypt2: { ch: 'zero', img: 'core', time: '03:40', choices: [
    { id: 'card', odds: 1, to: 'card' }, { id: 'dark', odds: 44, to: 'end_fire' },
    { id: 'open', odds: 21, to: 'end_law', if: (s) => !!s.flags.notebook || s.role === 'inspector' || s.zhe >= 3 },
    { id: 'stay', odds: 12, to: 'end_zero' },
  ] },
  card: { ch: 'zero', img: 'core', time: '04:10', game: { type: 'card', to: (s, r) => {
    const free = s.trust >= 5 && s.dev >= 5
    if (r === 'win') return free ? 'end_dawn' : 'end_oblivion'
    return free ? 'end_oblivion' : 'end_line'
  } } },

  // ---------------------------------------------------------------- endings
  end_price: { ch: 'zero', img: 'hall', time: '00:04', ending: 'price' },
  end_house: { ch: 'zero', img: 'garden', time: '05:30', ending: 'house' },
  end_fire: { ch: 'zero', img: 'city', time: '04:10', ending: 'fire' },
  end_law: { ch: 'zero', img: 'core', time: '09:10', ending: 'law' },
  end_zero: { ch: 'zero', img: 'core', time: '07:55', ending: 'zero' },
  end_line: { ch: 'zero', img: 'street', time: '07:31', ending: 'line' },
  end_oblivion: { ch: 'zero', img: 'dawn', time: '07:55', ending: 'oblivion' },
  end_dawn: { ch: 'zero', img: 'dawn', time: '07:55', ending: 'dawn' },
}
