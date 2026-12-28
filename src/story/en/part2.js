// Part two: “Yesterday”.
export default {
  street: {
    p: ({ y, P, f }) => [
      f.kitchen && 'The kitchen greets you with steam and with names: “You’re off late”, “Mind yourself, it’s slippery”. Nobody asks. The chef lifts the lid of a pot exactly far enough for the steam to hide the camera.',
      f.waited && `There are two of them. Grey gloves, grey coats, faces you forget while you’re looking at them. They stop beneath the dead lamp and one says into his wrist: “They’re three minutes off. We’re levelling.” He says it without malice, like a man who has come to read the meter. You stand in the dark shoulder to shoulder and can hear ${y('her', 'him')} counting under ${y('her', 'his')} breath.`,
      'Outside, the snow has won. The boulevard runs down towards the church of St Nedelya, and the tram rails shine on it like two incisions. Thousands of people are walking one way, towards the screens, towards midnight. The shop windows greet them by name.',
      'A city of wagers doesn’t mean a city of casinos. It means that on the corner you can bet it will rain and somebody will take it. It means grandmothers on a bench playing for who in the building will divorce next. It means mothers know a child’s forecast before they’ve chosen its name, and most of them choose the name to match.',
      `${P} stops in front of an old advertisement. It’s left over from before the Zone, faded to the bone: a stork on a chimney and the words *“Welcome home”*.`,
      y('“My mother tied this martenitsa on me,” she says, and lifts her wrist. “She said to wear it until I see a stork. The last one over Sofia was recorded in 2097. I write it down every year.” She gives a crooked smile. “Five zeros. The sixth has a few hours left.”',
        'He looks at your wrist, at the faded thread. “My mother,” you say. “Until I see a stork. The last one over Sofia was in 2097.” He doesn’t laugh. He nods, as if you had told him something entirely practical.'),
      'In the reflection on the glass, behind the chimney and the bird, there are two grey coats. Thirty paces away. They aren’t hurrying.',
    ],
    c: { tram: 'You jump onto the number five as it pulls away.', under: 'You go down into the old underpass, where the street lamps end.', turn: 'You turn round and walk straight at them.' },
  },

  tram: {
    p: ({ y, P }) => [
      'The number five tram is the one thing the Zone has kept out of sentiment. A real one, with wooden seats and a bell on a cord. Tourists pay triple to ride in somebody else’s past.',
      `You jump onto the step while it’s moving and reach out a hand. ${P} takes it. For a moment ${y('she', 'he')} is running along the rails with the snow rising behind ${y('her', 'him')}, then you’re both inside, breathless, between a party of drunken hairdressers from Skopje and a child asleep on a plush slot machine.`,
      '“They didn’t see us,” you say.',
      'The tram stops at Macedonia Square. The doors open. Two pairs of grey gloves get on, politely, through both doors at once, and punch their tickets.',
      '“Please remain calm, everyone,” says the taller one. His voice is almost tender. “We’ve come to give back a minute.”',
      'His hand slides under his coat. The child opens its eyes and looks straight at you, without fear, with curiosity: as if it wanted to see which of the probabilities you’ll turn out to be.',
    ],
    c: { brake: 'You hang your whole weight on the emergency brake.', roof: 'You break the hatch and climb onto the roof.', lift: 'You lurch into the tall one, as if from the jolting, and dip into his pocket.' },
  },

  tram_brake: {
    p: ({ y, P }) => [
      'The metal screams. Everything not screwed down flies forward: hairdressers, glasses, tickets, grey gloves. You too. Something hits you in the ribs with such precision that for a second nothing else exists.',
      `Then ${P} is dragging you by the collar through the broken window, and you fall into snow mixed with glass.`,
      'Behind you the tall one gets up amid the chaos without losing his temper. He picks the plush slot machine off the floor, dusts it down and returns it to the child. Then he takes from his coat not a weapon but a small notebook, and writes something in it.',
      `“Levellers,” says ${P} as you run. “I’d heard of them. I thought they were a metaphor.”`,
      '“For what?”',
      `“For the fact that she’s never wrong.” ${y('She’s', 'He’s')} breathing hard. “She’s never wrong because they walk behind her and correct the world.”`,
      'The thought is so simple that it hurts more than your ribs. Thirty-seven years without a mistake. Not because the machine can see the future. Because somebody brings the future in by the ear.',
    ],
    c: { go: 'To Iskar Street. Below the water.' },
  },

  tram_roof: {
    p: ({ y, P, f }) => [
      'The roof is slippery as a fish. The wire hisses over your head, the city flies backwards, the snowflakes come in level, each the colour of the advertisement it’s passing.',
      `${P} hauls ${y('herself', 'himself')} up after you. After ${y('her', 'him')}, with the calm of a man climbing to his own attic, comes the tall one. He walks as if the wind were a colleague.`,
      '“It’s nothing personal!” he calls through the noise. “The forecast was that you’d take the train! Please! Do you know how many people have bet on the train?”',
      'A leveller. So that is what it means. Thirty-seven years without a mistake, not because the machine can see the future but because somebody brings the future in by the ear.',
      `The tram takes the bend. The roof tilts. ${P} missteps, a knee gives, and ${y('she', 'he')} begins to slide towards the edge, slowly, almost thoughtfully.`,
      f.notebook ? 'Sava’s notebook jumps out of your pocket and starts to slide as well, the other way. You have two hands, but only one moment.' : 'The tall one is two steps away. If you let go of the bracket, he’ll be one.',
    ],
    c: { catch: ({ P }) => `You let go of everything and catch ${P}.`, keep: ({ f }) => (f.notebook ? 'You catch the notebook.' : 'You keep hold of the bracket.') },
  },

  tram_lift: {
    p: ({ P }) => [
      'Falling is an art. It has to begin half a second before the jolt in order to look like its consequence.',
      'You crash into him, apologise, clutch at his lapel, apologise again. He sets you upright with professional care. When you step back there is a grey glove up your sleeve and something flat and cold in your palm.',
      '“Do be careful,” he tells you, almost kindly. “Your forecast for a broken ankle isn’t until March.”',
      `At the next bend the doors open for three seconds, and you and ${P} go out through them the way a last word leaves a mouth.`,
      'The flat thing is a card, as old as he is. A levelling sheet. Names, times, corrections. *18:02 train, 11 sec. late, levelled. 19:58 Grancharov S., early, levelled as “heart”.* And on the last line, the ink still wet: *Danev/Kamenova, deviation.*',
      `“She’s never wrong,” ${P} says slowly, “because they walk behind her and correct the world.”`,
      'The old man didn’t die of his heart. He died because somebody rounded him off.',
    ],
    c: { go: 'To Iskar Street. Below the water.' },
  },

  fight: {
    p: ({ y, P }) => [
      'There is a particular kind of silence that falls when the hunt turns round. The two grey men stop. For the first time something personal appears on their faces: bewilderment.',
      '“That isn’t…” the shorter one begins, and looks at his wrist, where evidently it says something else.',
      'You don’t wait for him to finish reading. Your fist finds his cheekbone, and the pain travels up your arm to the shoulder, clean and clear as good news. The tall one reacts. He reacts well. A knee, an elbow, yellow stone against your cheek, the taste of iron.',
      `Then somebody hits him from behind with a plastic stork torn off the advertisement. ${P} stands over him with a wing in ${y('her', 'his')} hand, looking as surprised as you are.`,
      'The crowd forms a ring. Some of them are placing bets. You can hear your odds fall while you’re lying down and begin to climb as you get up.',
      'The tall one is on his knees. His glove has torn, and underneath it the hand is perfectly ordinary, with a wedding ring.',
      '“We’re levellers,” he says before you’ve asked. His lip is bleeding. “When something strays from the forecast, we put it back. You think she’s never wrong? She’s wrong a hundred times a day. There are a hundred of us.”',
    ],
    c: { mercy: 'You give him a hand up and tell him to go home.', press: 'You push him against the window: “What does the forecast say about us?”' },
  },

  tunnel: {
    p: ({ y }) => [
      'Beneath Sofia there is another Sofia. When they dug the metro, archaeologists walked ahead of the machines with brushes. Then the money ran out and the brushes went home, but the city below remained: paved streets, the footings of baths, a channel where warm mineral water still runs.',
      'The unsecured live there now. People with no obol, no line, no forecast. Up above they are thought of as ghosts. Down here they have a school, a bakery and a choir.',
      'The keeper of the passage is blind. She sits on a toppled column wrapped in three shawls and listens to your footsteps the way one listens to a tune with a wrong note in it.',
      '“Two,” she says. “One lies, the other knows. A good beginning. I’m Lazarka.”',
      '“We need to get through to Iskar Street.”',
      `“Everybody needs to.” She takes out three dice, bone, so old that fingers have worn the pips hollow. “Up there you pay with what you are. Down here we pay with what we don’t know. Say big or small. If you guess right, you pass. If you guess wrong, you still pass, but first you tell me one truth. Out loud. In front of ${y('her', 'him')}.”`,
      'Behind you, on the stairs, snow creaks under other feet and stops. The grey gloves don’t come down this far. Nobody can tell them what is supposed to happen here.',
    ],
    game: { title: 'Lazarka’s three dice', lead: 'Three bone dice. Up to 10 is small, 11 and over is big.' },
  },

  dice_after: {
    p: ({ y, P, res }) => [
      res === 'win' && '“Right,” says Lazarka before the dice have quite stopped. “And you weren’t pleased. So you’re not one of those.”',
      res === 'lose' && 'You guessed wrong. The blind woman waits. The water runs.',
      res === 'lose' && y(`You say it to the dice, because that’s easier than to ${P}. “I signed for him. For his debts. I told myself it was love. I was ashamed of him and I wanted it to be over.” You hear the words drop into the channel and float away.`,
        `You say it to the dice, because that’s easier than to ${P}. “I knew the day my mother would die. It was written. I rang her to ask if she was all right, and I didn’t tell her why.” You hear the words drop into the channel and float away.`),
      res === 'lose' && `${P} doesn’t look at you. But when you set off again ${y('she', 'he')} walks a little closer.`,
      '“I’ll tell you something too,” Lazarka puts in. “Free of charge. Before I went blind I worked up there. I was the first number she ever calculated. She said I’d die on the twenty-ninth of May, thirty-six years ago.” She pats the column beneath her. “I came down on the twenty-eighth.”',
      'Deeper in the tunnel somebody begins to sing. One voice, then a second, then ten. There are no microphones, and nobody to guess whether they’ll hit the note. That is why people listen.',
    ],
    c: { stay: 'You stay until the song is over.', go: 'There’s no time. You go on.' },
  },

  pawn: {
    p: ({ y, P, f }) => [
      f.heard && 'The song walks with you for a long time after it has ended.',
      f.caught && `Your palm still burns from ${y('her', 'his')} wrist. ${f.notebook ? '' : 'Sava’s notebook is somewhere on the rails, and the snow is already reading it.'}`,
      f.let && `${P} caught hold of the edge alone, at the last instant. ${y('Her', 'His')} palms are bleeding. ${y('She', 'He')} doesn’t mention it. You’d rather ${y('she', 'he')} had.`,
      f.mercy && 'The tall one took your hand, got up and looked at it for a long while. “There’s nowhere to write that down,” he said.',
      f.pressed && '“About the two of you?” he repeated, and laughed with a split lip. “It says one of you will betray the other. The only question is whether before breakfast or after.”',
      '“Yesterday” has no shop window. It has stairs going down, a door with a brass handle, and beyond it the quietest place in the city.',
      'The shelves reach to the ceiling. On them stand jars, hundreds of them, and in every one something glows: warm, amber, now and then green. They look like preserves made of light. Each has a label in beautiful handwriting. *First kiss, Varna. Grandfather’s voice. The day she learned to walk. Smell of lime trees, Year 9.*',
      '“People think memory is the past,” says the owner without raising his eyes from the scales. His name is Metodi, and he has the look of a pharmacist who has drunk his own medicines. “Memory is a perishable. I merely preserve it.”',
      'You show him the chip. His fingers go still.',
      '“So he’s dead.” He goes to the topmost shelf and takes down a jar in which the light won’t keep still but turns round and round itself like thread. “He left it five days ago. He said: two people will come who don’t trust each other. Give it to them. But at a price.” He sets the jar on the counter. “A memory for a memory. I don’t take money. Money is what people give me when they’ve nothing else left.”',
    ],
    c: { partner: ({ P }) => `You glance at ${P}. Let ${P === 'Nia' ? 'her' : 'him'} pay.`, mine: '“Take one of mine.”', steal: 'You grab the jar and run.', sign: '“How much for the shop? All of it.”' },
  },

  pawn_mine: {
    p: ({ y, P }) => [
      'It’s a dentist’s chair, its leather worn through. Metodi fixes a cold needle behind your ear and asks you not to think of anything, which is the surest way to make a person think of everything.',
      '“The event itself isn’t taken,” he explains. “You’ll know that it happened. What’s taken is that it was yours. Afterwards it’ll be as if you’d read it somewhere.”',
      'They rise by themselves, one by one, like fish to bread.',
      y('Your father’s voice, reading the weather forecast out of the newspaper and always adding “but who knows”.', 'Your mother’s voice on the telephone, the way she says hello as if she were already glad.'),
      y('The first snow you remember: your father’s back walking ahead, and your footsteps trying to fit into his.', 'The first snow you remember: a sledge, a creaking, somebody’s hands under your arms, and the sky falling upwards.'),
      y('And the last day with Martin. The balcony, four notes on a harmonica, the number five ringing below, and him turning to you to say: “See? It answered me.”', 'And the last day with your mother. The balcony, her tying the thread round your wrist, her fingers shaking, and her saying: “Until you see a stork. Promise.”'),
      `${P} is standing by the door with ${y('her', 'his')} back to you. Out of courtesy. ${y('Her', 'His')} shoulders are raised, as if it were raining.`,
    ],
    c: { voice: 'The voice.', snow: 'The snow.', last: 'The last day.' },
  },

  pawn_partner: {
    p: ({ y, P }) => [
      `${P} doesn’t argue. ${y('She', 'He')} simply takes off ${y('her', 'his')} coat, folds it, lays it on the chair and sits down, like someone who has long expected to be asked for exactly this.`,
      '“Which one?” asks Metodi.',
      y('“I have one with a telephone,” she says. “I ring, and at the other end somebody is glad. Take that. It’s the one that hurts most regularly.”', '“I have one with a balcony,” he says. “A tram rings and somebody laughs. Take that. I use it too often.”'),
      'You don’t look. You hear the needle quietly begin to sing, the light pouring into the glass like sugar, and then a pause in which somebody searches for a word and finds that its place is empty.',
      `When ${y('she', 'he')} gets up, ${P} is smiling politely, the way people smile in photographs with strangers.`,
      `“What was it?” ${y('she', 'he')} asks. “No, don’t tell me. I can see from your face that it was a good one.”`,
    ],
    c: { on: 'You open Sava’s jar.' },
  },

  pawn_steal: {
    p: ({ y, P, r }) => [
      r === 'grifter' ? 'You leave exactly the same jar on the counter. Almost the same. Metodi looks at it while you’re already climbing the steps with the real one under your coat, and only on the third do you realise that you’re ashamed. An unfamiliar feeling. Like a tight shoe.'
        : 'The glass is heavier than it looks. Metodi doesn’t shout. He only says “Don’t” to your back, with such sadness that your legs almost stop. Then the jars begin to ring, all of them at once, thinly, like crystal when someone runs a wet finger round it.',
      `You duck into the niche under the stairs, where water drips from the ceiling. ${P} is looking at you.`,
      `“You could have asked me,” ${y('she', 'he')} says. “I’d have given something.”`,
      '“There wasn’t time.”',
      `“There was.” ${P} wipes the glass with a sleeve. “It just didn’t occur to you that somebody might make you a present of it.”`,
    ],
    c: { on: 'You open Sava’s jar.' },
  },

  pawn_sign: {
    p: ({ P }) => [
      'Metodi laughs for the first time in a good many years, to judge by how rusty it sounds.',
      '“You want to buy the city’s memory.”',
      'You name a sum. Then you double it, because that is how it’s done. He looks for a long time at the figure, and then at the shelves, glass by glass, like a man counting children before a journey.',
      '“There’s one condition,” he says at last. “You’ll give them back. To each his own. I couldn’t do it myself. I couldn’t bear to watch them remember.”',
      'You sign. Your hand is sure, the signature handsome. Only while the ink is drying do you understand that you have become the owner of four thousand first kisses, and that not one of them is yours.',
      `“That was either the finest thing I’ve ever seen,” says ${P}, “or the easiest.”`,
    ],
    c: { on: 'You open Sava’s jar.' },
  },

  vision: {
    p: ({ y, lost }) => [
      lost === 'voice' && 'Something in you has gone quieter. You know there was a voice. You even know what it used to say. But the words are in print.',
      lost === 'snow' && 'Outside it’s snowing, and you look at it as one looks at snow in someone else’s window.',
      lost === 'last' && y('You remember that you have a brother. You remember his name. Something happened on a balcony, at ten past four; it says so on your watch. You look at the hands and wonder why you’ve never had it mended.', 'There’s a faded thread round your wrist. You suppose it’s for luck.'),
      'The light from the jar has no taste, but it has weight. It enters through the eyes. And you are no longer you.',
      'You are Sava, eighty-one, and your knees hurt. You’re sitting in the shadow of a round hall high above the city. There are windows on every side. At the table are six people in porcelain masks, and none of them is holding cards. In the middle, where the pot ought to be, hangs a man. Not his body. His line: a bright thread with a beginning, some knots, and an end.',
      '“Male, forty-four, Lyulin,” says one mask. “Divorced by March.”',
      '“Taken. And two hundred that he reaches for the bottle first.”',
      'This is the Great Game. The halls below are for money. Up here they bet on the rest. On everyone who wears an obol. On every child with a forecast. You know doctors who treat according to the odds. You know a mother from Lozenets whose death made money for three people, and you know her because it was you who built the scales.',
      y('', 'Lozenets. Third floor, geraniums on the balcony. Her name was Elena. She was yours.'),
      'Then a new thread unrolls across the table. No, two. They run side by side without touching. You hear your own old voice say: *not these.*',
      '*DANEV, Yavor / KAMENOVA, Nia. Meeting: 31.12.2135, 19:40. One betrays the other before sunrise: 1.04. They leave the Zone together: 2135.00.*',
      'The masks laugh. One raises a hand to accept. And below, on the line where nobody has ever placed a bet, a name appears without a face. A single player has put everything they own on the impossible.',
      '*Stake: ZERO.*',
      'You come back with the taste of clay in your mouth. Your knees are your own. And now you see them: the tiny figures flickering beside every face, every door, every single thing you might do. They’ve been there all evening. They aren’t decoration. They’re you, calculated in advance.',
    ],
    c: { on: ({ P }) => `You look at ${P}. There’s a number above ${P === 'Nia' ? 'her' : 'his'} shoulder too.` },
  },

  confront: {
    p: ({ y }) => [
      'The jar is empty. Neither of you speaks, because Sava’s memory came with footnotes, and you both read them at the same time.',
      y('Beside her name: *author of the “Equation of Regret”, 2120. Basis of the player model.* How long before someone who has lost comes back. Exactly how much it has to hurt. Martin didn’t have a weakness. Martin had a curve, and she drew it at nineteen, in pencil, and was given a prize.',
        'Beside his name: *secured by one service. Order to be issued on 31.12. at 07:00: bring Kamenova to the Upper Hall before midnight.* For six years he has carried that signature like a stone in his shoe. And this morning they told him what it was for.'),
      y('Beside yours: *secured by one service. Order to be issued on 31.12. at 07:00: bring Kamenova to the Upper Hall before midnight.* She reads it twice. Her lips move on the word “bring”.',
        'Beside yours: *author of the “Equation of Regret”, 2120. Basis of the player model.* He reads it twice. You see him arrive at his brother’s name, and you see it take its exact place in your formula.'),
      y('“I knew,” says Nia. “I read your file six days ago. Ninety-seven per cent that you’d do it. And I came anyway.”', '“So you knew,” says Yavor. “The whole time. That I’d been ordered to.” He nods at the number above your shoulder. “And you still sat down at that table.”'),
      '“Why?” somebody asks. It may be you.',
      y('“Because I’m a mathematician. Three per cent isn’t zero.”', '“And I hadn’t decided yet,” he says. “If that makes any difference. I don’t suppose it does.”'),
      'Metodi puts out the lamp on the counter so as not to watch. Only the jars remain. Thousands of other people’s joys glow quietly over two who have just learned not to trust each other.',
    ],
    c: {
      blame: ({ y }) => y('“You killed him with a pencil.”', '“And you’d have handed me over for a signature.”'),
      own: ({ y }) => y('“I would have done it. Until an hour ago I would have done it.”', '“I knew what I was doing to people. I knew it even then. I was glad it was beautiful.”'),
      walk: 'You take your coat and leave without saying anything.',
    },
  },

  alone: {
    p: ({ y, P }) => [
      'The rain has turned to snow and the snow has calmed down. You walk along Iskar Street, and for the first time tonight nobody is walking behind you. Naturally. This is exactly what was written.',
      'A number sways beside your shoulder. 53. A bar, a lit window, low music, a chair that seems already to have moved back from the table to let you sit. How comfortable it is to be predicted. The whole city is made so that the likeliest thing is also the warmest.',
      y('In your pocket Martin’s harmonica knocks against your thigh at every step. It doesn’t sound. It only reminds you that it could.', 'The thread on your wrist has got wet, and the red has let a little colour out onto your skin. For the first time in years it looks like red.'),
      `You think about ${P}. Not about what ${y('she', 'he')} did. About how ${y('she', 'he')} stood in that shop, looking at the floor so as not to look at you. About the fact that ${y('she came, though she knew the number', 'he told you the truth when a lie would have been cheaper')}.`,
    ],
    c: { back: 'You turn round and go back.', drink: 'You go into the bar. Just for one glass.' },
  },

  grab: {
    p: ({ y, P, f }) => [
      f.cameBack && `${P} is still on the stairs, sitting on the bottom step. ${y('She', 'He')} doesn’t ask why you came back. ${y('She', 'He')} moves over a little to make room. You manage to sit there for two whole minutes.`,
      f.drank && `The glass is still full when somebody takes the next chair. “You’re eighty-three seconds behind the forecast,” says a familiar woman’s voice. “Finish it, if you like.” ${P} is already in the car outside, in handcuffs, with eyes that aren’t looking for you.`,
      !f.cameBack && !f.drank && 'You don’t hear the car. The light in the street simply turns white, and in it there is a silhouette with a rocket on its cuff.',
      'The room is underground, without windows, with one lamp. Captain Zhecheva takes off her gloves and lays them parallel to the edge of the table. Beside them she puts her badge. Beside the badge she puts a deck of cards.',
      '“Do you know why they keep me here?” she asks. “Because of everyone who works in this building, I’m the only one who never bets. I have a son of six. His name is Angel and he wants to be a rocket. Not an astronaut. A rocket.” She shuffles. Her hands are exact. “He has a line, of course. I haven’t read it. I was told that if I do my job, I won’t need to.”',
      `She looks from you to ${P}.`,
      '“Sava Grancharov died twelve hours before his forecast. In my hall. That can’t happen. But it did, and upstairs they want me to write ‘heart’ and bring you in before midnight.” She deals. “So I’m going to bet. For the first time. Three hands. If you take more of them, I didn’t find you before midnight. If I do, you come with me in handcuffs.”',
      '“Why?” you ask.',
      '“Because just once I’d like not to know.”',
    ],
    game: { title: 'Three hands with Captain Zhecheva', lead: 'Blackjack, three deals. Whoever takes more of them wins.' },
  },

  captain2: {
    p: ({ res }) => [
      res === 'win' && 'She looks at the last cards for a long time. Then she turns them face down, carefully, as if she were putting something small to bed.',
      res === 'win' && '“An hour and sixteen minutes,” she says, and slides a pass with a peeling corner across the table. “I lost it last week. I didn’t report it. Unforgivable.”',
      res === 'lose' && '“Pity,” she says, and looks as if she really thinks so. The handcuffs are cold and very light, the kind that leave no marks. She snaps them shut. Then, as if absent-mindedly, she doesn’t quite lock the right one.',
      res === 'tie' && '“Even,” she says. She gives a short, surprised laugh, in a voice she probably uses only at home. “There was a forecast even for this. Eight per cent.” She slides a pass with a peeling corner across the table and then, after a moment’s hesitation, the handcuffs. “Take your pick.”',
      'She gets up. She puts on her coat slowly, sleeve by sleeve. At the door she stops with her back to you. It’s that moment when a person has already decided and is waiting for someone to give them a reason.',
    ],
    c: { silent: 'You say nothing. She has done enough.', son: '“Read Angel’s line. Before they start betting on it.”', case: ({ f }) => (f.notebook ? 'You give her a page of Sava’s notebook to read.' : '“Tarnovo will need a witness. One with a name.”') },
  },
}
