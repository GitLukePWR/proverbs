import type { StudyQuestions } from '../../domain/types';

/** Practice questions for the studies in Proverbs 20–24. See `docs/CONTENT-STANDARD.md` §11. */
export const QUESTIONS_20_TO_24: Readonly<Record<string, StudyQuestions>> = {
  'prov-20-1': {
    why: {
      ask: 'Why give wine the character of a mocker and beer the character of a brawler?',
      right: 'Whoever follows them starts to behave like them.',
      near: 'They only ever harm people who were cruel already.',
      wrong: ['Mockers and brawlers were the people who sold them.', 'It is a joke, because drinks can’t really do anything.'],
      because: 'Few people decide to say the cutting thing. They follow the evening one glass further, and by then someone else seems to be doing the talking.',
    },
    weigh: {
      says: 'I’m worried about my drinking, and I’m too ashamed to tell anyone.',
      best: 'Telling someone is the wise step. This isn’t a reason for shame.',
      others: ['Best to keep it to yourself until you’ve got it under control.', 'If you can still get to work in the morning, it can’t be a problem yet.'],
      because: 'Someone who has noticed is already turning round. A doctor or a trusted friend is a good first call. If you drink heavily every day, get medical advice before you stop: stopping suddenly can be dangerous.',
    },
    scenes: [
      { text: 'He is funny until the third pint. After that he goes for people.', fits: true, note: 'The mocker takes over. The key words are “led astray”.' },
      { text: 'She has one glass at her sister’s wedding and dances all night.', fits: false, note: 'Nobody has been led anywhere. The verse doesn’t condemn everyone who drinks.' },
      { text: 'She hands over her car keys before the evening starts.', fits: true, note: 'She makes the decision while she is the one making it.' },
    ],
    moment: 'It’s the point in the evening where one more glass will start making the decisions.',
    yours: {
      ask: 'Drink or not, what can start doing your talking for you?',
      options: [
        { text: 'A drink', reply: 'Decide the number before the first one, and tell someone. If that keeps failing, it is worth talking to a doctor.' },
        { text: 'A crowd', reply: 'Notice what you say with them that you wouldn’t say alone. That’s where you are being led.' },
        { text: 'Tiredness or stress', reply: 'Name it early: ‘I’m not at my best tonight.’ Then leave the big conversation for the morning.' },
      ],
    },
  },
  'prov-20-5': {
    why: {
      ask: 'Why compare what is in someone’s heart to deep water?',
      right: 'It won’t come up by itself, and it can’t be snatched.',
      near: 'It is usually something dark that is better left alone.',
      wrong: ['People’s real thoughts are always changing, like the sea.', 'Only very wise people have anything down there to find.'],
      because: 'A well needs a bucket, a rope and a bit of patience. The first answer you get is often just the splash. The water comes up after the second question.',
    },
    weigh: {
      says: 'I know something is wrong. I’ll keep asking until she tells me.',
      best: 'Open the door and leave it open. It’s hers to walk through.',
      others: ['Keep going. If you stop asking her, she’ll think that you don’t really care.', 'Say nothing at all. If it mattered, she would tell you.'],
      because: 'Drawing out isn’t dragging out. ‘I’m around if you want to talk’ gives her a rope. Asking for the ninth time takes the well away from her.',
    },
    scenes: [
      { text: '‘What’s the hardest part?’ he asks, and doesn’t fill the silence.', fits: true, note: 'The question is the bucket, and the silence is the rope.' },
      { text: '‘You’re obviously upset about the job,’ she tells him, and explains why.', fits: false, note: 'She is pouring in, not drawing out.' },
      { text: 'She tells him a secret, hoping that he’ll feel he has to tell her one.', fits: false, note: 'That’s a trade. Drawing out leaves the other person free not to answer.' },
    ],
    moment: '‘It’s going fine,’ they say, a little too quickly, and look at their tea.',
  },
  'prov-20-22': {
    why: {
      ask: 'The proverb stops you saying it, before you ever do it. Why start there?',
      right: 'The vow keeps you rehearsing the hurt and tied to the person.',
      near: 'Saying it out loud gives the other person time to get ready.',
      wrong: ['Words like that were against the law in ancient courts.', 'If you don’t say it, you will soon forget what they did.'],
      because: 'Revenge usually lives in the head for a long time first. Each rehearsal hands the other person another evening of your life.',
    },
    weigh: {
      says: 'If I report him, that’s taking revenge.',
      best: 'Reporting a wrong isn’t revenge. It hands it to people whose job it is.',
      others: ['Yes. You should wait and let God deal with him instead.', 'So get your own back quietly. It’s quicker than reporting him.'],
      because: 'The proverb takes punishment out of your hands. A proper complaint does the same thing. Protecting yourself and others was never what it forbids.',
    },
    scenes: [
      { text: 'He lies awake writing the speech that will finally make her sorry.', fits: true, note: 'The vow, in rehearsal. She is asleep, and he isn’t.' },
      { text: 'She tears up the clever reply and goes for a run.', fits: true, note: 'She puts down the paying back, though the hurt was real.' },
      { text: 'He asks for his deposit back through the proper scheme.', fits: false, note: 'That is justice, not payback. The verse leaves it open.' },
    ],
    moment: 'You’ve just thought of the perfect way to make them feel what you felt.',
  },
  'prov-21-3': {
    why: {
      ask: 'Sacrifice was at the centre of worship. How could anything rank above it?',
      right: 'Devotion means little to God while you treat people unfairly.',
      near: 'By that time, people had stopped offering sacrifices.',
      wrong: ['God has never cared about worship, only about how people treat one another.', 'Being fair costs people more than a sacrifice did.'],
      because: 'Imagine someone who sends their mother flowers every week and is unkind to her other children. The flowers are lovely. She would swap them all.',
    },
    weigh: {
      says: 'So going to church doesn’t matter, as long as you’re a decent person.',
      best: 'It ranks them. It doesn’t cancel worship. It just can’t be a cover.',
      others: ['That’s right. The verse says you don’t need any of that.', 'It’s the other way round. If you worship enough, the rest is forgiven.'],
      because: 'The verse is aimed at someone who hopes one will pay for the other. A life can hold both, and the proverb expects it to.',
    },
    scenes: [
      { text: 'He leads the singing on Sunday and underpays his gardener on Monday.', fits: true, note: 'The verse was written for this week of his.' },
      { text: 'She misses the prayer meeting to take a neighbour to his tribunal.', fits: true, note: 'Justice took the evening. The verse says God would rather have it.' },
      { text: 'He gives up prayer, because kindness is all that counts.', fits: false, note: '“More acceptable” isn’t ‘the only thing acceptable’. The verse sets an order.' },
    ],
    moment: 'Everyone thinks of you as devout, and there’s someone you haven’t treated fairly.',
  },
  'prov-21-5': {
    why: {
      ask: 'Why does hurry tend to be so expensive?',
      right: 'It skips the thinking that would have shown the cost.',
      near: 'It always leads to buying things of poor quality.',
      wrong: ['Quick people are greedier than slow people are.', 'Slow work is worth more to whoever pays for it.'],
      because: 'The hasty person does arrive first. It just turns out to be the wrong place, and there is usually a cancellation fee.',
    },
    weigh: {
      says: 'The price goes up at midnight. We have to decide now.',
      best: 'Then the deadline is doing the selling. That’s a reason to slow down.',
      others: ['Then we’d better be quick. People who dither are the ones who miss the best deals.', 'Never buy anything that has a deadline attached to it.'],
      because: 'Hurry is often something that’s done to you. Asking for a day is a good test: a fair offer can usually stand it.',
    },
    scenes: [
      { text: 'He signs, then reads the bit about the notice period on the bus.', fits: true, note: 'The reading was always going to happen. It was only a matter of when.' },
      { text: 'He’s done in half the time, because he has done hundreds of these.', fits: false, note: 'That’s practice, not haste. The hasty person here is skipping the thinking.' },
      { text: 'With no savings and no time, he takes the first room he can find.', fits: false, note: 'That’s being short of choices, not hasty. The verse isn’t blaming him.' },
    ],
    moment: 'You could have it today if you don’t stop to read the terms.',
    yours: {
      ask: 'What usually hurries you?',
      options: [
        { text: 'Fear of missing out', reply: 'Give anything over a set amount one night’s sleep. If you still want it at breakfast, look again.' },
        { text: 'Wanting it over with', reply: 'Ask one more question before you sign or send, even a dull one. It breaks the rush.' },
        { text: 'Someone pushing me', reply: 'Keep a sentence ready: ‘I don’t decide on the day.’ You don’t need to give a reason.' },
      ],
    },
  },
  'prov-21-13': {
    why: {
      ask: 'Why would someone who ignores others end up unheard themselves?',
      right: 'They have taught everyone around them not to listen.',
      near: 'They are too proud to ask when they need some help.',
      wrong: ['Poor people agree together never to help them.', 'By the time they need help, it is always too late.'],
      because: 'Stopped ears are a habit, and habits spread. Live for years on a street where nobody opens the door, and one day the person knocking is you.',
    },
    weigh: {
      says: 'Nobody helped her when she was in trouble. She must have deserved it.',
      best: 'You can’t read it backwards. It’s a warning to comfortable people.',
      others: ['Perhaps she never helped anyone else. People do tend to reap what they have sown.', 'It isn’t anybody’s job to help anybody else.'],
      because: 'Many people cry out unheard who never ignored a soul. The proverb is for checking your own ears, not for explaining somebody else’s silence.',
    },
    scenes: [
      { text: 'He crosses the road, so that he won’t have to know.', fits: true, note: 'That is the stopping of the ears: not refusing, just making sure he can’t hear.' },
      { text: 'She can’t give this time, and she stops and says so, and asks his name.', fits: false, note: 'She has little to give, but her ears are open. That isn’t what the verse warns about.' },
      { text: 'He scrolls past the neighbour’s post about losing her job. She once posted about his.', fits: true, note: 'He saw it, and chose not to have seen it.' },
    ],
    moment: 'You’ve noticed that they’re struggling, and it would be easier not to have noticed.',
  },
  'prov-22-1': {
    why: {
      ask: 'Why is a good name worth more than a great deal of money?',
      right: 'Money can be earned back. A broken name is far harder to mend.',
      near: 'With a good name you can always borrow what money you need.',
      wrong: ['A famous name keeps earning, even when you’ve stopped working.', 'Rich people are never well liked by those who know them.'],
      because: 'Padding the bill earns a little and spends a little. The trouble is that you can see the money going in, and you can’t see the name going out.',
    },
    weigh: {
      says: 'I can’t say that. People would think badly of me.',
      best: 'A good name is trust, not popularity. Doing right can cost you some likes.',
      others: ['Then don’t. The verse says to protect your name above all.', 'Then say it louder. It shouldn’t matter in the least what anybody else thinks of you.'],
      because: 'If you bend to whoever is watching, there is soon nothing for the name to be about. The favour this verse prizes grows out of character.',
    },
    scenes: [
      { text: 'The builder rings: ‘I charged you twice for the sand.’ She tells the whole street.', fits: true, note: 'Forty pounds given back, and a name you couldn’t buy for four thousand.' },
      { text: 'He pays for five-star reviews.', fits: false, note: 'That’s an image, not a name. A name is what people say when it’s free to say it.' },
      { text: 'She lets his idea pass as hers, and two people in the room notice.', fits: true, note: 'She gains a little today and spends a lot of name.' },
    ],
    moment: 'You could take the credit, make a bit more, and only two people would ever know.',
  },
  'prov-22-3': {
    why: {
      ask: 'What separates the prudent from the simple, if both could see the danger?',
      right: 'The prudent let what they see change what they do.',
      near: 'The prudent are more easily frightened than others.',
      wrong: ['The simple never receive any warning at all.', 'The prudent stay at home, where nothing can go wrong.'],
      because: 'The warning light comes on in both cars. One driver pulls in, and the other turns the radio up. The seeing was never the difference.',
    },
    weigh: {
      says: 'She should have seen it coming.',
      best: 'Some harm gives no warning. The verse praises foresight, not blame.',
      others: ['She probably did see it, and ignored it. Sensible people avoid that sort of thing.', 'Nobody can ever see anything coming, so why bother looking?'],
      because: 'Hindsight draws arrows on everything. The proverb is meant for the next signal you notice, not for judging someone who has already been hurt.',
    },
    scenes: [
      { text: 'The forecast turns, and they come down from the ridge an hour from the top.', fits: true, note: 'It’s disappointing, and it’s exactly right.' },
      { text: 'The third red letter goes into the drawer with the other two.', fits: true, note: 'He has seen it. He is passing on.' },
      { text: 'She won’t drive anywhere, in case of an accident.', fits: false, note: 'That is fear without a warning sign. Prudence answers something it has noticed.' },
    ],
    moment: 'There have been three small warning signs, and carrying on would still be more convenient.',
  },
  'prov-22-6': {
    why: {
      ask: 'Why does early training tend to last?',
      right: 'It becomes the place that later choices start from.',
      near: 'Children can’t change once they are ten years old.',
      wrong: ['Young people always do whatever their parents tell them.', 'Old people forget everything except their childhood.'],
      because: 'You may move a long way from your first language and still count in it. Early patterns don’t decide where you go. They are where you set out from.',
    },
    weigh: {
      says: 'Our son has walked away from everything. We must have failed him.',
      best: 'The proverb shows how things tend to go. It isn’t a verdict on you.',
      others: ['The verse is a promise, so something must have gone wrong early on.', 'So it makes no difference how anybody is brought up.'],
      because: 'Good homes sometimes see a child wander, and hard homes sometimes see one flourish. People grow at every age, so his story isn’t finished.',
    },
    scenes: [
      { text: 'At forty, she still writes thank-you letters on Boxing Day.', fits: true, note: 'Nobody makes her. It is simply where she starts from.' },
      { text: 'He notices the boy loves mending things, and finds him an old radio.', fits: true, note: 'Training that looks at this child, which the Hebrew may well have in view.' },
      { text: 'He tells his teenager which career to choose, and why.', fits: false, note: 'That’s settling the destination for him. Training gives him somewhere to walk from.' },
    ],
    moment: 'Someone small is watching how you handle money, and will probably do the same at thirty.',
  },
  'prov-22-7': {
    why: {
      ask: 'Why use a word as strong as “servant” for someone with a loan?',
      right: 'Part of their future is already promised to someone else.',
      near: 'Lenders are nearly always cruel to those who owe them.',
      wrong: ['Borrowing was against the law for free people.', 'Anyone in debt has been careless, and needs a master.'],
      because: 'It shows up in the choices that quietly close: the job you can’t leave, the terms you can’t refuse. The interest is only the part they print.',
    },
    weigh: {
      says: 'I’m in debt and I can’t see a way out. I feel so stupid.',
      best: 'You’re not stupid. Free, independent debt advice is a good next call.',
      others: ['The proverb did warn you about this. Now you’ll just have to live with the result.', 'Take out another loan to clear it, and don’t tell anybody.'],
      because: 'The proverb describes the lender’s power. It doesn’t scold the borrower. When someone else holds that much power, it makes sense not to face them alone.',
    },
    scenes: [
      { text: 'He’d love to change jobs, but the car payments say no.', fits: true, note: 'The loan has a vote now, and it votes every month.' },
      { text: 'She compares the total cost, not the monthly figure, and decides to wait.', fits: true, note: 'She weighs what the lender would gain before she agrees to it.' },
      { text: 'She borrows her neighbour’s ladder for the afternoon.', fits: false, note: 'No power changes hands there. The proverb is about debts that bind.' },
    ],
    moment: 'It’s only a small amount each month, for quite a lot of months.',
  },
  'prov-22-22-23': {
    why: {
      ask: 'What does “because he is poor” tell you about this kind of wrong?',
      right: 'He was picked because he can’t afford to fight back.',
      near: 'He was picked because he had something worth taking.',
      wrong: ['He would have been treated better if he’d worked harder.', 'He was cheated by accident, because nobody noticed him.'],
      because: 'A trap like this is designed around who will fall into it: people without the time, the money or the confidence to ring a solicitor.',
    },
    weigh: {
      says: 'It’s in the small print. If they didn’t read it, that’s their problem.',
      best: 'If it’s written so they’ll miss it, the small print is the trap.',
      others: ['It is their problem. A signature is a signature, whoever it happens to belong to.', 'So nobody poor should ever be asked to sign anything.'],
      because: 'Legal isn’t the test in this verse. It says the case will be heard again in front of someone who takes the poor person’s side, and he reads small print.',
    },
    scenes: [
      { text: 'The landlord keeps the deposit, knowing they can’t afford to take him to court.', fits: true, note: 'He has done the sum. Their poverty is part of his plan.' },
      { text: 'The helpline is free to join, and a pound a minute to leave.', fits: true, note: 'It is built to catch the people who can least afford it.' },
      { text: 'A bank turns down a loan, and explains clearly why.', fits: false, note: 'That’s disappointing, but nobody is being preyed on.' },
    ],
    moment: 'The terms are legal, and they work best on people who can’t afford advice.',
    yours: {
      ask: 'Where do you have a little more power than the other person?',
      options: [
        { text: 'As a customer or client', reply: 'Pay the small trader first this month. They notice a late payment sooner than a big firm does.' },
        { text: 'At work', reply: 'Find one rule that is easy for you and hard for somebody else. Ask why it’s there.' },
        { text: 'I’m usually the one with less', reply: 'Then hear the second half: God takes your side. Free advice services exist for you as well.' },
      ],
    },
  },
  'prov-22-24-25': {
    why: {
      ask: 'What is the snare in being close to a hot-tempered person?',
      right: 'You pick up their ways without ever deciding to.',
      near: 'Sooner or later, they always turn on their friends.',
      wrong: ['Other people will think you’re angry as well.', 'You will be blamed for the damage that they do.'],
      because: 'It’s like an accent. Nobody notices it arriving. Then one day you hear a sharp little phrase come out of your own mouth, and you know whose it is.',
    },
    weigh: {
      says: 'My brother is getting help with his temper. Should I cut him off?',
      best: 'The verse is about choosing close company. It needn’t mean leaving him.',
      others: ['The proverb couldn’t be clearer. It says not to associate with someone like that at all.', 'Go everywhere with him. Real love doesn’t keep a safe distance.'],
      because: 'Someone who is working to change isn’t the picture here. Your safety does come first, though: if his anger puts you in danger, stepping back isn’t a failure of love.',
    },
    scenes: [
      { text: 'Six months in the new team, and he now slams the phone down too.', fits: true, note: 'He never chose it. He caught it.' },
      { text: 'She stops the weekly drinks where everyone rehearses their grudges.', fits: true, note: 'She noticed what she was learning there.' },
      { text: 'A friend shouts once, on the worst day of her life.', fits: false, note: 'One bad day doesn’t make a hot-tempered person. The verse is about ways.' },
    ],
    moment: 'You’ve begun to hear someone else’s sharp phrases coming out of your own mouth.',
    yours: {
      ask: 'What might you have picked up lately without choosing it?',
      options: [
        { text: 'A tone', reply: 'Ask someone who has known you for years: ‘Do I sound different?’ They will know.' },
        { text: 'A grievance that isn’t mine', reply: 'Give it back. You can care about them without carrying their quarrel.' },
        { text: 'Something good, actually', reply: 'It works that way round as well. Spend a bit more time where you caught it.' },
      ],
    },
  },
  'prov-22-29': {
    why: {
      ask: 'Why do people of great skill end up where the stakes are high?',
      right: 'Whoever needs it done well will go and find them.',
      near: 'They make sure that important people hear about them.',
      wrong: ['Kings enjoyed having clever people around for company.', 'Skilled people refuse to work for anybody ordinary.'],
      because: 'A king with a leaking palace doesn’t want a good talker. Skill gets passed along by the people it has saved: ‘ask her, she’ll sort it out.’',
    },
    weigh: {
      says: 'I look after two old people in a small town. Nobody important will ever see it.',
      best: 'It’s no lesser calling. The verse shows where skill can lead, not what it’s for.',
      others: ['Then find a bigger job. The proverb says that’s how you know you’re good.', 'If nobody sees it, it doesn’t much matter how well you do it.'],
      because: 'Kings are in the verse because everyone could see that their work mattered. The people who rely on you have worked that out for themselves.',
    },
    scenes: [
      { text: 'She re-solders a joint that nobody will ever look at.', fits: true, note: 'Care over a detail others skip. This is how skill gets built.' },
      { text: 'The hospital asks for him by name when the old boiler fails.', fits: true, note: 'He didn’t apply. His work did it for him.' },
      { text: 'He gets the contract because he went to school with the director.', fits: false, note: 'That’s a door opened by a friend. The proverb is about one opened by skill.' },
    ],
    moment: 'It’s good enough to send, and ten more careful minutes would make it right.',
  },
  'prov-23-4-5': {
    why: {
      ask: 'Why does the proverb give riches wings?',
      right: 'They look solid, and they can be gone almost overnight.',
      near: 'They lift you higher and higher until you’re free of worry.',
      wrong: ['Rich people travel so much that they never settle.', 'Money goes to those who chase it the fastest.'],
      because: 'You can plan for years around a number, and then the boiler goes, or the firm does. It’s odd to wear yourself out for something that can leave without you.',
    },
    weigh: {
      says: 'I work two jobs to keep us fed. Is this verse against me?',
      best: 'No. It’s about setting your eyes on riches, not about providing.',
      others: ['It is, in a way. If you trusted God more, you would cut down your hours.', 'Ignore it. The harder you work, the more God is pleased.'],
      because: 'For many people long hours aren’t greed at all. The restraint it asks for is in the gaze: what you’re looking at, and whether it ever says ‘enough’.',
    },
    scenes: [
      { text: 'He’ll slow down once he hits the target. He has moved the target four times.', fits: true, note: 'The bird keeps lifting off, and he keeps running.' },
      { text: 'She turns down the extra contract, so that she can have her evenings back.', fits: true, note: 'Wisdom that shows restraint: she knows what enough looks like.' },
      { text: 'He works nights for a year to pay for his mother’s care.', fits: false, note: 'It’s tiring, but he isn’t doing it to be rich. His eyes are on her.' },
    ],
    moment: 'The number you once said would be enough has arrived, and you’re already looking past it.',
    yours: {
      ask: 'What does ‘enough’ look like from here?',
      options: [
        { text: 'I’ve never put a figure on it', reply: 'Try. Write down a number and what it’s for. A target without a purpose will always move.' },
        { text: 'I keep moving it', reply: 'Look at the last time it moved, and ask who you were comparing yourself with.' },
        { text: 'I’m not there, and it’s hard', reply: 'Then this isn’t a scolding. Look for one ally: a free money adviser, or a friend who’ll help you plan.' },
      ],
    },
  },
  'prov-23-10-11': {
    why: {
      ask: 'Why single out moving a boundary stone, and not open robbery?',
      right: 'It is quiet, gradual, and aimed at someone with no defender.',
      near: 'The stones were holy, so it was wrong for anybody to touch them.',
      wrong: ['Robbery was less common than people think.', 'Land was the only thing that was worth stealing.'],
      because: 'Shift a stone by a foot each spring and nobody ever sees a theft. The orphan’s field gets smaller, and there’s never a day to point to.',
    },
    weigh: {
      says: 'This proves that we should never change the old ways of doing things.',
      best: 'It protects people’s land, not traditions. Its subject is theft.',
      others: ['Yes. Once you move one thing, everything else will go.', 'No. Anything old is probably unfair and should be removed.'],
      because: 'The second line says who was losing out: the fatherless. The question to ask of any change is who ends up with less field, and can they object?',
    },
    scenes: [
      { text: 'Each year the hedge comes back a little further onto the widow’s side.', fits: true, note: 'A boundary stone with leaves on it.' },
      { text: 'He ‘looks after’ his late brother’s savings, and the children never see a statement.', fits: true, note: 'Quiet taking, from the very people the verse names.' },
      { text: 'The council redraws the parking bays after a public meeting.', fits: false, note: 'It’s a change made in the open, where people can object.' },
    ],
    moment: 'It’s only a small amount at a time, and the person losing it has nobody to check the figures.',
    yours: {
      ask: 'Who might need somebody on their side of the boundary?',
      options: [
        { text: 'An older relative or neighbour', reply: 'Offer to look through one confusing letter together. It’s often the small print that moves the stone.' },
        { text: 'Someone new or junior at work', reply: 'When their idea comes up, put their name to it out loud: ‘That was Aisha’s suggestion.’' },
        { text: 'It may be me', reply: 'Write down dates and amounts, and show someone you trust. Quiet taking is easier to stop once it’s on paper.' },
      ],
    },
  },
  'prov-24-3-4': {
    why: {
      ask: 'Why would a household need wisdom to build it, and not just love or money?',
      right: 'Somebody has to know how to hold it steady under strain.',
      near: 'Love never lasts, but what you know stays with you.',
      wrong: ['Wise people choose houses that rarely need repairs.', 'Money and love always pull a family apart in the end.'],
      because: 'Most homes are made of small knowledge: that he goes quiet when he’s worried, that she needs ten minutes after work. Those are the furnishings in the verse.',
    },
    weigh: {
      says: 'Our home is struggling, so we can’t be very wise people.',
      best: 'Strain isn’t proof of folly. Wisdom is what helps a home through it.',
      others: ['It does say that a wise house is filled with treasure.', 'Every home is a mess underneath. There isn’t much point in trying to change yours.'],
      because: 'The verse speaks of a house being “established”, which is a word for something that has to stand up to weather. Needing to hold on isn’t the same as falling down.',
    },
    scenes: [
      { text: 'They learn to have the money talk on Saturday mornings, never at bedtime.', fits: true, note: 'It’s knowledge of each other, and it’s holding up a wall.' },
      { text: 'The extension is finished, and they no longer know what to say to each other in it.', fits: true, note: 'More rooms, less understanding. The verse builds the other way round.' },
      { text: 'He wins a beautiful house in a raffle.', fits: false, note: 'That’s a building. The verse is about how a household gets made.' },
    ],
    moment: 'The roof is sound, and the people under it could do with knowing each other better.',
    yours: {
      ask: 'What would strengthen the place you call home?',
      options: [
        { text: 'Knowing each other better', reply: 'Ask one question this week that you don’t know the answer to: ‘What was the best bit of today?’ is a start.' },
        { text: 'Handling strain better', reply: 'Agree one rule for hard conversations while you’re not having one. When, where, and how to pause.' },
        { text: 'I live on my own', reply: 'A household is also who comes in. Pick one evening a month and give somebody a chair.' },
      ],
    },
  },
  'prov-24-11-12': {
    why: {
      ask: 'Why isn’t “we didn’t know this” good enough here?',
      right: 'God can tell what you couldn’t know from what you chose not to.',
      near: 'God expects each of us to know about everything that happens.',
      wrong: ['Ignorance was never accepted as an excuse in any court.', 'Whoever says it is always telling a deliberate lie.'],
      because: 'There’s a kind of not knowing that takes effort: the report left unopened, the question not asked in case of the answer. The verse is looking at that kind.',
    },
    weigh: {
      says: 'There’s so much suffering in the world. I can’t cope with all of it.',
      best: 'You’re not asked to. Start with the harm that is in front of you.',
      others: ['Then you’re guilty of all the parts you leave out.', 'You’re right, and one person can’t change anything. Look after yourself instead.'],
      because: 'The verse speaks to people who could reach out and hold someone back. It’s about the one within arm’s length, and a safe way of helping still counts as helping.',
    },
    scenes: [
      { text: 'The bruises don’t match the story. She rings the safeguarding line.', fits: true, note: 'She lets herself know, and then finds the safe way to act.' },
      { text: '‘I did think it was odd,’ they all say, when it’s in the paper.', fits: true, note: '“We didn’t know” in its narrowest sense.' },
      { text: 'He learns years later that a stranger was in trouble that day.', fits: false, note: 'He couldn’t have known. The one who weighs hearts knows that too.' },
    ],
    moment: 'Something isn’t right next door, and as long as you don’t ask, you can’t be blamed.',
  },
  'prov-24-16': {
    why: {
      ask: 'The righteous person falls seven times. So what makes the difference?',
      right: 'Falling isn’t the end of it. They get up again.',
      near: 'They fall less hard than wicked people do.',
      wrong: ['They always have somebody there to catch them.', 'They work out how to stop falling after the seventh.'],
      because: 'Seven is a way of saying over and over. The verse never promises a life without falls. It says that a fall doesn’t have to be the last word.',
    },
    weigh: {
      says: 'I can’t get back up this time. I must not be a good person.',
      best: 'It isn’t a verdict on people who are down. Getting up can take help and time.',
      others: ['Righteous people do always get up again, so you’ll have to try a little bit harder than this.', 'Then stay down. At least you won’t have to fall again.'],
      because: 'The proverb sets no speed, and it doesn’t say you have to do it alone. If you’re struggling to get up, reaching for someone’s hand is part of rising.',
    },
    scenes: [
      { text: 'After the third rejection she takes a week off, then sends out the fourth.', fits: true, note: 'The week was allowed, and so was the wobble.' },
      { text: 'Day one again. He texts his sponsor and puts the kettle on.', fits: true, note: 'He has fallen and is rising, and he isn’t doing it alone.' },
      { text: 'She has never failed at anything, and mentions it often.', fits: false, note: 'The verse has nothing to say about never falling. It’s about what comes after.' },
    ],
    moment: 'It’s another rejection, and you can’t decide whether you have one more try in you.',
  },
  'prov-24-17-18': {
    why: {
      ask: 'Nobody is harmed by a private smile. Why does the proverb forbid it?',
      right: 'God cares what your enemy’s fall is doing to your heart.',
      near: 'Your enemy will find out about it and come after you.',
      wrong: ['Your enemy had probably done nothing wrong after all.', 'Being glad about anything is a kind of pride.'],
      because: 'Gloating feels like a small treat you’ve earned. The verse says it costs something. You came out of it wronged, and you can still come out of it kind.',
    },
    weigh: {
      says: 'He’s finally been stopped, and I’m so relieved. Is that wrong?',
      best: 'Relief that the harm is over is fine. It warns against enjoying his ruin.',
      others: ['It is wrong, I think. A good person would only feel sorry for him, whatever he had done.', 'Not at all. Celebrate as much as you like. He earned it.'],
      because: 'You can be thankful that a door is locked without enjoying the thought of the cell. One is about your safety, and the other is about his pain.',
    },
    scenes: [
      { text: 'Her old rival is sacked, and she looks up the article a fourth time.', fits: true, note: 'It’s only a private smile, and it’s the one the verse is about.' },
      { text: 'The man who cheated them is convicted, and they cry with relief.', fits: false, note: 'That’s gladness at justice, not at ruin.' },
      { text: 'His rival’s shop closes. He thinks of the staff, and lets the joke go by.', fits: true, note: 'This is what heeding the proverb looks like: he won’t make a show of it.' },
    ],
    moment: 'The person who made your life difficult has just had some very public bad news.',
    yours: {
      ask: 'What helps when that small, glad feeling turns up?',
      options: [
        { text: 'Remembering they’re a person', reply: 'Picture who they’ll have to tell tonight. It’s hard to gloat at a kitchen table.' },
        { text: 'Not feeding it', reply: 'Close the article, leave the group chat, and don’t tell the story. Feelings starve quite quickly.' },
        { text: 'Being honest about the hurt', reply: 'Gloating often sits on top of something sore. Tell God, or a friend, what they did and how it felt.' },
      ],
    },
  },
  'prov-24-26': {
    why: {
      ask: 'Why compare an honest answer to a kiss?',
      right: 'Both tell the other person that they matter to you.',
      near: 'Both are pleasant, whatever is actually meant by them.',
      wrong: ['Both ought to be kept for people you live with.', 'Both are over quickly, and then easily forgotten.'],
      because: 'Flattery keeps you at arm’s length: it handles you. When someone risks a straight answer, they’ve come closer, and they trust you to cope with it.',
    },
    weigh: {
      says: 'I’m just being honest. It’s not my fault if people can’t take it.',
      best: 'A kiss isn’t a slap. An honest answer still chooses its words.',
      others: ['It isn’t your fault. If it’s true, then how you say it doesn’t matter.', 'Best to tell people whatever they would like to hear.'],
      because: 'If honesty always leaves a mark, it may be doing another job. The picture in the verse is affection, not courage.',
    },
    scenes: [
      { text: '‘Does it work?’ ‘The middle does. The ending isn’t there yet.’', fits: true, note: 'It was a real question, and it got a real answer.' },
      { text: '‘Yours is my favourite,’ she tells all four of them.', fits: false, note: 'It’s nice to hear, but it isn’t an answer. A kiss for everybody isn’t much of a kiss.' },
      { text: 'Unasked, he tells the bride her dress looks dated.', fits: false, note: 'That wasn’t an answer. Nobody had asked him a question.' },
    ],
    moment: '‘What do you really think?’ they ask, handing you a year of their work.',
  },
  'prov-24-27': {
    why: {
      ask: 'Why get the fields ready before building the house?',
      right: 'The house only stands if something is there to support it.',
      near: 'You’ll build a better house when you’ve had some practice.',
      wrong: ['Fields were more valuable, so they deserved more attention.', 'A house is a luxury, and wise people do without one.'],
      because: 'The house is the part you can show to visitors, so it’s tempting to start there. The field is the part that will be paying for the roof in ten years’ time.',
    },
    weigh: {
      says: 'I’ve ordered the business cards. Now I just need some customers.',
      best: 'Try it the other way round. Customers are the field.',
      others: ['Good start. Looking the part is most of the work.', 'Don’t begin at all until you’re certain it’ll succeed.'],
      because: 'The proverb isn’t against houses, or cards. It’s about order. ‘What has to be true before this makes sense?’ usually turns up the field.',
    },
    scenes: [
      { text: 'They save six months’ rent before they hand in their notice.', fits: true, note: 'Field first. It’s dull, and it’s why the next part will work.' },
      { text: 'He buys the wedding suit before he has asked her.', fits: true, note: 'He’s starting with the finished house. The verse would have him turn round.' },
      { text: 'She fixes the roof before winter.', fits: false, note: 'That’s good timing, but the verse is about laying the base before the visible part.' },
    ],
    moment: 'You’re choosing the paint colours for something that doesn’t have its foundations yet.',
    yours: {
      ask: 'What do you tend to start with?',
      options: [
        { text: 'The part that shows', reply: 'Find the dull job underneath it, and do that one first this week.' },
        { text: 'The part I’m good at', reply: 'Ask someone which piece the rest depends on. It may be the one you’ve been avoiding.' },
        { text: 'Whatever feels urgent', reply: 'Write down the steps and draw an arrow from each to the one it needs. Start where no arrow leaves.' },
      ],
    },
  },
  'prov-24-33-34': {
    why: {
      ask: 'Want comes “as a robber”, suddenly. How, if it was building all along?',
      right: 'Each delay was too small to notice, so only the end felt sudden.',
      near: 'Robbers looked for houses where the owner was a heavy sleeper.',
      wrong: ['Poverty is mostly bad luck, so nobody can see it coming.', 'Tired people sleep so well that they never hear when something is wrong.'],
      because: 'Look at the word the verse repeats: “little”. No single afternoon lost the field. That’s exactly why no single afternoon rang a bell.',
    },
    weigh: {
      says: 'I had a lie-in on Saturday. I’m such a sluggard.',
      best: 'Rest isn’t the problem. It’s about work that never gets its turn.',
      others: ['You are a bit. Lie in once, and next week it’ll be every day of the week.', 'Sleep whenever you like. It has no effect on anything.'],
      because: 'Proverbs elsewhere speaks of sweet sleep as something good. The field in this story was overgrown because of years of ‘later’, not because of one Saturday.',
    },
    scenes: [
      { text: 'He’ll ring about the damp next week. He has been saying so since March.', fits: true, note: 'A little, and a little more. The wall doesn’t wait for him.' },
      { text: 'One letter in the drawer. Then there were eleven, and then a man at the door.', fits: true, note: 'It built up quietly, and it arrived all at once.' },
      { text: 'She loses her job when the factory closes.', fits: false, note: 'Want came suddenly, but she neglected nothing. The verse isn’t about her.' },
    ],
    moment: 'It would take ten minutes, and it has been on the list for ten weeks.',
    yours: {
      ask: 'Which ‘little’ have you been putting off?',
      options: [
        { text: 'A letter, bill or phone call', reply: 'Open it, or dial, before you do anything else today. You needn’t solve it. Just look.' },
        { text: 'Something that needs mending', reply: 'Do the first ten minutes: find the tool, take the photo, ask for the price.' },
        { text: 'A conversation', reply: 'Send the first line now: ‘Could we talk this week?’ The rest gets easier once a time is set.' },
      ],
    },
  },
};
