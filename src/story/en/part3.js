// Part three: the Upper Hall.
export default {
  back: {
    p: ({ y, P, f, r }) => [
      f.spokeSon && 'Zhecheva doesn’t turn round. Her shoulders rise and fall once. “A rocket,” she says to the door. “Every evening he counts down from ten. He never gets to zero. He says that way there’s no end.” And she goes out, without closing it.',
      f.case && 'Zhecheva reads standing up, her lips pressed white. When she comes to the page with the word “rounded” against people’s names, she stops. “These aren’t forecasts,” she says. “This is an order book.” She puts the sheet away behind her badge, where other officers carry photographs.',
      f.blackjack === 'lose' && 'Zhecheva’s car lets you out behind the Balkan. “I’ll hand them over at midnight,” she says into the radio. “Until then they’re my responsibility.” Then she gets out for a cigarette. She doesn’t smoke. The handcuffs fall into the snow almost without a sound.',
      'Two minutes to eleven. The city is holding its breath, and selling it.',
      `From the roof of the car park you can see the whole of the Balkan. The two rings round the tower turn slowly, one warm, the other cold, and between them the snow falls upwards. ${y(`${P} is wiping her spectacles on her scarf.`, `${P} is winding a watch that he knows won’t go.`)}`,
      'Every screen is running the same thing: *The Great Draw. This year, for ever.*',
      y('“The concession,” says Nia. “It runs out at midnight. If the market pays out tonight without a single error, the contract becomes perpetual. Everyone gets a line. The unsecured too. And the children who haven’t been born yet.”', '“The concession,” you say. “It runs out at midnight. If the market pays out tonight without a single error, the contract becomes perpetual. Everyone gets a line. The unsecured too. And the children who haven’t been born yet.”'),
      y('“And we’re the last open bet,” you say.', '“And we’re the last open bet,” he says.'),
      'You are both silent. It ought to be frightening. Instead it’s almost funny: a whole eternity hanging on whether two people who have known each other for three hours and a bit will do each other dirt.',
      r === 'owner' && 'You look at the tower. On paper it’s yours. It has never looked less so.',
      r === 'inspector' && 'The transmitter behind your button is silent. Tarnovo has long been asleep. Whatever you do, you’ll do it without permission, and for the first time in years that strikes you as the right order of things.',
    ],
    c: { ball: 'Through the ball. In a mask nobody asks for your name.', vault: 'Through the archive. Where they keep the lines.', under: 'From below. Through what was here before them.' },
  },

  under: {
    p: ({ P, f }) => [
      f.lazarka ? 'Lazarka is waiting for you on the same column as if she hadn’t stirred. “I heard you coming from Iskar Street,” she says. “You don’t walk like two people any more.”'
        : 'The way in is behind a grating in the underpass. Narrow, wet, warm. At the third bend you are stopped by a blind woman wrapped in three shawls, who listens to your breathing and says at last: “Aha. So you’re the ones with the sum. I’m Lazarka. Walk behind me and don’t count the steps, it’s bad luck down here.”',
      'The road runs beneath everything. Beneath the trams, beneath the vaults, beneath the underfloor heating of the rich. The slabs are Roman and still remember the wheels. In one place, eighteen centuries ago, somebody scratched a gaming board into the stone: three rows of twelve circles.',
      `“They played too,” says ${P}.`,
      '“Of course they played,” answers Lazarka. “People have always played. The sin isn’t the game, my dear. The sin is when somebody knows the end and takes your bet all the same.”',
      'The tunnel ends at a ladder. Above, through a crack the size of a palm, there are bricks: red, thin, familiar. You are directly under the Rotunda. From up there comes a cold green light, and a sound as if someone very large were breathing in their sleep.',
      '“Her you’ll see later,” says Lazarka. “She never goes to bed. You want the door on the right.”',
    ],
    c: { on: 'The door on the right. The archive.' },
  },

  ball: {
    p: ({ y, P, f, r }) => [
      'They give you masks at the entrance. Porcelain, smooth, without expression. Yours is cold only at first. After that you can no longer feel where you end.',
      'The Upper Hall is round and hangs over the city like an eye. People are dancing. The music is a waltz, but somebody has calculated it, and it arrives with a minute delay, just enough to make you long for the next bar.',
      `“Dance with me,” says ${P}. “People look at whoever’s standing still.”`,
      `${y('Her', 'His')} hand is on your shoulder. Beyond the glass the snow whirls in the opposite direction. For a while you’re simply two people trying not to tread on each other’s shoes, and there isn’t a single number between you.`,
      f.cameBack || f.owned ? `“When all this is over,” says ${P}, “I’d like to see you in daylight. Just to check.”` : `“I don’t know who you are under that,” says ${P}. “I didn’t know without the mask either.”`,
      'Then somebody touches your elbow. A man in the only smiling mask in the hall.',
      '“The Broker,” he introduces himself with a slight bow. “I hold the market on the two of you. Don’t be alarmed, nobody is going to arrest you, you’re the most valuable thing in this room. I’d only like us to come to an arrangement before it gets sentimental.”',
      ({
        dealer: '“Your hands. We know how much longer they’ll be steady. Four years. It could be forty.”', manager: '“Your list of the people on your shift. All their debts, struck out. Tonight. They’ll bring you flowers.”',
        inspector: '“We’ll give you the case. Names, dates, signatures. You’ll go home with the trial of the century. Minus one detail.”', gambler: '“Your debts. Zeroed. And, since we know you: a table where you’ll never lose.”',
        tycoon: '“I can’t offer you money. I’m offering you something you haven’t got: never to be bored again.”', owner: '“The deed to the building. The real one. The one you have is a photocopy.”', grifter: '“A name. Yours. With a past that stands up to inspection. You could stop running.”',
      })[r],
      y('“And your brother,” he adds quietly. “He’s alive. Didn’t they tell you?”', '“And one night in the archive,” he adds quietly. “Your mother is in there. With her voice. You could tell her what you didn’t tell her then.”'),
      '“In return for what?” you ask, though you know.',
      '“In return for letting go of a hand at midnight.”',
    ],
    c: { accept: '“Done.”', bluff: '“Done,” you say. And cross your fingers behind your back.', refuse: ({ P }) => `“${P} isn’t a stake.”`, buy: '“Sell me half your market. Now. I’ll tell you for how much.”' },
  },

  poker: {
    p: ({ P, f }) => [
      f.deal && 'The Broker inclines his head, as one does at the funeral of a distant relative. You feel that something in you has grown lighter, and that this isn’t good news.',
      f.bluff && '“Splendid,” says the Broker. He looks at the number above your shoulder, and the smile on his mask seems to shift. “I almost believe you.”',
      f.refused && '“Of course,” says the Broker without offence. “Eighty-one per cent say that. Then half an hour goes by.”',
      f.bought && 'You name the sum. The smiling mask is silent for a long time. “You’re betting against your own betrayal,” he says at last, with something like respect. “That isn’t a financial instrument. That’s a prayer.” But he signs.',
      `${P} is waiting for you at the table in the middle. The six in masks have moved up to make room. They don’t ask who you are. They know exactly what you’re trading at.`,
      `“The key to the archive,” whispers ${P}, “is round the neck of the one in the black mask. And he’s noticed too. And he’s enjoying it.”`,
      'The black mask lays the key on the crimson cloth. Small, brass, comically old-fashioned.',
      '“We haven’t played for real in a long time,” says a voice used to not being interrupted. “Just cards. Without her.” He glances upwards. “How did it go? Ah, yes. One had to *pretend*.”',
    ],
    game: { title: 'The table of masks', lead: 'Texas Hold’em against two masks. Eight hands. Leave the table with more than you started with, or double your chips sooner.' },
  },

  poker_after: {
    p: ({ y, P, res }) => [
      res === 'win' && 'When you turn over the last card, the black mask doesn’t move. Then the man beneath it begins to laugh, drily, in surprise, like someone who has discovered he can still bump into things.',
      res === 'win' && '“I didn’t expect that,” he says, and pushes the key towards you. “My God. *I didn’t expect that.*” He sounds almost grateful.',
      res === 'lose' && 'Your chips leave you quietly. The black mask reaches over to collect them, and his sleeve knocks over a glass of wine.',
      res === 'lose' && `“Oh, how clumsy of me,” says ${P} above the red pool. Napkins, apologies, fuss. Half a minute later, by the lift, ${y('she', 'he')} opens a palm. In it is a brass key.`,
      res === 'lose' && `“I used to wait tables,” ${y('she', 'he')} explains.`,
      'The Broker watches you go. He raises his glass. Above his shoulder flickers a number too small to read from so far away, and for the first time it occurs to you that he, too, is on somebody’s table.',
    ],
    c: { on: 'Down, to the archive.' },
  },

  vault: {
    p: ({ y, P, f, r }) => [
      f.under && 'The door on the right is metal, with no lock on this side. Lazarka pats it twice with her palm, and inside something gives in.',
      !f.under && r === 'manager' && 'You run your staff card through three doors marked as leading to the laundry. The laundry does exist. It’s just further on.',
      !f.under && r !== 'manager' && f.blackjack === 'lose' && 'Zhecheva has forgotten to lock the staff garage. From there on habit helps: nobody in this building stops people who walk fast and look tired.',
      !f.under && r !== 'manager' && f.blackjack !== 'lose' && 'Zhecheva’s pass opens three doors marked as leading to the laundry. The fourth isn’t marked at all.',
      `The corridor behind it is twenty-five tiles long. The floor is black and clean as a screen. ${P} catches your sleeve just as you’re about to step.`,
      '“Wait. Look at the dust.”',
      `${y('She', 'He')} bends down and blows. The dust flies up and hangs, and for a moment thin threads show in the air, running into some of the tiles and not into others.`,
      `“The arrangement changes every night. Tyche picks it herself.” ${P} ${y('straightens her spectacles', 'rubs the wrist with the watch')}. “So it isn’t random. But tonight there are two minds in the building that she doesn’t like calculating. Step where you wouldn’t step.”`,
    ],
    game: { title: 'The corridor', lead: 'Eight clean tiles will get you to the door. A number shows how many alarms touch that tile.' },
  },

  archive: {
    p: ({ P, f }) => [
      f.mines === 'win' && 'The last tile cools beneath your foot. Silence. The door draws aside with a sigh, like a person who has been holding their stomach in.',
      f.mines === 'lose' && 'The tile clicks. There is no siren. Only a cold white line passes through you from ankle to shoulder, and where it has passed, your sleeve is smoking. The door opens by itself. That is worse than a siren. It means somebody wants you to come in.',
      'The archive of the Zone has no end that you can see. Walls of glass plates, high as a cathedral, and in each of them runs a thin light. Most are green. Some are amber. Here and there, red. Each is a person.',
      'One million eight hundred thousand lives, standing on edge. It’s cold, because memory runs hot.',
      `You walk down the middle, along a golden line. ${P} reads the names in a whisper. The greengrocer from the Women’s Market. A judge. Twins who have been given different ends. A baby born this afternoon, its plate still warm from the printer.`,
      'Then one plate slides forward by itself. Exactly level with your eyes.',
      'A second comes out beside it. *DANEV, Yavor. KAMENOVA, Nia.* They stand shoulder to shoulder, and their light is restless, as if there were a draught between them.',
    ],
    c: { own: 'You read your own.', partner: ({ P }) => `You read ${P}’s.`, none: 'You turn both of them to face the wall.' },
  },

  line_own: {
    p: ({ y, P, r }) => [
      'It isn’t long. That’s the first thing that offends you.',
      ({
        dealer: '*Will deal cards for another four years. The right hand will begin to shake, on the clubs first. Will pass the trade on to no one.*',
        manager: '*Will receive a badge for twenty years’ service. It will be found in a drawer, still in its wrapping. All the waiters will come to the funeral and leave at exactly six, for their shift.*',
        inspector: '*Will return with an incomplete report. Will rewrite it five times. The fifth will be accepted, because it won’t say anything.*',
        gambler: '*Will stop playing eleven times. There will be no need for a twelfth.*',
        tycoon: '*Will buy the sea. Will look at it from a window. The last word will be “water”, but the nurse will think it is a request for a glass.*',
        owner: '*Will spend a lifetime in a lift between two floors, unable to get out at either.*',
        grifter: '*Will use forty-three names. On the last document the clerk will write a forty-fourth, by mistake.*',
      })[r],
      y('*Will not find his brother. Will walk past him three times.*', '*Will not see a stork.*'),
      'You read it again. The most frightening thing isn’t that it’s cruel. The most frightening thing is that you recognise it. One recognises the smell of one’s own house like that, coming back after a long absence.',
      'Tonight is written on the last line, and there the ink is wet. The words change while you look at them. *Will betray. Will be betrayed. Will betray.* Like a coin that hasn’t landed yet.',
      `${P} is standing with ${y('her', 'his')} back to you. “Don’t tell me,” ${y('she', 'he')} says. “Lie to me if you like. Say it’s a good one.”`,
    ],
    c: { take: 'You put it away under your coat.', break: 'You break it on the edge of the shelf.' },
  },

  line_partner: {
    p: ({ y, P }) => [
      'You know you shouldn’t. You know it while you’re doing it, and that doesn’t slow you down at all.',
      y('*KAMENOVA, Nia. Will solve the equation again, correctly, at thirty-six, and burn it. Will learn to cook exactly one soup. Every year will write a zero in a notebook.*',
        '*DANEV, Yavor. Will walk past his brother three times. The third time will step aside to let him pass. Will have the watch mended. The next day will stop it again.*'),
      'Then there’s a blank space, and beneath it, in another, smaller type:',
      y('*Will come to love once, late, a man who was sent to betray her. Probability of its being returned: insufficient data.*', '*Will come to love once, late, the woman who wrote the formula. Probability of its being returned: insufficient data.*'),
      'Insufficient data. You read it four times. You’ve never seen Tyche admit to anything of the kind.',
      `“What does it say?” asks ${P} behind you.`,
    ],
    c: { tell: 'You tell everything. Even the last line.', hide: '“Nothing much. A long life.”' },
  },

  line_none: {
    p: ({ P }) => [
      'The glass is light. You turn your own first, then the other. Their glow dims against the wall, like two children who have been told not to look.',
      `${P} is silent for a long time.`,
      '“Do you know how many people have done that?” says a voice from nowhere. Not from the ceiling, not from a loudspeaker. Softer. As if somebody had sat down on the shelf beside you and were swinging her legs. “In thirty-seven years. Guess.”',
      '“Zero,” you say.',
      '“Zero,” repeats Tyche. There is something in her voice they’d never pay her for in the halls: pleasure.',
      'Then the lamps above you blink one after another, onwards, like a path somebody is lighting with a torch.',
    ],
    c: { on: 'You follow the lights.' },
  },

  martin: {
    p: ({ y, P, f, lost }) => [
      f.toldLine && `${P} hears you out without blinking. “Insufficient data,” ${y('she', 'he')} repeats at last. “The nicest thing anybody’s ever said about me.” Then ${y('she', 'he')} walks quickly ahead and doesn’t let you see ${y('her', 'his')} face.`,
      f.hidLine && `“A long life,” ${P} repeats. You can tell ${y('she', 'he')} knows. You can also tell ${y('she', 'he')} won’t ask twice.`,
      f.brokeLine && 'The splinters are still ringing somewhere on the floor behind you. Under your wrist the obol has begun to blink, confused, like a clock after a power cut.',
      'At the end of the archive there is a booth. Glass, lined with foam, with a microphone and a cup of tea. In it sits a man of twenty-eight, reading numbers aloud. He’s rehearsing. In a quarter of an hour his voice will announce the Great Draw in six countries.',
      'You know that voice. Everyone in the city knows it. You hear it in every lift and at every stop. Soft, slightly hoarse, with a smile at the end of the sentence.',
      y('Only now, with no music under it, do you actually hear it.', `${P} has stopped in mid-step. Everything that kept his face in order has gone from it.`),
      y('Martin.', '“Martin,” he says.'),
      'The man looks up. He regards you both kindly, with the readiness of an employee who’s been told there might be visitors.',
      '“Good evening. Are you lost?”',
      'There’s the same needle at his neck. On the shelf behind him stands a jar labelled in Metodi’s beautiful handwriting. Only the light inside has gone out. *Everything before 9.XI.2129.*',
      y('So that was how he paid the rest. He gave the only thing that was worth anything: himself. And you, along with the balcony, aren’t in him any more.', 'So that was how he paid. He wasn’t killed. He didn’t run away. He simply handed in everything he remembered, and started work.'),
      lost === 'last' && y('And you feel something terrible, almost comic. You stand face to face, two brothers, and neither the one nor the other remembers that day.', null),
      f.plost && y(null, 'Yavor reaches into his coat, takes out the harmonica and looks at it. You see him searching. “There was a tune,” he says. “There was, wasn’t there?” You took it from him. In that pawnshop, without even asking.'),
    ],
    c: {
      song: ({ y, lost }) => y(lost === 'last' ? 'You take out the harmonica. You don’t remember the tune. You play the bell of the number five.' : 'You take out the harmonica and play the four notes.', 'You take the harmonica from his hand and play the four notes of the tram bell.'),
      truth: ({ y }) => y('“I’m your brother.”', '“This is your brother.”'),
      leave: 'You say nothing. He looks peaceful.',
    },
  },

  martin2: {
    p: ({ y, f }) => [
      f.martin && 'Four notes. They aren’t a song. The signal of the number five tram before it turns for Knyazhevo. You play them badly. The second one wheezes.',
      f.martin && 'Martin smiles politely, as before. Then his smile forgets to leave. His head tilts a little, like a dog that has heard footsteps on the stairs though it knows nobody’s home.',
      f.martin && `“It always answers,” he says. And starts at the sound of his own voice. “I don’t know why I said that. I don’t know who…” His hand rises and stays in the air, a few inches from ${y('your shoulder', 'Yavor’s shoulder')}. “Why am I crying?”`,
      f.martin && 'It can’t come back. Metodi said so: what’s taken is that it was yours. But evidently there are things that aren’t kept in the memory. They’re kept in the breath.',
      f.martinTold && `“Really?” says Martin. He studies ${y('your', 'Yavor’s')} face conscientiously, feature by feature, the way one looks for a likeness to a passport photograph. “I’d like that very much. I’m sorry. This must be hard.” He thinks. “Would you like some tea?”`,
      f.martinTold && y('You take the tea. What else can you do. Your fingers touch around the cup, and he doesn’t pull his away.', 'Yavor takes the tea. Their fingers touch around the cup, and Martin doesn’t pull his away.'),
      f.martinLeft && y('You look at him. He’s put on weight. He doesn’t bite his nails. He owes nobody anything. It occurs to you that this is the cruellest present you’ve ever been given: to see your brother well, without you.', 'Yavor stands there for a long time. Then he says: “Sorry. We’ve got the wrong floor.” His voice is perfectly even. Martin gives a thumbs-up through the glass and goes back to his numbers.'),
      f.martinLeft && y('“Sorry,” you say. “We’ve got the wrong floor.”', 'In the corridor Yavor leans against the wall, and you understand that the only thing you can do is lean against it beside him.'),
      '“You should go,” Martin says suddenly, and looks at the console, where something has begun to blink. “It says here that the lift is going to fall.” He frowns. “Strange. It says so in the past tense.”',
      'Ten to twelve. There’s only one way up.',
    ],
    c: { on: 'To the lift.' },
  },

  lift: {
    p: ({ P }) => [
      'The cabin is all mirrors. Inside there are infinitely many of you, lined up one behind another, and none of them looks sure.',
      `Forty-one. Forty-two. ${P} counts the floors aloud. The music is a waltz.`,
      'At forty-three the music stops.',
      'There is a sound nobody has ever heard twice: a steel cable giving up. The cabin hangs for a moment, politely. Then the floor is no longer under your feet but merely travelling in the same direction.',
      `“They’re levelling us!” shouts ${P}.`,
      'Red lights, white, red. The brakes bite and let go, bite and let go, sparks stream upwards past the glass. Every few floors the doors part for a fraction of a second onto a lit corridor, somebody’s pot plant, a carpet.',
      '“We jump together,” you say. “You say when.”',
      `“No,” answers ${P}, and digs ${P === 'Nia' ? 'her' : 'his'} fingers into your arm. “You.”`,
    ],
    game: { title: 'The fall', lead: 'The cabin is gathering speed, and the brakes won’t hold for ever. The doors open every few floors. Jump before the cable goes.' },
  },

  midnight: {
    p: ({ y, P, f, res, betrayed }) => [
      res === 'win' && 'Carpet. Your palms burn, your shoulder throbs, but there’s a floor under you and it’s staying where it is. Behind you the cabin goes past the opening like a train that doesn’t stop at your station, and for a long time afterwards you can hear it fall.',
      res === 'lose' && 'The doors close on your trouser leg, then on air. The safety jaws bite at the twenty-eighth floor with such force that the mirrors turn to salt. You’re alive. You check several times. Something in your left side disagrees.',
      'The Upper Hall is high above you. You climb the service stairs, floor after floor, out of breath, one hand on the rail. On the last landing there are seconds left to midnight, and Martin’s voice is pouring from everywhere:',
      f.martin ? '“…ten,” he says on every screen. “Nine.” And then, off script, quietly, as if to himself, four notes, whistled. The producers in six countries don’t understand what has happened.' : '“…ten. Nine. Eight.” Soft, slightly hoarse, with a smile at the end.',
      'The glow of the fireworks comes in through the slits and turns the stairwell into a drum of colours. In front of the door on the top floor stand the grey gloves. Twelve pairs. And the Broker with the smile.',
      f.deal && '“Right on time,” he says. “One hand. Nothing more. Just let it go.”',
      f.deal && `Only then do you feel that you’ve been holding ${P}’s hand ever since the lift. ${y('She', 'He')} looks at the Broker, then at you. There’s no surprise in ${y('her', 'his')} eyes. There’s a kind of patience, which is much worse.`,
      !f.deal && betrayed && `${P} lets go of your hand.`,
      !f.deal && betrayed && `${y('She', 'He')} does it carefully, like someone setting down a glass. Then ${y('she', 'he')} walks past you and stands beside the Broker.`,
      !f.deal && betrayed && y('“I’ll come with you,” she says. “Willingly. I have the equation, the corrected one. But he goes free.” She doesn’t look at you. “You calculated it right. Congratulations.”', '“I’ve brought her,” he says. “As written. Before midnight.” He doesn’t look at you. “Congratulations. You calculated it right.”'),
      !f.deal && betrayed && 'Somewhere below, on thousands of screens, a figure turns into one. You hear the hall sigh with pleasure.',
      !f.deal && betrayed && `One thing doesn’t fit. ${P} has put both hands behind ${y('her', 'his')} back. And there, where only you can see, the fingers are counting: three, two.`,
      !f.deal && !betrayed && '“Last chance,” says the Broker. “One of you leaves rich. It doesn’t matter which. We won’t even tell the other.”',
      !f.deal && !betrayed && `${P} laughs. Briefly, tiredly, for real.`,
      !f.deal && !betrayed && `“They offered it to me two hours ago,” ${y('she', 'he')} tells you. “I didn’t say, because I didn’t want it to look like a virtue.”`,
    ],
    c: {
      deliver: ({ P }) => `You let go of ${P}’s hand.`, break: 'You grip it harder. “I’ve changed my mind.”',
      forgive: 'You don’t move. You count along with the fingers. “One.”', hate: ({ P }) => `You turn your back on ${P} and go through the door alone.`,
      together: 'You take the hand again. “Both of us. Or nobody.”', split: ({ P }) => `“Go to Martin, ${P}. I’ll go in.”`,
    },
  },
}
