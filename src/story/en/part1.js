// Prologue and part one. y(a, b): a when the reader plays Yavor, b when Nia. P is the other one's name.
export default {
  gate: {
    p: () => [
      'The train from Plovdiv pulls into Sofia at exactly two minutes past six, because somebody has bet on it.',
      'The mountain comes first in the window. Vitosha stands over the city as it stood over Thracians, Romans and civil servants: broad, dark, indifferent. Only then, beneath it, does everything else ignite. Towers with numbers running down them like rain. Rings of light hanging above the rooftops for no visible reason. And at the end of the yellow boulevard, upright as a candle on a stranger’s birthday, the tower of the Balkan Casino.',
      'For thirty-eight years the city has lived off a single sentence. Even the children know it by heart: *Within the Zone, anything may be staked.* The rent. The family name. Next Wednesday. The rest of the Balkans come here to do what is forbidden at home, and they leave lighter, the way one leaves a surgeon.',
      `Tonight is the last night of 2135. It snows, then it rains, then it snows again. You stand alone on the platform before the door, and the door asks what it asks everyone. The voice is a woman’s, calm and a little tired, like someone who knows the answer.`,
      '“Welcome to Sofia. What do you stake?”',
      'This is Tyche. One does not keep silent in front of her. Under the skin of your wrist the obol, the thin glowing ring with which people here pay, breathe and are born, is already counting your pulse.',
    ],
    c: { work: 'Nothing. I’m here to work.', guest: 'Whatever I’m carrying. I came to play.', home: 'You’re asking me that in my own home?' },
  },
  gate_work: {
    p: () => [
      'The staff entrance is on the far side of the glitter. Back there the rain smells of cooking oil and wet cardboard, and the paving is yellow only where somebody has washed it.',
      'You change in a narrow room with twenty identical lockers. Someone has scratched into yours: *The house doesn’t win. The house just waits.* You didn’t write it, but you haven’t rubbed it out either.',
      'The face in the mirror belongs to a person who will be looked at by thousands tonight and remembered by none of them. Your hands know what to do without you.',
    ],
    c: { dealer: 'You shuffle the deck in your pocket without looking at it.', manager: 'You read down the shift list and see who is going to be late.', inspector: 'You check that the transmitter behind the button still works.' },
  },
  gate_guest: {
    p: () => [
      'Outside, the yellow paving is heated from below so the customers won’t slip. The snow melts before it touches the stones, and the whole boulevard steams like an oven slowly going cold.',
      'You walk beneath advertisements that know your name. One offers to let you stake your tiredness. Another shows you your own face, rested, and the price.',
      'In front of the steps of the Balkan there is black water, and in it the casino stands on its head. You stop and reach into your pocket.',
    ],
    c: { gambler: 'You count the money. You know it to the last coin, because it isn’t yours.', tycoon: 'You don’t count. You have a man who counts for you.' },
  },
  gate_home: {
    p: () => [
      '“Forgive me,” says Tyche, and for the first time she pauses. “Welcome home.”',
      'There is a lift that appears on no plan. It opens in a wall faced with Vratsa limestone, between two pots of real lemons, and starts upwards without asking how far.',
      'Behind the glass the city sinks. Floor after floor falls away below you: the halls for the poor, the halls for the rich, the halls for people who haven’t yet decided. On the wall a single fingerprint glows, clean and impatient.',
    ],
    c: { owner: 'You touch it with your finger. The building knows you.', grifter: 'You touch it with a finger. It isn’t yours, but the building doesn’t know that.' },
  },

  open: {
    p: ({ y, r }) => [
      ...({
        dealer: [
          'They say the Balkan has four thousand machines and only one dealer whose hands are worth watching. They exaggerate. There are three such dealers. But people do come a long way for your hands.',
          y('You learned the trade from a man with no thumb, at a table in Poduyane, by the light of a street lamp. A card, he used to say, is the only animal that can’t be tamed, only invited. You’ve been inviting them for eleven years.',
            'Before you picked up cards you wrote equations. Then one day you stopped believing in anything that couldn’t be touched, and left the tower for this cloth. A card, at least, doesn’t claim to understand you. You’ve been inviting them for ten years.'),
          'At the start of the shift there is a folded sheet of paper under your deck. Real paper, cream, with fibres in it. Somebody has walked past a hundred and sixty cameras to leave you a time, a table and three words.',
        ],
        manager: [
          'The manager of the great hall doesn’t play, doesn’t drink and doesn’t sit down. You know the names of all the waiters, the length of all the debts and which tap in the kitchen drips. They say the Balkan stands on money. Nonsense. It stands on somebody remembering to change the bulb above the stairs.',
          y('You took this job when you still believed that if you got close enough to the machine you’d see where it had swallowed your brother. Six years on, you know every cog. You still haven’t found the hole.',
            'You could be working upstairs with the white coats, who talk about Tyche as if she were a child with good marks. You asked for the floor. Up there are the numbers. Down here are the people the numbers happen to.'),
          'At seven o’clock somebody left a folded sheet on your console. Real paper, cream, with fibres in it. A hundred and sixty cameras, and not one of them saw who.',
        ],
        inspector: [
          'On paper you have another name, you sell air-conditioning and you are married. On paper the Zone has no police, because it has no crimes, only lost wagers. So officially you don’t exist.',
          y('They sent you from Veliko Tarnovo to prove that people are disappearing in Sofia. You said yes before they’d finished asking. One of the missing has your surname. You didn’t mention that.',
            'They sent you from Veliko Tarnovo to prove that Tyche’s forecasts are being fixed. You said yes, on condition that nobody asked how you came to know her formulas so well. Nobody asked. They should have.'),
          'For three months you find nothing. Tonight something finds you: a folded sheet in the pocket of a coat you haven’t taken off since yesterday. Real paper, cream, with fibres in it.',
        ],
        gambler: [
          'There is a second, after the ball has left and before it has landed, in which nothing is your fault. For the sake of that second you have sold a watch, a car, a room with a window on the courtyard and several friendships.',
          y('People think you play to win. You play because your brother played. At first you sat in his chair to understand what kept him there. Then you understood.',
            'The funniest part is that you know exactly how it works. You could draw the curve of your own regret in pencil on a napkin and mark where you are on it. You have drawn it. The napkin didn’t help.'),
          'The money in your pocket will cover eight bets or one ticket to the sea. Between the notes there is something you didn’t put there: a folded sheet of real paper, cream, with fibres in it.',
        ],
        tycoon: [
          'You own water. Not bottles: the water. Two reservoirs, the rivers under the Rila mountains and the right to call them yours. In the Dry Years that turned out to be a better idea than gold. The papers call you the thirsty one.',
          y('No paper has ever written that you bought the first reservoir in order to drain it. You were looking for your brother at the bottom. You found three cars, a church bell and nothing else. After that you simply went on being rich.',
            'Your fortune began with a student prize. For an equation you thought was beautiful at the time. Ever since, you’ve bought everything that can be bought, hoping it will turn out you’ve bought that back too.'),
          'You have a box, a private doctor and a table where nobody sits. Tonight there is a folded sheet on the table. Real paper, cream, with fibres in it. Your security is distraught. You are curious, for the first time in years.',
        ],
        owner: [
          'The Balkan Casino is yours. So it says on a document with a seal. Old Simeon Arnaudov transferred it to you two years ago in return for a signature and a cup of tea, and ever since you’ve wondered what exactly you bought.',
          'You sign wages somebody else has calculated. You cut ribbons on halls somebody else has built. On the top floor there is a door in front of which the owner of the building has to wait.',
          y('You took it so you’d have the keys to every cellar. You wanted to find one room, the one your brother walked into six years ago. You have the keys. The room isn’t on the plans.',
            'You took it because Arnaudov called it “repaying a debt”. You didn’t ask which. You knew perfectly well what you’d given him at nineteen.'),
          'Tonight on your desk, the desk nobody can reach, there is a folded sheet. Real paper, cream, with fibres in it.',
        ],
        grifter: [
          `Tonight you’re the heir to a textile mill in Gabrovo. Last night you were a dentist. The name, the finger and the laugh are rented. Only the shoes are truly yours, because now and then you have to run.`,
          y('You tell yourself you do it for the money. But from every safe you open you also take the lists of debtors. Somewhere, on some list, it must say where your brother is.',
            'A con is simple mathematics: you find out what a person already wants to believe and hand it back with interest. You wrote the formula once. At least now you use it on the people who bought it.'),
          'You’re good at slipping things into other people’s pockets. So the folded sheet in yours is a professional insult. Real paper, cream, with fibres in it, and you didn’t feel a thing.',
        ],
      })[r],
      '*19:40. Table 37. Sit on the left.*',
      'The great hall of the Balkan is round, and it has no clocks except the one on the ceiling. It doesn’t show what time it is, but how much is left. At midnight comes the Great Draw. Four hours and fifty minutes, say the burning figures above the heads of people who have come here to forget the time.',
    ],
    c: { table: 'You head for table 37.', look: 'You have half an hour. First you look around.' },
  },

  look: {
    p: () => [
      'In the middle of the hall, under a glass dome, there is a church.',
      'It is older than the dome, older than the casino, older than the word “Bulgaria”. The Rotunda of St George: a small round body of red brick, seventeen centuries without a twitch. When the Balkan was built the law forbade pulling it down. So Arnaudov built the casino around it. Now the oldest building in the city sits on the gaming floor like a ball that will never land.',
      'Tourists take pictures. They say it brings luck. There are forehead marks on the glass.',
      'That is when you notice the woman by the columns. A dark grey uniform without a single badge, because nobody asks for badges. Captain Rada Zhecheva, security. She isn’t watching the players. She is watching the way people move between the tables, as a doctor watches not the patient but his shadow on the wall.',
      'For a moment her eyes rest on you. She doesn’t recognise you. She simply adds you.',
      'Above it all Tyche’s voice announces the winners without ever rising. In the air beside every face, if you narrow your eyes, tiny figures flicker. Percentages. People stopped noticing them long ago, as one stops noticing one’s own eyelashes. So did you.',
      '“Almost” is the commonest word in this hall. You count it eleven times as you cross the marble.',
    ],
    c: { go: 'Nineteen forty. It’s time.' },
  },

  table37: {
    p: ({ y, P }) => [
      'Table 37 is at the very far end, behind a column, facing the church. It is the only one in the Zone where the wheel is still turned by hand. Tourists walk past it because it doesn’t glow.',
      'An old man sits there with a glass of water. In front of him are two empty stools, and on one of them, the left, somebody has already laid a palm.',
      y('The woman is thirty-something, with dark hair put up in a hurry and the kind of spectacles nobody has made for half a century. Round her wrist, above the obol, a red-and-white thread is tied. A martenitsa, the charm people wear in March. At the end of December. It has faded to pink.',
        'The man is nearing forty, in a coat that has seen more winters than he has, with a face that has decided not to complain. On his wrist, above the obol, is a mechanical watch. The hands show ten past four and do not move.'),
      'In the free hand there is a folded sheet. Cream paper, with fibres. It sees yours. You know that moment when two people understand, at the same time, that neither of them is the only one invited.',
      y('“Mine says ‘on the left’ too,” she says. “Somebody has a sense of humour. Or bad eyesight.”',
        '“Mine says ‘on the left’ too,” he says. “Somebody wants to see which of us gives way.”'),
      `“${P},” ${y('she', 'he')} adds, and holds out a hand before deciding whether to.`,
    ],
    c: { left: 'You insist on the left. That’s what it says.', swap: 'You sit on the right and leave the left one free.', stand: 'You stay standing. Let the old man decide.' },
  },

  sava: {
    p: ({ y, P, f }) => [
      f.swap && 'The old man raises his eyebrows. He looks at the empty air above your shoulder, where the figures usually flicker, and something in his face lets go, as if he’d been waiting for a tram he no longer believed was running.',
      f.stood && '“He who stands hasn’t entered the game yet,” says the old man. “Or has already left it. Sit down. It isn’t your legs’ fault.”',
      !f.swap && !f.stood && '“Just as it’s written,” says the old man, and it isn’t clear whether this is praise.',
      'His hands are not a player’s hands. They are broad, the fingers white with old cuts, with grey earth under the nails. He smells of clay and rain.',
      '“Sava Grancharov,” he introduces himself. “It means potter. My grandfather made jugs. My father mended televisions. I built her.” And with his chin he indicates the ceiling, the voice, everything.',
      'He isn’t joking. You can tell by the way he says it: like a man admitting that he was driving the car.',
      `“You two haven’t met yet,” he goes on. “It’s the only good thing about this evening. Please remember it. Remember what the person across from you looks like before you have learned anything at all about them.”`,
      `${P} looks at you. You look at ${y('her', 'him')}. Somewhere nearby somebody shouts “almost”.`,
      'The old man pushes a small heap of chips in front of him. They aren’t plastic. They are baked clay, uneven, each with the maker’s thumbprint at one edge.',
    ],
    c: { who: '“You made Tyche? Then what are you doing down here?”', why: '“Why did you call us? Why the two of us?”', hands: 'You say nothing and watch how he bets.' },
  },

  stake: {
    p: ({ P, f }) => [
      f.askedWho && '“Down here?” He smiles. “Down is the church. Down is the water. I only got halfway. I made a machine to calculate luck, so that people wouldn’t be left alone with it. A good idea. Most horrors begin as a good idea with good funding.”',
      f.askedWhy && '“Because you’re the most improbable people in this city,” he says simply. “Not the cleverest. Don’t flatter yourselves. The most improbable. I did the sum four times, by hand. Do you know how long it’s been since I did a sum by hand?”',
      f.sawHands && 'You watch his hands. You’ve seen thousands of people place bets, and they all do the same thing: the fingers hesitate a fraction of a second before letting go. His don’t. He isn’t playing to win. He bets exactly against whatever he would have bet and loses on purpose, patiently, chip after chip, like thread coming off a reel.',
      f.sawHands && '“You saw,” he says quietly, and seems pleased. “I’m teaching her to be wrong. In thirty-seven years she hasn’t been wrong once. Do you know what that does to a girl?”',
      'He looks up at the burning figures on the ceiling. Then from his inside pocket he takes the last chip. It is heavier than the rest. On one side is stamped a woman wearing a crown of city walls, with a rudder in her hand.',
      '“Tyche of Serdica,” he says. “The city’s luck. The Romans struck her on their coins. They prayed to her precisely because nobody knew what she’d do.”',
      `He puts the chip in your palm and ${P}’s palm on top of it, as if he were teaching you to hold a bird. The clay is warm.`,
      '“I’m an old man and I have one spin left. Place it for me. Wherever you like. Only *want* it.”',
      'And he spins the wheel.',
    ],
    game: { title: 'Sava’s last spin', lead: 'One ball, one spin. Choose where the clay chip goes.' },
  },

  fall: {
    p: ({ P, res }) => [
      res === 'zero' && 'Zero.',
      res === 'zero' && 'The ball settles into the green pocket with that small sound the hall doesn’t hear but you will go on hearing for a long time. The old man closes his eyes. Something crosses his face that would be childlike if it weren’t so tired. “There,” he whispers. “She saw you.”',
      res === 'win' && 'The ball jumps three times, hesitates, and lands where you wanted it. The old man bursts out laughing. Really laughing, from the whole of his chest, as if it were the best joke in thirty-seven years.',
      res === 'lose' && 'The ball jumps three times, hesitates, and lands somewhere else. “Never mind,” says the old man. “To want something and not get it: that’s just what I’ve been missing. That’s just what we took from her.”',
      'And then the lights go out.',
      'For one second. Perhaps two. Four thousand machines fall silent, the burning figures vanish from the ceiling, and the hall is so quiet that you can hear rain running down the glass above the old church. For the first time in thirty-seven years nobody in the Balkan Casino knows how much is left.',
      'Then everything comes back on. The music carries on from the same note. People laugh nervously and reach for their glasses.',
      'Sava Grancharov is sitting as he sat before. Only the obol under his wrist isn’t glowing. It isn’t red, it isn’t yellow. It’s simply gone, like the window of a house people have moved out of.',
      `“He’s…” ${P} begins, and doesn’t finish.`,
      'The old man’s lips are still moving. You have a few moments, and three things you could do with them.',
    ],
    c: { help: 'You shout for help at the top of your voice.', notebook: 'You take the notebook sticking out of his pocket.', hand: 'You take his hand and lean in to hear.' },
  },

  captain1: {
    p: ({ y, P, f, r }) => [
      f.called && 'Your voice crosses the hall like a broken glass. They come at once. Too quickly, you think. As if they’d been waiting behind the column.',
      f.notebook && `The notebook is thin, bound in oilcloth, warm from his body. You put it away before you’ve decided to. ${P} sees. ${y('She', 'He')} says nothing, and that too is a kind of conversation.`,
      f.hand && 'His hand is light and dry, the hand of a man who has held heavy things all his life. You lean closer. He smells of clay.',
      f.hand && '“Zero,” he says. “Zero is betting… on you. They don’t believe her. I believe her.” He draws enough breath for one more word and chooses it carefully. “Together.”',
      f.hand && 'Then he simply stops, the way a wheel stops that someone has turned by hand.',
      'Captain Zhecheva doesn’t run. People draw back for her by themselves. She crouches by the old man, closes his eyes with two fingers, quickly and properly, and only then looks at you both. Up close she seems younger and more tired. On her right cuff, where nobody but she would see it, there is a child’s sticker: a rocket.',
      r === 'inspector' && 'You size her up out of habit: right hand free, weight on the front foot, not one unnecessary word. If this woman worked for your people, she’d have left them by now.',
      '“Eighty-one,” she says. “Heart. His forecast was for tomorrow morning.” She stops, as if she has heard what she just said. “Which of you knew him?”',
      'Behind her stand two men in grey gloves, a little too calm. They aren’t looking at the dead man. They’re looking at you, first one, then the other, the way one looks at a pair of scales.',
    ],
    c: {
      lie: '“Neither. I just sat down for one spin.”', truth: 'You show her the note and tell her everything.',
      cover: ({ P }) => `“${P} is with me. We came together.” You draw the questions onto yourself.`,
      badge: 'You show her the badge behind the button. Only her.', order: '“Captain, you work for me. Rope off the table and do your job.”',
    },
  },

  corridor: {
    p: ({ y, P, f }) => [
      f.toldTruth && 'Zhecheva reads the note twice. “On the left,” she says. “Both of them.” She gives it back to you instead of keeping it as evidence, and that is the strangest thing that has happened so far. “Go. If you’re clever, you’ll catch the nine o’clock train.”',
      f.covered && `Zhecheva looks from you to ${P}. She knows you’re lying. She knows you know. Something at the corner of her mouth almost smiles. “I don’t often see that here,” she says, and steps back half a pace. Exactly enough for two people to pass.`,
      f.badge && 'Her eyes don’t move, but her breathing changes. “Tarnovo,” she says almost without sound. “Twelve years I’ve been waiting for you. And they send one person.” Then aloud, for the grey gloves: “You’re free to go. Enjoy your evening.”',
      f.ordered && 'Zhecheva straightens up. “I work for the building,” she answers evenly. “Owners and managers come and go.” But she turns and ropes off the table, and the grey gloves, after a brief hesitation, stay on the far side of the rope.',
      !f.toldTruth && !f.covered && !f.badge && !f.ordered && '“Of course,” says Zhecheva. She writes something down. She doesn’t believe a word, but she doesn’t stop you either. Lies in this hall are like smoke: nobody likes it, nobody chases it out.',
      `The service corridor behind the hall is bare, metallic and long. The lamps come on ahead of you and go off behind you, so that the whole time you are walking in one and the same patch of light. ${P} keeps to your left.`,
      y('“I knew him,” she says suddenly. “Not personally. Years ago I sent him a letter. He didn’t answer.”',
        '“I’d never seen him before,” he says suddenly. “But he knew my brother’s name. He whispered it while we were shaking hands. Martin. Nobody in this city knows that name.”'),
      `${y('She', 'He')} stops beneath a lamp. The lamp obediently stays on.`,
      '“And why did you come? Don’t say ‘because of the note’. A note is a reason to go on a date.”',
      y('You have an answer. You also have something you won’t tell her: in your other pocket, under your note, lies a second sheet, stiffer, with a stamp. It came this morning. You didn’t read it twice, because once was enough.',
        'You have an answer. You also have something you won’t tell him: his name isn’t new to you. You read it six days ago in a file you weren’t supposed to open. You also read what was written beside it.'),
    ],
    c: {
      half: ({ y }) => y('“I’m looking for somebody.” It’s true, and it’s enough.', '“I want to see what they’ve made of an idea of mine.” It’s true, and it’s enough.'),
      ask: ({ y }) => y('“You first. What was in the letter?”', '“You first. Who is Martin?”'),
      open: ({ y }) => y('You tell her about Martin. All of it, except the last day.', 'You tell him about the equation. All of it, except its price.'),
    },
  },

  token: {
    p: ({ y, P, f }) => [
      f.honest && y('You tell her. About the little one who played the harmonica on the balcony and believed the trams were answering him. How at twenty-two he already owed more than your father had earned in his whole life. How one morning at ten past four a door closed, and how since then your watch has been right twice a day.',
        'You tell him. About a girl of nineteen who wanted to understand why her father always went back to the very hall where he had lost. How she measured his pain and plotted it on a graph, and the line came out so beautiful that they gave her a prize.'),
      f.honest && `${P} doesn’t say “I’m sorry”. ${y('She', 'He')} only slows down until you are both walking in the same rhythm.`,
      f.asked && y('“That I’d found a mistake,” she replies. “In something everyone considered perfect. I was twenty-five, and I thought people were glad when you found their mistakes.”',
        '“My brother,” he replies, and then nothing for a long time, three whole lamps. “I wrote to him once. It came back unopened, stamped ‘Person transferred’. Not ‘deceased’. Transferred.”'),
      !f.honest && !f.asked && `“Enough to begin with,” says ${P}. You both know it isn’t.`,
      'Only now do you feel that your fist is still clenched. You open it.',
      'The clay chip is lying in your palm. You don’t remember keeping it. It is warm, warmer than your skin, and along the rim, where Sava’s thumb left its print, the clay has cracked. Beneath it something thin and green is glowing, like an ant.',
      'One word. Then an address.',
      '*“Yesterday”. Pawnshop. Iskar Street, below the water.*',
      y(`“They take memories there,” says ${P}. “For money. I thought it was an urban legend.”`, `“They take memories there,” says ${P}. “For money. Half my shift has been at least once.”`),
      y('Martin. “Transferred”. In your pocket, beside the chip, lies his harmonica, heavy as a key. You don’t take it out.', 'Something in his coat pocket knocks as he turns. Metal and wood. “A harmonica,” he says when he sees you looking. “My brother’s. I don’t play.”'),
      'Behind you, at the far end of the corridor, a lamp goes out that shouldn’t have been on. Then another, nearer. Someone is walking without hurrying and without footsteps.',
    ],
    c: { front: 'Out through the main entrance, into the crowd. They wouldn’t dare there.', kitchen: 'Through the kitchens. You know which door never locks.', wait: 'You put out the lamp above you and wait. You want to see their faces.' },
  },
}
