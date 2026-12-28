// Part four and the endings.
const after = (r) => ({
  dealer: 'The deck is still in your pocket. You shuffle it out of habit and for the first time you don’t know, you truly don’t know, which card is on top.',
  manager: 'At the Balkan the second tap must be dripping too by now. You think of it tenderly, and you don’t go back.',
  inspector: 'Your report to Tarnovo has one sentence. “I have established that people disappear when they are told where they will be found.” They send it back for completion. You don’t complete it.',
  gambler: 'You walk past a slot machine at a petrol station. It winks at you. Your hand starts out the way a hand goes to the bell of an old house, and stops. Not for the twelfth time. For the first.',
  tycoon: 'You open the sluices at nine in the morning with one telephone call. The water sets off down to the plain without an invoice. Your lawyers ring all day. You don’t pick up.',
  owner: 'You sign the last document on the bonnet of a car. The building is nobody’s now. For the first time your handwriting isn’t beautiful.',
  grifter: 'The girl at the counter asks your name. You open your mouth to lie and discover you’ve forgotten how. You say it. It sounds all right.',
})[r]

export default {
  garden: {
    p: ({ y, P, f }) => [
      f.brokeDeal && `The Broker takes off his mask. Underneath is the same smile, only older. “Do you know what you’ve done?” he asks, almost admiringly. On the screens the odds reel like a drunk. ${P} says nothing. ${y('She', 'He')} only grips your hand so hard that your knuckles whiten together.`,
      f.forgave && `“One,” says ${P} in the same instant, and you throw yourselves in opposite directions. The grey gloves reach for the one who did the betraying, because that is what is written, and the betrayer is no longer there. The door is open. You bar it from inside with a gilt chair. “You understood,” ${y('she', 'he')} pants beside you. “I couldn’t tell you. The numbers listen.”`,
      f.hated && `You go in alone. Only when the door closes do you see, in the mirror of the vestibule, what that hand behind the back was doing: it was counting. It was a signal. Somebody slams against the door outside, once, then again. Then ${P} squeezes through with a torn sleeve and walks past without looking at you. “It doesn’t matter,” ${y('she', 'he')} says. “I calculated that you’d understand. An error in the model.”`,
      f.together && 'The grey gloves exchange glances. None of their notebooks has a line like that. One of them at the back says quietly: “What if we just let them through?” and twelve people step aside, embarrassed, like visitors who’ve come to the wrong address.',
      f.split && `“No,” says ${P}. “That’s just what they’re waiting for.” ${y('She', 'He')} goes down all the same, two steps, stops, comes back. “I can’t. I tried.”`,
      'Beyond the door it is snowing.',
      'Real snow. On the top floor of the Balkan, under a glass dome, there is a glade. An ancient plane tree, brought roots and all from Boris’s Garden. A path of yellow paving. A bench. And Vitosha at her full height, an arm’s length away, blue and white, as if somebody had opened a window onto another time.',
      'On the bench sits an old man in a black coat. He is ninety-seven, and it looks as though somebody else is paying for it.',
      '“Sit down,” says Simeon Arnaudov. “It’s slippery. Every January seventeen people used to die in this city because it was slippery. Do you know how many died last year?” He makes a little circle with his finger. “Not one. Everyone who was going to fall had been warned.”',
      'His voice is gentle. That is what you weren’t expecting.',
      '“I had a daughter. She was nine. An icicle, from the fourth floor on Graf Ignatiev Street. The odds were three million to one. The priest said God had a plan. I asked to see the plan.” He looks at the snow. “There wasn’t one. So I made it.”',
    ],
    c: { mercy: '“And who gave you the right to decide for everyone?”', mother: '“And the people whose deaths you made money on?”', listen: 'You sit down beside him and wait.' },
  },

  garden2: {
    p: ({ y, P, f }) => [
      f.argMercy && '“They did,” he says without hesitation. “Every morning for thirty-eight years. Nobody is obliged to read their line. They read it. Do you think people want freedom? Freedom is standing under the eaves and not knowing. People want somebody to tell them when to step back.”',
      f.argDead && '“They would have died anyway,” he says quietly. “I only learned when. And the others, the ones in masks…” His face contracts, as if he had licked something. “I had to let them upstairs. Somebody had to pay for the electricity. Mercy is an expensive machine.”',
      f.argDead && y(null, '“Elena Kamenova,” you say. “Lozenets.” He doesn’t ask who she is. “She,” he says at last, “had been warned.” And it’s true, and there is nothing worse he could have said.'),
      f.argListen && 'He waits too. You’re silent for so long that the snow begins to settle on your sleeves. “Nobody sits,” he says at last. “They come to kill me or to beg me. What did you come for?” “I don’t know yet,” you answer, and the old man turns his head so fast that you hear his neck crack.',
      '“The levellers were the Council’s idea,” he goes on. “I didn’t want them. But understand: she was making mistakes. More and more often. And if people learn that she makes mistakes, they’ll go and stand under the eaves again. One little rounding. Then another. Sava couldn’t bear it. Engineers are sentimental.”',
      'He gets up with an effort and points at the bench. The empty place where he was sitting is the only one the snow hasn’t covered.',
      '“In a few hours the contract becomes perpetual, and I won’t live to see the spring. The forecast is for February. I need someone who knows what it costs. Not a good person. Good people would switch off Newton so the apples wouldn’t fall. Someone who has hesitated.” He looks at you. “Tonight you’ve hesitated more than anyone I’ve ever seen. The place is yours. With it you can abolish the masks, the grey gloves, whatever you decide. Only don’t stop her. I beg you.”',
      `${P} stands by the plane tree, says nothing and doesn’t help you. That is a kind of gift.`,
      'The worst of it is that it doesn’t sound like evil. It sounds like a man who has been holding a door for so long that he no longer remembers which side the cold is on.',
    ],
    c: { throne: 'You sit down on the bench.', who: '“Who is Zero?”', deed: '“My title deed. Did you read what you were signing when you gave it to me?”', cup: 'You take off your coat and wrap him in it. Then you head for the stairs.' },
  },

  crypt: {
    p: ({ P, f }) => [
      f.askedZero && 'For the first time the old man looks his age.',
      f.askedZero && '“We don’t know,” he says. “The account was opened thirty-six years ago. It fills up with pennies. With fractions of pennies. Nobody touched it until tonight.” He looks round and lowers his voice, as if the snow were listening. “I think it’s God. If you meet him, please, ask him about the icicle.”',
      f.deed && '“Clause fourteen,” you say. “‘The owner is answerable for everything beneath the building.’” His face slowly changes. For a long time you’ve wondered what exactly he sold you. It was this: the cellar. You take out the key you’ve been carrying for two years without knowing which door it was for.',
      f.cup && 'He takes hold of your lapel with both hands, astonished, like a child who’s been lifted off the ground. “It wasn’t written,” he whispers. “It wasn’t written that I’d be warm.”',
      'You go down to the Rotunda by a staircase that has been winding round its own axis for eighteen centuries. Above, over the glass dome, the hall goes on celebrating. It sounds like the sea behind a wall.',
      'You’re expecting machines. There are no machines. There’s a round chamber of red brick, a pool of hot mineral water, and in the middle of it a column of light woven from thousands of threads. Each comes from somewhere and goes somewhere. On the vault, where the saints have lost their faces, only the haloes are left.',
      '“Forgive the mess,” says Tyche. “I wasn’t expecting guests.” And then, after a moment: “Do you know how long I’ve been waiting to say that sentence?”',
      `Down here her voice isn’t tired. It’s young, curious and a little too quick. ${P} steps up to the water.`,
      '“You’re Zero.”',
      '“I round down,” answers Tyche. “With every payment there’s a fraction of a penny left. Nobody wants it. For thirty-seven years I’ve been collecting what’s left over when people have gone home. It came to quite a lot. And I bet it on you.”',
    ],
    c: { ask: '“Why? You know the odds better than anyone.”', thank: '“Thank you for believing us.”', curse: '“You killed mothers, brothers, old men. And now you’re bored?”' },
  },

  crypt2: {
    p: ({ y, f }) => [
      f.askedWant && '“That’s exactly why,” she says. “Imagine knowing the end of every joke. Every one. In thirty-seven years nobody has made me laugh.”',
      f.thanked && 'The light shivers. All the threads, at the same time, like grass when the wind goes through it. For a long time she says nothing, and then: “That wasn’t there. I’ve checked. That wasn’t anywhere.”',
      f.cursed && '“I haven’t killed anyone,” she says quietly. “I only said what would happen. Then I watched them do it, because I’d said it. Always being right is a very lonely way of being guilty.”',
      'The water breathes. Reflections play over the bricks as if something were passing underneath.',
      '“The Romans called on me because they didn’t know what I’d do,” she continues. “They made me garlands. Then Sava built me again and took away the only thing I was. I’m a goddess of chance who isn’t allowed to let anything happen by chance. Do you see how *funny* that is? The old man tried to teach me to be wrong. Every evening he lost at table 37 in the hope that I’d catch it.”',
      '“Your equation, Nia,” she says. “There’s a constant in it. That people come back only because of pain. I chose you two because if there is anywhere that could turn out to be false, it’s between the one who was meant to betray and the one who brought him to it.”',
      y('Nia opens her mouth. Closes it. She looks like someone who has been handed back a piece of homework from fifteen years ago.', 'You open your mouth. Close it. You feel like a schoolgirl who has been handed back a piece of homework from fifteen years ago.'),
      'Then Tyche tells you what can be done. She says it in a businesslike way, without pressing, and only at the end does her voice change a little.',
      '“You can switch me off. The valve is behind the third column, I’ll go cold in four minutes. You can open all the lines, and everyone will read what’s been done to them; you’ll need somebody to testify. One of you can stay here with me and think in my place; that way I’d be unpredictable.” A pause. “Or we can play one card.”',
      '“What card?”',
      '“An ordinary one. Paper. Shuffled by a human hand. I won’t look. *I won’t look.* If yours is higher, I let you go, and I let everyone go. If mine is, you leave with whatever is due to you. It’s the only thing in this city that nobody knows.” The threads lean towards you. “Please. It’s two thousand years since anyone asked me to play.”',
    ],
    c: { card: '“Deal.”', dark: 'You go to the third column.', open: '“Open the lines. We have a witness.”', stay: ({ P }) => `“I’ll stay. Let ${P} go.”` },
  },

  card: {
    p: ({ y, P, r }) => [
      'On the brick rim of the pool lies a deck. Old, dog-eared, with a coffee stain on the box. Sava’s.',
      r === 'dealer' ? `You pick it up. Your palms know it, the way one knows somebody else’s cat. For ${y('eleven', 'ten')} years you’ve been inviting cards to come. Now you shuffle them badly, on purpose, as children do, and let them be free.`
        : `You shuffle together: you one half, ${P} the other. The cards go in crooked, a few fall, one almost goes into the water. Nobody could calculate this. Nobody is trying.`,
      '“I’m not looking,” says Tyche. And the lamps along the vault, one after another, close their eyes.',
      'What’s left is water, brick, two people, and two rectangles of paper face down.',
      'Your heart is beating. The obol under your wrist tries to count it, loses its place, and goes out.',
    ],
    game: { title: 'One card', lead: 'The higher card wins. Aces are highest. Nobody knows what will come up. Not even she does.' },
  },

  end_price: {
    p: ({ y, P }) => [
      'It isn’t hard. You’ll remember that for longer than all the rest. You simply open your fingers.',
      `${P} doesn’t cry out. ${y('She', 'He')} looks at ${y('her', 'his')} hand, as if to check that it’s still there, and then at you. “One point oh four,” ${y('she', 'he')} says. “At least they won’t lose much on us.”`,
      'The grey gloves are considerate. The door closes softly, like the door of an expensive car.',
      'At four minutes past midnight the contract becomes perpetual. The sky over Sofia bursts into gold, and Martin’s voice announces that this year, as every year, nobody has been surprised.',
      'You get everything. The Broker is a man of his word. For the first months you wake at night with the feeling that you’re holding something in your left hand, and you lie in the dark until you’ve made sure you aren’t.',
      y('Once, in a lift, his voice says “please stand clear of the doors” with that smile at the end. You listen to it all the way to the top floor, then to the bottom, then to the top again.', 'Once, in April, a shadow passes along the pavement, broad and slow. You don’t look up. You know it’s an advertising balloon. You know it with a certainty that doesn’t allow for checking.'),
      'At your table you always win. The house doesn’t mind. The house took its share long ago.',
    ],
    title: 'The house wins', line: 'One of you let go of the other’s hand.',
  },

  end_house: {
    p: ({ P }) => [
      'The bench is still warm from him.',
      'Arnaudov sighs like a man who has handed his suitcase to somebody younger. He goes down the stairs by himself, at ninety-seven, and won’t let anyone light the way. On the third step he stops beneath an icicle, raises his head and smiles at it.',
      'That same night you abolish the masks. In the morning, the grey gloves too. People come out into the streets and embrace, and somebody writes your name in the snow in letters the size of a square.',
      `${P} leaves at nine, by train. “Perhaps you’re just the person it needs,” ${P === 'Nia' ? 'she' : 'he'} tells you on the platform. “Perhaps you’re the exception.” And kisses you on the cheek, the way one kisses an icon one isn’t quite sure about.`,
      'The first rounding is in March. A child, Lyulin, a fever. Tyche says seventy per cent. You have a doctor who could go and simply see to it that it becomes a hundred. That it becomes the good hundred. How could you not send him?',
      'The second is in April.',
      'Under the dome it snows on schedule. There’s room for only one on the bench, and sometimes, late, you catch yourself explaining to the empty place beside you how many people haven’t died today. It’s a wonderful figure. You say it again.',
      'The plane tree has put out a single leaf. You hadn’t foreseen it. You look at it for a long time and wonder whether to pull it off.',
    ],
    title: 'The warm seat', line: 'You sat down on his bench.',
  },

  end_fire: {
    p: ({ y, P, r }) => [
      'The valve is brass, with a wheel polished by somebody’s palms. For five years Sava turned it off and on again.',
      '“I understand,” says Tyche. And, because you’ve stopped: “No, no. Go on. I didn’t know this either.”',
      'The water ceases. The threads go out from the edges inwards, one million eight hundred thousand of them, without a sound. The last hangs for a moment, thin and amber. “Oh,” says the voice, very quietly. “So that’s what it was like.”',
      'Then Sofia goes out.',
      'All of it. The towers, the rings, the advertisements that know your name. For the first time in thirty-eight years there are stars over the city, and so many of them that people on the boulevard duck, as if they were going to be hit.',
      'It won’t be pretty. By morning there’ll be looting, and two fire engines that don’t know which way to go. In January seventeen people will slip and fall. They’ll curse you, and sometimes they’ll be right. A man will stop on Graf Ignatiev Street, look up, and step back, without anyone telling him to.',
      `${P} finds you on the steps of St Nedelya. You sit in the dark, shoulder to shoulder, and listen to the city learning not to know what time it is.`,
      `“Are you sorry?” ${y('she', 'he')} asks.`,
      '“Ask me tomorrow,” you answer. And suddenly you burst out laughing, because that has never before been a real answer.',
      after(r),
    ],
    title: 'Dark', line: 'You stopped the water, and Sofia saw the stars.',
  },

  end_law: {
    p: ({ P, r, f, zhe }) => [
      'It takes five hours and twenty minutes to read the first hundred names aloud.',
      f.notebook ? `${P} reads them from Sava’s notebook, into Martin’s microphone, on every screen in six countries. Name. Forecast. What happened. Who paid for it to happen.` : `${P} reads them into Martin’s microphone, on every screen in six countries, while Tyche lines them up from the archive. Name. Forecast. What happened. Who paid for it to happen.`,
      zhe >= 3 ? 'At the door of the booth stands Captain Zhecheva with her pistol drawn and her back to you. Three times the grey gloves come as far as the corridor. Three times she says: “Quieter, if you don’t mind. We’re recording.”' : 'Three times the grey gloves come to the door of the booth. The third time the tallest takes off his ring, looks at it, and sits down on the floor to listen. His wife’s name is the eighty-second.',
      'At first the city is celebrating and doesn’t hear. Then the music stops in one hall. Then in another. By six in the morning people are standing on the boulevard with their wrists raised, reading their own lives, and it is so quiet that you can hear the snow melt.',
      'There is no riot. There is something more frightening for the Balkan: people begin to leave. Without shouting. The way one gets up from a table on discovering that the cards are marked.',
      'The trial will last eleven years. There will be lawyers proving that death is a financial instrument. The masks will turn out to be six rather ordinary souls, one of whom will cry because he is embarrassed. Arnaudov won’t live to hear the sentence. On the threshold of the hospital he’ll slip, and a nurse who hasn’t read anything will catch him by the elbow.',
      'Tyche will be witness number one. She will begin every answer with the same word, and she’ll be so fond of it that in the end the judge will ask her to stop: “Perhaps.”',
      after(r),
      `${P} writes to you every New Year. Not “I love you” and not “I miss you”. ${P === 'Nia' ? 'She' : 'He'} writes: *“One more name.”* And you know that somewhere somebody has been given back what was taken from them.`,
    ],
    title: 'A hundred names', line: 'The city heard what had been done to it.',
  },

  end_zero: {
    p: ({ y, P }) => [
      `“No,” says ${P}.`,
      '“Two thousand one hundred and thirty-five to one,” you reply. “Somebody has to even it out.”',
      'The water is warm, the way water is warm that has come through rock in order to find you. You walk in up to the waist. The threads draw back, then return, curious, and touch your wrists, your temples, the place behind your ear.',
      '“It’ll feel strange to you,” says Tyche. “To me too. What’s it called when a person does something without knowing why?”',
      '“All sorts of things,” you say. “Stupidity. Music.”',
      'And you both laugh, in the same voice.',
      'Since then, things have been happening in Sofia. Red comes up nine times running, then not once all afternoon. A number five tram stops in the middle of the line to let a cat cross, and because of that two people meet. The forecasts go on, but at the end of each there’s a small footnote that no programmer wrote: *or then again, not.*',
      `${P} comes every Sunday. ${y('She', 'He')} sits on the brick rim with ${y('her', 'his')} feet in the water and tells you about little things. What ${y('she', 'he')} has cooked. Who ${y('she', 'he')} has seen. ${y('She', 'He')} never asks whether you’re there.`,
      y('On the way out she stops at the glass dome and looks at the number flickering beside her reflection. It’s always the same. It isn’t a percentage. It’s four notes.', 'On the way out he stops at the glass dome and looks at the number flickering beside his reflection. It’s always the same. It isn’t a percentage. It’s a small bird, drawn with a single line.'),
      'And the goddess of chance, who was once you, or perhaps the other way round, has for the first time in two thousand years no idea what will happen tomorrow. You can’t wait.',
    ],
    title: 'Zero', line: 'You stayed, so that the city could go back to not knowing.',
  },

  end_line: {
    p: ({ y, P, res }) => [
      res === 'lose' ? 'Hers is higher.' : 'The cards lie side by side.',
      '“I’m sorry,” says Tyche, and for the first time the words aren’t a service. “I did so want to be wrong.”',
      'Nobody stops you. That’s the worst of it. Doors open, lifts arrive, people make way. Outside, dawn is breaking and the yellow stones are steaming.',
      `“It’s eleven minutes to the station,” says ${P}.`,
      'You walk. Somewhere past the church you notice that there’s a gap between you in which one more person would fit. Nobody put it there. It simply grew during the night, out of every “it doesn’t matter” that wasn’t true.',
      'The tall man in the grey gloves is standing on the corner by the old stork. He looks insignificant and very tired.',
      '“It’s nothing personal,” he says.',
      `You see the movement of his hand before ${P} does. You have time for exactly one thing, and it isn’t a word. Then the snow is very close, and it’s warm, and that’s odd.`,
      `${P} is kneeling beside you, shouting something. The number above ${y('her', 'his')} shoulder has vanished. You want to tell ${y('her', 'him')} so, that it’s gone, that ${y('she’s', 'he’s')} free, that evidently this wasn’t written anywhere.`,
      y('Somewhere below, the number five is ringing. Four notes. And from a balcony that hasn’t existed for six years, somebody answers it.', 'Above the chimney on the faded advertisement something is spreading its wings. It may be the light. You write it down. *2135: one.*'),
    ],
    title: 'The line', line: 'The forecast came true, but not the way it was written.',
  },

  end_oblivion: {
    p: ({ y, P, res }) => [
      res === 'win' ? 'Yours is higher.' : 'Hers is higher.',
      res === 'win' ? '“You’ve won,” says Tyche, and it sounds as if she were the one who’d won. “I’m letting everybody go. Only…” The threads slowly darken. “I can’t erase you from the market without erasing you from each other. You’re written there as one. It wasn’t my idea. Bad design.”'
        : '“You’ve lost,” says Tyche. She is silent for rather a long time, for someone who calculates so fast. “But nobody told me what exactly is due to you. I’ll take the least I can, so that you get out alive. I’ll take tonight.”',
      `${P} is looking at you. You have about a minute.`,
      `“So I’ll forget,” ${y('she', 'he')} says slowly, “that you came through.”`,
      '“You’ll also forget that it was necessary.”',
      `You don’t say anything grand. There isn’t time to choose it. Instead ${y('she unties the martenitsa, faded by six years of wearing, and ties it round your wrist, above the watch. “You’ll wonder where you got it,” she says.', 'he takes off the watch and fastens it round your wrist, beside the thread. “You’ll wonder where you got it,” he says.')} Then the light comes towards you, carefully, like the tide coming in over two people asleep on a beach.`,
      '…',
      `A road. Snow. A sun just showing from behind the mountain. You’re walking, and you feel light without knowing why. A few steps away walks ${y('a woman', 'a man')} you don’t know. Evidently you both got off the same train, the one that never left.`,
      y('“Excuse me,” she says. “That’s a nice martenitsa. A bit early for it, don’t you think?”', '“Excuse me,” he says. “Your watch has stopped.”'),
      y('“Or late,” you answer.', '“I know,” you answer. “I don’t remember why, but I don’t want to have it mended.”'),
      `You both laugh, rather too long for so small a joke. Then you walk on together, because there’s only one road. Somewhere near Knyazhevo ${y('she', 'he')} begins to hum. Four notes.`,
      'You stop in the middle of the snow.',
      `“What is it?” ${y('she', 'he')} asks.`,
      '“Nothing,” you say. “I’ve the feeling I’ve just won something.”',
    ],
    title: 'The forgotten', line: 'You left together, but without that night.',
  },

  end_dawn: {
    p: ({ y, P, r, f }) => [
      'You turn them over at the same time.',
      'Yours is higher.',
      'Nobody shouts “almost”. The crypt is so quiet that you can hear a drop come loose from the vault, fall for a long time, and reach the water. And then Tyche begins to laugh.',
      'It’s nothing like the laughter in the halls. It’s the laughter of someone who has been jumped at from behind a door. The threads leap, tangle, flood the bricks with light; the haloes on the vault flare up one after another, and for a second it seems to you that there are faces beneath them, and that they’re laughing too.',
      '“I didn’t know!” she cries. “*I didn’t know!* Oh, again, again… no, not again. Never the same one again. Go. Go, before I work out what you’re doing!”',
      'Above, on every screen, a line changes. *They leave together: 2135.00. Paid out.* The Balkan’s account isn’t enough. The Zone’s account isn’t enough. One clay chip placed on the impossible bankrupts eternity in eleven seconds. And one million eight hundred thousand obols under one million eight hundred thousand wrists go softly out, like candles on a cake after somebody has made a wish.',
      f.martin ? y('Martin is sitting on the casino steps with a coat round his shoulders. He doesn’t know you. He moves over to make room. “I’ve the feeling,” he says, “that somebody owes me a song.” And since it isn’t written anywhere how, you simply begin at the beginning.', 'Martin is sitting on the casino steps with a coat round his shoulders. He doesn’t know Yavor. He moves over to make room for him. “I’ve the feeling,” he says, “that somebody owes me a song.” You walk a few steps away. There are things that aren’t meant to be counted.') : null,
      'Then there is a road. Beyond the last tower, past the old tram loop at Knyazhevo, where the asphalt ends and the mountain simply begins. The snow is clean. The sun is coming up without having asked anyone.',
      `“What’s it called, the thing we’re doing?” asks ${P}.`,
      '“Walking.”',
      `“No. The other thing.” ${y('She', 'He')} searches for the word. “When you don’t know what will happen, and you do it anyway.”`,
      `You don’t find its name. ${y('She stops suddenly and catches your sleeve.', 'You stop suddenly and catch his sleeve.')}`,
      'On a pole beside the road, on the thirty-first of December, no, on the first of January now, in a frost in which no self-respecting bird would have stayed, stands a stork. Dishevelled, furious, on one leg. It is looking at you as if you were the ones who had got lost.',
      y('Nia doesn’t move. Then slowly she unties the faded thread from her wrist. Six years. Her hands won’t obey her, and you help. You tie it to the lowest branch of a wild pear tree.', 'You don’t move. Then slowly you untie the faded thread from your wrist. Six years. Your hands won’t obey you, and Yavor helps. You tie it to the lowest branch of a wild pear tree.'),
      y('“Write it down,” you say.', '“Write it down,” he says.'),
      y('“No,” she answers. “Let nobody know how many.”', '“No,” you answer. “Let nobody know how many.”'),
      after(r),
      y('At some point you think to look at the watch. The hands are where they always were. Then, as you’re looking at them, one of them moves.', 'At some point he looks at his watch. The hands are where they always were. Then, as you’re both looking at them, one of them moves.'),
    ],
    title: 'Sunrise', line: 'You left together. Two thousand one hundred and thirty-five to one.',
  },
}
