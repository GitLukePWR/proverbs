import type { StudyQuestions } from '../../domain/types';

/** Practice questions for the studies in Proverbs 1–9. See `docs/CONTENT-STANDARD.md` §11. */
export const QUESTIONS_1_TO_9: Readonly<Record<string, StudyQuestions>> = {
  'prov-1-7': {
    why: {
      ask: 'Why would knowledge begin with reverence rather than with cleverness?',
      right: 'If you aren’t the final authority, you can still be taught.',
      near: 'Reverence hands you the facts that study would otherwise give.',
      wrong: ['God keeps clever people from finding the truth for themselves.', 'Fear makes people pay closer attention in lessons.'],
      because: 'The “foolish” here are not short of brains. They “despise” being taught, so nothing new gets in. Reverence keeps that door open.',
    },
    weigh: {
      says: 'Fearing God just means being scared of him. That can’t be healthy.',
      best: 'Fear here is closer to awe: taking God seriously enough to listen.',
      others: ['Being a bit scared is the point. Fear is what keeps most people in line.', 'You’re right, so it’s best to skip over that part of the verse.'],
      because: 'Terror makes people hide. The fear in this proverb does the opposite: it makes someone willing to come close and learn.',
    },
    scenes: [
      { text: 'Before a hard decision, someone reads and prays, ready to be shown they are wrong.', fits: true, note: 'Willing to be corrected by God: that is where the proverb says knowledge starts.' },
      { text: 'A new manager cancels her training because nobody there could teach her anything.', fits: true, note: 'This is the second half: closing the door on instruction.' },
      { text: 'A student works for weeks and still fails the exam.', fits: false, note: 'Finding learning hard is not despising it. The fool here won’t be taught.' },
    ],
    moment: 'Someone wants to grow wise and has no idea where a person is supposed to begin.',
    yours: {
      ask: 'When is it hardest to stay teachable?',
      options: [
        { text: 'When I’ve already made up my mind', reply: 'Before you defend your view, ask one question: what would have to be true for me to be wrong?' },
        { text: 'When I don’t like who is teaching me', reply: 'Write down what they said without their name on it. Then weigh the words on their own.' },
        { text: 'When I already know the subject well', reply: 'Expertise is where a lesson is easiest to skip. Ask what has changed since you last learned it.' },
      ],
    },
  },
  'prov-1-10': {
    why: {
      ask: 'The father’s advice is only two words: “don’t consent”. Why refuse at the very start?',
      right: 'Saying no gets harder with every step you have already taken with them.',
      near: 'A quick no usually persuades the others to give up the plan too.',
      wrong: ['People who suggest wrong things are never worth knowing.', 'The first plan that people suggest is nearly always the most dangerous one.'],
      because: 'Once you have shared the secret, taken the lift or spent the money, leaving costs you friends as well as the plan. At the start it costs one word.',
    },
    weigh: {
      says: 'My friends are good people. If they suggest it, it can’t be that bad.',
      best: 'Liking someone and going along with them are two separate decisions.',
      others: ['If it feels right to people you trust, that’s usually a good enough guide.', 'Then drop them. You can’t stay friends with people like that.'],
      because: 'In the passage the offer is warm: join us, share the purse. The pull works because it comes from people you want to keep.',
    },
    scenes: [
      { text: 'Colleagues agree to claim the same made-up expense and ask you to add yours.', fits: true, note: 'A friendly invitation into a wrong. This is the moment the father has in mind.' },
      { text: 'A friend invites you to her festival meal, though you don’t share her faith.', fits: false, note: 'Different beliefs are not the enticement here. The proverb is about joining in harm.' },
      { text: 'A friend tells you he once stole from work, and asks you to keep it to yourself.', fits: false, note: 'Nobody is asking you to join in. That’s a confidence, and a different question.' },
    ],
    moment: 'People you like offer you a share in something you know will hurt somebody.',
    yours: {
      ask: 'What makes a no like this hardest to say?',
      options: [
        { text: 'I’d be the only one refusing', reply: 'Keep it short and about yourself: ‘I’m not up for this one.’ You don’t owe the group a speech.' },
        { text: 'I’d be letting a friend down', reply: 'Say yes to the person and no to the plan: ‘Not this, but I’m free on Friday.’' },
        { text: 'I notice too late that it’s wrong', reply: 'Late is still in time to stop. ‘I’ve changed my mind’ is a complete sentence.' },
      ],
    },
  },
  'prov-2-6': {
    why: {
      ask: 'If God gives wisdom, why does the chapter also tell you to search for it like treasure?',
      right: 'Seeking and receiving belong together: you look, and God gives.',
      near: 'You search first, and God only steps in once you have failed.',
      wrong: ['If you search hard enough, you will have earned your wisdom as a wage.', 'The search is just a test, and changes nothing.'],
      because: 'Think of a child asking questions at the table. The asking is real, and so is the answer that comes back. Neither makes the other pointless.',
    },
    weigh: {
      says: 'I prayed about it, so I don’t need anyone’s advice.',
      best: 'Good advice may be one of the ways the answer reaches you.',
      others: ['Right. Asking people as well would show a lack of faith.', 'Prayer is for comfort. Real answers only come from experts.'],
      because: 'Proverbs praises prayerful people and people who take counsel, often in the same breath. The gift tends to arrive through ordinary doors.',
    },
    scenes: [
      { text: 'A mother prays about her son, then rings a friend who has been through the same.', fits: true, note: 'She asks God and keeps looking. The two belong together here.' },
      { text: 'Someone prays to pass a test without opening the book.', fits: false, note: 'That treats prayer as a way round the work. This verse follows a call to search.' },
      { text: 'A colleague wins every quiz and never asks anybody anything.', fits: false, note: 'That’s a good memory. The wisdom here is received, and it’s about how to live.' },
    ],
    moment: 'Someone has thought a problem through from every side and finally asks God for insight.',
    yours: {
      ask: 'Which half comes less naturally?',
      options: [
        { text: 'Asking God', reply: 'Start small: one honest sentence about one real decision, before you begin planning it.' },
        { text: 'Doing the searching', reply: 'Give it ten minutes. Read one passage, or write down the question you actually need answered.' },
        { text: 'Waiting for either to help', reply: 'Wisdom often arrives as the next step, not the whole map. Look for that one step.' },
      ],
    },
  },
  'prov-3-5-6': {
    why: {
      ask: 'What is wrong with leaning on your own understanding?',
      right: 'Your view is always partial, so it can’t bear your full weight.',
      near: 'Your mind is unreliable, so thinking things through is wasted effort.',
      wrong: ['God is offended when people make plans of their own.', 'Other people always see your life more clearly than you do.'],
      because: 'Leaning is about what holds you up. You can use a map and still know that whoever drew it never saw this road in the rain.',
    },
    weigh: {
      says: 'I’m trusting God, so I’ve decided not to see the doctor.',
      best: 'Trust isn’t a reason to refuse help. God often cares for people through others.',
      others: ['That is what trusting with your whole heart looks like.', 'Faith is for the spiritual side of life, and medicine is for everything that’s real.'],
      because: 'The same book that says this also praises many counsellors. Resting on God leaves you free to take good advice, not free of it.',
    },
    scenes: [
      { text: 'She makes a careful plan for the move, then holds it loosely and prays through it.', fits: true, note: 'She uses her mind, but it isn’t what she rests on.' },
      { text: 'He flips a coin over a job offer and calls it leaving things to God.', fits: false, note: 'Refusing to think is not trust. The verse asks where you put your weight.' },
      { text: 'He prays about church matters, but keeps his business decisions strictly his own.', fits: true, note: 'This is what “in all your ways” is aimed at: no room is kept separate.' },
    ],
    moment: 'Every fact has been checked, the outcome is still unclear, and something has to be chosen.',
    yours: {
      ask: 'Which part of life is easiest to keep to yourself?',
      options: [
        { text: 'Money', reply: 'Before the next sizeable payment, pause for one line of prayer. That is acknowledging him there too.' },
        { text: 'Work or study', reply: 'Name one decision waiting for you this week, and pray about that one, not work in general.' },
        { text: 'Relationships', reply: 'Think of one conversation you are rehearsing alone. Pray through it before you have it.' },
      ],
    },
  },
  'prov-3-9-10': {
    why: {
      ask: 'Why would giving the first part, rather than whatever is left, matter so much?',
      right: 'You give before you know how the rest turns out, so it takes trust.',
      near: 'The first part of a harvest is worth more at market than the rest.',
      wrong: ['God needs the money before other people receive theirs.', 'Giving early means you are paid back sooner.'],
      because: 'Anyone can give from a surplus they can count. The first sheaf goes while the rest is still standing in the field, in all weathers.',
    },
    weigh: {
      says: 'Give generously and God will make you rich. It says so right here.',
      best: 'It pictures God’s care. It isn’t an investment with a guaranteed return.',
      others: ['Yes, and if you’re still short, you can’t have given enough.', 'It was written for farmers, so it has nothing to say to people with a salary.'],
      because: 'Used as a formula, the verse blames people for lean years. Proverbs elsewhere prefers a little with the fear of God to a great deal with trouble.',
    },
    scenes: [
      { text: 'On payday, before anything else goes out, she sends the amount she set aside to give.', fits: true, note: 'First, not leftover. That is the first fruits in a monthly wage.' },
      { text: 'He donates a bag of clothes he was about to throw out.', fits: false, note: 'A useful thing to do, but it is what was left. The proverb is about what comes first.' },
      { text: 'A man gives his savings to a preacher who promises tenfold back.', fits: false, note: 'That is a bargain, and he is being misled. The verse describes honour, not a scheme.' },
    ],
    moment: 'The pay has just landed, and nobody yet knows what the month will cost.',
    yours: {
      ask: 'What most often gets in the way of giving first?',
      options: [
        { text: 'I wait to see what’s left', reply: 'Pick a small, fixed amount and move it on the day you are paid. Small and first beats large and maybe.' },
        { text: 'Things are tight right now', reply: 'Then this is not a demand for money you need. Time, attention or thanks can come first too.' },
        { text: 'I’ve never really thought about it', reply: 'Look at last month and ask one question: who or what got the first of it?' },
      ],
    },
  },
  'prov-3-11-12': {
    why: {
      ask: 'How can being corrected be a sign of love?',
      right: 'It shows someone still cares who you are becoming.',
      near: 'It proves that you did something to deserve the pain.',
      wrong: ['It makes the person who corrects you feel closer to God.', 'It is over quickly, so there is no need to feel it.'],
      because: 'A coach stops giving notes to a player they have given up on. The father here corrects a child “in whom he delights”.',
    },
    weigh: {
      says: 'I’ve been ill for months. God must be punishing me for something.',
      best: 'The verse doesn’t say that. Many hard things are not correction at all.',
      others: ['Think back over the past year. If you’re honest, you’ll find a reason for it.', 'God has nothing to do with the hard parts of life.'],
      because: 'Proverbs knows that people suffer through no fault of their own. This verse helps you hear correction. It can’t diagnose somebody’s illness.',
    },
    scenes: [
      { text: 'A friend tells her she has been unkind lately. It stings, and she stays to listen.', fits: true, note: 'Neither shrugging it off nor sinking under it: both wrong responses avoided.' },
      { text: 'A stranger online tells him everything he’s doing wrong with his life.', fits: false, note: 'There’s no delight in that voice. The verse is about correction that comes from love.' },
      { text: 'A parent frightens a child into silence and calls it discipline.', fits: false, note: 'The verse gives this no cover. Its father corrects out of delight, for the child’s good.' },
    ],
    moment: 'Someone feels God putting a finger on one of their habits, and wonders if he has given up on them.',
    yours: {
      ask: 'When correction comes, what is your first move?',
      options: [
        { text: 'I shrug it off', reply: 'Hold it for a day before you decide it means nothing. Often one part of it is worth keeping.' },
        { text: 'I sink under it', reply: 'Correction is about one thing you did, not the whole of you. Write that one thing down, and stop there.' },
        { text: 'I argue back', reply: 'Say ‘let me think about that’ first. You can still disagree tomorrow.' },
      ],
    },
  },
  'prov-3-27': {
    why: {
      ask: 'The next verse pictures someone saying ‘come back tomorrow’. Why is delay treated as withholding?',
      right: 'For the person waiting, late can feel exactly like no.',
      near: 'A thing given late has always lost most of its value.',
      wrong: ['Tomorrow, the person who owes it may have changed their mind.', 'Asking twice is embarrassing for the one who has to pay.'],
      because: 'The delay costs the holder nothing, so it is easy to overlook. The one waiting pays for it in rent, worry or a missed chance.',
    },
    weigh: {
      says: 'If I can help, I have to. That’s what this verse means.',
      best: 'It is about good that is due. It doesn’t make every need yours to meet.',
      others: ['It does mean that, and saying no to anyone who asks you is withholding good.', 'It only covers debts, so a promised favour doesn’t count.'],
      because: 'The narrower reading is the harder one. A general duty to help everybody is easy to feel guilty about and never act on. A reply you owe has a name on it.',
    },
    scenes: [
      { text: 'The invoice has been approved for three weeks. ‘I’ll sort it Friday,’ he says again.', fits: true, note: 'It is owed, and he has it in his power. Only the putting-off is left.' },
      { text: 'She can’t lend her brother the money, because she doesn’t have it.', fits: false, note: 'The verse is about what is in your power to do. This isn’t.' },
      { text: 'You promised a former colleague a reference. It is still in your drafts.', fits: true, note: 'Promised good is due good, and it is ten minutes’ work.' },
    ],
    moment: 'You could settle what you owe someone this afternoon, but next week would suit you better.',
  },
  'prov-4-23': {
    why: {
      ask: 'Why guard the heart before anything else?',
      right: 'What you do and say flows out of what you have let settle there.',
      near: 'Feelings are dangerous, so they are safest kept locked away.',
      wrong: ['Other people will always try to break it.', 'A guarded heart never has to feel sad.'],
      because: 'The verse calls it a “wellspring”. You can clean the water downstream every day, or you can look after the source.',
    },
    weigh: {
      says: 'Guarding my heart means not letting anyone get too close.',
      best: 'It is about what you let shape you, not about shutting people out.',
      others: ['Yes, that way nobody gets the chance to hurt you.', 'Best not to guard it at all. Just follow it wherever it goes.'],
      because: 'In Hebrew thought the heart is where you think and choose, not only where you feel. Good company is one of the things that keeps it well.',
    },
    scenes: [
      { text: 'He notices he replays the same argument every night, and decides to stop feeding it.', fits: true, note: 'He is watching what goes in, because he has seen what comes out.' },
      { text: 'She never tells anyone when she is struggling, so nobody can use it against her.', fits: false, note: 'That is hiding the heart, not keeping it. Good company often helps look after it.' },
      { text: 'After a month of angry videos, he finds himself snapping at strangers.', fits: true, note: 'Upstream and downstream: what he let in has begun to flow out.' },
    ],
    moment: 'Someone has begun to notice that what they scroll through late at night colours the whole next day.',
    yours: {
      ask: 'What gets in most easily without being invited?',
      options: [
        { text: 'An old grievance', reply: 'When it starts up again, name it: ‘this one again’. Then put your attention on something in the room.' },
        { text: 'Whatever is on my screen', reply: 'Choose the first and last thing you look at today. Leave the rest for now.' },
        { text: 'Worry about what’s coming', reply: 'Write the worry down once, with one thing you can do about it. A page can hold it for you.' },
      ],
    },
  },
  'prov-4-25-27': {
    why: {
      ask: 'The verses start with the eyes and end with the feet. Why that order?',
      right: 'Where you keep looking is usually where you end up walking.',
      near: 'If your eyes are fixed, your feet can’t ever go wrong.',
      wrong: ['Looking is as bad as doing, so the feet hardly matter.', 'Eyes are mentioned first because they are the higher part of the body.'],
      because: 'A wrong turn rarely starts as a leap. By the time the feet move, the looking has often been going on for weeks, and it is easier to turn your head than your life.',
    },
    weigh: {
      says: 'Keep your eyes ahead and never change your plans. That’s the advice.',
      best: 'Staying on course includes turning round when you learn you were wrong.',
      others: ['Exactly. Rethinking is how people drift off the path.', 'A straight path sounds dull. Go wherever feels right to you on the day itself.'],
      because: 'The aim is a level path, not a stubborn one. Proverbs praises people who listen to counsel and warns about roads that only seem right.',
    },
    scenes: [
      { text: 'He keeps checking the betting site ‘just to look at the odds’.', fits: true, note: 'The look comes first. This is where the verses ask you to catch the drift.' },
      { text: 'She turns down a role she once wanted, having found out what it involves.', fits: false, note: 'That is a considered change of course, not a wandering eye.' },
      { text: 'He deletes the number before he has a reason to use it.', fits: true, note: 'Clearing the path before he reaches the spot: making it level.' },
    ],
    moment: 'It’s only browsing for now, but someone keeps opening the same page and staying a little longer.',
    yours: {
      ask: 'What helps you most to keep a straight course?',
      options: [
        { text: 'Removing the temptation early', reply: 'Pick one thing to clear today: an app, a shortcut, a route home. Level the path before you reach it.' },
        { text: 'Someone who will ask me about it', reply: 'Tell one person what you are aiming for, and give them permission to ask next week.' },
        { text: 'A clear picture of where I’m going', reply: 'Finish this sentence and keep it where you will see it: ‘In a year I want to be someone who…’' },
      ],
    },
  },
  'prov-5-21': {
    why: {
      ask: 'This verse sits in a chapter about an affair. Why bring up God’s eyes there?',
      right: 'What stays hidden from everyone else is still being weighed.',
      near: 'God is waiting for the first mistake so that he can pounce.',
      wrong: ['Affairs always come to light within a few months.', 'God only takes an interest in the serious sins.'],
      because: 'Secrecy tells you that nothing has happened until somebody finds out. This verse takes that away: it is already happening in full view.',
    },
    weigh: {
      says: 'If God sees everything, I can never relax.',
      best: 'He also sees the good nobody thanks you for, and the struggle you are in.',
      others: ['That’s rather the idea. A bit of nervousness is what keeps people behaving well.', 'Don’t worry. He can’t really be looking at everyone.'],
      because: 'Proverbs says God’s eyes watch the evil and the good. For someone doing right unseen, being seen is a comfort rather than a threat.',
    },
    scenes: [
      { text: 'He turns his phone face down whenever his wife walks in.', fits: true, note: 'He is managing who sees. The verse says someone already does.' },
      { text: 'She returns the extra change, though the shop would never have noticed.', fits: true, note: 'The same truth from its good side: she lives as if it is seen.' },
      { text: 'A teenager keeps a private diary and asks her parents not to read it.', fits: false, note: 'Privacy is not deceit. The verse is about where your ways are heading.' },
    ],
    moment: 'The messages have been deleted and nobody at home suspects anything.',
    yours: {
      ask: 'How does it land, to be fully seen?',
      options: [
        { text: 'It’s uncomfortable', reply: 'Ask which one thing you would rather was not seen. That is usually the thing to bring into the open.' },
        { text: 'It’s a relief', reply: 'Then use it. Do one good thing this week that nobody else will ever know about.' },
        { text: 'I’m not sure what I think', reply: 'Try it for a day: make one private choice as if it were seen by someone who wants the best for you.' },
      ],
    },
  },
  'prov-6-6-8': {
    why: {
      ask: 'The ant has “no chief, overseer, or ruler”. Why does that detail matter?',
      right: 'It works because the season calls for it, not because it is watched.',
      near: 'It shows that people do their best work without any leaders at all.',
      wrong: ['It explains why ants never need to rest.', 'It means the ant is allowed to keep everything it finds.'],
      because: 'Most of us can prepare when somebody is checking. The test is a quiet afternoon in summer, when winter seems far off and no one would know.',
    },
    weigh: {
      says: 'The ant never stops, so resting must be laziness.',
      best: 'It is a picture of looking ahead. Tiredness and illness aren’t laziness.',
      others: ['True. If you’re sitting down, somebody else is getting ahead.', 'Ants work on instinct, so there’s nothing here for a person to learn from them.'],
      because: 'The sluggard is somebody who could act and keeps choosing not to. The verse points at an unused summer, not at an evening off.',
    },
    scenes: [
      { text: 'With exams months away, she does twenty minutes’ revision each evening.', fits: true, note: 'Summer work: done while the need is far off and it is easy to skip.' },
      { text: 'He finishes the report on time because his manager asks about it twice a day.', fits: false, note: 'The work got done, but the overseer did it. The ant has none.' },
      { text: 'A new father naps while the baby sleeps.', fits: false, note: 'That is rest he needs. The sluggard is someone who could act and won’t.' },
    ],
    moment: 'The deadline is months off, nobody is checking, and today would be the easiest day to make a start.',
  },
  'prov-6-16-19': {
    why: {
      ask: 'The list ends with someone who “sows discord among brothers”. Why might that come last?',
      right: 'It breaks apart the very people who should be holding together.',
      near: 'It is there to make up the number, so it matters less than the rest.',
      wrong: ['Quarrels between brothers were a crime under the law.', 'It is the only one of the seven that hurts anybody.'],
      because: 'Sowing is slow and quiet: a hint here, a repeated remark there. By the time the row comes up, the one who planted it is often standing well back.',
    },
    weigh: {
      says: 'God hates liars. So he must hate me.',
      best: 'It lists things God hates. Proverbs keeps mercy open to anyone who turns.',
      others: ['If you’ve lied, then yes. That’s what it says.', 'God doesn’t really mind lying. It’s just strong language.'],
      because: 'Proverbs 28:13 promises mercy to whoever admits a wrong and leaves it behind. A warning like this one is given so that people can turn round.',
    },
    scenes: [
      { text: 'She tells each sister what the other one ‘really’ said, and enjoys the fallout.', fits: true, note: 'This is the seventh item: discord, planted by hand.' },
      { text: 'He reports a colleague for bullying, and the team is unsettled for weeks.', fits: false, note: 'The bullying caused the harm. Naming it truthfully is not sowing discord.' },
      { text: 'A witness adds a detail she didn’t see, because she’s sure he’s guilty.', fits: true, note: 'Sure or not, she is swearing to something false. The list names that too.' },
    ],
    moment: 'Someone keeps passing on little remarks that set two old friends against each other.',
    yours: {
      ask: 'Used as a mirror, which of these is easiest to excuse?',
      options: [
        { text: 'Looking down on someone', reply: 'Notice who you talk over, or don’t look at. Ask that person one real question this week.' },
        { text: 'Bending the truth a little', reply: 'Correct one small thing today, even if nobody would have noticed: ‘Actually, that was my mistake.’' },
        { text: 'Stirring things up', reply: 'Before you repeat a remark, ask who will be closer afterwards. If nobody will, let it stop with you.' },
      ],
    },
  },
  'prov-8-11': {
    why: {
      ask: 'Why would wisdom be worth more than something as valuable as rubies?',
      right: 'It shapes how you use everything else you have, rubies included.',
      near: 'It always brings you more money than the rubies would have done.',
      wrong: ['Precious things are worthless, so there is no contest.', 'Rubies were common then, so they were cheap.'],
      because: 'Imagine two people who inherit the same amount. Five years on, the difference between them is rarely the money. It is what they knew how to do with it.',
    },
    weigh: {
      says: 'So money doesn’t matter, as long as you’re wise.',
      best: 'Money matters. Wisdom just refuses to let it be in charge.',
      others: ['Wise people leave money to others and think about higher things.', 'Money comes first. You can afford to be wise later on.'],
      because: 'The same book tells readers to know well the state of their flocks, which was careful accounting. Handling money well is one of the things wisdom is for.',
    },
    scenes: [
      { text: 'He takes the lower-paid post because he will learn from someone he admires.', fits: true, note: 'He is trading rubies for wisdom, and the proverb thinks he has done well.' },
      { text: 'She reads three guides so she can get the best price for her car.', fits: false, note: 'Sensible, but here knowledge serves the money. The verse ranks them the other way.' },
      { text: 'He studies day and night so that he can beat his classmates.', fits: false, note: 'Learning can be one more ruby to collect. The wisdom here is for living.' },
    ],
    moment: 'Two offers arrive: one pays far more, and the other would teach someone how to live.',
    yours: {
      ask: 'If wisdom really came first, what would you look at again?',
      options: [
        { text: 'How I spend my time', reply: 'Find thirty minutes this week for something that will still matter in ten years. Put it in the diary.' },
        { text: 'What I say yes to', reply: 'For the next offer, ask what it will teach you as well as what it will pay you.' },
        { text: 'Who I learn from', reply: 'Name one person whose life holds together. Ask them how they decide things.' },
      ],
    },
  },
  'prov-9-8': {
    why: {
      ask: 'The same honest words win love from one person and hatred from another. Why?',
      right: 'The difference is in how the hearer treats being corrected.',
      near: 'The words were kinder the second time they were used.',
      wrong: ['Wise people have fewer faults, so it hurts them less.', 'The scoffer is usually too slow to understand what has been said to him.'],
      because: 'A mocker hears an attack to be won. A wise person hears information that somebody took a risk to give. Nothing in the sentence itself has changed.',
    },
    weigh: {
      says: 'My brother never listens. He’s a scoffer, so I’ve given up on him.',
      best: 'Choosing your moment isn’t writing him off. And ask how well you listen.',
      others: ['Good. The verse says not to waste your breath on fools.', 'Then keep telling him. If he hears it often enough, it’s bound to sink in one day.'],
      because: 'It is easy to cast other people as scoffers and yourself as the wise one. The proverb is advice about spending words, and also a mirror.',
    },
    scenes: [
      { text: 'He points out a mistake, and she thanks him and asks what else he noticed.', fits: true, note: 'This is the second half: the wise hearer who values the one who spoke.' },
      { text: 'She sees a child being hurt and says nothing, because the adult hates criticism.', fits: false, note: 'Never what this verse is for. When someone is being harmed, speak up or get help.' },
      { text: 'He corrects a heckler online for an hour, and comes away with fifty insults.', fits: true, note: 'The words may have been true. The hearer was only there to mock.' },
    ],
    moment: 'You could offer some honest feedback, but they mock everyone who tries.',
    yours: {
      ask: 'Which side of this do you need today?',
      options: [
        { text: 'Knowing when to hold back', reply: 'Ask first: ‘Do you want my thoughts on this, or just an ear?’ The answer tells you a lot.' },
        { text: 'Taking correction better', reply: 'Next time, let your first two words be ‘thank you’. You can weigh the content afterwards.' },
        { text: 'Finding the nerve to speak', reply: 'Choose someone who has thanked you for honesty before. Say one true thing, briefly and in private.' },
      ],
    },
  },
};
