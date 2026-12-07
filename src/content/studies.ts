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
      'Lean your full weight on God rather than on your own read of the situation. This is not a call to stop thinking; it is a warning against treating your own perspective as the final word. "Acknowledge him in all your ways" means bringing every area of life, not just the religious parts, under God\'s direction. A "straight path" is a life that holds together and keeps moving forward instead of looping back on itself.',
    practice:
      'Before one decision you face today, pause and name out loud (or on paper) what you are assuming. Then ask honestly whether you would still choose the same way if you held those assumptions more loosely.',
    prompts: {
      understand: 'Why might the proverb set "all your heart" against "your own understanding"? What is the difference between using your mind and leaning on it?',
      reflect: 'Where are you currently relying most on your own reading of a situation — a relationship, a career move, a worry?',
      act: 'What would it look like to "acknowledge him" in one ordinary part of your day tomorrow?',
    },
    context:
      '"Yahweh" is the personal name of God in the Hebrew Bible. Many English translations render it "the LORD" in small capitals.',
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
      'This is the thesis statement of the whole book. "The fear of Yahweh" is not terror; it is the deep respect that comes from recognising God is God and you are not. That posture is where real knowledge starts, because it makes you teachable. The contrast is the fool, who is not unintelligent but unwilling — someone who refuses instruction because they have already decided they know enough.',
    practice:
      'Ask someone you respect for honest feedback on one thing you do regularly — your work, your parenting, your listening — and receive it without defending yourself.',
    prompts: {
      understand: 'Why would reverence be the starting point for knowledge rather than intelligence or experience?',
      reflect: 'In what area of your life have you quietly stopped being willing to learn?',
      act: 'What is one piece of instruction or correction you have been resisting that you could take seriously this week?',
    },
    context:
      'Proverbs 1:7 functions as a motto for the book. The same idea frames the end of the main collection (9:10) and the final poem (31:30).',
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
      act: 'What is one boundary you could set this week to guard what shapes you?',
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
      'How you respond often decides where a conflict goes next. A calm, gentle reply can take the heat out of someone\'s anger, while a sharp word adds fuel. Gentle does not mean weak or dishonest; you can say something hard in a soft way. Think of a tense email thread at work: the person who replies calmly and specifically usually ends the fight, while the one who replies in kind prolongs it.',
    practice:
      'The next time someone speaks to you with irritation today, lower your voice and slow down your reply on purpose, even if what you need to say is firm.',
    prompts: {
      understand: 'Why does a gentle answer have power over anger, rather than appearing to lose the argument?',
      reflect: 'Think of a recent conflict. Did your words turn it down or stir it up?',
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
      'Message one friend who tends to challenge you and ask their honest opinion on something you are currently thinking through.',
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
      'Pride tends to come right before a collapse. When we become arrogant, we stop listening, stop checking our work and start taking risks we would once have questioned. The fall is not always a dramatic punishment; often it is the natural consequence of blind spots that pride refused to see. Many failed businesses, relationships and careers can trace their unravelling to a season of "I don\'t need anyone\'s input."',
    practice:
      'Identify one area where you feel most confident right now, and ask someone to point out what you might be missing there.',
    prompts: {
      understand: 'Why does pride make a fall more likely, not just more embarrassing?',
      reflect: 'Where might confidence have quietly turned into a refusal to be questioned in your life?',
      act: 'What is one safeguard you could put in place against your own blind spots?',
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
      'Words carry enormous power — they can build someone up or break them down. The second line adds a twist: those who "love" the tongue, people who talk a lot, will live with the results of their words, good or bad. Speech is like planting: what you say comes back as a harvest. A habit of encouragement grows trust; a habit of sarcasm or gossip grows something else.',
    practice:
      'Choose one person today and say something specific and true that gives them life — a word of thanks, encouragement or recognition.',
    prompts: {
      understand: 'What does it mean to "eat the fruit" of your tongue?',
      reflect: 'What kind of harvest are your recent words producing at home or at work?',
      act: 'What is one habit of speech you want to stop, and one you want to start?',
    },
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
      'Careless, half-hearted work tends to lead to poverty, while consistent effort tends to build up resources over time. Like much of Proverbs, this describes a general pattern, not a guarantee — elsewhere the book acknowledges injustice and hardship that hard work cannot fix. But it remains true that steady diligence usually compounds, while a "lazy hand" slowly erodes what you have.',
    practice:
      'Choose the most important task on your list today and give it your full attention for one uninterrupted block of time.',
    prompts: {
      understand: 'Why might Proverbs present this as a general pattern rather than a promise?',
      reflect: 'Where in your work or responsibilities is your hand currently "lazy"?',
      act: 'What would diligence look like in one small, unglamorous task this week?',
    },
    context:
      'Proverbs typically states general truths. Elsewhere the book recognises that poverty can result from injustice rather than laziness (13:23), and that a little gained honestly is better than great wealth gained unjustly (16:8).',
    judgement:
      'Read this as a mirror for your own effort, not a verdict on other people\'s poverty. Many people who are struggling work very hard. Using the proverb to explain away someone else\'s hardship turns a call to diligence into an excuse not to care.',
    misreading: 'People who are poor have usually brought it on themselves by not working hard enough.',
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
      'A person of integrity can walk through life with security, because they have nothing to hide and no story to keep straight. Someone who takes crooked shortcuts lives with the constant risk of being found out — and eventually, the proverb says, they will be. Honesty is not only right; it is lighter to carry. There is freedom in having the same character in private as in public.',
    practice:
      'If there is a small dishonesty you are maintaining — an inflated claim, a hidden expense, an excuse — correct it today.',
    prompts: {
      understand: 'Why does the proverb connect integrity with walking "surely" or securely?',
      reflect: 'Is there anything in your life you would be uncomfortable having "found out"?',
      act: 'What is one step toward living the same way in private and in public?',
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
      reflect: 'When did pride last lead you into an embarrassing moment?',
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
      'This proverb is blunt: if you want to grow, you have to welcome correction. Hating to be told you are wrong is not a personality quirk; the proverb calls it "stupid" — the Hebrew suggests something almost animal-like, unable to learn. Feedback stings, but it is one of the fastest routes to knowledge. People who love learning learn to love being corrected.',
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
      'Fools are convinced their own way is right; they do not see the need for anyone else\'s input. Wise people listen to advice. The difference is not how clever someone is, but whether they are open. Everyone feels right from the inside. That is exactly why outside perspective matters — it shows us what we cannot see from where we are standing.',
    practice:
      'Before finalising a plan this week, share it with someone whose judgement you trust and genuinely ask what they would change.',
    prompts: {
      understand: 'Why is "right in his own eyes" such a dangerous position to be in?',
      reflect: 'What decision are you making right now without asking anyone else?',
      act: 'Whose counsel do you tend to avoid, and why? Could you seek it this week?',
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
      'Careless words can wound like a sword — especially when spoken quickly, in frustration or as a "joke". But the same tongue, used wisely, can heal. The contrast is between speaking rashly and speaking with thought. A wise person considers the effect of their words before saying them, and can use them to repair damage rather than cause it.',
    practice:
      'If you have recently said something that hurt someone, go back today and acknowledge it plainly, without excuses.',
    prompts: {
      understand: 'What makes rash speech so damaging, even when it is not intended to hurt?',
      reflect: 'Have your words recently wounded or healed someone close to you?',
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
      'You become like the people you spend time with. Walk with wise people and their wisdom rubs off; keep company with fools and you share in the damage. This is not about snobbery or abandoning people who struggle. It is a realistic observation about influence: our habits, attitudes and choices are shaped by the people we let closest.',
    practice:
      'Look at who you spend the most time with this week, and deliberately arrange a conversation with someone whose wisdom you admire.',
    prompts: {
      understand: 'Why might the proverb emphasise "walking with" people rather than simply knowing them?',
      reflect: 'Whose influence is shaping you most right now, for better or worse?',
      act: 'Is there a wise person you could intentionally spend more time with?',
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
      'Being slow to anger is a sign of deep understanding — of yourself, other people and situations. A quick temper puts foolishness on display for everyone to see. The proverb does not say anger is always wrong; it says that a wise person takes time before acting on it. That pause is where understanding has room to work.',
    practice:
      'When you feel irritation rise today, take three slow breaths before you speak or type anything.',
    prompts: {
      understand: 'What kind of "understanding" makes someone slow to anger?',
      reflect: 'What situations most often trigger a quick temper in you?',
      act: 'What practical pause could you build in before reacting this week?',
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
      'When you notice envy today — scrolling, in conversation, at work — name one specific thing you are grateful for instead.',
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
      'Plans made alone often fail, but plans that have been tested by several wise advisers tend to succeed. Other people notice risks you missed and options you did not consider. This is not about decision-by-committee; you still decide. It is about humility in the planning stage. Big decisions — a move, a job, a purchase — benefit from more than one perspective.',
    practice:
      'Take one plan you are working on and ask two different people for their honest input before acting on it.',
    prompts: {
      understand: 'Why do plans fail "where there is no counsel"?',
      reflect: 'What plan are you currently making mostly on your own?',
      act: 'Who are two people you could ask for counsel, and what would you ask them?',
    },
    judgement:
      'More voices are not always better. Advisers who share your blind spots add numbers, not counsel. Look for people who know the matter and will tell you the truth, and remember that taking advice is different from handing over the decision.',
    misreading: 'The more advisers you gather, the better your plans will be, whoever they happen to be.',
  },
  {
    id: 'prov-16-3',
    book: 'Proverbs',
    chapter: 16,
    verseStart: 3,
    gist: 'Hand your work over to God, and your plans are steadied by that trust.',
    keyword: { word: 'Commit', distractors: ['Hide', 'Boast', 'Deny'] },
    topics: ['faith', 'work', 'decisions'],
    meaning:
      'The word "commit" here literally means "roll" — as if rolling a heavy load onto someone stronger. Hand your work over to God. This is not a formula for getting whatever you want. When your work is genuinely offered to God, your plans themselves tend to be shaped and steadied by that trust, and you are freed from carrying the whole weight alone.',
    practice:
      'Before you start your main task today, take a moment to consciously hand it over — the outcome, the pressure and the worry.',
    prompts: {
      understand: 'What is the difference between committing your work to God and asking God to bless your plans?',
      reflect: 'What work are you carrying as though everything depends on you?',
      act: 'What would it look like to "roll" one specific burden onto God this week?',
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
      'We make plans — and we should. But God is the one who ultimately guides each step. The proverb holds two truths together: human responsibility to plan, and divine direction of how things actually unfold. It frees us from both laziness ("why bother planning?") and anxiety ("everything depends on me"). Plans are held with open hands.',
    practice:
      'When something today does not go to plan, pause before frustration sets in and ask what this unexpected step might be teaching you.',
    prompts: {
      understand: 'How does this proverb balance human planning with God\'s direction?',
      reflect: 'Where are you holding your plans too tightly at the moment?',
      act: 'How could you plan carefully this week while holding the outcome more loosely?',
    },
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
      'Self-control is a greater achievement than military victory. In the ancient world, capturing a city was the height of power and glory. The proverb says that ruling your own spirit — your temper, impulses and reactions — is greater still. It is harder to conquer yourself than to conquer others, and it is a quieter, more lasting kind of strength.',
    practice:
      'Identify one impulse you usually give in to (a sharp reply, a purchase, a snack, a scroll) and practise saying no to it once today.',
    prompts: {
      understand: 'Why might ruling your own spirit be harder than taking a city?',
      reflect: 'Where in your life does your "spirit" currently rule you, rather than the other way round?',
      act: 'What is one small act of self-mastery you could practise daily this week?',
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
    gist: 'True friends love in every season, and family stands by you in hard times.',
    keyword: { word: 'adversity', distractors: ['pleasure', 'profit', 'comfort'] },
    topics: ['relationships'],
    meaning:
      'A true friend\'s love does not depend on circumstances — it holds steady in good times and bad. The second line adds that family, a "brother", is especially there for times of trouble. Together they describe the kind of loyalty that shows up when life gets hard, not just when it is fun. You find out who your real friends are in a crisis.',
    practice:
      'Reach out today to someone you know is going through a hard season, and offer something concrete — a meal, a call, your time.',
    prompts: {
      understand: 'What distinguishes love "at all times" from friendship of convenience?',
      reflect: 'Who has been a friend to you "for adversity"? How have you shown up for others?',
      act: 'Who needs you to be a steady friend right now, and what could you do?',
    },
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
      'Joy is good medicine: a cheerful heart brings health and resilience. A crushed spirit, by contrast, leaves a person dry and depleted — the "bones" stand for a person\'s inner strength. This is not a demand to always be happy, but an observation that our emotional state matters for our whole wellbeing, and that laughter and gladness are worth cultivating rather than dismissing.',
    practice:
      'Do one thing today purely because it brings you or someone else genuine joy — and give yourself permission to enjoy it.',
    prompts: {
      understand: 'What does this proverb suggest about the link between emotional and physical health?',
      reflect: 'Is your spirit currently cheerful, crushed or somewhere in between? Why?',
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
      'Answering before you have actually heard someone out is foolish and ends up embarrassing you. We often listen just long enough to start forming our reply, then stop listening. The proverb calls that folly: you respond to what you assumed they meant, not what they said. Real listening means waiting until you understand before you speak.',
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
      'Good sense makes a person patient, and there is real honour in letting an offence go. Not every slight needs a response. Overlooking something is not the same as pretending it did not happen or excusing serious wrong; it is choosing not to hold minor grievances against people. Wise people pick their battles and let many small things pass.',
    practice:
      'Choose one small irritation or slight from someone today and consciously decide to let it go, without mentioning it.',
    prompts: {
      understand: 'Why would overlooking an offence be described as someone\'s "glory"?',
      reflect: 'Is there a minor grievance you are still holding onto?',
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
      'A person\'s real thoughts and intentions are often hidden deep inside, like water at the bottom of a well. A person of understanding knows how to draw them out — through patient questions, attentive listening and creating a safe space. This is the skill of a good friend, counsellor or leader: helping people discover and express what they really think.',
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
      'A good reputation — being known as trustworthy, honest and kind — is worth more than great wealth. Money can be lost and regained, but a damaged name is hard to repair. "Loving favour" means being held in genuine goodwill by others. In a culture that often measures success by income, the proverb insists character is the more valuable asset.',
    practice:
      'Keep one promise today exactly as you made it, even if it costs you some convenience.',
    prompts: {
      understand: 'Why might a good name be more valuable than riches?',
      reflect: 'What are you known for among the people around you?',
      act: 'Is there a decision ahead where you might be tempted to trade character for gain?',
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
      'Early training shapes a person for life. The habits, values and direction given to a child tend to stay with them. This is a proverb, not an iron-clad promise — it describes a general pattern, and the book elsewhere recognises that people make their own choices. Some read "the way he should go" as fitting training to each child\'s character, which the Hebrew can allow.',
    practice:
      'Take one intentional moment today to pass on something you value — a skill, a habit or a story — to a younger person in your life.',
    prompts: {
      understand: 'Why does Proverbs present this as a general pattern rather than a guarantee?',
      reflect: 'Which habits and values from your own upbringing are still shaping you today?',
      act: 'Who are you influencing — children, younger colleagues, friends — and what are you passing on?',
    },
    context:
      'Readers should not treat this verse as blame for parents of children who later go their own way; proverbs express typical outcomes, not guarantees.',
    judgement:
      'This is about a child\'s early years, not a ruling on who someone becomes. People from loving homes sometimes wander, and people from hard starts can find their way. It is not too late for an adult, including you, to grow and change.',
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
      'In the ancient world, a city\'s walls were its protection. Without them, it was open to any attacker. A person without self-control is in the same position — exposed to every impulse, temptation and passing mood. Self-control is not a cage; it is a wall that keeps what matters safe.',
    practice:
      'Name one area where your "walls" are down — spending, eating, screen time, temper — and set one simple limit for today.',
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
      'Placing these sayings next to each other is intentional. Ancient readers understood proverbs as tools that require judgement to apply, not universal laws.',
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
      'Don\'t brag about what you will do tomorrow, because you do not know what tomorrow holds. This is not a warning against planning, but against arrogant certainty about the future. Life is unpredictable. Holding plans humbly keeps us grounded, grateful for today and less crushed when things change.',
    practice:
      'Replace one confident "I will…" statement today with "I hope to…" or "I plan to…", and notice how it shifts your attitude.',
    prompts: {
      understand: 'What is the difference between planning for tomorrow and boasting about it?',
      reflect: 'What future plans are you treating as certain?',
      act: 'How could you live more fully in today while still preparing for tomorrow?',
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
      reflect: 'Do you surround yourself with honest friends or with flatterers?',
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
      'Hiding wrongdoing does not lead anywhere good — secrets tend to fester. But confessing and turning away from what we have done wrong opens the door to mercy. The proverb asks for two things: admitting it and leaving it behind. It is the difference between a cover-up and a genuine fresh start.',
    practice:
      'If there is something you have been hiding — from God, from someone close or from yourself — bring it into the open today in one honest step.',
    prompts: {
      understand: 'Why does the proverb require both confessing and renouncing, not just one?',
      reflect: 'Is there anything in your life you are currently concealing?',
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
      'Notice one moment today where you are tempted to say or do something just to please someone, and choose honesty instead.',
    prompts: {
      understand: 'Why does the proverb describe the fear of man as a "snare"?',
      reflect: 'Whose approval do you most crave at the moment?',
      act: 'What is one decision this week you could make based on conviction rather than approval?',
    },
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
      'This is a prayer for "enough": neither poverty nor riches. Too much can make us self-sufficient and forget God; too little can push us toward desperate choices. The writer asks to be kept honest and to have what is needed. It is a strikingly modern prayer about contentment, recognising that both extremes carry their own temptations.',
    practice:
      'Before a purchase or financial decision today, ask yourself: "Do I need this, or am I chasing more than enough?"',
    prompts: {
      understand: 'Why might both poverty and riches be dangerous to someone\'s character and faith?',
      reflect: 'What does "enough" look like for you right now?',
      act: 'What is one way you could practise contentment this week?',
    },
    context:
      'Proverbs 30 is attributed to Agur son of Jakeh (30:1). Verses 7–9 form a short prayer with two requests: honesty and enough.',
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
      'Money gained through shortcuts or dishonesty tends to slip away, while wealth built gradually, "by hand", tends to grow. The contrast is between quick gain and patient effort. Get-rich-quick schemes promise fast results but rarely last; steady saving and honest work compound over time, like small deposits that slowly add up.',
    practice:
      'Set aside a small amount today — money, time or effort — toward a long-term goal, even if it feels insignificant.',
    prompts: {
      understand: 'Why does quickly gained wealth tend to dwindle?',
      reflect: 'Are you drawn to shortcuts anywhere in your finances or work?',
      act: 'What is one small, steady habit you could begin that would compound over time?',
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
      'Enthusiasm without knowledge is not a good thing, and rushing ahead means missing the way. Passion is valuable, but on its own it can lead you confidently in the wrong direction. The proverb pairs zeal with understanding and haste with error. Taking time to learn before acting is not a lack of commitment; it is wisdom.',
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
      'Don\'t make it your mission to pay people back for the wrong they have done to you. Instead, wait for God to bring justice and rescue. This is not passivity in the face of evil; it is refusing to become the avenger. Revenge tends to escalate harm and keeps you tied to the person who hurt you. Trusting God with justice sets you free.',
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
      'Don\'t exhaust yourself chasing wealth. Riches are fragile — in a vivid image, they sprout wings and fly away like an eagle. This is not a rejection of work or financial responsibility, but a warning against making money your driving goal. What you wear yourself out to gain can vanish, so invest your energy in things that last.',
    practice:
      'Notice one way you are overworking or overspending energy chasing more today, and choose rest or relationship instead.',
    prompts: {
      understand: 'What does the image of wealth flying away like an eagle suggest?',
      reflect: 'Where are you wearing yourself out in pursuit of more?',
      act: 'What would "showing restraint" look like in your work or spending this week?',
    },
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
      'A fool lets all their anger out, immediately and completely. A wise person holds it back and brings it under control. The proverb is not saying anger must be denied; it is saying it should not be in charge. Venting everything can feel good in the moment, but it often causes damage that is hard to undo.',
    practice:
      'When you feel the urge to vent today, write it down first in private, then decide what, if anything, needs to be said.',
    prompts: {
      understand: 'What is the difference between expressing anger and venting all of it?',
      reflect: 'When did you last "vent all of your anger"? What happened as a result?',
      act: 'What is one healthy way to process anger you could practise this week?',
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
    misreading: 'Being generous in one area makes up for treating people unfairly in another.',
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
      'Doing what is right and fair matters more to God than religious ritual. Sacrifice was central to worship in ancient Israel, so this is a striking claim. The proverb does not dismiss worship; it says worship cannot stand in for how you treat people. It is easy to let visible faithfulness quietly excuse unfairness at work or at home. God looks at the whole life, not only its religious moments.',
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
      'Righteousness and justice reach beyond private kindness. Proverbs applies the same concern to honest weights (11:1), fair courts (18:5) and paying what is due (3:27): how you use whatever power you hold.',
    misreading: 'Doing right is only about private kindness, not about fair dealing in business or the courts.',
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
      'Give something small today without calculating what you will get back — time, attention, a meal, a little money — and notice how it feels.',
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
      'Choose one situation of harm you already know about and take one safe, concrete step: learn the facts, give, speak up, or tell someone who can act, such as a safeguarding lead or the police, rather than stepping in alone.',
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
      'Interpreters disagree about the coals image; suggestions include burning shame that leads to repentance and an ancient gesture of contrition. Paul quotes these verses in Romans 12:20, followed by "Don\'t be overcome by evil, but overcome evil with good."',
    judgement:
      'Kindness meant to humiliate an enemy is revenge by another route. Whatever the coals mean, they are not the goal; the proverb asks for the food and water, given for the other person\'s sake.',
    misreading: 'Being kind to an enemy is a clever way to shame them and get your own back.',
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
      'A path can feel completely right and still lead somewhere terrible. The danger is not obvious foolishness but confident self-deception: a plan that makes sense because we want it to. A risky investment, a slow drift away from someone, or a habit that "isn\'t a problem" can look reasonable at every step. Test what seems right against honest counsel and where the path actually ends.',
    practice:
      'Take one path you feel sure about and ask someone who will be honest with you: "Where do you think this leads?" Listen without arguing.',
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
];
