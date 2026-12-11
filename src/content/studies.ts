import type { ProverbStudy } from '../domain/types';

/**
 * Curated Wize studies.
 *
 * - Scripture text is NOT stored here; it is looked up from the selected
 *   translation by chapter and verse (see `library.ts`), so the wording always
 *   comes verbatim from the source translation.
 * - `meaning`, `practice`, `prompts` and `context` are original Wize writing.
 *   They are interpretation, not Scripture, and are labelled as such in the UI.
 * - `gist`, `keyword` and `misreading` feed lesson exercises. Rules for writing them are on
 *   `ProverbStudy` in `domain/types.ts`; `exerciseContent.test.ts` checks them.
 * - IDs are permanent. Journal entries reference them, so never rename or reuse one.
 * - Order matters for daily selection: append new studies to the END of the list.
 */
export const STUDIES: ProverbStudy[] = [
  {
    id: 'prov-3-5-6',
    book: 'Proverbs',
    chapter: 3,
    verseStart: 5,
    verseEnd: 6,
    gist: 'Rely on God with your whole heart instead of treating your own view as final.',
    keyword: { word: 'Trust', distractors: ['Doubt', 'Hide', 'Despair'] },
    topics: ['faith', 'decisions', 'humility'],
    meaning:
      'Leaning means resting your full weight on something. The proverb asks you to rest that weight on God rather than on your own read of a situation: you still use your mind, but it is not what holds you up. "In all your ways acknowledge him" brings every area of life under God\'s direction, not only the religious parts. Paths made "straight" describe a life that holds together and keeps moving forward instead of looping back on itself.',
    practice:
      'Choose one part of today you usually run on your own judgement alone, such as money, work or a hard relationship. Name what you are assuming there, then bring it to God in a short, honest prayer.',
    prompts: {
      understand: 'Why might the proverb set "all your heart" against "your own understanding"? What is the difference between using your mind and leaning on it?',
      reflect: 'Where are you currently relying most on your own reading of a situation — a relationship, a career move, a worry?',
      act: 'Which decision ahead are you treating as settled by your own reading alone, and when will you bring it to God before you act?',
    },
    context:
      '"Yahweh" is the personal name of God in the Hebrew Bible. Many English translations render it "the LORD" in small capitals.',
    judgement:
      'Not leaning on your own understanding does not mean turning down medical advice, expert help or good counsel; Proverbs praises seeking advice (15:22). Nor do straight paths mean that plans always work out. They describe a life God keeps on course, including over hard ground.',
    misreading: 'Trusting God fully means you should turn down medical advice and expert help.',
  },
  {
    id: 'prov-1-7',
    book: 'Proverbs',
    chapter: 1,
    verseStart: 7,
    gist: 'Reverence for God is where real knowledge starts; fools refuse to be taught.',
    keyword: { word: 'beginning', distractors: ['ruin', 'enemy', 'opposite'] },
    topics: ['wisdom', 'faith', 'humility'],
    meaning:
      '"The fear of Yahweh" is reverence, not terror: the settled recognition that God is God and you are not. That is why it comes first. If you are not the final authority on how life works, you can still be taught, and knowledge has somewhere to start. The fool in the second half lacks willingness rather than intelligence, having already decided they know enough.',
    practice:
      'Read a few verses of Proverbs today and pick out the instruction you would most rather not hear. Then ask God, in your own words, to make you willing to learn from it.',
    prompts: {
      understand: 'Why would reverence be the starting point for knowledge rather than intelligence or experience?',
      reflect: 'In what area of your life have you quietly stopped being willing to learn?',
      act: 'In the area where you most consider yourself an expert, whom will you let teach you something this month?',
    },
    context:
      'Proverbs 1:7 works as a motto for the book. A close echo, "The fear of Yahweh is the beginning of wisdom" (9:10), closes the opening poems of chapters 1–9, and the book’s final poem returns to the fear of Yahweh (31:30).',
  },
  {
    id: 'prov-4-23',
    book: 'Proverbs',
    chapter: 4,
    verseStart: 23,
    gist: 'Guard your inner life with care, because everything you do flows from it.',
    keyword: { word: 'heart', distractors: ['money', 'name', 'plans'] },
    topics: ['wisdom', 'emotions', 'discipline'],
    meaning:
      'In Hebrew thought the "heart" is not just feelings; it is the control centre of a person — thoughts, desires, choices and loyalties. The proverb says to guard it carefully, because everything else in your life flows out of it, like water from a spring. If the source is polluted, everything downstream is affected. What you repeatedly let into your attention slowly shapes who you become.',
    practice:
      'Notice the first three things you give your attention to tomorrow morning. If one of them reliably leaves you anxious, envious or numb, replace it with something that steadies you.',
    prompts: {
      understand: 'Why does the proverb describe the heart as a "wellspring" rather than, say, a container?',
      reflect: 'What is flowing into your heart most often at the moment — through your phone, conversations, or habits of thought?',
      act: 'Of the things flowing into your heart most often, which one will you limit, and starting when?',
    },
  },
  {
    id: 'prov-15-1',
    book: 'Proverbs',
    chapter: 15,
    verseStart: 1,
    gist: 'A calm, soft reply cools anger, while a sharp one inflames it.',
    keyword: { word: 'gentle', distractors: ['clever', 'quick', 'loud'] },
    topics: ['speech', 'relationships', 'emotions'],
    meaning:
      'How you respond often decides where a conflict goes next. A calm, gentle reply can take the heat out of someone\'s anger, while a sharp word adds fuel. Gentle does not mean weak or dishonest; you can say something hard in a soft way. Think of a complaint at a shop counter: a reply that is calm and specific often cools things down, while one that answers in kind tends to keep the row going.',
    practice:
      'The next time someone speaks to you with irritation today, lower your voice and slow down your reply on purpose, even if what you need to say is firm.',
    prompts: {
      understand: 'Why does a gentle answer have power over anger, rather than appearing to lose the argument?',
      reflect: 'Think of a recent conflict. Which of your words turned it down or stirred it up, and what made you choose them?',
      act: 'Is there a conversation you need to have where you could plan a gentle opening line?',
    },
    judgement:
      'A gentle answer often calms things, but not always, and it is not your job to absorb someone\'s anger. If someone is abusive or threatening, getting to safety comes before finding the right words.',
    misreading: 'You should keep absorbing an angry person\'s rage, because a gentle enough reply will always calm them.',
  },
  {
    id: 'prov-27-17',
    book: 'Proverbs',
    chapter: 27,
    verseStart: 17,
    gist: 'People make each other better through honest contact and challenge.',
    keyword: { word: 'friend', distractors: ['enemy', 'flatterer', 'servant'] },
    topics: ['relationships', 'wisdom'],
    meaning:
      'Just as one iron blade can be used to sharpen another, people sharpen each other. The image involves friction: sharpening only happens through contact, honest disagreement and challenge. The WEB\'s "countenance" literally means "face" — the whole person is shaped by the friendship. Friends who only ever agree with you can be pleasant but leave you dull; the ones who push back make you better.',
    practice:
      'Ask a friend who tends to challenge you, or anyone you trust, for an honest opinion on something you are thinking through, especially the part you would rather not hear.',
    prompts: {
      understand: 'What does the image of iron on iron suggest about the role of friction in good friendships?',
      reflect: 'Who in your life sharpens you? Who do you avoid because they might?',
      act: 'How could you be a sharpening presence for someone else, honestly and kindly, this week?',
    },
  },
  {
    id: 'prov-16-18',
    book: 'Proverbs',
    chapter: 16,
    verseStart: 18,
    gist: 'Arrogance tends to come right before a collapse.',
    keyword: { word: 'Pride', distractors: ['Patience', 'Kindness', 'Honesty'] },
    topics: ['humility', 'wisdom'],
    meaning:
      'Arrogance switches off the alarms. Once we are sure of ourselves, we stop listening, stop checking our work and take risks we would once have questioned. The fall is not always a dramatic punishment; often it follows from blind spots that pride would not look at. It tends to be the expert who no longer reads the small print, or the leader who waves away a junior’s question, who misses what was coming.',
    practice:
      'Pick the area where you feel most sure of yourself right now, the work you no longer double-check. Today, check one thing there as carefully as a beginner would.',
    prompts: {
      understand: 'Why does pride make a fall more likely, not just more embarrassing?',
      reflect: 'Where might confidence have quietly turned into a refusal to be questioned in your life?',
      act: 'What would warn you that your confidence had stopped listening, and who would you trust to tell you?',
    },
  },
  {
    id: 'prov-18-21',
    book: 'Proverbs',
    chapter: 18,
    verseStart: 21,
    gist: 'Words can build up or destroy, and what you say comes back to you.',
    keyword: { word: 'tongue', distractors: ['sword', 'stars', 'crowd'] },
    topics: ['speech'],
    meaning:
      'Speech works like planting. Each remark is small, but over months a habit of words grows a harvest you then have to live among: encouragement grows trust, while sarcasm or gossip grows wariness and hurt. The second line is read in two ways. Those who love the tongue may be people who give it free rein, or anyone fond of using it, for good or ill. Either way, they eat what it has grown.',
    practice:
      'Pick one person you speak to most days and look back over the past month. What have your usual words to them been growing: trust, ease or wariness? Write the answer down.',
    prompts: {
      understand: 'What does it mean to "eat its fruit" when the fruit is your own words, and why might it take time to ripen?',
      reflect: 'Whose words to you, said over years, have grown something in you, for good or ill?',
      act: 'Which phrase you use often would you least want to be living with a year from now, and what will you say in its place?',
    },
    judgement:
      'The power here is the effect words have on people, relationships and the speaker\'s own life. It is not a power to make events happen by declaring them: saying good things aloud will not bring them about, and a careless word is not a curse.',
    misreading:
      'Saying something positive out loud makes it come true, and a careless negative word can bring disaster.',
  },
  {
    id: 'prov-6-6-8',
    book: 'Proverbs',
    chapter: 6,
    verseStart: 6,
    verseEnd: 8,
    gist: 'Learn from a tiny creature: work steadily and prepare ahead without being told.',
    keyword: { word: 'ant', distractors: ['lion', 'eagle', 'fox'] },
    topics: ['work', 'discipline'],
    meaning:
      'The "sluggard" is someone habitually lazy. Instead of a lecture, the proverb points to an ant. Ants have no manager standing over them, yet they work steadily and prepare in summer for the winter ahead. The lesson is self-motivation and foresight: doing what needs to be done before it becomes urgent, without needing someone to make you.',
    practice:
      'Pick one task you have been putting off because no one is checking on it, and do the first fifteen minutes of it today.',
    prompts: {
      understand: 'What specifically does the ant model that the "sluggard" lacks?',
      reflect: 'Where do you only act when someone else is watching or a deadline is looming?',
      act: 'What is one "summer" preparation you could make now for a future season?',
    },
    context:
      'Verses 6–8 are a short wisdom poem built on observing nature, a common technique in Proverbs and in ancient Near Eastern wisdom writing.',
    judgement:
      'The ant is a picture of foresight, not a command never to rest. Tiredness, illness and hard seasons are not laziness. The "sluggard" is someone who could act and keeps choosing not to, and the remedy the proverb offers is small, steady preparation.',
    misreading: 'Resting when you are tired, ill or going through a hard season is a form of laziness.',
  },
  {
    id: 'prov-10-4',
    book: 'Proverbs',
    chapter: 10,
    verseStart: 4,
    gist: 'Careless work tends towards poverty; steady effort tends to build wealth.',
    keyword: { word: 'diligent', distractors: ['idle', 'careless', 'greedy'] },
    topics: ['work', 'money', 'discipline'],
    meaning:
      'The proverb pictures two hands. A lazy hand stays loose: it touches the job without closing on it, so the work often has to be done again. A diligent hand grips and finishes. Over months the difference adds up: a repair holds or fails, a customer returns or drifts away. Want tends to arrive not in one disaster but through work done just well enough to pass.',
    practice:
      'Choose one routine job you usually do on autopilot, such as the washing-up or a reply you tend to skim, and today do it properly from start to finish.',
    prompts: {
      understand: 'If someone works hard and still struggles, what does that tell you about what this proverb can and cannot claim?',
      reflect: 'Where in your work or responsibilities is your hand currently "lazy"?',
      act: 'What would diligence look like in one small, unglamorous task this week?',
    },
    context:
      'Proverbs typically states general truths. Elsewhere the book recognises that poverty can result from injustice rather than laziness (13:23), and that a little gained honestly is better than great wealth gained unjustly (16:8).',
    judgement:
      'Read this as a mirror for your own effort, not a verdict on other people\'s poverty. Many people who are struggling work very hard. Using the proverb to explain away someone else\'s hardship turns a call to diligence into an excuse not to care.',
    misreading: 'If someone is poor, it proves they have not worked hard enough.',
  },
  {
    id: 'prov-10-9',
    book: 'Proverbs',
    chapter: 10,
    verseStart: 9,
    gist: 'A life of integrity is secure, while crooked ways are found out in time.',
    keyword: { word: 'blamelessly', distractors: ['carelessly', 'secretly', 'proudly'] },
    topics: ['integrity'],
    meaning:
      'A person of integrity can walk with a steady step, because there is no story to keep straight: what they said yesterday still matches what happened. Someone taking crooked shortcuts has to remember which version they told to whom, and every innocent question becomes a risk. The proverb warns that such ways come to light, and in time they often do, sometimes through the strain of keeping track. Honesty is lighter to carry.',
    practice:
      'If there is a small dishonesty you are maintaining — an inflated claim, a hidden expense, an excuse — correct it today.',
    prompts: {
      understand: 'Why does the proverb connect integrity with walking "surely" or securely?',
      reflect: 'Think of a time you had to remember which version of a story you had told. What did keeping track cost you?',
      act: 'Next time you are tempted to shade the truth, what plain sentence will you say instead, so there is nothing to keep track of?',
    },
  },
  {
    id: 'prov-11-2',
    book: 'Proverbs',
    chapter: 11,
    verseStart: 2,
    gist: 'Pride leads to disgrace, but humility is the way to wisdom.',
    keyword: { word: 'shame', distractors: ['honour', 'wealth', 'peace'] },
    topics: ['humility', 'wisdom'],
    meaning:
      'Pride and shame travel together: the person who inflates themselves is setting up their own embarrassment. Humility, on the other hand, keeps company with wisdom. Humble people ask questions, admit what they do not know and learn from others, so they end up wiser. It is the colleague who says "I\'m not sure, let me check" who rarely ends up publicly wrong.',
    practice:
      'In a conversation today, say "I don\'t know" or "I was wrong" when it is true, instead of bluffing.',
    prompts: {
      understand: 'How does humility lead to wisdom in practical terms?',
      reflect: 'Where are you most reluctant to say ‘I don’t know’, and what do you fear would happen if you did?',
      act: 'Where could you choose to ask a question rather than pretend to know the answer?',
    },
  },
  {
    id: 'prov-12-1',
    book: 'Proverbs',
    chapter: 12,
    verseStart: 1,
    gist: 'To grow, you must welcome being told you\'re wrong; hating it stops you learning.',
    keyword: { word: 'correction', distractors: ['praise', 'comfort', 'flattery'] },
    topics: ['discipline', 'wisdom', 'humility'],
    meaning:
      'Correction and knowledge come as a pair: you rarely gain the second without putting up with the first. The proverb’s word for the person who hates reproof is blunt; it can mean brutish, like an animal that cannot be taught. Loving correction does not mean believing every criticism. It means being willing to hear it and weigh it, because the part that stings is often the part you could not see for yourself.',
    practice:
      'The next time someone corrects you today, thank them before you explain or defend anything.',
    prompts: {
      understand: 'Why does the proverb link loving correction with loving knowledge?',
      reflect: 'How do you usually react when you are corrected? What happens inside you?',
      act: 'Who could you invite to give you honest correction in one area of your life?',
    },
  },
  {
    id: 'prov-12-15',
    book: 'Proverbs',
    chapter: 12,
    verseStart: 15,
    gist: 'Fools are sure their own way is right; the wise listen to advice.',
    keyword: { word: 'counsel', distractors: ['gossip', 'flattery', 'praise'] },
    topics: ['decisions', 'humility', 'wisdom'],
    meaning:
      'Everyone feels right from the inside. That is the trap the proverb names: the fool’s way looks right to the fool, and from there no other view seems necessary. What separates the fool from the wise is not cleverness but openness. Someone standing elsewhere can see what you cannot see from where you stand, which is why the wise person listens to counsel even when sure.',
    practice:
      'Take a view you hold firmly today and ask someone to make the best case against it. Hear them out fully before you reply.',
    prompts: {
      understand: 'Why is "right in his own eyes" such a dangerous position to be in?',
      reflect: 'What decision are you making right now without asking anyone else?',
      act: 'Whose counsel do you tend to avoid, and what question could you put to them the next time you speak?',
    },
  },
  {
    id: 'prov-12-18',
    book: 'Proverbs',
    chapter: 12,
    verseStart: 18,
    gist: 'Rash words cut like a blade, but thoughtful words can mend what was hurt.',
    keyword: { word: 'heals', distractors: ['wounds', 'boasts', 'flatters'] },
    topics: ['speech', 'relationships'],
    meaning:
      'Careless words can wound like a sword, especially when they come out fast, in frustration or as a \'joke\'. Rash words are spoken before their effect has been weighed, and they often land where the other person is most exposed. Yet the same tongue can do the healing. A plain apology, or naming what you got wrong without excuses, is the tongue of the wise at work.',
    practice:
      'If you have recently said something that hurt someone, go back today and acknowledge it plainly, without excuses.',
    prompts: {
      understand: 'What makes rash speech so damaging, even when it is not intended to hurt?',
      reflect: 'Think of a time you said something sharp more quickly than you meant to. What was going on just before?',
      act: 'What is one healing word you could say to someone this week?',
    },
  },
  {
    id: 'prov-12-25',
    book: 'Proverbs',
    chapter: 12,
    verseStart: 25,
    gist: 'Worry weighs a person down, and a word of encouragement can lift that weight.',
    keyword: { word: 'kind', distractors: ['harsh', 'clever', 'loud'] },
    topics: ['emotions', 'speech', 'relationships'],
    meaning:
      'Anxiety is heavy — it weighs a person down from the inside. The proverb does not dismiss worry or tell people to simply stop feeling it. Instead, it observes that a kind word can lift that weight. Encouragement is not a small thing. A simple message saying "I\'m thinking of you" can genuinely lighten someone\'s day.',
    practice:
      'Think of someone carrying a heavy load at the moment and send them a short, kind message today.',
    prompts: {
      understand: 'What does this proverb suggest about the relationship between our inner lives and other people\'s words?',
      reflect: 'What anxiety is weighing on your heart right now? Who could you share it with?',
      act: 'Who around you might need a "good word" this week?',
    },
    judgement:
      'A kind word can lighten a heavy heart, but it is not a cure, and quick reassurance can feel like being brushed off. Sometimes the kind word is simply listening. If worry is constant or overwhelming, for you or for someone else, it can help to talk to someone you trust, or to a doctor.',
    misreading: 'A quick word of reassurance is all anyone needs to get over constant, overwhelming worry.',
  },
  {
    id: 'prov-13-20',
    book: 'Proverbs',
    chapter: 13,
    verseStart: 20,
    gist: 'You become like the people you spend your time with.',
    keyword: { word: 'companion', distractors: ['rival', 'judge', 'ruler'] },
    topics: ['relationships', 'wisdom', 'decisions'],
    meaning:
      'The verb is "walks": influence comes through shared time and direction, not mere acquaintance. Spend your days with wise people and you pick up their sense of what is normal, such as how they spend, talk about others and handle setbacks. Keep company with fools and you share in the damage. This is not about snobbery or abandoning people who struggle; it is a realistic observation that we are shaped by the people we let closest.',
    practice:
      'Look at who you spend the most time with this week, and deliberately arrange a conversation with someone whose wisdom you admire.',
    prompts: {
      understand: 'Why might the proverb emphasise "walking with" people rather than simply knowing them?',
      reflect: 'Whose influence is shaping you most right now, for better or worse?',
      act: 'Which regular habit, such as a weekly call or a shared walk, would put you in wise company often rather than once?',
    },
  },
  {
    id: 'prov-14-29',
    book: 'Proverbs',
    chapter: 14,
    verseStart: 29,
    gist: 'Taking time before acting on anger shows understanding; a short fuse shows folly.',
    keyword: { word: 'slow', distractors: ['eager', 'prone', 'swift'] },
    topics: ['emotions', 'wisdom'],
    meaning:
      'Anger moves fastest when we know least. The slow person leaves room to understand: what actually happened, what the other person meant, what pressure they were under and what in you has been touched. That understanding often changes what you are angry about, or whether you are angry at all. A quick temper skips all of it, and puts its folly on show for everyone to see.',
    practice:
      'When irritation rises today, name to yourself one thing you might not know about why the other person acted as they did. Then ask whether you are still angry, and at what.',
    prompts: {
      understand: 'What kind of "understanding" makes someone slow to anger?',
      reflect: 'What situations most often trigger a quick temper in you?',
      act: 'Whose recent behaviour angered you before you knew the full story, and what could you find out before deciding how you feel?',
    },
  },
  {
    id: 'prov-14-30',
    book: 'Proverbs',
    chapter: 14,
    verseStart: 30,
    gist: 'Inner calm gives life, while resenting what others have eats you up inside.',
    keyword: { word: 'envy', distractors: ['laughter', 'kindness', 'patience'] },
    topics: ['emotions'],
    meaning:
      'A peaceful heart brings life to the whole person, but envy eats away at you from the inside, like decay in the bones. Envy promises that getting what someone else has will make you happy, but it mostly makes you miserable while you wait. The proverb treats inner peace and physical wellbeing as connected — what goes on inside affects everything.',
    practice:
      'When envy flares today, name exactly what the other person has that you want. Then ask whether you would take the whole of their life to get it.',
    prompts: {
      understand: 'Why is envy described as rotting the bones — something deep and hidden?',
      reflect: 'Who or what do you find yourself envying at the moment?',
      act: 'What practice could cultivate a "heart at peace" in you this week?',
    },
    judgement:
      'This is a picture, not a medical claim. Illness is not a sign of an envious heart, and peace of mind does not guarantee good health. Feeling a flash of envy is not failure either. The proverb warns against letting envy settle in and feed.',
    misreading: 'If someone falls ill, it is a sign that envy has taken hold of their heart.',
  },
  {
    id: 'prov-15-22',
    book: 'Proverbs',
    chapter: 15,
    verseStart: 22,
    gist: 'Plans made alone often fail; plans tested by good advisers tend to stand.',
    keyword: { word: 'established', distractors: ['forgotten', 'delayed', 'divided'] },
    topics: ['decisions', 'wisdom', 'work'],
    meaning:
      'One person planning alone sees from one angle. A friend who has moved house spots the cost you forgot; someone who knows your work sees a clash with what you have already promised; someone else asks what happens if it goes wrong. Each adviser catches a different risk, which is why the proverb speaks of many. Big decisions, such as a move, a job or a large purchase, are where those extra angles matter most.',
    practice:
      'Take one plan you are working on and ask two different people for their honest input before acting on it.',
    prompts: {
      understand: 'When might gathering more advice make a decision worse rather than better?',
      reflect: 'What plan are you currently making mostly on your own?',
      act: 'Who sees things differently from you, and which part of your plan would you most want them to challenge?',
    },
    judgement:
      'More voices are not always better. Advisers who share your blind spots add numbers, not counsel. Look for people who know the matter and will tell you the truth, and remember that taking advice is different from handing over the decision.',
    misreading: 'Sheer numbers make a plan succeed, even if none of your advisers knows the matter.',
  },
  {
    id: 'prov-16-3',
    book: 'Proverbs',
    chapter: 16,
    verseStart: 3,
    gist: 'Entrust your work to God, and he will see your plans through.',
    keyword: { word: 'Commit', distractors: ['Hide', 'Boast', 'Deny'] },
    topics: ['faith', 'work', 'decisions'],
    meaning:
      'The word "commit" here literally means \'roll\', like rolling a heavy load onto someone stronger. The verse makes a promise: work handed over to Yahweh will succeed. Elsewhere the book adds that Yahweh\'s purpose prevails over ours (19:21), so this is no formula for getting whatever you want. But the promise stands, and rolling the weight onto him means you no longer carry all of it alone.',
    practice:
      'Before you start your main task today, roll it onto God in a short prayer: name the outcome you are anxious about and hand it to him. Then make a start on the first step.',
    prompts: {
      understand: 'What is the difference between committing your work to God and asking God to bless your plans?',
      reflect: 'What work are you carrying as though everything depends on you?',
      act: 'What would you do differently tomorrow if the outcome of your work were no longer yours to carry?',
    },
    judgement:
      'When plans fail, this is not a verdict on how sincerely you trusted. Proverbs also expects careful planning and good advice, so committing your work to Yahweh is not a substitute for doing it well. It changes who carries the weight, not whether you do the work.',
    misreading: 'If your plans fail, it shows you did not truly trust God with them.',
  },
  {
    id: 'prov-16-9',
    book: 'Proverbs',
    chapter: 16,
    verseStart: 9,
    gist: 'Make your plans, but God guides how each step actually unfolds.',
    keyword: { word: 'directs', distractors: ['forgets', 'blocks', 'ignores'] },
    topics: ['faith', 'decisions', 'humility'],
    meaning:
      'We make plans, and we should. But God is the one who ultimately guides each step. The proverb holds two truths together: human responsibility to plan, and divine direction of how things actually unfold. It frees us from both laziness (\'why bother planning?\') and anxiety (\'everything depends on me\'). Planning is your part; the route your feet actually take is not yours alone to set.',
    practice:
      'When something does not go to plan today, name one thing still in your hands and one you can leave with God. Then take the next step on the first.',
    prompts: {
      understand: 'How does this proverb balance human planning with God\'s direction?',
      reflect: 'Where are you holding your plans too tightly at the moment?',
      act: 'How could you plan carefully this week while holding the outcome more loosely?',
    },
    judgement:
      'Yahweh directing the steps does not make every setback a message to decode. Nor does it make harm that someone did to you good, or excuse them for it: people still answer for what they choose.',
    misreading: 'When something goes wrong, God must be sending you a lesson you need to work out.',
  },
  {
    id: 'prov-16-32',
    book: 'Proverbs',
    chapter: 16,
    verseStart: 32,
    gist: 'Mastering your own temper is a greater feat than conquering a city.',
    keyword: { word: 'rules', distractors: ['praises', 'frees', 'follows'] },
    topics: ['emotions', 'discipline'],
    meaning:
      'Self-control is a greater achievement than military victory. Taking a city was the height of power and glory. The proverb says that ruling your own spirit, your temper and your reactions, is greater still. It is harder to conquer yourself than to conquer others, and it is a quieter, more lasting kind of strength.',
    practice:
      'Today, when anger rises, neither swallow it nor let it speak first. Decide your next words yourself, as the one ruling your spirit rather than ruled by it.',
    prompts: {
      understand: 'Why might ruling your own spirit be harder than taking a city?',
      reflect: 'Where in your life does your "spirit" currently rule you, rather than the other way round?',
      act: 'Where does anger most often rule you, and what will you do differently the next time it rises there?',
    },
    judgement:
      'Slow to anger is not never angry. Anger at injustice can be right, and pushing every feeling down is not the same as ruling your spirit. The strength here is choosing what you do with anger, including when and how you speak, rather than letting it choose for you.',
    misreading: 'A strong person never feels angry, not even at injustice.',
  },
  {
    id: 'prov-17-17',
    book: 'Proverbs',
    chapter: 17,
    verseStart: 17,
    gist: 'Loyal love holds steady in every season, and shows its worth when trouble comes.',
    keyword: { word: 'adversity', distractors: ['pleasure', 'profit', 'comfort'] },
    topics: ['relationships'],
    meaning:
      'Love "at all times" is proven by consistency, not intensity: it holds when you are good company and when you are not. The second line is read in two ways: that family is there especially for times of trouble, or that a true friend proves to be a brother when adversity comes. Either way, it describes the loyalty that turns up for the hospital visit or the house move, not only the celebration.',
    practice:
      'Reach out today to someone you know is going through a hard season, and offer something concrete — a meal, a call, your time.',
    prompts: {
      understand: 'What distinguishes love "at all times" from friendship of convenience?',
      reflect: 'Think of a hard time, yours or someone else\'s: what did someone do that showed what loyal love looks like?',
      act: 'Who needs you to be a steady friend right now, and what could you do?',
    },
    judgement:
      'The verse describes what friendship and family are for, not what everyone has. Many people find their brother for hard times outside their family (18:24). And loving at all times never means putting up with harm: steady love can keep its distance from someone who is hurting you.',
    misreading: 'Loving someone at all times means staying loyal however badly they treat you.',
  },
  {
    id: 'prov-17-22',
    book: 'Proverbs',
    chapter: 17,
    verseStart: 22,
    gist: 'A glad heart does a person good; a crushed spirit drains their strength.',
    keyword: { word: 'cheerful', distractors: ['restless', 'proud', 'greedy'] },
    topics: ['emotions'],
    meaning:
      'Joy is good medicine: a cheerful heart brings strength and resilience. A crushed spirit does the opposite, drying a person out the way drought dries the land, and the "bones" stand for their inner strength. So laughter and gladness are not frivolous extras. They are worth making room for, because they feed the strength that harder seasons draw on.',
    practice:
      'Do one thing today purely because it brings you or someone else genuine joy — and give yourself permission to enjoy it.',
    prompts: {
      understand: 'What does this proverb suggest about the link between emotional and physical health?',
      reflect: 'What tends to lift your spirit, and what tends to wear it down?',
      act: 'What is one source of healthy joy you could make more room for this week?',
    },
    judgement:
      '"Good medicine" is a picture, not a prescription: joy helps, but it is no substitute for care when someone is unwell. A crushed spirit is not a choice or a failure of attitude, so this is not a verse to hand someone who is struggling. The proverb notices; it does not blame.',
    misreading: 'Someone with a crushed spirit simply needs to choose a more cheerful attitude.',
  },
  {
    id: 'prov-18-13',
    book: 'Proverbs',
    chapter: 18,
    verseStart: 13,
    gist: 'Replying before you have really listened is foolish and ends in embarrassment.',
    keyword: { word: 'folly', distractors: ['wisdom', 'honour', 'glory'] },
    topics: ['speech', 'relationships', 'humility'],
    meaning:
      'We often listen just long enough to start forming our reply, then stop listening. The proverb calls that folly: you respond to what you assumed they meant, not what they said. The shame comes later, when the real point finally emerges and your answer turns out to fit a different question. Real listening means waiting until you understand before you speak.',
    practice:
      'In your next important conversation, summarise what the other person said back to them before giving your own view.',
    prompts: {
      understand: 'Why is answering before listening described as both folly and shame?',
      reflect: 'With whom do you most often start forming your reply before they have finished?',
      act: 'What would help you listen fully in your conversations this week?',
    },
    judgement:
      'Hearing someone out does not mean agreeing with them, or sitting silently through cruelty. It means not deciding what they meant before they have finished. Interrupting to stop harm is different from interrupting to win.',
    misreading: 'Listening properly means agreeing with people and staying silent whatever they say.',
  },
  {
    id: 'prov-19-11',
    book: 'Proverbs',
    chapter: 19,
    verseStart: 11,
    gist: 'Good sense makes you patient, and there is honour in letting a slight go.',
    keyword: { word: 'overlook', distractors: ['punish', 'expose', 'repay'] },
    topics: ['relationships', 'emotions', 'humility'],
    meaning:
      'Discretion is the good sense to see a slight at its real size, and most are small: a forgotten message, a curt reply, a joke that misfired. Seeing that clearly is what makes patience possible. The verse goes further and calls overlooking an offence a person\'s glory. Letting a fresh slight pass without a response is not weakness but a kind of honour, and wise people let many small things go.',
    practice:
      'When someone slights you in a small way today, decide on the spot to let it pass: no sharp reply now, and no mention of it later.',
    prompts: {
      understand: 'Why would overlooking an offence be described as someone\'s "glory"?',
      reflect: 'Think of a small slight from the past few days. What made it feel bigger than it was, or smaller?',
      act: 'What is the difference between overlooking an offence and avoiding a necessary conversation in your situation?',
    },
    judgement:
      'Overlooking is for offences against you that you can carry. It is not a duty to ignore harm done to someone else, or a pattern of harm done to you. Some things need to be named, and naming them calmly can be wise too.',
    misreading: 'A patient person overlooks every harm, including harm done to someone else.',
  },
  {
    id: 'prov-20-5',
    book: 'Proverbs',
    chapter: 20,
    verseStart: 5,
    gist: 'People\'s real thoughts often lie hidden; an understanding person helps bring them out.',
    keyword: { word: 'deep', distractors: ['shallow', 'bitter', 'frozen'] },
    topics: ['relationships', 'wisdom', 'speech'],
    meaning:
      'A person\'s real thoughts and intentions are often hidden deep inside, like water at the bottom of a well. A person of understanding knows how to draw them out, through patient questions, attentive listening and making it easy to speak. This is the skill of a good friend, counsellor or leader: helping people discover and express what they really think.',
    practice:
      'In a conversation today, ask a follow-up question — "What makes you say that?" or "How did that feel?" — instead of moving on.',
    prompts: {
      understand: 'What does the image of deep water suggest about people\'s inner lives?',
      reflect: 'Who in your life might have more going on beneath the surface than you know?',
      act: 'What questions could you ask this week to help someone share what is really on their heart?',
    },
    judgement:
      'Drawing someone out is not the same as prying. Some people do not want to talk, or not to you, or not yet, and that is theirs to decide. A good question offers an opening without demanding one. The aim is to help someone find their own words, not to steer them towards yours.',
    misreading: 'An understanding person keeps pressing until others reveal what they really think.',
  },
  {
    id: 'prov-22-1',
    book: 'Proverbs',
    chapter: 22,
    verseStart: 1,
    gist: 'A trustworthy reputation is worth more than great wealth.',
    keyword: { word: 'name', distractors: ['meal', 'horse', 'house'] },
    topics: ['integrity', 'money'],
    meaning:
      'Money can be lost and earned back; a damaged name is far harder to repair. The \'loving favour\' of the second line means being held in goodwill by others, and no amount of money can buy it. In a culture that often measures success by income, the proverb insists that character is the more valuable asset: being known as someone whose word holds, who is honest and kind, even when that costs something.',
    practice:
      'Keep one promise today exactly as you made it, even if it costs you some convenience.',
    prompts: {
      understand: 'Why might a good name be more valuable than riches?',
      reflect: 'What are you known for among the people around you?',
      act: 'Which choice ahead of you could set your name against your gain, and what will you decide before it arrives?',
    },
    judgement:
      'A good name is not the same as being liked by everyone. Doing right can cost you favour with some people, and chasing approval for its own sake bends your choices towards whoever is watching. The proverb means the trust that character earns over time, not managing an image.',
    misreading: 'A good name means being liked by everyone, so it is wise to keep everyone\'s approval.',
  },
  {
    id: 'prov-22-6',
    book: 'Proverbs',
    chapter: 22,
    verseStart: 6,
    gist: 'Early training in the right direction tends to shape a person for life.',
    keyword: { word: 'depart', distractors: ['learn', 'profit', 'recover'] },
    topics: ['relationships', 'discipline', 'wisdom'],
    meaning:
      'The habits, values and direction given to a young person tend to stay with them, because what is learned early becomes the starting point for later choices. "The way he should go" is read in two ways: the right way for anyone, or the way that fits this particular child, which the Hebrew can allow. On the second reading, good training notices who a child is rather than pressing every child into one mould.',
    practice:
      'Take one intentional moment today to pass on something you value — a skill, a habit or a story — to a younger person in your life.',
    prompts: {
      understand: 'Why might the proverb measure training by what remains "when he is old", rather than by how a child behaves now?',
      reflect: 'Which habits and values from your own upbringing are still shaping you today?',
      act: 'Who are you influencing — children, younger colleagues, friends — and what are you passing on?',
    },
    context:
      'The Hebrew word translated "child" covers anyone from infancy to young adulthood; the same word describes Joseph at seventeen (Genesis 37:2). "In the way he should go" is literally \'according to his way\'.',
    judgement:
      'This is about how a young person is set on their way, not a ruling on who they become. People from loving homes sometimes wander, and people from hard starts can find their way. It is not too late for an adult, including you, to grow and change.',
    misreading: 'If a grown child goes astray, it proves their parents did not raise them properly.',
  },
  {
    id: 'prov-22-7',
    book: 'Proverbs',
    chapter: 22,
    verseStart: 7,
    gist: 'Money gives power over others, and debt puts you under the lender.',
    keyword: { word: 'servant', distractors: ['master', 'partner', 'equal'] },
    topics: ['money', 'decisions'],
    meaning:
      'This proverb simply describes how things work: those with money hold power over those without, and borrowing places you under the lender\'s control. It is a sober observation about debt, not an endorsement. Debt limits your freedom — your future income is already committed. The wisdom is to treat borrowing seriously and to be wary of anything that makes you "servant" to it.',
    practice:
      'Before one purchase today or this week, ask whether you would still buy it if you had to pay the full amount in cash right now.',
    prompts: {
      understand: 'What does the proverb mean by describing the borrower as a "servant"?',
      reflect: 'Where do you feel the weight of what you owe — financially or otherwise?',
      act: 'What is one step you could take toward greater financial freedom this month?',
    },
    judgement:
      'It does not say all borrowing is wrong; borrowing can be a considered choice. It describes the power a lender gains, which is worth weighing before you borrow. If debt already feels overwhelming, it is worth seeking free, independent advice rather than facing it alone.',
    misreading: 'All borrowing is wrong, whatever the circumstances.',
  },
  {
    id: 'prov-25-11',
    book: 'Proverbs',
    chapter: 25,
    verseStart: 11,
    gist: 'The right word at the right moment is a thing of beauty.',
    keyword: { word: 'fitly', distractors: ['loudly', 'quickly', 'often'] },
    topics: ['speech'],
    meaning:
      'The right word at the right time is a thing of beauty, like a finely crafted piece of golden fruit set in silver. The proverb highlights timing and fit: the same words can land beautifully or badly depending on the moment. Wise speech is not just about what is true, but about saying it when, and how, it can be received.',
    practice:
      'Before you say something important today, ask yourself whether now is the right moment and setting for it.',
    prompts: {
      understand: 'Why does the proverb compare well-timed words to a piece of fine art?',
      reflect: 'When has someone said exactly the right thing to you at exactly the right time?',
      act: 'Is there something you need to say that would be better at a different time or in a different way?',
    },
    context:
      'The image is probably of ornamental gold work in a silver setting. The exact object is uncertain, but the sense of beauty and fitness is clear.',
  },
  {
    id: 'prov-25-28',
    book: 'Proverbs',
    chapter: 25,
    verseStart: 28,
    gist: 'A person without self-control is as exposed as a city with no defences.',
    keyword: { word: 'restraint', distractors: ['friends', 'money', 'fear'] },
    topics: ['discipline', 'emotions'],
    meaning:
      'A city\'s walls were its protection. Without them, it was open to any attacker. A person without self-control is in the same position: exposed to every impulse, temptation and passing mood. Self-control is not a cage; it is a wall that keeps what matters safe.',
    practice:
      'Name the one situation where your walls are most often down, such as late at night, when tired or when bored, and set one limit for it in advance today.',
    prompts: {
      understand: 'How does the image of a broken-down city help explain the value of self-control?',
      reflect: 'Where in your life do you feel most exposed or vulnerable to your impulses?',
      act: 'What is one "wall" you could rebuild this week?',
    },
  },
  {
    id: 'prov-26-4-5',
    book: 'Proverbs',
    chapter: 26,
    verseStart: 4,
    verseEnd: 5,
    gist: 'Whether to answer a foolish argument depends on the situation you are in.',
    keyword: { word: 'wise', distractors: ['humble', 'small', 'foolish'] },
    topics: ['wisdom', 'speech', 'decisions'],
    meaning:
      'These two verses deliberately seem to contradict each other: don\'t answer a fool, then do answer a fool. The point is that wisdom is not a rulebook. Sometimes engaging with a foolish argument drags you down to its level; sometimes staying silent lets a falsehood stand unchallenged. Wisdom is knowing which situation you are in. Think of an online argument: sometimes the wise move is to scroll past, sometimes to say something.',
    practice:
      'The next time someone says something foolish or provocative, pause and ask, "Will responding help, or will it just drag me in?" — then choose deliberately.',
    prompts: {
      understand: 'Why might Proverbs place two opposite instructions side by side?',
      reflect: 'Is there a conversation or situation where you are unsure whether to respond or stay silent?',
      act: 'What question could help you decide when to engage and when to let something go?',
    },
    context:
      'Placing these sayings side by side looks deliberate. Ancient readers noticed the tension too: the Talmud (Shabbat 30b) resolves it by applying the verses to different kinds of case.',
  },
  {
    id: 'prov-27-1',
    book: 'Proverbs',
    chapter: 27,
    verseStart: 1,
    gist: 'Hold your plans for the future humbly; nobody can be sure what lies ahead.',
    keyword: { word: 'boast', distractors: ['pray', 'learn', 'ask'] },
    topics: ['humility', 'decisions'],
    meaning:
      'The warning is about boasting: talking as if tomorrow already belongs to you. Announcing a deal before it is signed, or telling colleagues you are leaving before the offer arrives, spends credit you have not yet earned and draws others into your certainty. When the day brings something else, the boast has to be taken back, and an ordinary change of plan starts to feel like a public failure.',
    practice:
      'When a plan comes up in conversation today, describe it as it actually stands (‘I’ve applied’, not ‘I’ve got it’) rather than as a done deal.',
    prompts: {
      understand: 'What is the difference between planning for tomorrow and boasting about it?',
      reflect: 'What future plans are you treating as certain?',
      act: 'Which plan have you been talking about as certain, and how will you describe it the next time someone asks?',
    },
    judgement:
      'This is not a call to dread what a day may bring, or a reason to stop making promises. Holding a plan lightly is different from holding your word lightly: if you said you would, do it, or say so early when you cannot.',
    misreading: 'Since nobody knows what tomorrow holds, there is no point in making promises.',
  },
  {
    id: 'prov-27-6',
    book: 'Proverbs',
    chapter: 27,
    verseStart: 6,
    gist: 'Honest criticism from a friend is worth more than an enemy\'s flattery.',
    keyword: { word: 'faithful', distractors: ['cruel', 'foolish', 'useless'] },
    topics: ['relationships', 'integrity', 'speech'],
    meaning:
      'Honest criticism from a friend can hurt, but it is given in faithfulness — it comes from someone who genuinely wants your good. An enemy may be full of flattery and affection on the surface, but it means nothing. Painful honesty from someone who loves you is worth more than lavish praise from someone who does not.',
    practice:
      'If a friend has recently told you something hard, thank them for it today — even if you are still processing it.',
    prompts: {
      understand: 'Why are a friend\'s wounds called "faithful"?',
      reflect: 'Think of a time someone’s honesty stung but helped you. How did you respond at the time?',
      act: 'Is there someone who needs you to be honest with them, lovingly, this week?',
    },
    judgement:
      'This is not permission to hurt people and call it honesty. These wounds are "faithful" because they come from a friend who wants your good, and they are given with care. Nor is every warm word an enemy\'s kiss: real encouragement belongs in friendship too.',
    misreading: 'Any hurtful remark counts as a friend\'s honesty, and any warm word is flattery.',
  },
  {
    id: 'prov-28-13',
    book: 'Proverbs',
    chapter: 28,
    verseStart: 13,
    gist: 'Hiding wrongdoing goes nowhere good; owning it and turning from it finds mercy.',
    keyword: { word: 'confesses', distractors: ['excuses', 'forgets', 'repeats'] },
    topics: ['integrity', 'humility', 'faith'],
    meaning:
      'A hidden wrong needs upkeep. A mistake at work left uncorrected has to be guarded, explained around and worried over, while the person it affected is left without a remedy. That is part of why concealment does not prosper. The proverb asks for two moves: confessing, which brings the wrong into the light, and renouncing, which leaves it behind. That is the difference between a cover-up and a fresh start, and it is where the verse says mercy is found.',
    practice:
      'If there is something you have been hiding — from God, from someone close or from yourself — bring it into the open today in one honest step.',
    prompts: {
      understand: 'Why does the proverb require both confessing and renouncing, not just one?',
      reflect: 'What makes it hard for you to admit a wrong, even when you suspect it would bring relief?',
      act: 'Who could you trust with an honest confession, and what would turning away from it look like?',
    },
    judgement:
      'Confessing does not mean telling everyone everything. Choose the person it is owed to, and a setting that is safe for them as well as you. The mercy it promises does not oblige someone you have wronged to trust you again at once; rebuilding trust takes time.',
    misreading: 'Owning up means telling everyone everything, and those you wronged must trust you again at once.',
  },
  {
    id: 'prov-29-25',
    book: 'Proverbs',
    chapter: 29,
    verseStart: 25,
    gist: 'Living for other people\'s approval traps you; trusting God keeps you safe.',
    keyword: { word: 'snare', distractors: ['shield', 'blessing', 'comfort'] },
    topics: ['faith', 'relationships', 'emotions'],
    meaning:
      'Being controlled by what other people think is a trap. It makes us say yes when we mean no, hide our convictions and live for approval. The alternative is trusting God, which brings a security that doesn\'t depend on anyone\'s opinion. When your worth is anchored somewhere stable, you can be honest and kind without being held hostage by others.',
    practice:
      'Before a conversation today with someone safe, where you usually say what they want to hear, remind yourself in a short prayer that your standing rests with God. Then say what you actually think, kindly.',
    prompts: {
      understand: 'Why does the proverb describe the fear of man as a "snare"?',
      reflect: 'Where do you notice yourself shaping what you say to keep someone\'s approval?',
      act: 'What is one decision this week you could make based on conviction rather than approval?',
    },
    judgement:
      'The snare is living for approval, not taking danger seriously. If someone is threatening or controlling you, fear is a warning to heed, and trusting Yahweh does not mean staying somewhere unsafe. Caring what others think is not wrong either; it becomes a trap when their verdict rules you.',
    misreading: 'Trusting God means you should ignore your fear of someone who is threatening you.',
  },
  {
    id: 'prov-30-8-9',
    book: 'Proverbs',
    chapter: 30,
    verseStart: 8,
    verseEnd: 9,
    gist: 'A prayer for just enough, since both wealth and want bring their own temptations.',
    keyword: { word: 'needful', distractors: ['costly', 'pleasant', 'plentiful'] },
    topics: ['money', 'faith', 'integrity'],
    meaning:
      'The prayer names a danger at each end. With too much, a person can grow self-sufficient and ask, in effect, who needs God; with too little, the pressure to steal can bring shame on God\'s name. So the writer asks to be kept from lies and given what he needs. Rather than resolving to be content, he brings the question of \'enough\' to God.',
    practice:
      'Put the two requests of this prayer into your own words and pray them today, naming one area, such as spending, work or food, where you find \'enough\' hard to judge.',
    prompts: {
      understand: 'Why might both poverty and riches be dangerous to someone\'s character and faith?',
      reflect: 'What does \'enough\' look like for you right now?',
      act: 'The prayer names two dangers: forgetting God when full, and dishonesty when short. Which is nearer for you now, and what guard will you put in place?',
    },
    context:
      'Proverbs 30 opens with "The words of Agur the son of Jakeh" (30:1). Verses 7–9 form a short prayer with two requests: honesty and enough.',
    judgement:
      'The writer is praying about his own temptations, not describing other people: the verse does not call the poor thieves or the rich godless. Nor does it make poverty holy or wealth a sin. It asks God for what is "needful", and leaves the measure in his hands.',
    misreading:
      'The prayer shows that poor people are prone to steal and rich people are prone to forget God.',
  },
  {
    id: 'prov-31-8-9',
    book: 'Proverbs',
    chapter: 31,
    verseStart: 8,
    verseEnd: 9,
    gist: 'Use your voice to defend people who cannot speak up for themselves.',
    keyword: { word: 'mute', distractors: ['mighty', 'wealthy', 'wise'] },
    topics: ['justice', 'speech'],
    meaning:
      'Speak up for people who cannot speak for themselves and defend the rights of the poor and vulnerable. These words were originally addressed to a king, reminding him that power exists to protect the weak, not to serve itself. Today it applies to anyone with influence — at work, in a community, online. Your voice is a tool for justice.',
    practice:
      'Identify one person or group who is being overlooked in a space you are part of, and use your voice on their behalf today.',
    prompts: {
      understand: 'Why does the proverb connect power and influence with responsibility to the vulnerable?',
      reflect: 'Where do you have influence, and who around you lacks a voice?',
      act: 'What is one concrete way you could speak up for someone this week?',
    },
    context:
      'Proverbs 31:1–9 records advice that King Lemuel\'s mother gave him about ruling well. The closing quotation mark in verse 9 ends her words.',
    judgement:
      'Speaking for someone is not the same as speaking over them. Verse 9 ties the duty to judging fairly, so it serves their real case and needs, not a cause of your own carried in their name. Where people can speak for themselves, the task is often to make room for their voice.',
    misreading: 'Defending others means speaking for them, even when they could speak for themselves.',
  },
  {
    id: 'prov-3-27',
    book: 'Proverbs',
    chapter: 3,
    verseStart: 27,
    gist: 'Do the good you owe others as soon as you are able to do it.',
    keyword: { word: 'withhold', distractors: ['announce', 'demand', 'explain'] },
    topics: ['justice', 'integrity', 'relationships'],
    meaning:
      'If you are able to do good for someone who deserves it, do it — don\'t hold back. This covers paying what you owe, but also kindness, help and recognition that people are due. The phrase "when it is in the power of your hand" is key: the question is not whether you could do something huge, but whether you will do what is within reach right now.',
    practice:
      'Do one good thing today that is within your power and that you have been putting off — pay a bill, return a favour, give credit where it is due.',
    prompts: {
      understand: 'What kinds of "good" might people be due, beyond money?',
      reflect: 'Is there good you have been withholding from someone, even unintentionally?',
      act: 'What is within your power to do for someone this week?',
    },
    judgement:
      'This is not a call to meet every need you see, or to give what you do not have; read that way, it leads to guilt or burnout. Its focus is narrower and harder: the good you already owe, or could easily do, and keep putting off.',
    misreading: 'You must meet every need you see, even if it means giving what you do not have.',
  },
  {
    id: 'prov-13-11',
    book: 'Proverbs',
    chapter: 13,
    verseStart: 11,
    gist: 'Wealth gained by cheating slips away; wealth gathered bit by bit through work grows.',
    keyword: { word: 'dishonestly', distractors: ['slowly', 'honestly', 'patiently'] },
    topics: ['money', 'work', 'integrity'],
    meaning:
      'Money taken by deceit tends to leak. It has to be hidden, defended and topped up with more corner-cutting, and the trust it cost is hard to buy back. Wealth gathered "by hand" grows differently, in steps you can see and explain. Small, honest additions look unimpressive in any one week, but they do not need guarding.',
    practice:
      'Add something small, by hand, to a goal that matters to you today: a coin in a jar, a page of practice, an hour on a repair. Keep a tally so you can watch it grow.',
    prompts: {
      understand: 'Why might money gained dishonestly dwindle, even when no one ever finds out?',
      reflect: 'Are you drawn to shortcuts anywhere in your finances or work?',
      act: 'Before the next tempting offer arrives, what sign will tell you that a gain is too easy to be honest?',
    },
    judgement:
      'Some dishonest fortunes last a lifetime, and some honest savings are lost through no fault of their own. The proverb describes how each way of gaining tends to turn out, not a guarantee. And slow is not automatically honest: gradual gain can still be crooked.',
    misreading: 'Dishonest wealth always vanishes, and money saved honestly is never lost.',
  },
  {
    id: 'prov-19-2',
    book: 'Proverbs',
    chapter: 19,
    verseStart: 2,
    gist: 'Enthusiasm without understanding, and rushing ahead, lead you astray.',
    keyword: { word: 'knowledge', distractors: ['money', 'friends', 'noise'] },
    topics: ['decisions', 'wisdom'],
    meaning:
      'Excitement is a poor map. Someone who throws themselves into a new diet, a cause or a business idea before learning how it works can pour great energy into the wrong thing, and excitement tends to quieten the doubts that might have warned them. The second image makes the same point with the feet: rush, and you can miss the path entirely. Taking time to learn is what keeps commitment pointed the right way.',
    practice:
      'Before you act on something you are excited about today, spend ten minutes learning more about it first.',
    prompts: {
      understand: 'Why might zeal without knowledge be dangerous rather than simply ineffective?',
      reflect: 'Where are you rushing ahead without enough understanding?',
      act: 'What would it look like to slow down and learn before acting on one decision this week?',
    },
    judgement:
      'This is not a case against enthusiasm or acting quickly. Some moments need a fast response, and waiting to know everything can become its own way to miss the path. The warning is about zeal that will not stop to learn, not about energy itself.',
    misreading: 'It is always better to wait until you know everything than to act quickly.',
  },
  {
    id: 'prov-20-22',
    book: 'Proverbs',
    chapter: 20,
    verseStart: 22,
    gist: 'Refuse to make revenge your mission; trust God to rescue you.',
    keyword: { word: 'Wait', distractors: ['Fight', 'Plot', 'Strive'] },
    topics: ['justice', 'faith', 'emotions'],
    meaning:
      'Don\'t make it your mission to pay people back for the wrong they have done to you. Instead, wait for God to bring justice and rescue. This is not passivity in the face of evil; it is refusing to become the avenger. Revenge tends to escalate harm and keeps you tied to the person who hurt you. The rescue the verse promises comes from God, not from getting even.',
    practice:
      'If you are nursing a desire to get back at someone, write down the wrong done to you and consciously hand it over to God.',
    prompts: {
      understand: 'Why might the proverb tell us to "wait" rather than act when we have been wronged?',
      reflect: 'Is there someone you want to see "pay back" for something they did?',
      act: 'What would it look like to release the desire for revenge this week?',
    },
    judgement:
      'Refusing revenge is not refusing justice. Reporting a crime, using a proper complaints process or protecting yourself and others is not saying "I will pay back evil". The proverb rules out taking punishment into your own hands, not seeking help or safety.',
    misreading: 'Reporting a crime or making a formal complaint is just another way of taking revenge.',
  },
  {
    id: 'prov-23-4-5',
    book: 'Proverbs',
    chapter: 23,
    verseStart: 4,
    verseEnd: 5,
    gist: 'Don\'t wear yourself out chasing money; riches are quick to fly away.',
    keyword: { word: 'wings', distractors: ['roots', 'branches', 'fruit'] },
    topics: ['money', 'work', 'wisdom'],
    meaning:
      'The verse asks for wisdom in the form of restraint: knowing when to stop striving. Riches are "that which is not", something you fix your eyes on as if it were solid, though it can be gone overnight like a bird lifting off. A pay rise is absorbed, savings go on a crisis. Wearing yourself out for something so flighty is a poor exchange.',
    practice:
      'Name one thing you are straining after mainly to have more. Beside it, write what it is costing you now, in hours, sleep or attention, and what you would have left if it flew away tomorrow.',
    prompts: {
      understand: 'What does the image of wealth flying away like an eagle suggest?',
      reflect: 'If you are wearing yourself out for more, what do you hope the money will give you?',
      act: 'Where will you "show restraint" in your work or spending, and what limit will you set?',
    },
    context:
      'These verses belong to the words of the wise (22:17–24:22). The Egyptian Instruction of Amenemope, which many scholars compare with this section, pictures riches that \'made themselves wings like geese\'.',
    judgement:
      'This warns against making riches the goal, not against working hard to provide or seeking better pay. For many people long hours are a necessity, not greed. The restraint the verse asks for lies in what you set your eyes on, not in refusing to earn.',
    misreading: 'Working long hours to pay the bills shows that you love money too much.',
  },
  {
    id: 'prov-29-11',
    book: 'Proverbs',
    chapter: 29,
    verseStart: 11,
    gist: 'Fools let all their anger out; the wise bring it under control.',
    keyword: { word: 'vents', distractors: ['hides', 'denies', 'forgets'] },
    topics: ['emotions', 'speech', 'discipline'],
    meaning:
      'The trouble the verse names is all of it. A fool lets every bit of anger out, at once, at whoever is nearest. The wise person brings it back under control and then chooses: what actually needs saying, to whom and when. Venting everything can feel good in the moment, but it tends to bury the one point that mattered under words that are hard to take back.',
    practice:
      'When you feel the urge to vent today, write it down first in private, then decide what, if anything, needs to be said.',
    prompts: {
      understand: 'What is the difference between expressing anger and venting all of it?',
      reflect: 'When did you last let all of your anger out at once? What happened as a result?',
      act: 'If someone tends to get the full force of your anger, who is it, and what will you hold back from them next time?',
    },
  },
  {
    id: 'prov-11-1',
    book: 'Proverbs',
    chapter: 11,
    verseStart: 1,
    gist: 'God detests cheating in business and delights in honest dealing.',
    keyword: { word: 'false', distractors: ['heavy', 'costly', 'golden'] },
    topics: ['integrity', 'justice', 'work'],
    meaning:
      'Traders once weighed goods on hand scales, and a rigged balance let them cheat customers without a word being spoken. God does not merely dislike this; he finds it detestable, while honest measures delight him. Everyday business honesty is a spiritual matter. Modern versions are quieter: padding an invoice, rounding hours up, or applying one standard to yourself and another to everyone else.',
    practice:
      'Check one number you will report today — hours, expenses, a progress update, a price — and make sure it would hold up if the other person saw exactly how you arrived at it.',
    prompts: {
      understand: 'Why would something as ordinary as a set of weights matter to God?',
      reflect: 'Where are you tempted to use one standard for yourself and a different one for others?',
      act: 'What is one measure in your work or home life you could make more transparent this week?',
    },
    context:
      'Weights were usually stones carried in a bag (16:11). Keeping two different sets, one for buying and one for selling, is condemned in 20:10 and 20:23, and the Law commands honest scales and weights in Leviticus 19:35–36 and Deuteronomy 25:13–16.',
  },
  {
    id: 'prov-14-31',
    book: 'Proverbs',
    chapter: 14,
    verseStart: 31,
    gist: 'How you treat the poor is how you treat the God who made them.',
    keyword: { word: 'Maker', distractors: ['Teacher', 'Family', 'Master'] },
    topics: ['justice', 'money', 'faith'],
    meaning:
      'How you treat people with little money or power is how you treat the God who made them. Oppressing the poor shows contempt for their Maker; kindness to the needy honours him. Oppression need not be dramatic. It can look like exploiting someone\'s weak bargaining position, paying late because you can, or building systems that are easy for the comfortable and hard for everyone else.',
    practice:
      'Do one concrete kindness for someone in need today: give to a food bank, pay someone promptly and fairly, or ask a neighbour who is struggling what would actually help.',
    prompts: {
      understand: 'Why does the proverb link the way we treat the poor with the way we treat God?',
      reflect: 'Whose dignity is easiest for you to overlook in an ordinary week?',
      act: 'What is one practical kindness you could offer someone in need this week, without expecting anything back?',
    },
    context:
      'The same link between the poor and their Maker appears in 17:5 and 22:2 ("Yahweh is the maker of them all"). Proverbs grounds care for the poor in creation, not in pity alone.',
    judgement:
      'Generosity in one place does not make up for exploiting people in another; the proverb ties both to how you treat their Maker. Help that treats people as projects, or takes away their choices, falls short of honouring them.',
    misreading: 'Being generous to the needy makes up for exploiting poor people elsewhere.',
  },
  {
    id: 'prov-21-3',
    book: 'Proverbs',
    chapter: 21,
    verseStart: 3,
    gist: 'Doing right and being fair matters more to God than religious ritual.',
    keyword: { word: 'sacrifice', distractors: ['kindness', 'mercy', 'honesty'] },
    topics: ['justice', 'integrity', 'faith'],
    meaning:
      'Sacrifice was central to worship in ancient Israel, so ranking anything above it is a striking claim. Righteousness and justice here reach beyond private kindness: Proverbs applies them to honest weights (11:1), fair courts (18:5) and paying what is due (3:27). It is easy to let visible faithfulness quietly excuse unfairness at work or at home. God looks at the whole life, not only its religious moments.',
    practice:
      'Name one way you are faithful in a visible way. Then choose one fair or right action, somewhere less visible, and do it today.',
    prompts: {
      understand: 'Why would justice be "more acceptable" than sacrifice, when both were commanded?',
      reflect: 'Do you ever use good habits or a good reputation to make up for something you know is not right?',
      act: 'What is one fair thing you could do this week that no one would applaud you for?',
    },
    context:
      'The prophets make the same point in Hosea 6:6 and Micah 6:6–8, and 1 Samuel 15:22 makes a related one about obedience. Jesus quotes Hosea 6:6 in Matthew 9:13 and 12:7.',
    judgement:
      'Ranking justice above sacrifice does not make worship optional or set faith against action. What the verse refuses is worship used as cover, as though devotion in one place could balance out unfair dealing in another.',
    misreading: 'Worship and religious practice do not matter to God, only good deeds do.',
  },
  {
    id: 'prov-11-24-25',
    book: 'Proverbs',
    chapter: 11,
    verseStart: 24,
    verseEnd: 25,
    gist: 'Generous people tend to flourish, while tight-fisted living tends to shrink.',
    keyword: { word: 'scatters', distractors: ['hoards', 'borrows', 'steals'] },
    topics: ['money', 'relationships'],
    meaning:
      'Generosity defies the usual arithmetic. Some give freely and end up richer; others hold on tighter than they should and end up poorer. Whoever waters others will be watered too. This is not a formula for getting rich by giving: Proverbs describes how life usually works, not a guaranteed return. Generous people tend to build trust and friendship, while tight-fisted living tends to shrink a person\'s world.',
    practice:
      'Give something small today without calculating what you will get back — time, attention, a meal, a little money.',
    prompts: {
      understand: 'What does "he who waters shall be watered" suggest about how generosity works?',
      reflect: 'Where do you hold on "more than is appropriate" — to money, time, credit or praise?',
      act: 'Who could you "water" this week, and how?',
    },
    context:
      '"The liberal soul shall be made fat" is older English. "Liberal" means generous, and being "made fat" pictured wellbeing and plenty in a world where food was often scarce.',
    judgement:
      'The verse faults withholding "more than is appropriate", which assumes some keeping back is right. Bills, people who depend on you and saving for hard times are not stinginess. Generosity is an open hand, not giving beyond your means to whoever asks. Nor does it mean that people who are poor must have been tight-fisted.',
    misreading: 'Keeping money back for bills, dependants or savings is a kind of stinginess.',
  },
  {
    id: 'prov-22-29',
    book: 'Proverbs',
    chapter: 22,
    verseStart: 29,
    gist: 'Doing your work really well tends to open doors to important places.',
    keyword: { word: 'skilled', distractors: ['lazy', 'famous', 'wealthy'] },
    topics: ['work', 'discipline'],
    meaning:
      'Proverbs observes that real skill often opens doors: a worker so good at their craft ends up serving kings rather than unknown people. The point is not chasing status but taking your work seriously. Skill grows from practice, attention and care for details others skip. It is not always recognised, but whether you write code, cook, teach or care for children, doing the work well is itself a form of wisdom.',
    practice:
      'Pick one task today and do it a little better than it strictly needs to be: the extra check, the clearer explanation, the tidier finish.',
    prompts: {
      understand: 'Why might skill, rather than ambition, be what brings someone before kings?',
      reflect: 'Which part of your work or daily responsibilities have you settled into doing "well enough"?',
      act: 'What is one skill you could deliberately practise for a few minutes each day this week?',
    },
    context:
      'The Hebrew word translated "skilled" also describes Ezra as a skilled scribe in the law of Moses (Ezra 7:6).',
    judgement:
      'This observes where skill tends to lead; it does not make excellent work for ordinary people a lesser calling. Nor does skill excuse character: a few verses earlier, 22:1 puts a good name above great riches.',
    misreading: 'Skilled work done for ordinary people counts for less than work done for the powerful.',
  },
  {
    id: 'prov-24-16',
    book: 'Proverbs',
    chapter: 24,
    verseStart: 16,
    gist: 'The righteous may be knocked down again and again, yet they keep getting up.',
    keyword: { word: 'rises', distractors: ['complains', 'hides', 'boasts'] },
    topics: ['discipline', 'faith', 'emotions'],
    meaning:
      'The righteous person here is not someone who is never knocked down. In context, the falls are trouble and attacks from others, and they come seven times, which suggests again and again. Yet the righteous rise each time, while the wicked are brought down by calamity and stay down. The verse is often applied more widely too: setbacks and even failures need not be the end of the story.',
    practice:
      'Name one recent setback, then take one small, concrete step that counts as getting up: asking for help, a restart, or a second attempt.',
    prompts: {
      understand: 'If not whether they fall, what does the proverb suggest separates the righteous from the wicked?',
      reflect: 'Is there a fall you have been treating as final?',
      act: 'What would "rising up again" look like for you this week, in one practical step?',
    },
    context:
      'Verse 16 completes verse 15, which warns the wicked not to lie in wait against the home of the righteous: their attacks will not finish him. In the Bible, "seven" often stands for completeness or for many times.',
    judgement:
      'It does not promise that a good person gets up quickly, or without help, and it is not a verdict on anyone who is still down. People struggle for many reasons. The contrast is about where a life is heading over time, not a way to sort the people around you into righteous and wicked.',
    misreading: 'A good person always bounces back quickly, so anyone still struggling must not be righteous.',
  },
  {
    id: 'prov-28-6',
    book: 'Proverbs',
    chapter: 28,
    verseStart: 6,
    gist: 'Being poor and honest is better than being rich with crooked ways.',
    keyword: { word: 'integrity', distractors: ['comfort', 'anger', 'shame'] },
    topics: ['integrity', 'money'],
    meaning:
      'Proverbs often treats wealth as a blessing and poverty as a hardship, so this comparison is deliberate: a poor person with integrity is better than a rich person whose ways are crooked. Money cannot buy back a compromised character. The proverb does not romanticise poverty; it ranks what matters most. When a deal or shortcut would mean bending the truth, it asks which kind of rich you want to be.',
    practice:
      'Before any decision today that involves money, ask: "Would I be comfortable explaining exactly how I gained this?"',
    prompts: {
      understand: 'Why might the proverb call the poor person with integrity "better", rather than happier or more successful?',
      reflect: 'Has the prospect of gain ever pulled you toward something slightly crooked?',
      act: 'Is there one compromise you could refuse or undo this week, even if it costs you something?',
    },
    context:
      'This is one of several "better than" sayings in Proverbs. 19:1 says almost the same thing, and 15:16–17 and 16:8 make similar comparisons.',
  },
  {
    id: 'prov-24-11-12',
    book: 'Proverbs',
    chapter: 24,
    verseStart: 11,
    verseEnd: 12,
    gist: 'Step in for people being led to harm; God sees past claims of not knowing.',
    keyword: { word: 'Rescue', distractors: ['Abandon', 'Judge', 'Follow'] },
    topics: ['justice', 'integrity'],
    meaning:
      'This is one of the most urgent commands in Proverbs: rescue people who are being led away to death. It also closes an easy escape route, because God, who weighs hearts, sees past "we didn\'t know". The original setting may have been people facing unjust death or violence. Today it can mean speaking up for someone being harmed, or not looking away when looking would be inconvenient.',
    practice:
      'Choose one situation of harm you already know about and take one safe, concrete step: learn the facts, give, speak up, or tell someone with the authority to act, rather than stepping in alone.',
    prompts: {
      understand: 'Why does the proverb anticipate the excuse "we didn\'t know"?',
      reflect: 'Is there a situation near you that you would find easier not to know more about? What makes it hard to look?',
      act: 'What is one way you could stand up for someone vulnerable this week?',
    },
    context:
      'Verse 10 leads in: "If you falter in the time of trouble, your strength is small." The phrase "he who weighs the hearts" echoes 21:2, "Yahweh weighs the hearts."',
    judgement:
      'This is about harm you can see, or could easily find out about, not a demand to carry every tragedy in the world. Speaking up can carry real risk, and choosing a safe route to help is not cowardice.',
    misreading: 'You must carry every tragedy in the world yourself, whatever the risk of stepping in.',
  },
  {
    id: 'prov-25-21-22',
    book: 'Proverbs',
    chapter: 25,
    verseStart: 21,
    verseEnd: 22,
    gist: 'Help someone hostile to you in real need; don\'t let their hostility set the terms.',
    keyword: { word: 'enemy', distractors: ['master', 'servant', 'guest'] },
    topics: ['relationships', 'emotions'],
    meaning:
      'If your enemy is hungry or thirsty, meet the need. Kindness to an opponent is not weakness; it refuses to let their hostility decide how you behave. It never means staying in harm\'s way. "Heaping coals of fire on his head" is a puzzling image, often read as the shame that undeserved kindness can stir. However it is read, the proverb ends with Yahweh rewarding this costly kindness.',
    practice:
      'Think of someone you are at odds with and do one small, safe good for them today, or simply choose to let go of a wish to get even. If someone has abused you, this does not ask you to contact them or speak well of them.',
    prompts: {
      understand: 'What do you think "heaping coals of fire on his head" means, and why?',
      reflect: 'Who is hardest for you to wish well at the moment?',
      act: 'What is one safe, practical kindness you could show someone you are at odds with this week?',
    },
    context:
      'Interpreters disagree about the coals image; suggestions include a burning shame that leads to repentance, and an Egyptian ritual, known from a later text, in which a penitent carried burning coals on the head. Paul quotes these verses in Romans 12:20 and follows them with "Don\'t be overcome by evil, but overcome evil with good" (12:21).',
    judgement:
      'Kindness meant to humiliate an enemy is revenge by another route. Whatever the coals mean, they are not the goal; the proverb asks for the food and water, given for the other person\'s sake.',
    misreading: 'Being kind to an enemy is a clever way to humiliate them and get your own back.',
  },
  {
    id: 'prov-14-12',
    book: 'Proverbs',
    chapter: 14,
    verseStart: 12,
    gist: 'A path can feel completely right and still lead somewhere terrible.',
    keyword: { word: 'death', distractors: ['life', 'wisdom', 'peace'] },
    topics: ['decisions', 'humility', 'wisdom'],
    meaning:
      'The danger here is not obvious foolishness but confident self-deception: a plan that makes sense because we want it to. A risky investment, a slow drift away from someone, or a habit that ‘isn’t a problem’ can look reasonable at every step. The proverb asks where the road comes out, so test what seems right by following it to its end, however good the next step feels.',
    practice:
      'Take one path you feel sure about and write a few lines on where it leads in five years if nothing changes. Read it back as if a friend had written it.',
    prompts: {
      understand: 'Why might a way that "seems right" be more dangerous than one that is obviously wrong?',
      reflect: 'Is there a direction in your life you have stopped questioning because it feels right?',
      act: 'How could you test one current decision against honest counsel this week?',
    },
    context:
      'The same saying appears word for word in 16:25. Repeating it may be the book\'s way of underlining it.',
    judgement:
      'This is not a reason to distrust every conviction or to freeze before decisions. Feeling unsure does not make a path wise either. The warning is against certainty that refuses to be tested. Death is where the proverb says such a path ends; many wrong turns can still be put right before then.',
    misreading: 'You should distrust every conviction you hold and hold back from making decisions.',
  },
  {
    id: 'prov-14-23',
    book: 'Proverbs',
    chapter: 14,
    verseStart: 23,
    gist: 'Real effort produces results; talk that replaces action leaves you poorer.',
    keyword: { word: 'profit', distractors: ['danger', 'shame', 'loss'] },
    topics: ['work', 'speech'],
    meaning:
      'Real effort tends to produce something, even when it is unglamorous, but talk on its own produces nothing, and can leave you worse off. The contrast is not between working and resting; it is between doing the work and talking about doing it. Meetings about meetings, big announcements and endless discussion can feel like progress while nothing moves. Proverbs values good words highly elsewhere, but here it warns against letting talk stand in for action.',
    practice:
      'Pick one thing you have been talking about doing — a project, a phone call, a repair — and spend twenty minutes actually starting it today, before you mention it to anyone.',
    prompts: {
      understand: 'Why might talking about work feel like progress even when nothing has changed?',
      reflect: 'What have you been discussing, planning or promising for a while without starting?',
      act: 'What is the smallest real piece of that work you could do this week?',
    },
    context:
      '"The talk of the lips" is literally "a word of lips": words with nothing behind them. The Hebrew word for "profit" means gain or advantage of any kind, not only money; 21:5 uses the same word.',
    judgement:
      'This is not a promise that hard work always pays, or proof that someone who is struggling has not worked hard. The warning is about talk that replaces doing, not about planning or asking for help.',
    misreading: 'Hard work always pays off, so anyone who is struggling cannot have worked hard.',
  },
  {
    id: 'prov-21-5',
    book: 'Proverbs',
    chapter: 21,
    verseStart: 5,
    gist: 'Thinking a plan through tends to pay off, while rushing tends to cost you.',
    keyword: { word: 'hasty', distractors: ['patient', 'careful', 'humble'] },
    topics: ['work', 'money', 'decisions'],
    meaning:
      'Careful, steady planning tends to pay off, while rushing tends to cost you. "Hasty" describes someone who wants the result now and skips the thinking: the impulse purchase, the contract signed before it is read, the job accepted without asking about the hours. Diligence here is not only hard work but patient preparation. This is a general pattern, not a guarantee, but haste rarely leaves anyone better off.',
    practice:
      'If a decision about money or a new commitment comes up today, write down the three things you would need to know first, and find out at least one of them before you say yes.',
    prompts: {
      understand: 'Why does the proverb set diligence against haste, rather than against laziness?',
      reflect: 'When has rushing cost you something — money, trust or time?',
      act: 'Which decision coming up this week could you slow down and plan more carefully?',
    },
    context:
      'Haste is a repeated warning in Proverbs. 19:2 cautions against being "hasty with one\'s feet", and 28:22 observes that "a stingy man hurries after riches, and doesn\'t know that poverty waits for him."',
    judgement:
      'Haste is often pushed on people, by an offer that ends today or an empty account that forces a quick choice. Pressure to decide at once is itself a reason to slow down where you can. When you cannot, that is circumstance, not folly.',
    misreading: 'Anyone forced by circumstances to decide in a hurry is being foolish.',
  },
  {
    id: 'prov-27-23-24',
    book: 'Proverbs',
    chapter: 27,
    verseStart: 23,
    verseEnd: 24,
    gist: 'Pay steady attention to what you\'re responsible for; nothing lasts by itself.',
    keyword: { word: 'riches', distractors: ['walls', 'sorrows', 'debts'] },
    topics: ['work', 'money', 'discipline'],
    meaning:
      'A shepherd\'s wealth walked around on four legs, so knowing the condition of each animal was how you knew where you stood. The reason given is sobering: riches do not last, and even a crown is not secure for ever. Nothing looks after itself. Today it means paying regular attention to whatever you are responsible for — your money, your team, your home — rather than assuming it will hold.',
    practice:
      'Spend ten minutes today checking one thing you are responsible for but have not looked at closely in a while: a bank balance, a list of subscriptions, a colleague you manage, a repair at home.',
    prompts: {
      understand: 'Why would the fact that "riches are not forever" be a reason to pay closer attention, rather than to stop caring?',
      reflect: 'What are you responsible for that you have been assuming is fine without checking?',
      act: 'What regular check-in could you set up this week so that nothing important drifts unnoticed?',
    },
    context:
      'These verses open a short poem (27:23–27) about looking after a flock. Tended well, it keeps providing clothing, the price of a field and milk for the whole household, year after year. The picture is faithful stewardship, not hoarding.',
    judgement:
      'Knowing the state of things means regular, calm attention, not constant checking, which can wear you down. Attention is not a guarantee either: losses can come however carefully you watched. Noticing early is the aim, not blaming yourself later.',
    misreading: 'Careful attention means checking constantly, and any loss shows you were not watching closely.',
  },
  {
    id: 'prov-24-27',
    book: 'Proverbs',
    chapter: 24,
    verseStart: 27,
    gist: 'Lay the groundwork that will sustain a plan before building what others see.',
    keyword: { word: 'Afterwards', distractors: ['Beforehand', 'Meanwhile', 'Immediately'] },
    topics: ['work', 'decisions', 'discipline'],
    meaning:
      'Get your fields ready first; build your house afterwards. In a farming household the fields were what fed you, so building a fine home before the land could support it put things in the wrong order. The principle still applies: lay the groundwork that will sustain a plan before investing in the parts people see. A business needs customers before a smart office, and a big commitment needs a stable base.',
    practice:
      'Take one plan you are excited about and name the "field" it depends on — the income, skill, time or support that has to be in place first. Do one thing today to prepare it.',
    prompts: {
      understand: 'Why might the order of things matter as much as the things themselves?',
      reflect: 'Is there a "house" you are tempted to build before the "field" that would support it is ready?',
      act: 'What groundwork could you do this week so that a future plan has something to stand on?',
    },
    context:
      'Some readers take "build your house" to mean starting a household or family, as the phrase can in Hebrew (compare Ruth 4:11). Either way, the point is to give what you build something to stand on.',
  },
  {
    id: 'prov-16-8',
    book: 'Proverbs',
    chapter: 16,
    verseStart: 8,
    gist: 'A little gained fairly beats a fortune made at others\' expense.',
    keyword: { word: 'righteousness', distractors: ['pride', 'worry', 'haste'] },
    topics: ['money', 'justice', 'integrity'],
    meaning:
      'A small income gained fairly is better than a large one that someone else quietly pays for. How you gain matters more than how much. Injustice here is rarely dramatic: underpaying people, cutting corners that others have to put right, or passing costs on to people who never agreed to them. The "great revenues" look like success, but the bill has simply landed on someone else.',
    practice:
      'Look at one way you earn, save or spend money and ask who else bears its cost. If someone is treated unfairly along the way, take one step today to put it right.',
    prompts: {
      understand: 'Why would "a little" ever be better than "great revenues"?',
      reflect: 'Is there any part of how you earn or spend where someone else quietly pays the price?',
      act: 'What is one fair choice with money you could make this week, even if it costs you a little?',
    },
    context:
      'One of several "better than" sayings that rank character above wealth; compare 15:16–17 and 28:6.',
    judgement:
      'It does not say wealth is wrong, or that having little is a virtue in itself. The ranking applies when the choice is real: when the bigger income would come at someone else\'s expense. Honest work that pays well is not what the proverb warns against.',
    misreading: 'Having little money is a virtue in itself, and earning well is always suspect.',
  },
  {
    id: 'prov-15-16-17',
    book: 'Proverbs',
    chapter: 15,
    verseStart: 16,
    verseEnd: 17,
    gist: 'A simple life with reverence and warmth beats wealth that comes with strife.',
    keyword: { word: 'love', distractors: ['wine', 'music', 'plenty'] },
    topics: ['money', 'relationships', 'faith'],
    meaning:
      'Two "better than" sayings sit side by side. A little, held with reverence for God, beats great treasure that comes with turmoil; a plain dinner of vegetables shared with love beats a feast eaten with hatred. The point is not that less is holier, but that more can cost too much. Both ask what wealth costs when it brings anxiety or broken relationships with it. A simple meal at a peaceful table can be the richer one.',
    practice:
      'Share an ordinary meal or a cup of tea with someone today, or call someone while you eat, with other apps put away, and give them your full attention.',
    prompts: {
      understand: 'What do the "trouble" of verse 16 and the "hatred" of verse 17 have in common?',
      reflect: 'Has the pursuit of more ever brought trouble into your home or relationships?',
      act: 'What is one way you could choose peace or love over "more" this week?',
    },
    context:
      'A fattened calf was a rare luxury kept for feasts; ordinary meals were mostly bread, pulses and vegetables. 17:1 makes a similar point: "Better is a dry morsel with quietness, than a house full of feasting with strife."',
  },
  {
    id: 'prov-29-7',
    book: 'Proverbs',
    chapter: 29,
    verseStart: 7,
    gist: 'Good people care enough about justice for the poor to learn what they face.',
    keyword: { word: 'knowledge', distractors: ['wealth', 'power', 'status'] },
    topics: ['justice', 'integrity'],
    meaning:
      'Caring about fairness for poor people is a mark of a righteous person. The verse is about knowledge as well as feeling: the righteous take the trouble to understand what the poor are up against, while the wicked show no interest in understanding. Justice starts with paying attention. That can mean learning how housing, debt or a court process actually treats someone with little money or power.',
    practice:
      'Spend fifteen minutes learning how one issue affecting people with little money works where you live — housing, debt, access to legal help — from a reliable source such as a local advice service or someone who works on it. If you are facing this yourself, find out what help exists for you.',
    prompts: {
      understand: 'Why might the proverb set caring about justice against having no concern for knowledge?',
      reflect: 'Which struggles of the people around you do you know least about, and is that by choice?',
      act: 'What is one thing you could learn or do this week to understand someone\'s situation before forming a view?',
    },
    context:
      'More literally, the righteous person "knows the cause of the poor", using a word for a legal case. 31:8 uses the same word: "Open your mouth for the mute, in the cause of all who are left desolate."',
  },
  {
    id: 'prov-22-22-23',
    book: 'Proverbs',
    chapter: 22,
    verseStart: 22,
    verseEnd: 23,
    gist: 'Never take advantage of poor people\'s weakness; God himself takes up their case.',
    keyword: { word: 'exploit', distractors: ['help', 'pity', 'respect'] },
    topics: ['justice', 'money', 'faith'],
    meaning:
      'Do not exploit poor people because they are easy to exploit, and do not crush the needy in court. Weakness is not an opportunity. The warning has teeth: Yahweh himself will take up their case against those who prey on them. Today it covers hidden charges, small print written to trap, and using rules or process against people who cannot afford to fight back.',
    practice:
      'Think of someone who depends on you and has little power to push back — a worker, a tenant, a supplier, a relative. Check today that you are treating them as you would if they could easily push back.',
    prompts: {
      understand: 'Why does the proverb say "because he is poor", and what does that reveal about how exploitation works?',
      reflect: 'Where do you hold power over someone who would find it hard to challenge you?',
      act: 'What is one way you could use that position fairly and generously this week?',
    },
    context:
      'The Hebrew says "in the gate", where elders heard disputes in an ancient town (compare Ruth 4:1–2). "Plead their case" is legal language: God is pictured as the advocate of people with no one else to defend them, as in 23:10–11.',
  },
  {
    id: 'prov-3-11-12',
    book: 'Proverbs',
    chapter: 3,
    verseStart: 11,
    verseEnd: 12,
    gist: 'When God corrects you, it is a sign of his love, not of rejection.',
    keyword: { word: 'discipline', distractors: ['temple', 'harvest', 'promise'] },
    topics: ['faith', 'discipline', 'humility'],
    meaning:
      'Correction from God is not a sign that he has given up on you; the proverb says it is a sign of love. The picture is a father who corrects a child because he delights in them and wants them to grow, not because he wants to crush them. "Don\'t be weary" admits that correction can be tiring and unwelcome. The invitation is to receive it as care, and to let it change you, rather than resenting it.',
    practice:
      'Think of one piece of correction you have received recently, from your conscience, from Scripture or from someone who cares about you. Write down what it might be teaching you, and one small change you could make in response.',
    prompts: {
      understand: 'Why might the proverb link correction with love and delight rather than with anger?',
      reflect: 'How do you usually respond when you sense you are being corrected: with resentment, weariness or openness?',
      act: 'What is one area where you could welcome correction this week instead of resisting it?',
    },
    context:
      'The letter to the Hebrews quotes these verses (Hebrews 12:5–6) to encourage readers facing hardship, adding that discipline is painful at the time but bears good fruit later.',
    judgement:
      'This does not mean every illness, loss or setback is God punishing you; Proverbs itself knows that people can lose what they have through others’ injustice (13:23). Nor does the picture of a father excuse harsh treatment of children. The correction it describes comes from love and leads to life.',
    misreading: 'Every illness or setback in your life is God punishing you for something you did wrong.',
  },
  {
    id: 'prov-9-8',
    book: 'Proverbs',
    chapter: 9,
    verseStart: 8,
    gist: 'Correction lands well with the teachable and badly with those who mock it.',
    keyword: { word: 'scoffer', distractors: ['brother', 'servant', 'neighbour'] },
    topics: ['wisdom', 'humility', 'relationships'],
    meaning:
      'How someone receives correction says a lot about them. A scoffer, someone who mocks wisdom and anyone offering it, tends to resent being corrected; a wise person tends to value both the honesty and the one who offered it. The proverb is practical: think before spending effort correcting someone who has shown they will only throw it back. It is also a mirror. Which of the two do you sound like when someone corrects you?',
    practice:
      'Before giving someone advice or correction today, ask yourself whether they are likely to hear it. If they have shown they will only throw it back, consider whether this is the moment to speak.',
    prompts: {
      understand: 'Why might a scoffer end up hating the person who corrects them, while a wise person ends up loving them?',
      reflect: 'When were you last corrected, and did you respond more like the scoffer or the wise person?',
      act: 'If someone keeps throwing your advice back at you, what will you do differently the next time you are tempted to correct them?',
    },
    context:
      'The next verse continues the thought: "Instruct a wise person, and he will be still wiser." The mocker who will not be taught is a recurring figure in chapters 1–9 (1:22, 9:7).',
    judgement:
      'This is not a reason to write people off, or to stay silent when someone is causing harm. It is advice about when to spend your words, and a check on yourself: it is easy to cast others as scoffers and yourself as the wise one.',
    misreading: 'Once someone has mocked correction, they are beyond help and you should give up on them for good.',
  },
  {
    id: 'prov-10-12',
    book: 'Proverbs',
    chapter: 10,
    verseStart: 12,
    gist: 'Resentment keeps conflict alive; grace lets offences go instead of replaying them.',
    keyword: { word: 'love', distractors: ['silence', 'wealth', 'pride'] },
    topics: ['relationships', 'emotions'],
    meaning:
      'Hatred keeps a quarrel going: it remembers every slight, retells it and looks for the next one. Love does the opposite. "Covers" here means it does not keep exposing or replaying another person\'s faults; it chooses to let things go rather than keep score. Most families and workplaces know both patterns: the old grievance that resurfaces in every argument, and the person who quietly lets a small wrong pass so that peace can return.',
    practice:
      'Think of a small, old grievance you tend to bring up again. Decide today not to mention it in your next disagreement, and notice whether the conversation goes differently.',
    prompts: {
      understand: 'What is the difference between love "covering" a wrong and simply pretending it never happened?',
      reflect: 'Is there a grievance you keep stirring up, in conversation or in your own head?',
      act: 'What is one wrong you could choose to let go of this week?',
    },
    context: 'The second line is echoed in the New Testament: 1 Peter 4:8 says that love covers a multitude of sins.',
    judgement:
      'Covering wrongs means not raking them up, gossiping about them or keeping score. It does not mean hiding abuse or crime, or keeping quiet when someone is at risk. Love can let go of a personal slight and still report real harm.',
    misreading: 'Love means keeping quiet about abuse or serious wrongdoing so that the peace is kept.',
  },
  {
    id: 'prov-13-12',
    book: 'Proverbs',
    chapter: 13,
    verseStart: 12,
    gist: 'Long waiting for something you hope for drains you; seeing it come brings new life.',
    keyword: { word: 'deferred', distractors: ['shared', 'spoken', 'renewed'] },
    topics: ['emotions'],
    meaning:
      'Hope that keeps being put off wears a person down. The proverb is honest about this: waiting for a diagnosis, a job, a child, a reconciliation or a home can make the heart genuinely sick. When the longing is finally met, it is like "a tree of life", a source of fresh strength. Naming the ache of waiting is not a lack of faith; the proverb simply observes how waiting feels and how much fulfilment restores.',
    practice:
      'If you are waiting on something that matters to you, tell one trusted person how the wait is really affecting you. If someone you know is waiting, ask them how they are holding up, and listen.',
    prompts: {
      understand: 'Why might hope that keeps being put off weigh so heavily on the heart?',
      reflect: 'What are you waiting for at the moment, and how is the waiting affecting you?',
      act: 'How could you support someone this week who is in a long season of waiting?',
    },
    context:
      '"A tree of life" is a recurring image in Proverbs for something that renews and sustains (3:18, 11:30, 15:4), echoing the tree in the garden in Genesis.',
    judgement:
      'This is an observation, not a promise that every longing will be met, or met soon. Feeling heartsick while you wait is not a failure of faith either. Some hopes need grieving and others need patience; telling which is a matter for wisdom and good company.',
    misreading: 'This proverb promises that every longing you hold onto will be fulfilled in the end.',
  },
  {
    id: 'prov-16-24',
    book: 'Proverbs',
    chapter: 16,
    verseStart: 24,
    gist: 'Kind, gracious speech nourishes people, lifting their spirits and even their health.',
    keyword: { word: 'honeycomb', distractors: ['fortress', 'treasure', 'furnace'] },
    topics: ['speech', 'relationships', 'emotions'],
    meaning:
      'Gracious words are compared to honey from the comb, a prized sweetness that could revive someone who was weary (compare 1 Samuel 14:27). Kind speech is not just pleasant; it does people good, inside and out. In Hebrew poetry the bones often stand for a person\'s whole frame. A word of thanks or a warm greeting can restore someone, and a habit of such words changes the feel of a place.',
    practice:
      'Say one specific, true and kind thing to someone today that you would normally only think: what they did well, or what you appreciate about them.',
    prompts: {
      understand: 'What does comparing words to honey suggest about their effect on people?',
      reflect: 'Whose kind words have done you good, and what did they say?',
      act: 'Where in an ordinary day do your words tend to turn sharp, and what pleasant word could become your habit there instead?',
    },
    context: 'Honey is a picture again in 24:13–14, this time for how good wisdom is for the soul.',
  },
  {
    id: 'prov-17-28',
    book: 'Proverbs',
    chapter: 17,
    verseStart: 28,
    gist: 'Even a fool can seem wise by staying quiet; holding your tongue can hide what you lack.',
    keyword: { word: 'silent', distractors: ['busy', 'sober', 'awake'] },
    topics: ['speech', 'wisdom', 'humility'],
    meaning:
      'There is gentle humour here: even a fool can be taken for wise, as long as he stops talking. Silence buys time to think, and it hides ignorance that speech would show. The proverb is not praising pretending; it is pointing to the value of restraint. In a meeting or a heated family discussion, the person who listens and speaks briefly is often trusted more than the one who fills every pause.',
    practice:
      'In one conversation today, wait a moment before answering, and leave out one comment you would usually add. Notice what you learn by listening instead.',
    prompts: {
      understand: 'Why might silence make someone appear wiser than they are?',
      reflect: 'When have you said more than you needed to, and what did it cost you?',
      act: 'In which setting this week could you practise speaking less and listening more?',
    },
    judgement:
      'This is not a rule that silence is always wise. Proverbs also urges speaking up for others and giving honest advice. Holding back an unneeded comment is wise; staying quiet about harm, or never asking a question for fear of looking foolish, is not.',
    misreading: 'Staying quiet is always the wise choice, so you should never speak up or ask a question.',
  },
  {
    id: 'prov-18-17',
    book: 'Proverbs',
    chapter: 18,
    verseStart: 17,
    gist: 'The first account you hear can sound convincing until the other side is heard.',
    keyword: { word: 'questions', distractors: ['thanks', 'praises', 'follows'] },
    topics: ['justice', 'decisions', 'relationships'],
    meaning:
      'In a dispute, the first person to tell the story usually sounds right, because there is nothing yet to set against it. The proverb pictures a court: the case seems settled until someone else comes and cross-examines it. Whether you are a manager hearing a complaint, a parent sorting out an argument or someone reading the news, it is wise to hold your conclusion until you have heard more than one side.',
    practice:
      'The next time you hear about a conflict between other people, hold back from taking a side until you have asked, at least to yourself, what the other person would say.',
    prompts: {
      understand: 'Why does the first version of a story often seem right?',
      reflect: 'When have you taken a side too quickly and later learned there was more to it?',
      act: 'Is there a situation this week where you could seek out the other side before deciding?',
    },
    judgement:
      'Hearing both sides does not make every account equally credible, or mean someone who reports abuse must face the person they accuse. It means not deciding on one telling alone. Careful listening protects vulnerable people; it is not a reason to doubt them.',
    misreading: 'Whoever speaks first is probably not telling the truth, so their story deserves suspicion.',
  },
  {
    id: 'prov-18-24',
    book: 'Proverbs',
    chapter: 18,
    verseStart: 24,
    gist: 'Many casual companions can leave you exposed; one loyal friend can be closer than kin.',
    keyword: { word: 'brother', distractors: ['shadow', 'servant', 'neighbour'] },
    topics: ['relationships'],
    meaning:
      'Having lots of companions is not the same as having friends. The first line warns that a wide circle of shallow connections can leave a person let down, even ruined, when trouble comes. The second points to something rarer: a friend whose loyalty runs deeper than family ties. Hundreds of contacts or followers can sit alongside real loneliness. One faithful friend who stays when things go wrong is worth far more.',
    practice:
      'Tell one friend who has stood by you what their loyalty has meant, asking for nothing in return. If no one comes to mind, take one step today to deepen a friendship that could grow that close.',
    prompts: {
      understand: 'What is the difference between a companion and a friend who sticks close?',
      reflect: 'What makes a friendship one that would hold in a crisis, and which of yours are growing that way?',
      act: 'How could you be a friend who sticks close to someone this week?',
    },
    context:
      'The Hebrew of the first line is difficult and translations vary. Some read it as a warning that many companions may bring ruin, others as saying that a person with many friends may still lack a true one. The contrast with the loyal friend is clear either way.',
  },
  {
    id: 'prov-19-17',
    book: 'Proverbs',
    chapter: 19,
    verseStart: 17,
    gist: 'Kindness to poor people is something God takes personally and promises to repay.',
    keyword: { word: 'lends', distractors: ['owes', 'sells', 'bows'] },
    topics: ['money', 'justice', 'faith'],
    meaning:
      'Showing kindness to someone in need is pictured as a loan to God himself, and God is a debtor who always repays. The poor person is not expected to pay it back; Yahweh takes the debt on. This gives ordinary generosity, such as a meal, a bill quietly covered or time given, a surprising dignity. How we treat people who cannot repay us is, in the end, part of how we treat God.',
    practice:
      'Do one practical kindness today for someone who cannot pay you back, and do it quietly, without mentioning it to anyone.',
    prompts: {
      understand: 'Why might the proverb describe kindness to the poor as lending to God rather than simply giving?',
      reflect: 'Who in your life could never repay you, and how do you treat them?',
      act: 'What is one generous act you could do this week that no one would see?',
    },
    context:
      'Compare 14:31: "He who oppresses the poor shows contempt for his Maker." Jesus makes a similar point in Matthew 25:40, where kindness to the least is kindness to him.',
    judgement:
      'The reward is God\'s to give, in his own way and time; it is not a scheme for getting rich by giving. Nor does it make people in need a means to your own blessing. The pity the proverb praises looks at the person, not at the return.',
    misreading: 'Giving to poor people is a reliable way to make yourself richer.',
  },
  {
    id: 'prov-20-1',
    book: 'Proverbs',
    chapter: 20,
    verseStart: 1,
    gist: 'Alcohol can make fools of people and stir up fights; letting it lead you is unwise.',
    keyword: { word: 'mocker', distractors: ['healer', 'teacher', 'servant'] },
    topics: ['discipline', 'wisdom'],
    meaning:
      'Wine and beer are pictured as troublemakers: one mocks, the other picks fights. Drink can loosen judgement until people say and do what they would never choose sober, from cruel words to violence to regret the next morning. The proverb does not say drinking itself is foolish. It says being "led astray" by it is: letting alcohol rather than wisdom decide how you speak, act and spend the evening.',
    practice:
      'If you drink, decide before your next occasion how much you will have, and stick to it. If you are with someone who is drinking heavily, look out for them rather than going along.',
    prompts: {
      understand: 'Why might the proverb describe wine as a mocker and beer as a brawler?',
      reflect: 'Has alcohol, yours or someone else\'s, ever led a situation somewhere you regretted?',
      act: 'What is one boundary around drinking that would be wise for you this week?',
    },
    context:
      'Proverbs warns about heavy drinking at length in 23:29–35, while also using wine as a picture of good things (3:10, 9:5).',
    judgement:
      'The verse does not condemn everyone who drinks; its warning is about being led astray. If drinking has a hold on you or someone you love, that is a reason to look for help and support, not a reason for shame.',
    misreading: 'Anyone who has ever had a glass of wine or a pint of beer is a fool.',
  },
  {
    id: 'prov-22-24-25',
    book: 'Proverbs',
    chapter: 22,
    verseStart: 24,
    verseEnd: 25,
    gist: 'Close company with hot-tempered people tends to teach you their ways and harm you.',
    keyword: { word: 'ensnare', distractors: ['enrich', 'protect', 'comfort'] },
    topics: ['relationships', 'emotions', 'decisions'],
    meaning:
      'Anger is catching. Spend enough time close to someone who flares up easily and you start to pick up their habits: the sharp reply, the grudge, the sense that shouting gets results. The proverb warns that this is a trap for "your soul", your whole life. It is about whom you choose as close companions and allies, not about avoiding anyone who has ever been angry.',
    practice:
      'Notice whose habits you have been picking up lately. If someone\'s temper is rubbing off on you, plan one way to spend a little less time in that atmosphere, or to respond differently when you are in it.',
    prompts: {
      understand: 'Why might anger be especially easy to learn from someone else?',
      reflect: 'Whose temper, or calm, has rubbed off on you over the years?',
      act: 'What is one way you could guard yourself against picking up someone\'s anger this week?',
    },
    context:
      'These verses belong to the words of the wise (22:17–24:22). The Egyptian teaching text that many scholars compare with this section also warns against befriending a hot-tempered man.',
    judgement:
      'This is not a call to abandon anyone who struggles with anger, such as a relative working to change. It is about choosing close companions. Where someone\'s anger puts you in danger, though, your safety comes first, and leaving is not a failure of love.',
    misreading: 'You should cut off anyone who ever loses their temper, even family who are trying to change.',
  },
  {
    id: 'prov-24-17-18',
    book: 'Proverbs',
    chapter: 24,
    verseStart: 17,
    verseEnd: 18,
    gist: 'Don\'t gloat when someone who opposed you falls; God takes that gloating seriously.',
    keyword: { word: 'wrath', distractors: ['mercy', 'favour', 'blessing'] },
    topics: ['emotions', 'relationships', 'humility'],
    meaning:
      'When someone who has opposed you falls, it is tempting to feel a rush of satisfaction. The proverb says do not celebrate it, even inwardly. Verse 18 gives a sharp reason: gloating displeases God, and he may turn his anger away from your enemy. God cares about the heart of the one gloating as well as the wrongs of the enemy. Judgement belongs to him, and it is not a spectator sport.',
    practice:
      'If you notice yourself enjoying someone\'s misfortune today, perhaps a rival, an ex or a public figure, pause. Instead of commenting, pray for them or simply let the moment pass.',
    prompts: {
      understand: 'Why might God turn his anger away from an enemy when someone gloats over them?',
      reflect: 'When someone you dislike struggles, what is your first reaction, and where does it come from?',
      act: 'How could you respond to a rival\'s setback this week without gloating?',
    },
    context:
      'The reasoning in verse 18 has puzzled readers. Many take it to mean that God opposes the proud heart of the one who gloats, so the gloater should look to themselves rather than relish another\'s ruin.',
    judgement:
      'Verse 18 is not a tactic for making sure an enemy suffers more. Nor does it forbid relief or gratitude when someone who caused harm is stopped or held to account. What it rules out is delight in another person\'s ruin.',
    misreading: 'Hide your joy at an enemy\'s downfall, so that God will punish them even more.',
  },
  {
    id: 'prov-24-33-34',
    book: 'Proverbs',
    chapter: 24,
    verseStart: 33,
    verseEnd: 34,
    gist: 'Small, repeated putting off adds up until need arrives suddenly and with force.',
    keyword: { word: 'robber', distractors: ['guest', 'friend', 'neighbour'] },
    topics: ['work', 'discipline', 'money'],
    meaning:
      'These lines close a short scene: the teacher walks past a lazy man\'s field, overgrown with thorns and its wall broken down, and draws a lesson. No single nap ruined the field. It was "a little" sleep, again and again, until need arrived like an intruder, suddenly and with force. Small postponements feel harmless, but neglected work, repairs or bills tend to catch up all at once.',
    practice:
      'Today, when you hear yourself say \'just a minute\' or \'later\' to a small job such as a form or a bill, take that phrase as your cue to start it there and then.',
    prompts: {
      understand: 'Why does the proverb stress "a little" rather than a lot?',
      reflect: 'What have you been putting off a little at a time?',
      act: 'What one small, steady habit could stop something important from being overrun this week?',
    },
    context:
      'These verses end the scene of the neglected field in 24:30–34. The same words appear in 6:10–11, after the lesson of the ant, so the book uses the saying twice.',
    judgement:
      'This is not a claim that poverty always comes from laziness; Proverbs knows of poverty caused by injustice (13:23). Nor is rest a fault, since sleep is a gift. The warning is about steady neglect of work that is yours to do.',
    misreading: 'Everyone who is poor must have been lazy, and every rest is a step towards ruin.',
  },
  {
    id: 'prov-26-20',
    book: 'Proverbs',
    chapter: 26,
    verseStart: 20,
    gist: 'Quarrels burn out when nobody keeps passing the story on, like a fire without fuel.',
    keyword: { word: 'gossip', distractors: ['kindness', 'patience', 'wisdom'] },
    topics: ['speech', 'relationships'],
    meaning:
      'A fire needs fuel, and a quarrel needs talk. Take away the wood and the fire dies; take away the person who keeps carrying the story from one side to the other and the quarrel calms. Many office feuds and family rifts are kept alive less by the original problem than by people repeating who said what. Refusing to pass it on can be the most peaceful thing you do.',
    practice:
      'The next time someone brings you news of a conflict between others, do not repeat it. If it fits, gently ask whether they have spoken to the person directly.',
    prompts: {
      understand: 'Why does the proverb compare gossip to wood on a fire?',
      reflect: 'Are you ever the one carrying fuel between people in a disagreement?',
      act: 'Which conversation this week could you let go quiet by not passing something on?',
    },
    context:
      'The next verse continues the image: "As coals are to hot embers, and wood to fire, so is a contentious man to kindling strife."',
    judgement:
      'Telling someone who can help about harm done to you or others is not gossip. Reporting abuse, seeking advice or warning someone at risk can be right. Gossip passes stories on to stir things up, not to put them right.',
    misreading: 'Telling anyone about harm done to you is gossip and will only keep the trouble going.',
  },
  {
    id: 'prov-27-2',
    book: 'Proverbs',
    chapter: 27,
    verseStart: 2,
    gist: 'Let recognition come from others rather than advertising your own achievements.',
    keyword: { word: 'praise', distractors: ['blame', 'correct', 'judge'] },
    topics: ['humility', 'speech'],
    meaning:
      'Self-praise sounds hollow, however true it is. The proverb says to let someone else, even a stranger, speak well of you. Praise from others carries weight because it is given freely, while self-praise invites suspicion and wears people out. This is not false modesty; it is a quiet confidence that does good work and lets the work speak, rather than constantly drawing attention to itself.',
    practice:
      'Go through today without mentioning any of your own achievements unprompted. If you notice the urge, use it to praise someone else\'s work instead.',
    prompts: {
      understand: 'Why does praise from a stranger count for more than praise from your own mouth?',
      reflect: 'Where are you most tempted to draw attention to yourself?',
      act: 'Whose good work could you notice and praise this week?',
    },
    judgement:
      'This does not forbid describing your skills honestly when it is needed, in a job application, an interview or a review. It warns against boasting and fishing for admiration, not against telling the truth about yourself.',
    misreading: 'You should never mention your own abilities, even when applying for a job.',
  },
  {
    id: 'prov-28-1',
    book: 'Proverbs',
    chapter: 28,
    verseStart: 1,
    gist: 'A guilty conscience jumps at shadows; a clear one can face things with courage.',
    keyword: { word: 'lion', distractors: ['lamb', 'dove', 'mouse'] },
    topics: ['integrity', 'emotions'],
    meaning:
      'Guilt makes people jumpy. Someone hiding wrongdoing reacts to threats that are not there: a ringing phone, an email from the boss, a knock at the door. Someone with nothing to hide can stand firm when real pressure comes. The contrast is not between anxious and confident personalities, but between a life with something to conceal and one with a clear conscience. Integrity brings a freedom that a cover-up never can.',
    practice:
      'If something you have hidden is making you jumpy, take one step today towards putting it right: owning it to someone, returning something or making a call you have been avoiding.',
    prompts: {
      understand: 'Why might wrongdoing make someone afraid even when no one is chasing them?',
      reflect: 'Where in your life would a clear conscience let you face pressure with more courage?',
      act: 'Which call, message or conversation have you been dodging out of unease, and when will you face it?',
    },
    judgement:
      'Feeling anxious or easily startled is not proof that you have done something wrong. Anxiety has many causes, and many fearful people have nothing to hide. The proverb describes what guilt does, not what every fear means.',
    misreading: 'If you often feel anxious or afraid, you must have done something wrong.',
  },
  {
    id: 'prov-29-18',
    book: 'Proverbs',
    chapter: 29,
    verseStart: 18,
    gist: 'Without God\'s guidance people run wild; living by his teaching brings blessing.',
    keyword: { word: 'revelation', distractors: ['king', 'harvest', 'army'] },
    topics: ['faith', 'wisdom', 'discipline'],
    meaning:
      'The word "revelation" here means a message from God, the kind a prophet receives. Where that guidance is missing or ignored, people "cast off restraint": they do whatever they like, and a community starts to come apart. The second line turns to the individual: the one who keeps God\'s teaching is blessed. Clear, trusted guidance about what is good holds people and communities together.',
    practice:
      'Pick one area where you tend to make up your own rules, such as money or how you speak about others, and set yourself one limit there for today.',
    prompts: {
      understand: 'Why might people cast off restraint when there is no word from God to guide them?',
      reflect: 'Where in your life do you tend to make up the rules as you go?',
      act: 'What is one habit that would keep you closer to God\'s teaching this week?',
    },
    context:
      'Older English versions read "Where there is no vision, the people perish", and the line is often quoted about goals and leadership. The Hebrew word refers to prophetic revelation, and "cast off restraint" is closer to its sense than "perish".',
    judgement:
      'The verse is not about mission statements or ambitious goals, though it is often quoted that way. Its concern is guidance from God and living by it. Plans and vision can be good, but lacking a grand vision is not what the proverb warns against.',
    misreading: 'Any organisation without a bold vision statement is doomed to fail.',
  },
  {
    id: 'prov-30-5',
    book: 'Proverbs',
    chapter: 30,
    verseStart: 5,
    gist: 'What God says can be trusted completely, and he protects those who run to him.',
    keyword: { word: 'flawless', distractors: ['fragile', 'hidden', 'costly'] },
    topics: ['faith', 'wisdom'],
    meaning:
      'Agur, who began by confessing how little he understands, turns to the one thing he is sure of: God\'s word is "flawless", like metal refined until no impurity is left. The second line moves from words to person: God himself is a shield for those who take refuge in him. Trusting what God says and trusting God belong together. When your own understanding runs out, his word does not.',
    practice:
      'Choose one promise of God from Scripture that speaks to something you are facing, write it down, and keep it where you will see it today.',
    prompts: {
      understand: 'Why might Agur move straight from God\'s words being flawless to God being a shield?',
      reflect: 'Where are you looking for refuge at the moment, and is it a safe place?',
      act: 'How could you take refuge in God in one specific worry this week?',
    },
    context:
      'Psalm 18:30 says almost the same thing. The next verse adds a warning: "Don\'t you add to his words, lest he reprove you, and you be found a liar."',
    judgement:
      'Calling God a shield does not promise that the faithful are spared illness, loss or harm; Scripture is full of faithful people who suffered. It speaks of a refuge held by God, even in trouble.',
    misreading: 'People who truly trust God will never face illness, loss or harm.',
  },
  {
    id: 'prov-31-4-5',
    book: 'Proverbs',
    chapter: 31,
    verseStart: 4,
    verseEnd: 5,
    gist: 'Those with power over others must stay clear-headed, so the vulnerable get justice.',
    keyword: { word: 'pervert', distractors: ['defend', 'uphold', 'honour'] },
    topics: ['justice', 'discipline', 'integrity'],
    meaning:
      'King Lemuel\'s mother warns him that drink and power are a dangerous mix. A ruler clouded by drink forgets the law and twists justice, and those who suffer most are the "afflicted", who have no one else to stand up for them. The principle reaches anyone with power over others: managers, judges, parents, carers. The more people depend on your judgement, the more it matters to keep a clear head.',
    practice:
      'Think of a role where others depend on your decisions. Name one thing that clouds your judgement in it, whether drink, tiredness or anger, and set one limit on it today.',
    prompts: {
      understand: 'Why does Lemuel\'s mother connect a ruler\'s drinking with harm to the afflicted?',
      reflect: 'Who depends on your judgement, and what tends to cloud it?',
      act: 'What is one way you could protect your clear-headedness for the sake of others this week?',
    },
    context:
      'These are words King Lemuel\'s mother taught him (31:1). Interpreters differ on the verses that follow (31:6–7), which say strong drink should go instead to the one who is perishing: some read them as comfort for the dying, others as a sharp contrast with the king\'s duty.',
  },
  {
    id: 'prov-31-30',
    book: 'Proverbs',
    chapter: 31,
    verseStart: 30,
    gist: 'Looks and appeal fade; reverence for God is what deserves lasting praise.',
    keyword: { word: 'Charm', distractors: ['Kindness', 'Courage', 'Patience'] },
    topics: ['faith', 'integrity'],
    meaning:
      'Near the end of the poem about the "worthy woman", the book names what matters most. Charm can mislead and beauty fades, but reverence for God lasts and deserves praise. The poem has already praised her work, wisdom and kindness; here it names their root. In a culture that rewards appearance and image, this is a reminder to value, in others and in yourself, the character that will still be there in forty years.',
    practice:
      'When you notice yourself judging someone, or yourself, by appearance today, name one quality of character you value in them instead, and if it fits, tell them.',
    prompts: {
      understand: 'Why might charm be called deceitful and beauty fleeting?',
      reflect: 'How much of your time and worry goes into how you come across, compared with who you are becoming?',
      act: 'Whose character, rather than appearance, could you honour this week?',
    },
    context:
      'This verse comes near the close of the acrostic poem of 31:10–31. It echoes the book\'s motto, "The fear of Yahweh is the beginning of knowledge" (1:7), so the book ends where it began.',
    judgement:
      'It does not say beauty is bad or that caring for your appearance is wrong; "vain" here means fleeting, not sinful. Nor is it only for women: the reverence it praises is the aim of the whole book, for everyone.',
    misreading: 'Caring about beauty or your appearance at all is sinful and shows a lack of faith.',
  },
  {
    id: 'prov-1-10',
    book: 'Proverbs',
    chapter: 1,
    verseStart: 10,
    gist: 'When others want you to join them in doing wrong, say no, even at the cost of belonging.',
    keyword: { word: 'entice', distractors: ['praise', 'rebuke', 'visit'] },
    topics: ['decisions', 'relationships', 'integrity'],
    meaning:
      'The book\'s first lesson is a father warning a young person about a gang. The pull is not described as a monster; it is friendly and exciting, an offer of easy money and belonging (1:13–14). The father\'s answer is short: don\'t consent. Wrongdoing often arrives as an invitation from people you like, and the easiest moment to refuse is at the start, before you have taken the first step with them.',
    practice:
      'Decide in advance on one simple sentence you can use when someone invites you into something you know is wrong, such as "I\'m going to sit this one out", so that saying no is easier in the moment.',
    prompts: {
      understand: 'Why might the father describe the invitation as friendly and exciting rather than obviously dangerous?',
      reflect: 'Where do you feel the pull to go along with others, even when something in you says no?',
      act: 'What is one situation this week where you could decide ahead of time how you will respond?',
    },
    context:
      'Verses 11–19 spell out the invitation: ambush the innocent and share the spoils. The father adds that such schemes end up trapping the people who set them (1:18).',
    judgement:
      'This is about refusing to join in harm, not about cutting yourself off from everyone who believes or lives differently. The invitation in the passage is to ambush the innocent for gain (1:11). You can stay kind to people while declining what they are doing.',
    misreading: 'You should cut off any friend who does not share your faith or your values.',
  },
  {
    id: 'prov-2-6',
    book: 'Proverbs',
    chapter: 2,
    verseStart: 6,
    gist: 'Real insight ultimately comes from God, so it is worth asking him for it.',
    keyword: { word: 'gives', distractors: ['hides', 'sells', 'withholds'] },
    topics: ['wisdom', 'faith'],
    meaning:
      'Wisdom is not only something you work out for yourself; it is something God gives. This verse comes straight after a call to search for wisdom like hidden treasure (2:4), so the two belong together: you seek, and God gives. Knowledge and understanding come "out of his mouth", which suggests they come through what he has said. Asking God for wisdom is not a shortcut around thinking; it is the humble starting point for it.',
    practice:
      'Before a decision or conversation you are unsure about today, ask God plainly for wisdom in it. Then do your part: gather the facts, and ask one wise person what they think.',
    prompts: {
      understand: 'Why might the verse stress that wisdom is given, straight after telling readers to search hard for it?',
      reflect: 'Where do you most need wisdom that you do not yet have?',
      act: 'How could you both ask for wisdom and actively look for it this week?',
    },
    judgement:
      'Praying for wisdom does not make other people\'s advice unnecessary. Proverbs urges listening to counsel (12:15) and says the wise keep adding to their learning (1:5). God\'s gift often comes through those means, not around them.',
    misreading: 'If you pray for wisdom, you no longer need to study, think hard or ask anyone for advice.',
  },
  {
    id: 'prov-3-9-10',
    book: 'Proverbs',
    chapter: 3,
    verseStart: 9,
    verseEnd: 10,
    gist: 'Honour God with what you earn by giving to him, and look to him as the source of plenty.',
    keyword: { word: 'first', distractors: ['last', 'spare', 'smallest'] },
    topics: ['money', 'faith'],
    meaning:
      'In a farming world, the first fruits were the first and best of the harvest, given to God before anyone knew how big the rest would be. That is an act of trust: it treats God as the owner and giver of everything, not a final item on the budget. The full barns and overflowing vats picture God\'s generosity in the language of a harvest. Today it might mean giving deliberately and early, rather than from whatever happens to be left.',
    practice:
      'Look at how you give, whether money, time or skill. Choose one gift to set aside at the start of your next week or pay period, rather than waiting to see what is left over.',
    prompts: {
      understand: 'What does giving the first fruits say about who you believe owns what you have?',
      reflect: 'Does your giving tend to come from the top, or from whatever is left over?',
      act: 'What is one gift you could set aside at the start of this week, however small?',
    },
    context:
      'Israel\'s law asked for the first fruits of the harvest to be brought to God (Exodus 23:19). Proverbs takes that practice and applies it to the heart and to everyday money.',
    judgement:
      'This is not a formula for getting rich by giving, and lean years are not proof that someone gave too little. Proverbs itself prefers little with the fear of Yahweh to great treasure with trouble (15:16). The promise is God\'s care, not a guaranteed return.',
    misreading: 'If you give enough money to God, he is bound to make you wealthy in return.',
  },
  {
    id: 'prov-4-25-27',
    book: 'Proverbs',
    chapter: 4,
    verseStart: 25,
    verseEnd: 27,
    gist: 'Keep your eyes on the way ahead and refuse the side-turnings that lead to wrong.',
    keyword: { word: 'level', distractors: ['narrow', 'hidden', 'winding'] },
    topics: ['decisions', 'discipline', 'integrity'],
    meaning:
      'These verses picture life as a walk. Look ahead rather than around at every distraction; think about where your feet are going; and don\'t drift off to the right or left into wrong. Making the path "level" suggests clearing away what would trip you up. Many wrong turns begin not as a leap but as a small step to one side, and the verses ask you to notice that step before you take it.',
    practice:
      'Name one side-turning that tends to lead you toward something wrong, such as a conversation, a place or a time of night, and decide today how you will walk past it.',
    prompts: {
      understand: 'Why do you think these verses focus on eyes and feet rather than on big decisions?',
      reflect: 'What has been drawing your attention off to the side lately?',
      act: 'What could you clear out of your path this week so it is easier to keep going straight?',
    },
    context:
      'These verses close a chapter that moves through the whole person: guard your heart (4:23), your mouth (4:24), and now your eyes and feet.',
    judgement:
      'Keeping to the path is not the same as refusing to rethink. Proverbs praises the one who listens to counsel (12:15), and warns that a way can seem right yet lead to death (14:12). Staying focused includes changing course when you learn you were wrong.',
    misreading: 'Once you have chosen a path, you should never change course, even if you find out it was a mistake.',
  },
  {
    id: 'prov-5-21',
    book: 'Proverbs',
    chapter: 5,
    verseStart: 21,
    gist: 'Nothing you do is out of God’s sight; every road you take lies open before him.',
    keyword: { word: 'examines', distractors: ['forgets', 'ignores', 'blesses'] },
    topics: ['integrity', 'faith'],
    meaning:
      'This verse comes in a warning against adultery, and it gives the deepest reason for faithfulness: nothing is hidden from God. What happens in secret, online or behind a closed door is as visible to him as what happens in public. That can be sobering, but it is also steadying: a life lived openly before God has nothing to manage or cover up. Integrity means being the same person whether or not anyone else is watching.',
    practice:
      'Think of one thing you do that you would rather no one saw. Ask yourself whether you would do it differently if it were fully seen, and take one step towards that.',
    prompts: {
      understand: 'Why might a reminder that God sees everything be placed in a warning about unfaithfulness?',
      reflect: 'Is there a part of your life where you behave differently when you think no one is looking?',
      act: 'What would it take to be the same person in private as in public this week?',
    },
    context:
      'Chapter 5 warns a young man against adultery and urges him to delight in his own wife (5:15–20). This verse grounds that advice in God\'s sight of everything.',
    judgement:
      'God\'s seeing is not only a warning. Proverbs says his eyes keep watch on the evil and the good (15:3), so he sees faithfulness and struggle too. This verse is a call to live openly, not to fear every passing thought.',
    misreading: 'God is watching mainly to catch you out, so you should live in fear of every slip.',
  },
  {
    id: 'prov-6-16-19',
    book: 'Proverbs',
    chapter: 6,
    verseStart: 16,
    verseEnd: 19,
    gist: 'God detests a proud look, lies, violence, scheming and setting people against each other.',
    keyword: { word: 'mischief', distractors: ['market', 'work', 'shelter'] },
    topics: ['justice', 'integrity', 'speech'],
    meaning:
      'This list uses a Hebrew pattern, "six… seven", to build to a climax. It moves through the body, from eyes and tongue to hands, heart and feet, and then names two kinds of people: the lying witness and the one who stirs up division. The last item may be the point: God especially hates what breaks apart families and communities. The list works best as a mirror rather than a weapon, asking which of these could take root in you.',
    practice:
      'Pick the item on the list you are most prone to, such as exaggerating, a superior look or passing on a story that divides, and watch for it deliberately today.',
    prompts: {
      understand: 'Why might the list end with the person who sows discord, rather than with violence?',
      reflect: 'Which of these seven could quietly take root in your own life?',
      act: 'Where could you help to bring people together this week rather than letting division grow?',
    },
    context:
      'Counting "six… seven" is a Hebrew way of building a list to its high point. Similar numbered sayings appear in chapter 30.',
    judgement:
      'The list names behaviour God hates, not people beyond his mercy. Proverbs promises mercy to whoever confesses and renounces wrongdoing (28:13), so the list is a warning to turn back, not a sentence already passed.',
    misreading: 'Anyone who has ever told a lie or stirred up trouble is hated by God for good.',
  },
  {
    id: 'prov-8-11',
    book: 'Proverbs',
    chapter: 8,
    verseStart: 11,
    gist: 'Wisdom is worth more than anything money can buy or the heart could want.',
    keyword: { word: 'rubies', distractors: ['honey', 'sleep', 'laughter'] },
    topics: ['wisdom', 'money'],
    meaning:
      'This verse sits inside Wisdom\'s own speech in chapter 8, though for a moment it speaks of her in the third person, echoing 3:15. Its claim is bold: nothing you could want, not even the most precious jewels, compares with her. Wealth can be lost, spent or stolen, and it cannot tell you how to live. Wisdom shapes how you use everything else you have, so it is worth seeking more eagerly than any possession.',
    practice:
      'Notice how much time and attention you give today to getting or managing things. Set aside a little of that time instead to read, ask advice or think through a decision you face.',
    prompts: {
      understand: 'Why might wisdom be worth more than wealth, even to someone who needs money?',
      reflect: 'What do you spend more energy pursuing at the moment: wisdom or possessions?',
      act: 'What would it look like to seek wisdom this week as eagerly as you might hunt for a bargain?',
    },
    context:
      'In chapter 8 wisdom is pictured as a woman calling out in public places, and 8:10 sets her instruction above silver and gold.',
    judgement:
      'Valuing wisdom above wealth does not make money unimportant. Proverbs tells readers to know well the state of their flocks (27:23), which is careful money management in a farming world. Wisdom includes handling money well; it simply refuses to let money rule.',
    misreading: 'A wise person does not need to think about money or plan their finances at all.',
  },
  {
    id: 'prov-12-11',
    book: 'Proverbs',
    chapter: 12,
    verseStart: 11,
    gist: 'Steady work on what is yours to do provides; restless chasing after quick wins does not.',
    keyword: { word: 'fantasies', distractors: ['wisdom', 'justice', 'harvests'] },
    topics: ['work', 'decisions', 'money'],
    meaning:
      'The farmer who works his own land, season after season, ends up with bread on the table. The person who chases empty schemes shows a lack of sense. The contrast is between steady, unglamorous effort on what is in front of you and the restless hunt for a shortcut. Today the shortcut might be a get-rich-quick scheme, a perfect job somewhere else or a plan that is always about to start.',
    practice:
      'Choose one ordinary responsibility you have been neglecting while thinking about something more exciting, and give it your full attention for half an hour today.',
    prompts: {
      understand: 'Why does the proverb link working your own land with having enough?',
      reflect: 'Is there an exciting idea that keeps pulling your attention away from the work in front of you?',
      act: 'What is one patch of your own ground you could tend faithfully this week?',
    },
    context:
      'A near-identical saying appears in 28:19, which adds that the one who chases fantasies will have his fill of poverty.',
    judgement:
      'This is not a warning against hope or ambition. Proverbs says the plans of the diligent lead to profit (21:5). The problem is a dream that replaces steady work rather than directing it, or one that cannot survive an honest look at the facts.',
    misreading: 'Having big dreams or planning a new venture is foolish; you should stick to what you already do.',
  },
  {
    id: 'prov-12-22',
    book: 'Proverbs',
    chapter: 12,
    verseStart: 22,
    gist: 'Lies are hateful to God, and he treasures people whose lives are honest.',
    keyword: { word: 'delight', distractors: ['servants', 'witnesses', 'students'] },
    topics: ['integrity', 'speech', 'faith'],
    meaning:
      '"Abomination" is one of the strongest words in Proverbs: something God finds deeply offensive. Lies are not a harmless social habit to him. Notice the contrast, though: not those who speak the truth, but "those who do the truth". Honesty is something you live, in promises kept, figures reported straight and a life that matches your words. People like that, the proverb says, bring God joy.',
    practice:
      'Notice the small untruths that come easily, such as an excuse, an exaggeration or "nearly finished". For one day, replace each with the plain truth, said kindly.',
    prompts: {
      understand: 'What is the difference between speaking the truth and doing it?',
      reflect: 'Where are small untruths most tempting for you: at work, at home or online?',
      act: 'Is there a promise you could follow through on this week, so that your life matches your words?',
    },
    judgement:
      'Honesty is not the same as telling everyone everything. Proverbs praises the one who keeps a secret (11:13), and some things are not yours to share. The verse condemns deceiving people, not discretion, privacy or kindness in what you choose to say.',
    misreading: 'Keeping a confidence or choosing not to share something is just as bad as lying.',
  },
  {
    id: 'prov-13-24',
    book: 'Proverbs',
    chapter: 13,
    verseStart: 24,
    gist: 'Loving a child includes the effort of guiding and correcting them, not leaving them to drift.',
    keyword: { word: 'careful', distractors: ['afraid', 'unwilling', 'ashamed'] },
    topics: ['relationships', 'discipline'],
    meaning:
      'The heart of this proverb is love. A parent who never guides or corrects a child is not being kind; they are leaving the child without the boundaries they need to grow. Loving discipline is attentive and consistent, not harsh. In the ancient world the rod stood for physical punishment, which was common then. What carries over is the principle, not the method: clear boundaries, calm consequences and patient teaching, given with warmth.',
    practice:
      'If you care for children, think of one boundary that matters and how you could hold it calmly and kindly this week. If you don\'t, think of a young person you could encourage with steady attention.',
    prompts: {
      understand: 'Why might the proverb treat a lack of guidance as a failure of love rather than a kindness?',
      reflect: 'What does correction that feels like love look like to you?',
      act: 'Where could you offer guidance this week that is firm, warm and for someone else\'s good?',
    },
    context:
      'Proverbs returns to the rod several times (for example 22:15, 23:13–14 and 29:15). These sayings come from a culture where physical punishment of children was normal; what they share is a concern that children are not left without guidance.',
    judgement:
      'This verse must never be used to justify hitting, hurting or frightening a child. The rod belonged to its time; what carries over is the fear of a child left without guidance (29:15). If a child is being harmed, or you fear you might harm one, contact your local child protection service or the emergency services.',
    misreading: 'Parents should hit their children, because physical punishment shows that they love them.',
  },
  {
    id: 'prov-14-15',
    book: 'Proverbs',
    chapter: 14,
    verseStart: 15,
    gist: 'The naive go along with every claim; the sensible check before they act.',
    keyword: { word: 'believes', distractors: ['questions', 'doubts', 'fears'] },
    topics: ['decisions', 'wisdom'],
    meaning:
      'The "simple" person in Proverbs is not unintelligent but naive: open to anything and easily led. They take every claim at face value, whether it is a rumour, an advert or an offer that is too good to be true. The prudent person pauses, checks the source and thinks about where a step will lead. In an age of forwarded messages and online scams, this is a daily skill.',
    practice:
      'Before you share, buy or act on something you read today, ask two questions: who is telling me this, and how could I check it?',
    prompts: {
      understand: 'What is the difference between being trusting and being naive?',
      reflect: 'When were you last taken in by something that turned out not to be true?',
      act: 'What simple habit could help you check claims before acting on them this week?',
    },
    judgement:
      'Being prudent does not mean trusting nobody. Proverbs values loyal friends (17:17) and many counsellors (15:22), and the sensible person weighs a claim rather than dismissing it. If a skilled liar has deceived you, the wrong is theirs, not proof that you were foolish.',
    misreading: 'Wise people trust nobody and assume that everyone they meet is lying to them.',
  },
  {
    id: 'prov-16-2',
    book: 'Proverbs',
    chapter: 16,
    verseStart: 2,
    gist: 'You can always justify yourself to yourself, but God’s assessment goes deeper than yours.',
    keyword: { word: 'motives', distractors: ['coins', 'crops', 'words'] },
    topics: ['humility', 'integrity', 'faith'],
    meaning:
      'Almost everyone thinks their own way is clean. We are skilled at explaining our choices to ourselves in the best possible light. The proverb does not say we are always wrong; it says our self-assessment is not the final word. God looks past the action to what is driving it, such as fear, pride, love or ambition. That is humbling, and also freeing, because you no longer have to be your own final judge.',
    practice:
      'Pick one decision you made recently that you feel sure about. Write down honestly the two or three reasons behind it, including any you would rather not admit.',
    prompts: {
      understand: 'Why might people find it so easy to see their own ways as clean?',
      reflect: 'Which of your recent choices might look different if you were honest about what drove it?',
      act: 'Which decision coming up will you bring to God in prayer, asking him to show you why you really want it?',
    },
    context: 'A near-identical saying appears in 21:2, and 24:12 calls God the one who weighs the hearts.',
    judgement:
      'This does not mean actions stop mattering as long as your heart feels right. Proverbs says doing righteousness and justice pleases Yahweh more than sacrifice (21:3). God looks at both: what you do, and why you do it.',
    misreading: 'What you actually do does not matter much, as long as your intentions are good.',
  },
  {
    id: 'prov-17-15',
    book: 'Proverbs',
    chapter: 17,
    verseStart: 15,
    gist: 'Letting the guilty off and condemning the innocent are equally offensive to God.',
    keyword: { word: 'justifies', distractors: ['punishes', 'warns', 'avoids'] },
    topics: ['justice', 'integrity'],
    meaning:
      'Justice can be twisted in two directions: calling a guilty person innocent, or treating an innocent person as guilty. This proverb says God finds both equally offensive. It speaks first to judges and courts, but it reaches anyone who decides who is in the right: a manager handling a complaint, a parent settling an argument, or a group deciding whom to believe. Bias, favouritism and fear of powerful people all bend verdicts.',
    practice:
      'Next time you need to judge between two people, even in something small, write down the facts on both sides before you decide, and notice where you might be leaning because of who they are.',
    prompts: {
      understand: 'Why might letting the guilty off be as serious as punishing the innocent?',
      reflect: 'When have you been tempted to take someone\'s side because you liked them, or feared them?',
      act: 'Where do you have a say in a fair outcome this week, and how could you weigh it honestly?',
    },
    judgement:
      'Condemning wrongdoing is not the opposite of mercy. You can forgive someone without pretending that what they did was right. What this verse condemns is calling harm acceptable, including excusing abuse to keep the peace.',
    misreading: 'Forgiving someone who has wronged you is the same as declaring that they did nothing wrong.',
  },
  {
    id: 'prov-18-9',
    book: 'Proverbs',
    chapter: 18,
    verseStart: 9,
    gist: 'Half-hearted work can do as much damage as wrecking things on purpose.',
    keyword: { word: 'brother', distractors: ['enemy', 'stranger', 'servant'] },
    topics: ['work', 'integrity'],
    meaning:
      'Laziness can seem harmless: nothing is broken, just not done well. This proverb disagrees. Being slack in your work is a close relative of destroying things, because the results can look much the same. A half-checked safety form, a careless repair or a sloppy handover can do as much damage as sabotage. Doing your work properly is a way of protecting the people who rely on it.',
    practice:
      'Choose one task today that others will depend on, such as a handover, a check or a reply, and do it fully, as though the person relying on it were watching.',
    prompts: {
      understand: 'Why might the proverb treat slackness as a relative of destruction rather than simply a weakness?',
      reflect: 'Where might half-hearted effort at work or at home be quietly causing harm?',
      act: 'Which piece of work could you finish properly this week rather than leaving it nearly done?',
    },
    judgement:
      'Slackness here is choosing not to care, not the limits that come with illness, grief or exhaustion. Proverbs knows that sickness and a crushed spirit are real burdens (18:14). Doing what you honestly can is not what this verse condemns.',
    misreading: 'Anyone who cannot keep up at work because of illness or exhaustion is as bad as a saboteur.',
  },
  {
    id: 'prov-18-10',
    book: 'Proverbs',
    chapter: 18,
    verseStart: 10,
    gist: 'God himself is where his people can run in danger and find protection.',
    keyword: { word: 'tower', distractors: ['field', 'market', 'crowd'] },
    topics: ['faith', 'emotions'],
    meaning:
      'A town\'s high, thick-walled stronghold was where people ran when enemies came. The proverb says God\'s "name", meaning who he is and what he has shown himself to be, is that place for his people. It is an image for times of fear and pressure: you do not have to stand in the open alone. Running to God might be a prayer under your breath, or remembering his character when you are afraid.',
    practice:
      'When something worries you today, pause and name one thing you know about God\'s character, such as his faithfulness or care, and tell him plainly what you are afraid of.',
    prompts: {
      understand: 'Why might the proverb say God\'s name is the place of safety, rather than simply God?',
      reflect: 'Where do you usually run first when you feel under pressure?',
      act: 'What would it look like to run to God first with one worry this week?',
    },
    context:
      'The next verse offers a contrast: the rich man\'s wealth is his strong city, an unscalable wall "in his own imagination" (18:11).',
    judgement:
      'Being safe in God is not a promise that nothing bad will happen. Proverbs knows that the righteous fall, sometimes many times (24:16). The safety here is God\'s presence and keeping, and feeling afraid in hard times is not a sign that you have failed to trust.',
    misreading: 'If you still feel afraid, it proves you have not really trusted God.',
  },
  {
    id: 'prov-21-13',
    book: 'Proverbs',
    chapter: 21,
    verseStart: 13,
    gist: 'Turn away from people in need, and you may find no one there when your own need comes.',
    keyword: { word: 'heard', distractors: ['fed', 'paid', 'praised'] },
    topics: ['justice', 'money', 'relationships'],
    meaning:
      'Stopping your ears is a deliberate act: choosing not to take in a need you know is there. The proverb warns that this hardness comes back around. A person who shuts out the cries of the poor may find, when their own trouble comes, that no one is listening to them either. Generosity is partly about money, but it starts with attention: being willing to notice and to respond.',
    practice:
      'Notice one need around you today that you would normally walk past, such as an appeal, a request or a neighbour who is struggling, and respond in some practical way, however small.',
    prompts: {
      understand: 'Why does the proverb focus on the ears, rather than on money?',
      reflect: 'Whose needs do you find easiest to tune out?',
      act: 'What is one need you could choose to listen to and respond to this week?',
    },
    judgement:
      'This does not mean that anyone whose cries go unanswered once ignored the poor. People suffer through injustice they did nothing to cause (13:23). The warning speaks to the comfortable about their own hearts, not to those already in need.',
    misreading: 'If no one helps you when you are in need, it proves you once ignored someone poor.',
  },
  {
    id: 'prov-22-3',
    book: 'Proverbs',
    chapter: 22,
    verseStart: 3,
    gist: 'Sensible people see what is coming and take cover; the careless carry on and pay for it.',
    keyword: { word: 'danger', distractors: ['profit', 'friends', 'beauty'] },
    topics: ['decisions', 'wisdom'],
    meaning:
      'Prudence is not fearfulness; it is paying attention. The prudent person notices warning signs, such as a storm forecast, a growing debt or a plan that is starting to go wrong, and acts before the trouble arrives. The "simple" walk straight on as if nothing could happen to them, and suffer for it. Not every trouble can be avoided, but many give notice. Wisdom is taking that notice seriously.',
    practice:
      'Think of one warning sign you have been ignoring, such as a noise in the car, an unopened bill or a health check you keep putting off, and take one step about it today.',
    prompts: {
      understand: 'What is the difference between prudence and anxiety?',
      reflect: 'Is there a warning sign in your life that you have been walking past?',
      act: 'What is one sensible precaution you could take this week?',
    },
    context: 'The same proverb appears almost word for word in 27:12, in a different collection within the book, which suggests it circulated widely.',
    judgement:
      'This does not mean that everyone who is harmed failed to see it coming. Proverbs knows of people who lie in wait for the innocent (1:11), and some harm gives no warning at all. The verse commends foresight; it does not blame victims.',
    misreading: 'Anyone who gets hurt or cheated must have been naive and ignored the warning signs.',
  },
  {
    id: 'prov-23-10-11',
    book: 'Proverbs',
    chapter: 23,
    verseStart: 10,
    verseEnd: 11,
    gist: 'Quietly taking what belongs to those without protection puts you up against God himself.',
    keyword: { word: 'Defender', distractors: ['Accuser', 'Enemy', 'Landlord'] },
    topics: ['justice', 'money'],
    meaning:
      'Boundary stones marked who owned which land. Moving one was a quiet way to steal from a neighbour, and orphans, with no father to stand up for them, were easy targets. The proverb warns that they are not alone: God himself takes their side. The Hebrew word suggests a close relative who steps in to rescue family. Today the same wrong is quiet, gradual taking: a deposit kept back, a shared fence nudged over, credit claimed for someone else\'s work.',
    practice:
      'Check whether you are holding on to anything that is not quite yours, such as a deposit, a borrowed item, credit for someone else\'s work or money owed, and take the first step to return it today.',
    prompts: {
      understand: 'Why might the proverb single out the fatherless?',
      reflect: 'Who in your world has little power to stand up for themselves, and how are they treated?',
      act: 'Who near you has no one to notice if their share is quietly taken, and what will you watch out for on their behalf?',
    },
    context:
      'Israel\'s law forbade moving a neighbour\'s boundary marker (Deuteronomy 19:14). Proverbs 22:28 gives the same command more briefly. The Egyptian Instruction of Amenemope, which many scholars compare with this section, likewise warns against moving field boundaries, including a widow\'s.',
    judgement:
      'This is not a command never to change old customs or rules. The boundary stones here protected people\'s land and livelihood. The verse condemns taking from those who cannot protect themselves, not reform or new ideas.',
    misreading: 'Old traditions and rules must never be changed, because ancient boundaries are sacred.',
  },
  {
    id: 'prov-24-3-4',
    book: 'Proverbs',
    chapter: 24,
    verseStart: 3,
    verseEnd: 4,
    gist: 'Wisdom, understanding and knowledge are what make a household strong and rich in good things.',
    keyword: { word: 'built', distractors: ['sold', 'burned', 'abandoned'] },
    topics: ['wisdom', 'work', 'relationships'],
    meaning:
      'A house here is both a building and a household: the people and the life inside it. The proverb traces three stages: wisdom builds it, understanding makes it stand, and knowledge fills its rooms. That covers the practical side, such as sound decisions and repairs done well, as well as the hidden foundations of patience, good judgement and knowing each other well.',
    practice:
      'Do one small thing today that strengthens your household or the people you live with, such as a meal together, a repair you have put off or a conversation that clears the air.',
    prompts: {
      understand: 'Why does the proverb name wisdom, understanding and knowledge rather than money or effort?',
      reflect: 'What is actually holding your home or closest relationships together at the moment?',
      act: 'What could you add to your household this week that would make it a richer place to live?',
    },
    judgement:
      'This is not a promise that wise people will have a fine house full of expensive things. Proverbs prefers a dinner of herbs where there is love to a feast with hatred (15:17). And a home that struggles is not proof that the people in it lack wisdom.',
    misreading: 'If you live wisely, you are bound to have a large, beautiful home full of fine things.',
  },
  {
    id: 'prov-24-26',
    book: 'Proverbs',
    chapter: 24,
    verseStart: 26,
    gist: 'A straight, truthful reply is a gift that shows real respect for the person asking.',
    keyword: { word: 'kiss', distractors: ['slap', 'debt', 'burden'] },
    topics: ['speech', 'integrity', 'relationships'],
    meaning:
      'Between family and friends, a kiss was a sign of closeness and loyalty. The proverb says an honest answer is like that. When someone asks you a real question, a straight, truthful reply honours them; dodging, flattering or telling them what they want to hear does not. It treats them as someone who can handle the truth and deserves it. Honesty given well is a form of love.',
    practice:
      'The next time someone asks for your opinion today, give an honest answer, kindly framed, instead of the easy or flattering one.',
    prompts: {
      understand: 'Why might the proverb compare an honest answer to a sign of affection, rather than to medicine or a hard lesson?',
      reflect: 'Who do you find it hardest to be honest with, and why?',
      act: 'Is there a question someone has asked you where they deserve a more honest answer?',
    },
    context:
      'Kissing was a common greeting between relatives and close friends in the ancient Near East (for example Genesis 33:4).',
    judgement:
      'Honest does not mean harsh. Proverbs warns that rash words pierce like a sword, while the tongue of the wise heals (12:18). An honest answer chooses its moment and its words, and still tells the truth.',
    misreading: 'Being honest means saying every critical thing you think, however much it hurts.',
  },
  {
    id: 'prov-26-11',
    book: 'Proverbs',
    chapter: 26,
    verseStart: 11,
    gist: 'Sliding back into a folly you know harms you is as senseless as it is ugly.',
    keyword: { word: 'repeats', distractors: ['regrets', 'confesses', 'forgets'] },
    topics: ['wisdom', 'discipline'],
    meaning:
      'This is one of the bluntest images in the Bible, and it is meant to shock. A dog goes back to what it has just brought up, as though nothing had happened. The fool does the same with folly: after the hangover, the row or the debt, they go straight back to what caused it. Experience only teaches if we learn from it. Wisdom means letting the consequences of a mistake change what you do next.',
    practice:
      'Think of one mistake you have made more than once. Write down what usually leads you back to it, and one change that would make the next time harder.',
    prompts: {
      understand: 'Why might the proverb use such a disgusting image for returning to folly?',
      reflect: 'Is there a pattern you keep returning to, even though you know where it leads?',
      act: 'What one change could break the cycle this week, and who could help you keep to it?',
    },
    context:
      'The New Testament quotes this proverb in 2 Peter 2:22, about people who turn back to what they had left behind.',
    judgement:
      'This is not a sneer at people fighting addiction or hard habits. Setbacks are part of change, and Proverbs honours the righteous person who falls seven times and rises up again (24:16). Someone who keeps getting up is not the fool this verse describes.',
    misreading: 'Anyone who relapses into an addiction or an old habit is a fool beyond help.',
  },
  {
    id: 'prov-26-17',
    book: 'Proverbs',
    chapter: 26,
    verseStart: 17,
    gist: 'Jumping into a quarrel that isn’t yours is asking to get bitten.',
    keyword: { word: 'meddles', distractors: ['laughs', 'waits', 'prays'] },
    topics: ['relationships', 'decisions', 'speech'],
    meaning:
      'Grabbing a stray dog by the ears is a quick way to get bitten, and once you are holding on, letting go is dangerous too. That is what it is like to throw yourself into someone else\'s argument as you pass by. You rarely know the full story, both sides may turn on you, and you can make things worse. Sometimes the wise thing is to keep walking, or to help only when you are asked.',
    practice:
      'Next time you are tempted to weigh in on an argument that isn\'t yours, in person or online, pause and ask: was I asked, and will getting involved actually help?',
    prompts: {
      understand: 'Why might the proverb choose the image of grabbing a dog by its ears?',
      reflect: 'When have you got involved in a quarrel that was not yours, and how did it go?',
      act: 'Is there a conflict around you this week where the wiser path is to stay out, or to help only if asked?',
    },
    judgement:
      'This is not a reason to walk past someone being harmed. Proverbs calls readers to rescue those being led away to death (24:11) and to speak up for those who cannot (31:8). The warning is about joining other people\'s quarrels, not about protecting the vulnerable.',
    misreading: 'If you see someone being bullied or attacked, it is not your business to step in.',
  },
  {
    id: 'prov-28-20',
    book: 'Proverbs',
    chapter: 28,
    verseStart: 20,
    gist: 'Living honestly and steadily brings real blessing; rushing to get rich ends badly.',
    keyword: { word: 'faithful', distractors: ['clever', 'famous', 'busy'] },
    topics: ['money', 'integrity'],
    meaning:
      'Two people pursue a good life. One is reliable, honest and steady over many years. The other is in a hurry to be rich, and the proverb says that eagerness will not go unpunished. Haste with money leads easily to cut corners, risky bets and people used along the way. The steady person may never be wealthy, but they are rich in what matters most: trust, a clear conscience and God\'s blessing.',
    practice:
      'Pick one long-standing commitment you keep faithfully, such as a job, a friendship or a promise. Today, give it the time or care you might otherwise spend chasing a faster gain.',
    prompts: {
      understand: 'Why might eagerness to be rich lead to punishment, rather than simply disappointment?',
      reflect: 'Where do you feel the pull to get ahead quickly?',
      act: 'What is one way you could choose the slow, steady path with money this week?',
    },
    judgement:
      'This is not a ban on ambition, saving or success. Proverbs commends the one who gathers by hand and makes wealth grow (13:11). The warning is against the hurry that cuts corners and uses people, not against working to provide.',
    misreading: 'Wanting to earn more or build up savings is a sin that God will punish.',
  },
  {
    id: 'prov-30-32-33',
    book: 'Proverbs',
    chapter: 30,
    verseStart: 32,
    verseEnd: 33,
    gist: 'If you have been proud or scheming, stop talking; pushing anger only makes the fight worse.',
    keyword: { word: 'butter', distractors: ['water', 'honey', 'wine'] },
    topics: ['emotions', 'humility', 'speech'],
    meaning:
      'The chapter closes with practical advice for the moment you realise you have been in the wrong, whether by puffing yourself up or by plotting harm: put your hand over your mouth. Stop before it gets worse. Then come three images built on one idea, pressing. Churn milk and you get something; squeeze a nose and you get blood; keep pressing anger and you get strife. Push something hard enough and it produces a result, and with anger that result is a fight.',
    practice:
      'Next time you catch yourself in an argument you know you are handling badly, stop mid-sentence if you need to. Say something like "I need a minute", and step back.',
    prompts: {
      understand: 'What does the image of churning or pressing suggest about how arguments escalate?',
      reflect: 'When you realise you are in the wrong in an argument, what do you tend to do?',
      act: 'What could you do this week to stop pressing a conflict that has gone on too long?',
    },
    context:
      'Chapter 30 opens with "The words of Agur the son of Jakeh" (30:1). Scholars differ on how far his words run, so these closing verses may be his or part of the unnamed sayings that make up the rest of the chapter. In Hebrew the same word is used three times in verse 33, which English translates as churning, wringing and forcing.',
    judgement:
      'This is not a ban on feeling angry or on raising a real problem. Proverbs praises being slow to anger (14:29), not never angry. The warning is about forcing anger on, especially once you know you are in the wrong.',
    misreading: 'Feeling angry is always wrong, so you should never raise a problem with anyone.',
  },
  {
    id: 'prov-31-25-26',
    book: 'Proverbs',
    chapter: 31,
    verseStart: 25,
    verseEnd: 26,
    gist: 'Strength and dignity let her face the future calmly and speak with kindness and wisdom.',
    keyword: { word: 'laughs', distractors: ['trembles', 'weeps', 'frets'] },
    topics: ['emotions', 'speech', 'wisdom'],
    meaning:
      'This portrait of a woman of strength shows what wisdom looks like in a life. She is clothed not just in fine fabric but in strength and dignity, and she can face the future with confidence, not because nothing can go wrong but because she has prepared and she reveres God (31:30). When she speaks, she brings wisdom and kind teaching. Calm confidence, careful preparation and gracious words are qualities anyone can grow in.',
    practice:
      'Choose one worry about the coming weeks and take one practical step today to prepare for it.',
    prompts: {
      understand: 'What do you think allows her to face the time to come with such confidence?',
      reflect: 'What about the coming months do you find hardest to face calmly?',
      act: 'Where could you offer kind instruction rather than criticism this week?',
    },
    context:
      'Proverbs 31:10–31 is an acrostic poem: each verse begins with the next letter of the Hebrew alphabet. It celebrates a capable woman and is often read as a portrait of wisdom lived out.',
    judgement:
      'Her confidence is not a demand never to feel anxious. In the poem her calm rests on preparation: she is not afraid of the snow because her household is warmly clothed (31:21). Worry is not failure; it can be a prompt to prepare and to pray.',
    misreading: 'A person of real faith never feels worried or uncertain about what lies ahead.',
  },
];
