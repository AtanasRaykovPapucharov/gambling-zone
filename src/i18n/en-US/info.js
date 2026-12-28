// goal: the aim, how: steps in order, tips: strategy.
export default {
  blackjack: {
    goal: 'Finish with more points than the dealer without going over 21.',
    how: [
      'Cards 2 to 10 count at face value, jacks, queens and kings count 10, and an ace is 1 or 11, whichever helps you.',
      'You get two cards face up. The dealer gets one up and one down.',
      'Hit gives you another card, Stand ends your turn. Over 21 you lose at once.',
      'Double doubles the bet for exactly one more card. Split turns a pair into two hands, each with its own bet. You can go up to four hands, and split aces get one card each.',
      'The dealer draws to 16 and stands on every 17. On a tie your bet comes back.',
      'If the dealer shows an ace, you can insure half your bet against a dealer blackjack. The game uses six decks.',
    ],
    tips: [
      { t: 'Follow the chart', d: 'It gives the mathematically best move for every hand under these rules. With it the house keeps under half a percent. The “Suggest a move” button uses the same chart.' },
      { t: 'Watch the dealer’s card', d: 'Showing 2 to 6 the dealer often busts, so stop as early as 12 or 13. Against 7 or higher, draw to a hard 17.' },
      { t: 'Always split aces and eights', d: 'Two aces make a weak 12 but a fine start for two hands. Sixteen is the worst hand there is, while a single eight is decent. Never split tens or fives.' },
      { t: 'Turn down insurance', d: 'It is a separate bet that hands the house about 7%, even when you hold a blackjack yourself.' },
      { t: 'Keep the bet steady', d: 'Raising it after a loss does not change the odds, it only makes a bad run more expensive.' },
    ],
  },
  holdem: {
    goal: 'Win the pot with the best five-card hand, or by getting everyone else to fold.',
    how: [
      'Everyone gets two cards face down. The two players after the dealer button post forced bets, the small and the big blind.',
      'The first betting round starts after the big blind. You can call, raise or fold.',
      'Three shared cards arrive (the flop), then a fourth (the turn) and a fifth (the river). Each brings a new round, opened by the first player after the button.',
      'If nobody has bet, you can check and stay in for free.',
      'At the end everyone makes their best five cards out of the seven available. Equal hands split the pot.',
      'No limit means you can bet all your chips at any time. A player who is all-in for less competes only for the part of the pot they covered.',
    ],
    tips: [
      { t: 'Play few hands, but play them boldly', d: 'Most starting cards are a fold. When you do enter, raising beats just calling: it lets you win without the best hand.' },
      { t: 'Position is an advantage', d: 'The later you act, the more you know. From the button you can play about twice as many hands as from the first seat.' },
      { t: 'Work out the price', d: 'Calling 50 into a pot of 150 means putting in 50 out of 200, so you need at least a 25% chance. Turn on “Show my odds” and compare.' },
      { t: 'The rule of 4 and 2', d: 'Count the cards that help you. Multiply by 4 on the flop or by 2 on the turn for your rough chance in percent. Four cards to a flush leave 9 helpers: about 35% from the flop to the end.' },
      { t: 'Size bets by the pot', d: 'Between half and the full pot is a good measure. A bet should make weak hands pay too much without giving away how strong yours is.' },
      { t: 'Adjust to your rival', d: 'Do not bluff someone who calls everything: just bet your strong hands. When a player who enters few pots raises big, believe them.' },
    ],
  },
  threecard: {
    goal: 'Hold a stronger three-card hand than the dealer.',
    how: [
      'Place an ante and, if you like, a Pair Plus bet. You and the dealer get three cards each.',
      'Look at your cards and decide: Play adds a bet equal to the ante, Fold gives the ante up.',
      'The dealer qualifies with queen high or better. If not, the ante pays 1:1 and the Play bet comes back.',
      'If the dealer qualifies and you win, both bets pay 1:1.',
      'A straight, three of a kind or straight flush earns a bonus on the ante, even if the dealer beats you.',
      'Pair Plus wins on a pair or better whatever the dealer has. A straight ranks above a flush here, because with three cards it is rarer.',
    ],
    tips: [
      { t: 'Queen-6-4 is the line', d: 'Play queen, six, four and everything above it, fold the rest. That is the whole strategy, and there is no sharper one.' },
      { t: 'Do not play blind', d: 'Adding the Play bet every time more than doubles the house edge.' },
      { t: 'Pair Plus is pure luck', d: 'With this paytable the house keeps 2.3% of it, less than of the ante. There is nothing to decide, but dry spells are normal: three hands in four lose.' },
    ],
  },
  caribbean: {
    goal: 'Hold a stronger five-card hand than the dealer.',
    how: [
      'Place an ante. You and the dealer get five cards each, and you see one of the dealer’s.',
      'Raise by exactly twice the ante, or fold and lose it. There is no draw.',
      'The dealer qualifies with ace-king or better. If not, the ante pays 1:1 and the raise comes back.',
      'If the dealer qualifies and you win, the ante pays 1:1 and the raise pays by the table, up to 100:1 for a royal flush.',
    ],
    tips: [
      { t: 'Always raise a pair', d: 'Even a pair of twos loses less by raising than by folding.' },
      { t: 'Always fold below ace-king', d: 'Such a hand wins only when the dealer fails to qualify, and that is not often enough.' },
      { t: 'With ace-king, look at the dealer’s card', d: 'Raise if it matches one of yours, or if it is an ace or king and you hold a queen or jack. Also raise with a queen when the dealer’s card is lower than your fourth-best. Otherwise fold.' },
      { t: 'Play it rarely', d: 'This is one of the more expensive card games: 5.2% of the ante. Blackjack costs over ten times less.' },
    ],
  },
  baccarat: {
    goal: 'Guess which of two hands, Player or Banker, ends closer to 9.',
    how: [
      'You bet before the deal. Player and Banker are just names for the hands, and you can back either.',
      'An ace is 1, cards 2 to 9 count at face value, and 10, jack, queen and king are 0. Only the last digit of the total counts: 7 and 8 make 5.',
      'Each hand gets two cards. On 8 or 9 the round ends at once.',
      'Otherwise Player draws a third card on 0 to 5. Banker follows a fixed rule that depends on that third card. You make no decisions.',
      'On a tie, Player and Banker bets come back. Banker wins are paid less a 5% commission.',
    ],
    tips: [
      { t: 'Bet on Banker', d: 'It wins slightly more often because it draws second. Even after the commission the house keeps only 1.06%. Player is nearly as good at 1.24%.' },
      { t: 'Leave the tie alone', d: 'A payout of 8:1 looks good, but the house keeps over 14% of that bet.' },
      { t: 'Do not look for streaks', d: 'Recent results are shown for interest. They have almost no bearing on the next hand.' },
    ],
  },
  war: {
    goal: 'Draw a higher card than the dealer.',
    how: [
      'You and the dealer get one card each. The higher one wins 1:1, aces are high, and suits do not matter.',
      'If the cards tie, you choose: surrender and get half your bet back, or go to war.',
      'Going to war adds a second bet of the same size. Three cards are burned and each side draws one more.',
      'If yours is higher or equal, you win 1:1 on the first bet and the second comes back. If it is lower, you lose both.',
    ],
    tips: [
      { t: 'Always go to war', d: 'That keeps the house edge at 2.9%. Surrendering every time raises it to 3.7%.' },
      { t: 'Do not bet on the tie', d: 'It pays 10:1 but comes about once in 13 hands. The house keeps over 18% of it.' },
      { t: 'Mind the pace', d: 'A round takes seconds, and losses grow with the number of rounds. Bet less than you would on a slower game.' },
    ],
  },
  roulette: {
    goal: 'Guess which of the 37 pockets the ball will stop in.',
    how: [
      'Pick a chip and tap the layout. You can bet on as many spots as you like.',
      'On a number you back that number. On the line between two you cover both, and on a crossing you cover four.',
      'The edge of a row of three, on the dozens side, backs all three, and the border between two such rows backs six.',
      'Outside are the dozens and columns (2:1), and colour, odd or even, low or high (1:1).',
      'On zero, every bet that does not include it loses.',
    ],
    tips: [
      { t: 'Every bet costs the same', d: 'One number pays 35:1 and red pays 1:1, yet the house keeps 2.7% of both. You only choose how sharply your balance moves.' },
      { t: 'Stay outside to play longer', d: 'Colour, even or low win in nearly half the spins. A single number comes up once in 37 on average.' },
      { t: 'Doubling after a loss does not work', d: 'The system looks safe until a long streak arrives. After ten losses in a row from 10 credits, the next bet is already 10,240.' },
      { t: 'The wheel has no memory', d: 'After five reds, black is not “due”. Every spin is independent.' },
      { t: 'Avoid the double zero', d: 'On an American wheel with 0 and 00 the house edge is 5.26%, almost twice as much.' },
    ],
  },
  craps: {
    goal: 'Guess how the rolls of two dice will play out.',
    how: [
      'The come-out roll can settle Pass at once: 7 and 11 win, while 2, 3 and 12 lose.',
      'Any other total (4, 5, 6, 8, 9 or 10) becomes the point. You keep rolling until the point repeats and Pass wins, or a seven comes and Pass loses.',
      'Don’t pass is the reverse: it wins when the seven comes before the point. A 12 on the come-out roll is a push.',
      'Once there is a point you can add Odds to your line bet. They pay exactly what the probability says.',
      'Placing a number wins if it rolls before a seven. Hardways need the number as a double, such as 3 and 3. Both are off on the come-out roll.',
      'Field, any seven and any craps are settled by the very next roll.',
    ],
    tips: [
      { t: 'Pass plus Odds', d: 'This is the core strategy. Pass costs 1.41%, and Odds is the only bet in the casino with no house edge. Keep Pass small and put more on Odds.' },
      { t: 'Don’t pass is slightly better', d: '1.36%. You bet against the point, which rarely makes you popular at a real table.' },
      { t: 'If you want more numbers, take 6 and 8', d: 'Placed, they cost 1.5%. On 5 and 9 the house keeps 4%, on 4 and 10 already 6.7%.' },
      { t: 'Skip the one-roll bets', d: 'Any seven costs 16.7% and any craps 11.1%. They pay well because they rarely win.' },
    ],
  },
  sicbo: {
    goal: 'Guess what three dice will show.',
    how: [
      'Put chips on one or more spots and roll.',
      'Small is a total from 4 to 10, Big from 11 to 17. They, and odd and even, lose on any triple.',
      'One number pays 1:1, 2:1 or 3:1 depending on how many dice show it.',
      'Two different numbers wins if both are among the three dice. You can also bet on an exact total, a double or a triple.',
    ],
    tips: [
      { t: 'Stay with the 2.8% bets', d: 'Small, Big, odd, even and Two different numbers are the best on the table.' },
      { t: 'Check the paytable elsewhere', d: 'Here Two different numbers pays 6:1. Many tables pay 5:1, and then the house keeps 16.7%.' },
      { t: 'Do not be dazzled by 180:1', d: 'A specific triple comes once in 216 rolls but pays as if it were 181. The difference stays with the house.' },
    ],
  },
  bigsix: {
    goal: 'Guess which symbol the wheel will stop on.',
    how: [
      'The wheel has 54 equal stops. You bet on one or more symbols.',
      'Each number pays itself to one: 5 pays 5:1. J and the star pay 40:1 each.',
      'The higher the payout, the fewer the stops: 1 has 24 of them, J and the star have one each.',
    ],
    tips: [
      { t: 'If you play, bet on 1', d: 'It is the cheapest bet and still costs 11.1%. All the others are between 16.7% and 24.1%.' },
      { t: 'Treat it as a show', d: 'This is the worst-value game here. At roulette the same bet loses about four times more slowly.' },
    ],
  },
  slots: {
    goal: 'Line up matching symbols from left to right on one of ten lines.',
    how: [
      'Your total bet is split evenly over the ten lines.',
      'Three, four or five matching symbols in a row from the first reel win. Each line pays its best combination.',
      'The crystal stands in for every symbol except the clay token.',
      'Three or more clay tokens anywhere pay on the total bet and give 8, 12 or 20 free spins.',
      'Wins are doubled during free spins, and new clay tokens add more spins.',
    ],
    tips: [
      { t: 'There are no decisions, only the bet', d: 'Every spin is independent. The machine never “warms up” and never “owes” a win.' },
      { t: 'Know what comes back', d: 'Calculated exactly, this machine returns 95.35% in the long run. Real ones rarely show the figure this openly, and it is often lower.' },
      { t: 'Bet small', d: 'Much of the return comes from rare wins. Free spins arrive once in 106 spins on average, so you need enough credits for a few hundred spins.' },
    ],
  },
  videopoker: {
    goal: 'Finish with a pair of jacks or a better poker hand.',
    how: [
      'You get five cards from a freshly shuffled deck.',
      'Choose which to hold. The rest are replaced once.',
      'You are paid by the final hand. There is no rival, only the paytable matters.',
      'A pair of jacks, queens, kings or aces returns the bet. A lower pair pays nothing.',
    ],
    tips: [
      { t: 'Work down the list', d: 'Find the first line that is in your hand, hold exactly those cards and draw the rest. That keeps the house edge at about 0.5%.' },
      { t: 'Do not keep a kicker', d: 'When you hold a pair, draw all three other cards, even if one is an ace.' },
      { t: 'A low pair beats one high card', d: 'A pair of fives wins more often than a lone ace, even though it pays nothing by itself.' },
      { t: 'Look for a 9/6 paytable', d: 'The name comes from 9 for a full house and 6 for a flush. An 8/5 machine looks the same but returns about 97.3% instead of 99.5%.' },
    ],
  },
  keno: {
    goal: 'Match as many of the 20 drawn numbers as you can.',
    how: [
      'Pick from 1 to 10 numbers between 1 and 80.',
      '20 numbers are drawn.',
      'You are paid by how many you picked and how many you hit. The table beside the board shows the payouts for your choice.',
      'With ten numbers picked you also get double your bet for hitting none.',
    ],
    tips: [
      { t: 'The number of picks sets the character', d: 'The return is between 92% and 95% for every choice. One or two numbers win more often, eight or more wait for a rare big win.' },
      { t: 'Which numbers you pick does not matter', d: 'Birthdays, “hot” and “cold” numbers all have exactly the same chance.' },
      { t: 'Compare with real keno', d: 'This paytable is generous. In many casinos and lotteries keno returns between 60% and 80%.' },
    ],
  },
  crash: {
    goal: 'Take your winnings before the rocket falls.',
    how: [
      'You bet and the rocket leaves from 1×. The multiplier grows faster and faster.',
      'When you press Take, you get your bet times the current multiplier.',
      'If the rocket falls first, you lose the bet. Sometimes it falls right at 1×.',
      'You can set an automatic cash-out in advance. It fires exactly at the multiplier you chose.',
    ],
    tips: [
      { t: 'Choose a target before launch', d: 'The house keeps 1% at every target. What matters is not moving it mid-flight, when excitement does the deciding.' },
      { t: 'Know the chance', d: 'The rocket reaches a target in 99% divided by the target: 2× in just under half the flights, 10× in about one in ten.' },
      { t: 'Past flights do not help', d: 'Three early falls do not make the next flight longer.' },
    ],
  },
  plinko: {
    goal: 'Get the ball to land on a high multiplier.',
    how: [
      'Choose 8, 12 or 16 rows and a risk level.',
      'At every peg the ball goes left or right with equal chance.',
      'The slot it lands in shows what your bet is multiplied by. Below 1× you lose part of it.',
      'You can drop several balls one after another.',
    ],
    tips: [
      { t: 'Risk does not change the price', d: 'Every table returns about 99%. Low risk keeps losses small and frequent, high risk waits for the rare end slots.' },
      { t: 'The end slots are very rare', d: 'With 16 rows the ball reaches one of the two ends once in 32,768 drops.' },
      { t: 'High risk, small bet', d: 'At high risk most balls return only 0.2×. Bet so that you can sit through a long run.' },
    ],
  },
  mines: {
    goal: 'Uncover as many crystals as you dare and stop before you hit a mine.',
    how: [
      'Choose how many mines hide under the 25 tiles.',
      'Every safe tile raises the multiplier.',
      'You can take your winnings at any time after the first crystal.',
      'If you open a mine, you lose the bet.',
    ],
    tips: [
      { t: 'Decide beforehand when to stop', d: 'The house keeps about 1% however many tiles you open. A plan protects you from “just one more”.' },
      { t: 'Watch the chance, not the multiplier', d: 'With 3 mines the first tile is safe 88% of the time, but five safe tiles in a row happen in fewer than half the games.' },
      { t: 'Which tile you pick does not matter', d: 'Mines are placed at random before your first move. No corner is safer.' },
    ],
  },
}
