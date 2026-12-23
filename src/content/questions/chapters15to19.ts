import type { StudyQuestions } from '../../domain/types';

/** Practice questions for the studies in Proverbs 15–19. See `docs/CONTENT-STANDARD.md` §11. */
export const QUESTIONS_15_TO_19: Readonly<Record<string, StudyQuestions>> = {
  'prov-15-1': {
    why: {
      ask: 'Why might a gentle answer calm someone who arrived ready to shout?',
      right: 'It gives their anger nothing to push against.',
      near: 'It shows them that you agree with their complaint.',
      wrong: ['It makes them feel ashamed in front of other people.', 'It confuses them, so they forget why they came.'],
      because: 'Push on a wall and you can keep pushing all day. Push on an open door and you stumble. Many rows need two people leaning on the same door.',
    },
    weigh: {
      says: 'A soft answer just teaches people they can walk all over you.',
      best: 'Gentle is the tone, not the answer. You can say no softly.',
      others: ['True. You have to be louder than they are to be taken seriously.', 'That’s the cost. A good person agrees, to keep the peace.'],
      because: '‘No, I can’t do that, and I can see why you’re annoyed’ is gentle and immovable. Volume and firmness are two different dials.',
    },
    scenes: [
      { text: '‘You always do this!’ he snaps. ‘It’s late again, and I’m sorry,’ she says. He sits down.', fits: true, note: 'He came for a fight and couldn’t find one.' },
      { text: 'He agrees to everything she demands, because he can’t stand rows.', fits: false, note: 'Giving in isn’t a gentle answer. You can be soft and still say no.' },
      { text: 'Someone threatens her, and she stays to find a gentler way of putting it.', fits: false, note: 'Getting safe comes first. The proverb never asks anyone to manage a threat with tone.' },
    ],
    moment: 'They walk in already furious, and the first sentence you say will set the course.',
  },
  'prov-15-16-17': {
    why: {
      ask: 'Why would a plain dinner beat a feast?',
      right: 'Who is at the table shapes a meal more than what is on it.',
      near: 'Simple food is healthier, so people feel better afterwards.',
      wrong: ['Rich people tend to be too busy to enjoy their dinner.', 'God is displeased with anyone who eats a fattened calf.'],
      because: 'Ask someone about the best meal they remember. They will usually tell you who was there, and may struggle to recall the food.',
    },
    weigh: {
      says: 'So being poor is better than being rich.',
      best: 'It compares love with hatred and peace with trouble, not poor with rich.',
      others: ['It is. Sooner or later, money brings arguments and hatred into every house it enters.', 'No. It’s only what poor people tell themselves to feel better.'],
      because: 'A generous feast among friends isn’t what the proverb is against. It asks what you would trade away to be able to afford one.',
    },
    scenes: [
      { text: 'Beans on toast on the floor of the new flat, and none of them wants to go home.', fits: true, note: 'A dinner of herbs, where love is.' },
      { text: 'The hotel is beautiful, and they haven’t spoken since the starter.', fits: true, note: 'The fattened calf, with hatred beside it.' },
      { text: 'She saves for a year to take her parents somewhere special.', fits: false, note: 'Love and a good dinner together. Nothing here needs choosing between.' },
    ],
    moment: 'One table has everything except people who like each other. The other has soup and laughter.',
    yours: {
      ask: 'What most often crowds love out of an ordinary evening?',
      options: [
        { text: 'Being tired', reply: 'Lower the bar for the food, not the company. Toast together counts.' },
        { text: 'Screens', reply: 'Try one meal with every phone in another room, yours first.' },
        { text: 'Something unsaid', reply: 'You don’t have to settle it tonight. ‘Can we talk about it tomorrow?’ lets the meal be a meal.' },
      ],
    },
  },
  'prov-15-22': {
    why: {
      ask: 'Why does the proverb want many counsellors, and not just one good one?',
      right: 'Each of them stands somewhere different, so each sees a different risk.',
      near: 'If enough people agree on a plan, it becomes the right thing to do.',
      wrong: ['With many advisers, nobody can blame you if it goes wrong.', 'A single adviser would probably be trying to mislead you.'],
      because: 'The friend who has moved house asks about the drains. The friend who knows you asks whether you’ll be lonely. Neither would have thought of the other’s question.',
    },
    weigh: {
      says: 'I asked five people and they all agree with me, so it’s settled.',
      best: 'Did any of them know the subject, or feel free to disagree?',
      others: ['Then you’ve done exactly what the proverb asks.', 'You didn’t need them. Asking around is what people do when they lack confidence.'],
      because: 'Five people with the same blind spot are one adviser, five times over. Look for the person who might say something you don’t want to hear.',
    },
    scenes: [
      { text: 'Before signing, she shows the lease to a friend who used to be a letting agent.', fits: true, note: 'One angle she didn’t have, asked for in time.' },
      { text: 'She rings three plumbers to find the cheapest.', fits: false, note: 'That’s comparing prices. The counsel here is people who help you to think.' },
      { text: 'Nine people sit on the panel, and all of them report to him.', fits: false, note: 'That’s a crowd, not counsel. None of them is free to tell him he’s wrong.' },
    ],
    moment: 'The offer closes on Friday, and so far you’ve only talked it over with yourself.',
  },
  'prov-16-2': {
    why: {
      ask: 'Why aren’t we the best judges of our own ways?',
      right: 'We look at what we did and seldom ask what it was for.',
      near: 'We remember our own mistakes much more harshly than we should.',
      wrong: ['Our actions are always worse than they appear to be.', 'We can’t remember most of what we have done.'],
      because: 'An act is easy to defend: ‘I was only being honest.’ The motive is quieter. You often find it by asking what you hoped would happen next.',
    },
    weigh: {
      says: 'My heart was in the right place, so it doesn’t matter how it turned out.',
      best: 'It does matter. God weighs the motive as well as the deed, not instead of it.',
      others: ['Yes. If you meant well, nobody has any right to be upset.', 'Nobody can ever know what your motives were, so the result is the only thing that counts.'],
      because: 'Good intentions don’t mend the fence you knocked down. The proverb adds a second scale. It doesn’t take the first one away.',
    },
    scenes: [
      { text: 'He gives a large donation and makes sure the right person hears about it.', fits: true, note: 'The way looks clean. The scales are for the second part.' },
      { text: '‘I’m telling you this for your own good,’ she says, and enjoys it slightly.', fits: true, note: 'True words, perhaps, with something else carried underneath.' },
      { text: 'He spills coffee on her notes by accident.', fits: false, note: 'There is no motive to weigh. It was a slip.' },
    ],
    moment: 'It was a kind thing to do, and you were rather hoping somebody would mention it.',
    yours: {
      ask: 'What sometimes hides under a good deed?',
      options: [
        { text: 'Wanting to be noticed', reply: 'Do the next one where nobody can see it. You will soon find out what was driving it.' },
        { text: 'Wanting to be owed', reply: 'Finish it and tell yourself: that’s paid in full. If it still rankles, it wasn’t quite a gift.' },
        { text: 'Wanting to win', reply: 'Before the honest remark, ask what you hope their face will do. If you’d enjoy that, wait.' },
      ],
    },
  },
  'prov-16-3': {
    why: {
      ask: 'The Hebrew for “commit” pictures rolling a load onto someone. What does that change?',
      right: 'You still do the work, but you no longer carry its weight alone.',
      near: 'You can put the work down, because someone else will finish it.',
      wrong: ['The work becomes easy as soon as you have prayed about it.', 'Your plans come true because you wanted them sincerely enough.'],
      because: 'Two people carrying a sofa both still have to walk. What changes is what your back is holding, and whether you can look up on the stairs.',
    },
    weigh: {
      says: 'I committed it to God and it failed. I can’t have really meant it.',
      best: 'A failed plan isn’t a verdict on your sincerity.',
      others: ['Perhaps not. Mean it harder next time and it will work.', 'So committing things to God makes no difference at all.'],
      because: 'Proverbs also says Yahweh’s purpose stands above our plans. Handing something over includes handing over how it turns out.',
    },
    scenes: [
      { text: 'She does her best on the application, prays, posts it, and sleeps.', fits: true, note: 'The work is done and the weight is handed over. The sleeping is a good sign.' },
      { text: 'He hasn’t started the essay. He says he has given it to God.', fits: false, note: 'There are no deeds here to commit. The verse assumes some work.' },
      { text: 'Before opening the shop each morning, he hands the day over in a sentence.', fits: true, note: 'Rolling the load, as a daily habit.' },
    ],
    moment: 'You’ve done all the work you can, and you’re still lying awake holding it up.',
    yours: {
      ask: 'What would you find hardest to roll off your shoulders?',
      options: [
        { text: 'A piece of work', reply: 'Do the next honest hour of it. Then say, in so many words, ‘This is yours as well now.’' },
        { text: 'How someone else will respond', reply: 'You can only commit your own part. Name what that is, and let their part be theirs.' },
        { text: 'How it will all turn out', reply: 'Write down the outcome you want. Then pray with an open hand: this, or better, or different.' },
      ],
    },
  },
  'prov-16-8': {
    why: {
      ask: 'What makes the smaller, honest income the better one?',
      right: 'Nobody else has been left paying for part of it.',
      near: 'Smaller amounts are easier to look after than large ones.',
      wrong: ['Having less makes a person good, all on its own.', 'Large incomes are nearly always gained unfairly.'],
      because: 'Behind some large figures there is a second page: the unpaid overtime, the corner cut, the person who will discover the fault. The proverb reads both pages.',
    },
    weigh: {
      says: 'Anyone with a big income must have cheated to get it.',
      best: 'It doesn’t say that. Its target is gain at somebody else’s expense.',
      others: ['Exactly. Honest people never end up with very much.', 'And if they did cheat, that’s just how business is done.'],
      because: 'The proverb compares a little with righteousness and a lot with injustice. When honest work pays well, there is no such choice to make.',
    },
    scenes: [
      { text: 'She tells the buyer about the noise in the gearbox, and drops the price.', fits: true, note: 'Less money, and nobody left holding the bill.' },
      { text: 'His margins doubled when he stopped paying the drivers for waiting time.', fits: true, note: 'Great revenues. The rest of the bill is in the drivers’ cabs.' },
      { text: 'A nurse retrains as a consultant and earns twice as much.', fits: false, note: 'It’s a good income with nobody cheated. The proverb has no quarrel with it.' },
    ],
    moment: 'You’d get a higher price by not mentioning the one thing the buyer hasn’t asked about.',
  },
  'prov-16-9': {
    why: {
      ask: 'If God directs the steps, why bother to plan the course?',
      right: 'Planning gets you walking, and the steps come while you are on the road.',
      near: 'Planning is how you find out in advance what God has already decided.',
      wrong: ['There’s no need to. The verse says that making plans is a waste of time.', 'God follows whatever you plan, so it’s best to make the plan a detailed one.'],
      because: 'Someone who sets out for one town and meets the turning point of their life on the way still had to leave the house. The plan was real, and so was the turn.',
    },
    weigh: {
      says: 'He hurt you, but it was God directing your steps.',
      best: 'He chose to do that, and he answers for it. The verse doesn’t excuse it.',
      others: ['It was all meant to be, so there’s no reason to be upset with him about what he did.', 'Then God can’t have anything to do with your life at all.'],
      because: 'This verse is a comfort about roads you couldn’t foresee. It was never a way of calling harm good, or of letting anyone off.',
    },
    scenes: [
      { text: 'He trained to teach, took a stopgap job in a hospice, and never left.', fits: true, note: 'A planned course, and a step he would not have chosen on paper.' },
      { text: 'She won’t book anything, because God will decide.', fits: false, note: 'The first line takes planning for granted. That is refusing to set out.' },
      { text: 'The interview fell through, and a chat on the platform led somewhere better.', fits: true, note: 'The plan got her as far as the platform.' },
    ],
    moment: 'The year has gone nothing like the plan, and looking back you’re not sure you mind.',
    yours: {
      ask: 'How tightly do you hold your plans?',
      options: [
        { text: 'Very tightly', reply: 'Pick one plan and write ‘unless’ after it. Finish the sentence, and see how it feels.' },
        { text: 'Too loosely to call them plans', reply: 'Choose one course for this month. Steps can only be directed once you’re walking.' },
        { text: 'It depends how scared I am', reply: 'Notice which plan you check most often. That may be the one to pray about.' },
      ],
    },
  },
  'prov-16-18': {
    why: {
      ask: 'How does pride lead to a fall, if nobody is out to punish you?',
      right: 'You stop checking, stop asking, and miss what would have warned you.',
      near: 'You become so busy that you have no time left to do things well.',
      wrong: ['Proud people take on easy jobs, so they never have to improve.', 'Other people wait for you to slip, and then push you over the edge.'],
      because: 'Smoke alarms are irritating right up to the night you need one. Pride takes the battery out, and for a long while nothing seems any different.',
    },
    weigh: {
      says: 'She failed, so she must have been proud.',
      best: 'Not every fall comes from pride. Use the verse to check your own footing.',
      others: ['Yes. If you trace it back, there’s always pride somewhere.', 'Then it’s safest never to feel pleased with anything you do, in case it’s pride.'],
      because: 'Pride leads to falls. That doesn’t mean falls prove pride. People stumble through illness, bad luck and other people’s mistakes.',
    },
    scenes: [
      { text: '‘I’ve done a hundred of these,’ he says, and doesn’t read the new instructions.', fits: true, note: 'The alarm is switched off. This time the instructions had changed.' },
      { text: 'The trainee asks, ‘Is that figure right?’ and the director laughs it off.', fits: true, note: 'The warning came, and it came from someone he had stopped hearing.' },
      { text: 'She is delighted with her results and thanks her teachers.', fits: false, note: 'Joy in good work isn’t arrogance. She still knows who helped.' },
    ],
    moment: 'You’ve done this so many times that you no longer check, and a junior has just queried it.',
  },
  'prov-16-24': {
    why: {
      ask: 'Why compare pleasant words to a honeycomb, of all things?',
      right: 'They are sweet, and they also put strength back into a tired person.',
      near: 'They are sweet, but you soon need more of them to feel the same.',
      wrong: ['They stick to people, who then feel that they owe you a favour.', 'They were rare, and only offered to important guests.'],
      because: 'In 1 Samuel an exhausted soldier tastes honey and his eyes brighten. That is the picture: something pleasant that turns out to be food.',
    },
    weigh: {
      says: 'I don’t do compliments. People should know when they’ve done well.',
      best: 'They often don’t. A true, specific word costs little and can do real good.',
      others: ['That’s fair. If you praise people too often, they stop trying and expect it every time.', 'Then praise everybody for everything, just to be safe.'],
      because: 'Honey is real food, and flattery is only sweetener. The word that restores somebody is usually true and usually particular: ‘You stayed calm, and it helped.’',
    },
    scenes: [
      { text: '‘The ward runs better when you’re on,’ says the consultant to the porter.', fits: true, note: 'It took five seconds, and he will still have it on Friday.' },
      { text: '‘Gorgeous, as always!’ she calls to everybody at the door.', fits: false, note: 'It’s pleasant, but there’s nothing in it to live on. The comb has honey in it.' },
      { text: '‘You’re the only one who understands me,’ he says, and then asks for a loan.', fits: false, note: 'Sweet words with a hook in them. Honeycomb does you good, whoever offered it.' },
    ],
    moment: 'The cleaner has quietly done a good job for months, and as far as you know nobody has said so.',
    yours: {
      ask: 'Who might be running low on this?',
      options: [
        { text: 'Someone I live with', reply: 'Say the thing you’ve stopped noticing. Make it particular: what they did, and what it changed.' },
        { text: 'Someone I work or study with', reply: 'Send two lines today about one thing they did well. No request attached.' },
        { text: 'Someone who serves me', reply: 'Learn their name, use it, and thank them for one specific thing.' },
      ],
    },
  },
  'prov-16-32': {
    why: {
      ask: 'Why rank ruling your spirit above taking a city?',
      right: 'Without it, every other strength you have serves your worst moment.',
      near: 'Cities were easy to take, so it wasn’t much of an achievement.',
      wrong: ['Strong people are never calm, and calm people are never strong.', 'Conquerors always lose whatever they have won in the end.'],
      because: 'A bigger engine makes good brakes matter more, not less. The more power someone has, the more harm one loose temper can do with it.',
    },
    weigh: {
      says: 'I never show I’m angry. I just keep it all inside.',
      best: 'Ruling anger isn’t burying it. It means choosing what to do with it.',
      others: ['Perfect. That’s what being slow to anger means.', 'It would be healthier to let it out, every time, at whoever made you feel that way.'],
      because: 'A ruler gives orders. You can say to anger: not now, not like that, but yes, this does need saying, and I’ll say it at three o’clock.',
    },
    scenes: [
      { text: 'The captain is fouled badly, breathes out, and walks away from it.', fits: true, note: 'Nobody will put it on a highlights reel. The proverb would.' },
      { text: 'He runs a company of four hundred and can’t get through dinner without shouting.', fits: true, note: 'He has taken the city and can’t rule the kitchen.' },
      { text: 'She feels nothing when she hears about the cruelty.', fits: false, note: 'That isn’t self-rule. Some things ought to make us angry.' },
    ],
    moment: 'You have the authority to flatten them with one sentence, and you can feel it coming.',
    yours: {
      ask: 'What does ruling your spirit look like on a bad day?',
      options: [
        { text: 'Leaving the room for a minute', reply: 'Say you’re coming back: ‘Give me five minutes.’ Then it is a pause and not a punishment.' },
        { text: 'Saying less than I want to', reply: 'Choose the one sentence that matters, and save the rest for paper.' },
        { text: 'Putting it right afterwards', reply: 'That counts too. ‘I shouldn’t have said it like that’ is the spirit being brought back in hand.' },
      ],
    },
  },
  'prov-17-15': {
    why: {
      ask: 'Letting the guilty off can feel generous. Why does the proverb call it just as bad?',
      right: 'It is still a false verdict, and the person who was wronged has to live with it.',
      near: 'Guilty people always go on to do something worse if nobody punishes them for it.',
      wrong: ['A judge who shows mercy is only hoping for something in return from the guilty.', 'Nobody has the right to make a judgement about anything another person does.'],
      because: 'Say ‘it wasn’t that bad’ and you have told two people something: the one who did it, and the one it was done to.',
    },
    weigh: {
      says: 'Forgive him. Just say it was fine.',
      best: 'I can forgive him without calling it fine. It wasn’t.',
      others: ['Yes. Forgiving means agreeing that it never mattered.', 'Then he can’t be forgiven until he has suffered for it.'],
      because: 'Forgiveness needs something to forgive. Calling harm acceptable skips the truth, and this proverb won’t let the truth be skipped in either direction.',
    },
    scenes: [
      { text: 'Everyone knows who did it, but he’s popular, so the report says ‘unclear’.', fits: true, note: 'A small acquittal, and everybody watching has learned something from it.' },
      { text: 'They blame the temp, because she has already left.', fits: true, note: 'The other false verdict. The proverb puts the two side by side.' },
      { text: 'She admits he was wrong and asks for a lighter penalty.', fits: false, note: 'That is mercy. The truth has been told first.' },
    ],
    moment: 'It would keep the peace to say that nobody was really to blame, and somebody was.',
    yours: {
      ask: 'Which false verdict is easier to slip into?',
      options: [
        { text: 'Excusing someone I like', reply: 'Try the swap test: what would you call it if a stranger had done the same?' },
        { text: 'Blaming someone I don’t', reply: 'Ask what you actually saw, and what you filled in. Say only the first part.' },
        { text: 'Staying vague to keep the peace', reply: 'You can be kind and clear: ‘I care about you, and that wasn’t right.’' },
      ],
    },
  },
  'prov-17-17': {
    why: {
      ask: 'Why is “at all times” the real test of a friend?',
      right: 'Anyone can enjoy you when you’re good company.',
      near: 'Real friends want to spend every day with you.',
      wrong: ['The longer you’ve known someone, the kinder they get.', 'Friends who disagree with you can’t love you as well.'],
      because: 'Parties tell you who likes parties. You learn something else in the week when you’re dull, sad and slow to reply, and someone still knocks.',
    },
    weigh: {
      says: 'A true friend puts up with anything.',
      best: 'Love can last and still step back from someone who is hurting you.',
      others: ['If you walk away when it gets hard, then you never really loved them at all.', 'No. The first time they let you down, you’re free to go.'],
      because: '“At all times” describes how steady the love is, not how much harm it has to take. You can wish someone well from a safe distance.',
    },
    scenes: [
      { text: 'Six months after the funeral, when the cards have stopped, she still rings on Sundays.', fits: true, note: 'It isn’t intense. It’s just still there.' },
      { text: 'They message all day long, and they met a fortnight ago.', fits: false, note: 'It may grow into this. But “at all times” can only be seen over time.' },
      { text: 'A stranger helps push the car off the road.', fits: false, note: 'That’s real kindness, but this verse is about love that has a history.' },
    ],
    moment: 'The crisis is old news to everyone else, and one person still asks how you are.',
    yours: {
      ask: 'Which friend might be in one of the less popular times?',
      options: [
        { text: 'Someone going through a long illness or loss', reply: 'Send a message that needs no answer. Put a reminder in your diary to do it again in a month.' },
        { text: 'Someone who has gone quiet', reply: '‘You crossed my mind’ is enough. You don’t need a reason, or to mention the silence.' },
        { text: 'Honestly, me', reply: 'Then let one person know. A friend for adversity can’t come if they haven’t heard about it.' },
      ],
    },
  },
  'prov-17-22': {
    why: {
      ask: 'Why call gladness medicine, and not just a treat?',
      right: 'It builds up the strength that harder times will draw on.',
      near: 'It can take the place of treatment if you laugh enough.',
      wrong: ['It takes your mind off work, which causes most illness.', 'Cheerful people are simply born with stronger bones.'],
      because: 'A walk with a friend rarely fixes anything. It is more like topping up a well: you find out what it was worth in the dry month.',
    },
    weigh: {
      says: 'He’s been low for weeks. Tell him a cheerful heart is good medicine.',
      best: 'Don’t hand him the verse. Go round, and help him find proper support.',
      others: ['Good idea. He has probably just forgotten to look on the bright side.', 'Leave him to it. People have to snap out of it by themselves.'],
      because: 'The proverb notices that a crushed spirit dries a person out. That is a reason to bring water, not to tell him he ought to be less thirsty.',
    },
    scenes: [
      { text: 'They laugh about the same old story, and she drives home lighter.', fits: true, note: 'Nothing has been solved, and something has been restored.' },
      { text: 'He stops taking his tablets, because joy is the best medicine.', fits: false, note: 'It’s a picture, not a prescription. Medicine is medicine.' },
      { text: 'After months of bad news at home, even his favourite music does nothing for him.', fits: true, note: 'The second half: a crushed spirit, drying out. It calls for care, not blame.' },
    ],
    moment: 'You’re worn out and nearly cancel, though an evening with old friends is what usually fills you up.',
  },
  'prov-17-28': {
    why: {
      ask: 'Why is even a fool thought wise when he says nothing?',
      right: 'Silence hides what talking would have given away.',
      near: 'Silence turns a foolish person into a wise one.',
      wrong: ['People in Proverbs are easily fooled by appearances.', 'Wise people never have anything they want to say.'],
      because: 'There is a joke in it, and a practical tip as well. The pause that hides what you don’t know also gives you time to find it out.',
    },
    weigh: {
      says: 'I saw what happened to her, but silence is wise, isn’t it?',
      best: 'Not here. Staying quiet about harm isn’t the wisdom this describes.',
      others: ['Yes. The less you say, the wiser everyone will think you are.', 'Say everything you think, always. Silence is cowardly.'],
      because: 'The proverb is about holding back a comment nobody needs. Proverbs also tells you to open your mouth for people who can’t speak for themselves.',
    },
    scenes: [
      { text: 'He has a strong opinion about a film he hasn’t seen, and keeps it to himself.', fits: true, note: 'He is counted wise tonight, and rightly so.' },
      { text: 'She doesn’t understand the form, and signs it without asking.', fits: false, note: 'Fear of looking foolish isn’t wisdom. This is a time to open your mouth.' },
      { text: 'He goes silent for three days, to make her feel guilty.', fits: false, note: 'That silence is saying plenty. The quiet in this proverb is restraint, not punishment.' },
    ],
    moment: 'There’s a pause in the conversation, and you have something clever to say that nobody needs.',
    yours: {
      ask: 'What fills your pauses?',
      options: [
        { text: 'Nerves', reply: 'Count three breaths before you speak. To everyone else it looks like thinking.' },
        { text: 'Wanting to sound clever', reply: 'Swap one comment for one question today. It will probably do more for you.' },
        { text: 'I’m quiet already', reply: 'Then check the other side: is there one thing people would be glad you’d said?' },
      ],
    },
  },
  'prov-18-9': {
    why: {
      ask: 'How can someone who just doesn’t bother be related to someone who destroys?',
      right: 'The person who relied on the work can’t tell the difference.',
      near: 'Both of them get a kind of enjoyment out of seeing something broken.',
      wrong: ['Slack workers nearly always turn to crime in the end.', 'Doing nothing takes as much effort as breaking things.'],
      because: 'A bolt left loose by a vandal and a bolt left loose by a bored mechanic come off at the same speed. The proverb calls the two brothers.',
    },
    weigh: {
      says: 'I’m exhausted and not doing my best work. This verse is about me.',
      best: 'Slack means choosing not to care. Tiredness and illness are something else.',
      others: ['It is, I’m afraid. Good workers find a way through, however tired or ill they feel.', 'It’s about sabotage, so nobody ordinary needs to worry.'],
      because: 'Proverbs treats sickness and grief as real weights. If you are running on empty, the careful thing may be to say so before something gets missed.',
    },
    scenes: [
      { text: 'He ticks all twelve boxes on the safety sheet from his chair.', fits: true, note: 'Nothing is broken yet, and nobody knows that it hasn’t been checked.' },
      { text: 'He takes twice as long as the others, because the wiring has to be right.', fits: false, note: 'Slow isn’t slack. It’s exactly the care that this proverb is asking for.' },
      { text: 'She hands it over unfinished, with a clear list of what is left.', fits: false, note: 'Unfinished isn’t slack. She has protected the person who comes next.' },
    ],
    moment: 'It would pass as it is, and the person who finds the problem won’t know that it was you.',
  },
  'prov-18-10': {
    why: {
      ask: 'A name can’t keep out an army. So how is Yahweh’s name a tower?',
      right: 'His name means who he is, so you are running to him.',
      near: 'Saying the name aloud has a power of its own.',
      wrong: ['Enemies respected the names of other people’s gods.', 'His name was carved above the gates of strong cities.'],
      because: 'When a child calls for a parent in the dark, the word itself does nothing. It works because of who it belongs to, and because they come.',
    },
    weigh: {
      says: 'If I trusted God properly, I wouldn’t feel afraid.',
      best: 'People run to a tower because they are afraid. It’s for frightened people.',
      others: ['Yes. Fear is a sign that you haven’t really gone inside.', 'There’s nothing to be afraid of. Bad things don’t happen to the righteous.'],
      because: 'The verse doesn’t say the enemy isn’t real. It says where to run. The running is the trust, even with your heart pounding.',
    },
    scenes: [
      { text: 'In the hospital corridor he says one line of a prayer, over and over.', fits: true, note: 'He is running to the tower, in the only words he has.' },
      { text: 'She repeats God’s name before the lottery draw, for luck.', fits: false, note: 'That treats the name as a charm. The verse is about refuge.' },
      { text: 'Panicking before the hearing, he thinks through what he knows God is like.', fits: true, note: 'Remembering who God is: that is what “name” means here.' },
    ],
    moment: 'Fear arrives at three in the morning, and you need somewhere to go with it.',
    yours: {
      ask: 'When fear comes, where do you usually run first?',
      options: [
        { text: 'To my phone', reply: 'Keep one short line of prayer ready, and let it come before the search box.' },
        { text: 'Into my own head', reply: 'Say it out loud, even in a whisper. A spoken fear is smaller than one going round and round.' },
        { text: 'To someone I trust', reply: 'That is a good place to go. You could ask them to pray with you, or do it on the way there.' },
      ],
    },
  },
  'prov-18-13': {
    why: {
      ask: 'What goes wrong when you answer before you have heard?',
      right: 'You reply to what you assumed, not to what they meant.',
      near: 'You use up the time they needed to finish speaking.',
      wrong: ['You appear too keen, and people respect you less for it.', 'You forget your own point while they are still talking.'],
      because: 'The shame in the verse comes later, at the moment they say ‘that isn’t what I was asking’, and you realise you’ve just solved a problem nobody has.',
    },
    weigh: {
      says: 'I knew what she was going to say, so I saved us both some time.',
      best: 'You might have known. But she still hasn’t been heard.',
      others: ['Efficient. People do take far too long to get to the point.', 'Never reply at all, then. Just nod until they have gone.'],
      because: 'Being right about the ending isn’t the same as listening to it. Sometimes the last sentence, the one you cut off, was the real one.',
    },
    scenes: [
      { text: '‘I’m thinking of leaving…’ ‘You can’t, it’s a terrible market!’ She meant the choir.', fits: true, note: 'A confident answer to a different question.' },
      { text: '‘Have I got this right?’ he asks, and says it back to her before he replies.', fits: true, note: 'He hears first and answers second. It took him ten seconds.' },
      { text: 'She stops him mid-sentence, because he’s being cruel to a child.', fits: false, note: 'Interrupting to stop harm isn’t the folly this verse means.' },
    ],
    moment: 'They’re halfway through the sentence, and your solution is already on its way out.',
  },
  'prov-18-17': {
    why: {
      ask: 'Why does the first person to tell the story usually sound right?',
      right: 'There is nothing yet to set it against.',
      near: 'Innocent people are quicker to speak up.',
      wrong: ['People who go first have prepared their lies.', 'We always side with whoever is more upset.'],
      because: 'One account fills the whole frame, so it looks like the picture. The second one doesn’t have to be true to be useful. It shows you where the edges were.',
    },
    weigh: {
      says: 'She says he abused her. Best stay neutral until we’ve heard his side.',
      best: 'Take it seriously, keep her safe, and let trained people establish the facts.',
      others: ['Yes. Bring them together, so that he can question her himself.', 'There’s no need to look into it. The first story is always the true one.'],
      because: 'Listening carefully is meant to protect people, not to put off helping them. Fairness and safety can both start today.',
    },
    scenes: [
      { text: 'He’s furious with the neighbour, until she shows him the date on the letter.', fits: true, note: 'One cross-examination, and the case looks different.' },
      { text: 'She reads the headline, then looks for how the other side tells it.', fits: true, note: 'She invites the second witness before she decides.' },
      { text: 'Two friends can’t agree on which film was better.', fits: false, note: 'That’s taste. The proverb is about working out what really happened.' },
    ],
    moment: 'It’s a gripping story, told by someone you like, and you’ve already picked a side.',
    yours: {
      ask: 'Where is the first story most likely to win you over?',
      options: [
        { text: 'When it’s told by someone I love', reply: 'You can support them and stay curious: ‘That sounds awful. What do you think they’d say?’' },
        { text: 'When it’s in the news', reply: 'Before you share it, find one account from the other side. Thirty seconds is often enough.' },
        { text: 'When it’s my own story', reply: 'Tell it once from their point of view, as fairly as you can. See what you left out.' },
      ],
    },
  },
  'prov-18-21': {
    why: {
      ask: 'How do people end up eating the “fruit” of their own words?',
      right: 'They have to live among the trust or the hurt their words have grown.',
      near: 'What they say aloud tends to come true, whether they mean it or not.',
      wrong: ['Someone always writes it down and uses it against them later on.', 'They are made to apologise for every careless thing they have said.'],
      because: 'Nobody tastes it on the day. Then a year of sarcasm has gone by, and you wonder why people stop talking when you come in.',
    },
    weigh: {
      says: 'I said something awful would happen, and it did. My words caused it.',
      best: 'They didn’t. Words shape people and trust. They don’t cast spells.',
      others: ['Be careful, then. Whatever you say out loud comes true.', 'It was a coincidence. Words are only air, and they can’t do anybody any harm at all.'],
      because: 'The power here is the ordinary kind, and it is strong enough. A sentence can stay with somebody for thirty years without any magic in it.',
    },
    scenes: [
      { text: '‘You’ve a good eye,’ a teacher once said. Twenty years on, she is an architect.', fits: true, note: 'It was a small remark, and it turned out to be a seed.' },
      { text: 'He loves passing on a rumour. Lately nobody tells him anything.', fits: true, note: 'This is the harvest, and he planted it himself.' },
      { text: 'She says ‘I will be rich’ into the mirror every morning.', fits: false, note: 'The verse isn’t about making things happen by saying them.' },
    ],
    moment: 'You have a juicy piece of news about someone, and an audience that’s all ears.',
  },
  'prov-18-24': {
    why: {
      ask: 'How could someone with many companions still come to ruin?',
      right: 'None of the ties is strong enough to bear any weight.',
      near: 'Having too many friends leaves no time to work.',
      wrong: ['Popular people make more enemies than friends.', 'Companions only want whatever they can borrow.'],
      because: 'A net made of hundreds of threads can still have nothing in it to hold you. When you fall, what matters is whether one of them is a rope.',
    },
    weigh: {
      says: 'I’ve only got one or two real friends. There must be something wrong.',
      best: 'The proverb would call you well off. One who stays outweighs a crowd.',
      others: ['Yes, you should be meeting many more people than that.', 'Good. Two people is plenty, and there’s no need to go to the trouble of meeting any more.'],
      because: 'It doesn’t scorn a wide circle. It says not to mistake it for depth, and it sets one faithful friend above the whole contact list.',
    },
    scenes: [
      { text: 'Three hundred people wished him a happy birthday. He has nobody to put on the form.', fits: true, note: 'Many companions, and nobody close enough to lean on.' },
      { text: 'When the business collapsed, Sam drove four hours and slept on the sofa.', fits: true, note: 'Closer than a brother.' },
      { text: 'Two sisters see each other every single week.', fits: false, note: 'That’s lovely, but the verse is about a friend whose loyalty goes beyond family.' },
    ],
    moment: 'The contact list is long, and you’re wondering who would actually come at two in the morning.',
    yours: {
      ask: 'What would deepen one friendship?',
      options: [
        { text: 'Telling them something real', reply: 'Go first. One honest answer to ‘how are you?’ gives them leave to do the same.' },
        { text: 'Being the one who turns up', reply: 'Find out one hard date in their next month, and be there or ring.' },
        { text: 'Time without a reason', reply: 'Suggest something dull: a walk, a trip to the tip. Closeness often grows sideways.' },
      ],
    },
  },
  'prov-19-2': {
    why: {
      ask: 'Why is zeal without knowledge a problem, if the energy is good?',
      right: 'It takes you quickly in a direction that nobody has checked.',
      near: 'It always runs out before the job has been finished.',
      wrong: ['Enthusiastic people are usually a little less clever than the calm ones are.', 'It makes other people feel lazy, so they stop helping.'],
      because: 'Excitement also turns down the volume on doubt. The person who is most fired up is often the last to hear ‘have we asked them if they want it?’',
    },
    weigh: {
      says: 'We don’t know enough yet. Let’s wait until we’re sure.',
      best: 'Learn what you need, then go. Waiting for certainty can miss the way too.',
      others: ['Yes. A wise person never moves until every question is answered.', 'No. Start today and find out as we go. The excitement will carry us.'],
      because: 'The verse is against feet that won’t stop to look. It isn’t against feet. The question is what you would need to know to take the next step well.',
    },
    scenes: [
      { text: 'He buys all the kit on Saturday and finds out on Monday that he’s allergic to bees.', fits: true, note: 'Plenty of zeal, with the knowledge arriving two days late.' },
      { text: 'They ship out winter coats, and the village needed wells.', fits: true, note: 'It was generous, it was quick, and it missed the way.' },
      { text: 'She hears the smoke alarm and gets everyone out at once.', fits: false, note: 'Some moments need speed, and she knew exactly what she was doing.' },
    ],
    moment: 'Everyone is fired up to start tomorrow, and nobody has asked the people it’s meant to help.',
  },
  'prov-19-11': {
    why: {
      ask: 'What does good sense have to do with being slow to anger?',
      right: 'It lets you see how small most slights really are.',
      near: 'It teaches you to hide your anger from other people.',
      wrong: ['Sensible people are not interested in what others do.', 'It helps you to remember the insult until later on.'],
      because: 'Held right up to your eye, a coin can cover the sun. Good sense is moving it back to arm’s length, where you can see that it is a coin.',
    },
    weigh: {
      says: 'He belittles me every day. The Bible says it’s my glory to overlook it.',
      best: 'This is for slights you can carry. A pattern of harm needs naming.',
      others: ['It does say that. Each time you let it go, you become a little more like Christ.', 'Never let anything go. That’s how people learn to respect you.'],
      because: 'Overlooking is something you give freely about something small. When it’s demanded of you every day, it has turned into something else.',
    },
    scenes: [
      { text: 'Her name is spelled wrong on the card. She smiles and puts it on the shelf.', fits: true, note: 'She saw it at its real size.' },
      { text: 'He says it’s fine, and brings it up again at Christmas.', fits: false, note: 'That was stored, not overlooked.' },
      { text: 'A friend forgets his birthday. He thinks of the month she has had, and rings her.', fits: true, note: 'Good sense supplied the context, and it became him well.' },
    ],
    moment: 'It was a thoughtless reply, it stung a little, and by next week it won’t matter.',
  },
  'prov-19-17': {
    why: {
      ask: 'Why describe kindness to the poor as a loan to God?',
      right: 'He takes their debt as his own, so they owe you nothing.',
      near: 'He keeps the account, so you know how much is coming back.',
      wrong: ['He wants to find out who can afford to be generous.', 'Loans were thought to be more respectable than gifts.'],
      because: 'It changes the whole meeting. You can’t look down on someone whose debts are being covered by God, and they don’t have to feel in your debt.',
    },
    weigh: {
      says: 'I helped him, and he never even said thank you.',
      best: 'He wasn’t the one who owed you. The verse says God took that on.',
      others: ['Then I wouldn’t help him again. People who aren’t grateful don’t deserve it.', 'Remind him. People ought to know who their friends are.'],
      because: 'If it was a loan to God, the poor man’s thanks were never the repayment. That frees you from waiting for it, and frees him from performing it.',
    },
    scenes: [
      { text: 'She settles a family’s school dinner debt and asks the office not to say who.', fits: true, note: 'They will never know, and they don’t have to.' },
      { text: 'He gives because a speaker promised that God would double it by spring.', fits: false, note: 'He’s looking at the return. The kindness in the verse looks at the person.' },
      { text: 'He films himself handing out sandwiches.', fits: false, note: 'He has already collected his payment, and the men in the film have paid it.' },
    ],
    moment: 'You could help someone who will never be able to do anything for you in return.',
    yours: {
      ask: 'What would make giving feel more like this?',
      options: [
        { text: 'Doing it quietly', reply: 'Choose one thing this month that you’ll never mention to anybody, including the person closest to you.' },
        { text: 'Seeing the person', reply: 'Ask before you give: ‘What would help?’ It treats them as someone who knows their own life.' },
        { text: 'Letting go of the thanks', reply: 'Decide beforehand that it’s finished the moment it leaves your hands. Then notice how it feels.' },
      ],
    },
  },
};
