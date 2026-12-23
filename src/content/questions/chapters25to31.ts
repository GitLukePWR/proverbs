import type { StudyQuestions } from '../../domain/types';

/** Practice questions for the studies in Proverbs 25–31. See `docs/CONTENT-STANDARD.md` §11. */
export const QUESTIONS_25_TO_31: Readonly<Record<string, StudyQuestions>> = {
  'prov-25-11': {
    why: {
      ask: 'The picture has gold and a silver setting. What does the setting add?',
      right: 'A true word still needs a moment in which it can be heard.',
      near: 'A plain word is worth less than one that is beautifully put.',
      wrong: ['Good advice ought to be given together with a present.', 'Important things should only be said on formal occasions.'],
      because: 'The same sentence can be refused at midnight and welcomed at breakfast. The gold hasn’t changed. Someone has found the right place to put it.',
    },
    weigh: {
      says: 'It’s true, so I should say it now.',
      best: 'True is half of it. Can they take it in at the moment?',
      others: ['Yes. Waiting is only a polite way of losing your nerve.', 'If there’s any doubt, it’s kinder never to say it.'],
      because: 'Choosing the moment isn’t the same as dodging it. Pick the time, and then keep the appointment, or the word never gets its setting at all.',
    },
    scenes: [
      { text: 'He prints his favourite saying in gold letters and hangs it in the hall.', fits: false, note: 'It’s a handsome frame, but nobody needed it just then. This gold is a word that meets a moment.' },
      { text: '‘Can we talk about the washing-up?’ she asks on Sunday, not mid-argument on Friday.', fits: true, note: 'The same words, in a setting where they shine.' },
      { text: 'As the hearse pulls away, he explains how the family could have saved some money.', fits: true, note: 'He may even be right. The proverb shows what was missing.' },
    ],
    moment: 'It does need to be said, and it’s eleven at night and you’re both tired.',
  },
  'prov-25-21-22': {
    why: {
      ask: 'Why does the proverb pick food and water, of all things?',
      right: 'The need is so plain that there’s nothing left to argue about.',
      near: 'They cost very little, so you won’t mind if it’s wasted.',
      wrong: ['An enemy who eats your food is bound to obey you.', 'They were the only things that people were able to share.'],
      because: 'It’s easy to debate whether an enemy deserves a favour. Nobody has to debate thirst. The verse shrinks the question to something you can pour into a glass.',
    },
    weigh: {
      says: 'I’ll be so nice to her that she’ll feel terrible.',
      best: 'Then it’s still revenge. The food is meant to be for her good.',
      others: ['It’s a kind way to do it, and that’s exactly what the coals of fire are for.', 'Don’t be nice to her at all, in case you enjoy it.'],
      because: 'However you read the coals, the instructions are food and water. If the point is to watch her squirm, it’s the coals you are serving.',
    },
    scenes: [
      { text: 'The neighbour who reported them is ill. She leaves soup on his step and goes.', fits: true, note: 'She didn’t wait to see his face.' },
      { text: 'He brings flowers to someone who keeps hitting him, to calm her down.', fits: false, note: 'He needs safety, not another gift to give. The verse never sends anyone back into harm.' },
      { text: 'Their rival’s van breaks down, and he stops with the jump leads.', fits: true, note: 'It’s a plain need, at a weak moment, and he met it.' },
    ],
    moment: 'The person you’re at odds with is stuck, and you happen to have exactly what they need.',
  },
  'prov-25-28': {
    why: {
      ask: 'A city without walls has nothing keeping people in. So why is that bad news?',
      right: 'It has lost any say over what comes through it.',
      near: 'It will be attacked once, and then left in peace.',
      wrong: ['Nobody wants to visit a place that looks run-down.', 'People inside it have no reason to work together.'],
      because: 'Doing whatever you feel like sounds like freedom. The proverb turns it round: every passing mood can walk in, and you aren’t the one choosing.',
    },
    weigh: {
      says: 'Rules just hold you back. I want to be free.',
      best: 'Walls have gates. Self-control is what lets you choose what comes in.',
      others: ['Yes. Follow every impulse, and you’ll finally be yourself.', 'Then make a rule for every hour of the day, and never let yourself break one of them.'],
      because: 'The free person is the one who can put the phone down. Without that, it isn’t you having the evening. The evening is having you.',
    },
    scenes: [
      { text: 'It’s one in the morning, the next episode has started, and nobody pressed play.', fits: true, note: 'The gate is open, and the evening is walking through it.' },
      { text: 'He leaves his card at home on the days when he’s feeling low.', fits: true, note: 'A small wall, built at the place where the city gets raided.' },
      { text: 'She has a second slice because it’s her birthday and it’s delicious.', fits: false, note: 'She chose it. The verse is about not being able to choose.' },
    ],
    moment: 'You said ‘just five minutes’ an hour ago, and nothing in you is stopping it.',
  },
  'prov-26-4-5': {
    why: {
      ask: 'Two neighbouring verses give opposite advice. Why would anyone do that on purpose?',
      right: 'Wisdom means reading the situation, and no single rule can do it for you.',
      near: 'The second verse corrects a mistake which had been made in the first one.',
      wrong: ['Both answers are useless, because nothing you say to a fool ever matters.', 'The writer wanted to show that you can use the Bible to prove anything.'],
      because: 'Each verse comes with its own warning: you may end up “like him”, or he may end up “wise in his own eyes”. Ask which one is the bigger risk today.',
    },
    weigh: {
      says: 'So the Bible contradicts itself. Ignore it.',
      best: 'They’re side by side on purpose. Knowing which one applies is the skill.',
      others: ['Just follow the first one. It’s safer to say nothing.', 'Just follow the second one. Falsehoods must always be answered.'],
      because: '‘Many hands make light work’ and ‘too many cooks spoil the broth’ are both worth knowing. The skill is seeing whether you’re moving a piano or making soup.',
    },
    scenes: [
      { text: 'He’s forty replies in, and now he sounds exactly like the man he’s arguing with.', fits: true, note: 'This is the first verse’s warning: “lest you also be like him”.' },
      { text: 'She posts one calm line with the right figures, and leaves it there.', fits: true, note: 'The second verse, done well: the claim is answered, and she isn’t drawn in.' },
      { text: 'He explains the rules patiently to a child who asks a silly question.', fits: false, note: 'Asking isn’t folly. The fool here isn’t interested in the answer.' },
    ],
    moment: 'Someone is wrong online, loudly, and you can’t tell whether replying would help or drag you in.',
  },
  'prov-26-11': {
    why: {
      ask: 'What makes someone the fool in this picture?',
      right: 'They felt the consequences and let them teach nothing.',
      near: 'They made a mistake that a wiser person would avoid.',
      wrong: ['They did something disgusting in front of other people.', 'They tried hard to change, and it took them many attempts.'],
      because: 'Everybody has a first time. The dog isn’t foolish for being ill. The picture is about going back as if it had never happened.',
    },
    weigh: {
      says: 'I’ve relapsed again. I’m the dog in that verse.',
      best: 'You’re not. Someone who keeps getting up isn’t who this describes.',
      others: ['Try harder next time. It all comes down to willpower.', 'Then there’s no point in telling anyone. It would only worry them.'],
      because: 'This picture is of someone who learns nothing and doesn’t mind. You mind. Setbacks are often part of how people change, and asking for help is the opposite of going back.',
    },
    scenes: [
      { text: 'The debt is finally cleared, and the same card is out again by Friday.', fits: true, note: 'The same road, with no pause to ask what happened last time.' },
      { text: 'Two breakdowns later, she asks her friend to keep the keys.', fits: false, note: 'She has let the past change what she does next. That’s wisdom.' },
      { text: '‘Never again,’ he groans, and at six he’s ringing round to see who’s out.', fits: true, note: 'The lesson lasted nine hours.' },
    ],
    moment: 'You know exactly how this ended the last three times, and here you are at the same door.',
    yours: {
      ask: 'What would help a lesson to stick?',
      options: [
        { text: 'Writing down how it felt', reply: 'Do it while it’s fresh: two lines to yourself, saved where you’ll see them next time.' },
        { text: 'Changing something around me', reply: 'Move one thing: the app, the route, the bottle, the card. Make the old way take longer.' },
        { text: 'Someone who knows', reply: 'Tell one safe person the pattern, not just the slip. If it has a hold on you, a doctor or a support group can help.' },
      ],
    },
  },
  'prov-26-17': {
    why: {
      ask: 'What’s the particular trouble with holding a dog by the ears?',
      right: 'Holding on is dangerous, and so is letting go.',
      near: 'The dog will remember you for a long time.',
      wrong: ['The dog’s owner will blame you for hurting it.', 'You look silly, and nobody comes to help you.'],
      because: 'A stranger’s row works the same way. Stay in and you’ll be bitten by both sides. Leave halfway through and you’ve let somebody down.',
    },
    weigh: {
      says: 'I could hear her screaming next door, but it’s not my quarrel.',
      best: 'That isn’t a quarrel, it’s harm. Ring the police.',
      others: ['Quite right. Getting involved only makes things worse.', 'Go in there yourself and sort him out.'],
      because: 'The warning is about joining in other people’s arguments. Proverbs is just as clear about rescuing someone in danger, and calling for help is a safe way to do it.',
    },
    scenes: [
      { text: 'Two cousins fall out in the group chat, and he posts a long message about who’s right.', fits: true, note: 'He has the dog by the ears now. The reply is already on its way.' },
      { text: 'Both of them ask her to help them talk it through. She does.', fits: false, note: 'She was invited, by both sides. That isn’t meddling.' },
      { text: 'He steps between two boys who are fighting outside the school.', fits: false, note: 'He is stopping harm, not joining an argument. That’s a different thing altogether.' },
    ],
    moment: 'It’s a fascinating argument, it has nothing to do with you, and you have a view.',
  },
  'prov-26-20': {
    why: {
      ask: 'How does a quarrel end, according to this picture?',
      right: 'People stop bringing it anything new to burn.',
      near: 'Someone brave pours water all over it.',
      wrong: ['One side admits that it was wrong all along.', 'It burns through everything, and then there is peace.'],
      because: 'That’s good news if you’re only standing nearby. You may not be able to settle it, but you can decide not to be the one carrying the wood.',
    },
    weigh: {
      says: 'Telling HR about him would just be gossip.',
      best: 'Gossip stirs things up. Reporting goes to someone who can put it right.',
      others: ['It would be. A peaceful person keeps that sort of thing to themselves, and waits.', 'Tell everyone in the office, then. They have a right to know.'],
      because: 'Ask where the story is going, and what it’s for. The same facts can be wood on a fire or a call to the fire brigade.',
    },
    scenes: [
      { text: '‘Do you know what she said about you?’', fits: true, note: 'A nice dry log.' },
      { text: '‘You should really ask him about that,’ she says, and pours the tea.', fits: true, note: 'The story reached her, and it stopped there.' },
      { text: 'She tells her friend that the man he’s meeting has been violent before.', fits: false, note: 'That’s a warning to someone at risk. It isn’t fuel.' },
    ],
    moment: 'The falling-out was nearly over, and you’ve just heard a new detail that would restart it.',
    yours: {
      ask: 'What do you do when a story reaches you?',
      options: [
        { text: 'I usually pass it on', reply: 'Try holding the next one for a day. Most of them have gone cold by then.' },
        { text: 'I listen, but I don’t repeat it', reply: 'That helps. You could go one further: ‘Have you told them that?’' },
        { text: 'I try to change the subject', reply: 'Good instinct. Saying one kind, true thing about the absent person does it neatly.' },
      ],
    },
  },
  'prov-27-1': {
    why: {
      ask: 'What does boasting about tomorrow cost you, if tomorrow goes wrong?',
      right: 'An ordinary change of plan has become a public climbdown.',
      near: 'God changes the plan, to teach you a lesson about it.',
      wrong: ['People will steal the plan before you get a chance to begin.', 'It uses up the luck you would otherwise have had.'],
      because: 'Plans change all the time and hardly anyone minds. It’s the announcement that turns ‘it didn’t work out’ into something you have to explain at parties.',
    },
    weigh: {
      says: 'I can’t promise anything. Nobody knows what tomorrow will bring.',
      best: 'Hold your plans loosely, but not your word. Say yes, and mean it.',
      others: ['Wise. Best to stay vague and keep all your options open.', 'Promise everything. A confident person makes things happen.'],
      because: 'The proverb is against talking as though you owned the future. It isn’t a way out of being reliable. If things do change, say so early.',
    },
    scenes: [
      { text: '‘I start in May!’ he tells everybody. The contract hasn’t come.', fits: true, note: 'He’s spending something that he hasn’t been given yet.' },
      { text: '‘I’ll be there at nine,’ she says, and she is.', fits: false, note: 'Giving your word isn’t boasting. It was a promise, and she kept it.' },
      { text: 'She puts next summer’s holiday in the calendar and books the trains.', fits: false, note: 'Planning isn’t boasting. The verse is about the talk.' },
    ],
    moment: 'It’s almost certain, it isn’t signed, and you’re dying to tell everybody.',
  },
  'prov-27-2': {
    why: {
      ask: 'Why does praise from a stranger carry more weight than your own?',
      right: 'They have nothing to gain by saying it.',
      near: 'Strangers see you more often than you do.',
      wrong: ['Strangers usually know more about your subject.', 'Your own opinion of your work is always wrong.'],
      because: 'Say ‘I’m very reliable’ and people wait to see. Let a customer say it, and they reach for a pen. It’s the same sentence with a different witness.',
    },
    weigh: {
      says: 'So in the interview I shouldn’t mention what I’ve achieved.',
      best: 'Do mention it. An honest answer to a fair question isn’t boasting.',
      others: ['Right. Tell them you’re not sure why they invited you.', 'Do mention it, and round it up a little. They’ll expect you to have done that.'],
      because: 'The verse is after the habit of fishing for admiration. When someone has asked what you can do, plain facts are simply the truth about you.',
    },
    scenes: [
      { text: '‘Not to brag, but…’ he begins.', fits: true, note: 'His own lips are doing the work, and the room is quietly marking it down.' },
      { text: '‘She’s the best there is,’ says her agent, who takes ten per cent.', fits: false, note: 'Someone else’s mouth, but hardly a stranger’s. He gains by saying it.' },
      { text: 'He lists his qualifications on the application form.', fits: false, note: 'They asked. That isn’t self-praise, it’s an answer.' },
    ],
    moment: 'Nobody has mentioned how well you did, and you’re wondering how to bring it up.',
    yours: {
      ask: 'When are you most tempted to praise yourself?',
      options: [
        { text: 'When nobody has noticed', reply: 'Tell one trusted person plainly: ‘I worked hard on that, and I’d love to know what you think.’ That’s honest, not fishing.' },
        { text: 'When I feel small beside someone', reply: 'Ask them about their work instead. It’s hard to feel small while you are being curious.' },
        { text: 'I do the opposite and run myself down', reply: 'Try leaving that out as well. ‘Thank you’ is a complete reply to a compliment.' },
      ],
    },
  },
  'prov-27-6': {
    why: {
      ask: 'What makes a friend’s hard word more trustworthy than an enemy’s warmth?',
      right: 'The friend risked something by saying it.',
      near: 'If a word hurts, it’s bound to be true.',
      wrong: ['Friends always know more about you than you do.', 'Enemies never manage to say anything pleasant.'],
      because: 'Flattery is free. Your friend could have lost an evening, or even the friendship, and decided you were worth it. Look at what the words cost the person who said them.',
    },
    weigh: {
      says: 'I tell all my friends exactly what’s wrong with them. Faithful wounds.',
      best: 'Those wounds come from love, with care. Is it for their good, or for yours?',
      others: ['Good for you. The more it hurts to hear it, the better a friend you must be to them.', 'Friends should never say anything that might upset each other.'],
      because: 'A surgeon and a mugger both carry a blade. What makes the friend’s wound faithful is that they wish they didn’t have to, and they stay afterwards.',
    },
    scenes: [
      { text: '‘I love you, and I think you’re drinking too much,’ she says, and her hands shake.', fits: true, note: 'It cost her something. That’s how you know.' },
      { text: '‘Quit your job! You’re a genius!’ says the man selling the course.', fits: true, note: 'Plenty of warmth, with nothing at stake for him.' },
      { text: 'Her best friend sends a card: ‘So proud of you.’', fits: false, note: 'Real encouragement isn’t an enemy’s kiss. Friends do both.' },
    ],
    moment: 'They’re glowing about the plan, you love them, and you’ve spotted the hole in it.',
  },
  'prov-27-17': {
    why: {
      ask: 'What has to happen for iron to sharpen iron?',
      right: 'The two have to meet, and there’s some friction.',
      near: 'One of the two has to be the harder metal.',
      wrong: ['Both have to be sharp before they can begin.', 'They need to be kept apart until they’re needed.'],
      because: 'Agreeable company is lovely, and it leaves the edge as it was. The friend who says ‘hang on, is that true?’ is the one you come away from keener.',
    },
    weigh: {
      says: 'We’re such good friends that we’ve never disagreed about anything.',
      best: 'That’s peaceful. But could either of you say so if you did?',
      others: ['That’s what friendship is for. You’ve found somebody who thinks just like you.', 'Then pick a fight with him. Real friends argue.'],
      because: 'Sharpening isn’t quarrelling. It needs enough trust that a question isn’t an insult, and enough contact that somebody asks it.',
    },
    scenes: [
      { text: '‘Read me the bit you’re least sure of,’ says his writing partner.', fits: true, note: 'It’s contact, right at the blunt place.' },
      { text: 'They enjoy the same films, and they’ve never questioned each other about anything.', fits: false, note: 'That’s good company, and good company matters. But nothing is being sharpened.' },
      { text: 'He shouts at the junior staff to toughen them up.', fits: false, note: 'That’s hammering. Sharpening goes both ways, between friends.' },
    ],
    moment: 'You’d like someone to test your thinking, and everybody around you just says ‘sounds great’.',
    yours: {
      ask: 'Which of these do you need more of?',
      options: [
        { text: 'Someone who pushes back', reply: 'Ask one person: ‘What’s the weakest part of this?’ It gives them permission.' },
        { text: 'Courage to push back myself', reply: 'Start with a question instead of a verdict: ‘What would you say to someone who thought…?’' },
        { text: 'Simply more time with friends', reply: 'Iron needs contact. Make one arrangement that repeats, so that nobody has to organise it.' },
      ],
    },
  },
  'prov-27-23-24': {
    why: {
      ask: 'Why know the “state of your flocks” first-hand, and not just count them?',
      right: 'A number tells you what you have, not how it’s doing.',
      near: 'Counting was difficult in those days, so people guessed.',
      wrong: ['Shepherds couldn’t trust anyone, so they did it all alone.', 'Sheep behave better if the owner visits them each day.'],
      because: 'The count can be right on the morning a flock falls ill. In Hebrew it’s the ‘face’ of the flock that you’re told to know: close enough to notice a limp.',
    },
    weigh: {
      says: 'I check my balance ten times a day, so I’m following this.',
      best: 'That sounds like worry. This is regular, calm attention.',
      others: ['Yes. The more often you look, the safer you’ll be.', 'Better not to look at all. It only upsets you.'],
      because: 'Checking looks at the same number again and hopes. Attention looks at what’s changing, does the next thing, and shuts the gate for the night.',
    },
    scenes: [
      { text: 'She walks the shop floor every morning, and spots the trouble before the figures do.', fits: true, note: 'She knows the face of the flock.' },
      { text: 'He finds out from the solicitor how his marriage was going.', fits: true, note: 'The verse shows what he missed. Some flocks aren’t made of money.' },
      { text: 'He watches the news all day in case something happens.', fits: false, note: 'Those aren’t his flocks. The verse points to what is yours to look after.' },
    ],
    moment: 'You assume it’s all ticking over, and you haven’t actually looked for months.',
    yours: {
      ask: 'Which flock haven’t you looked at for a while?',
      options: [
        { text: 'Money', reply: 'Open the statement, just to look. Ten minutes, no decisions, and a cup of tea.' },
        { text: 'A friendship', reply: 'Send one message today: ‘It’s been too long. How are you, really?’' },
        { text: 'My own health', reply: 'Name the thing you’ve been meaning to get checked, and book it. Noticing early is the whole idea.' },
      ],
    },
  },
  'prov-28-1': {
    why: {
      ask: 'Why would someone run when nobody is chasing them?',
      right: 'Guilt turns ordinary things into threats.',
      near: 'They have more enemies than they realise.',
      wrong: ['Running away is a sign of being innocent.', 'Wicked people are born more nervous than others.'],
      because: 'A knock at the door is just a knock, unless you’re hiding something. The lion isn’t braver about being chased. It simply has nothing to listen for.',
    },
    weigh: {
      says: 'I’m anxious all the time. I must have done something wrong.',
      best: 'Anxiety has many causes. The verse describes guilt, not every fear.',
      others: ['Search your conscience carefully. There’s usually something at the bottom of it.', 'Innocent people don’t worry, so you should tell yourself to stop.'],
      because: 'The proverb runs one way only: guilt makes people jumpy. Jumpy people are often guilty of nothing at all, and may just need some kindness or some help.',
    },
    scenes: [
      { text: '‘Have you got a minute?’ says his boss, and he starts planning what to deny.', fits: true, note: 'She wanted to ask about the car park.' },
      { text: 'She tells the inquiry exactly what she saw, though her voice shakes.', fits: true, note: 'It’s boldness, with a shaky voice. She has nothing to keep hidden.' },
      { text: 'A child who has been hurt before flinches at a loud noise.', fits: false, note: 'That’s fear someone else put there. It has nothing to do with guilt.' },
    ],
    moment: 'An unknown number rings, and your first thought is the thing you never told anyone.',
    yours: {
      ask: 'What would let you walk a bit more like the lion?',
      options: [
        { text: 'Owning up to something', reply: 'Start with the smallest true sentence, to the person it belongs to. The dread is often worse than the telling.' },
        { text: 'Putting down a false guilt', reply: 'Ask someone wise: ‘Is this mine to carry?’ Sometimes the honest answer is no.' },
        { text: 'Speaking up when I know I’m right', reply: 'Decide on the first sentence beforehand. Being bold can sound quite quiet.' },
      ],
    },
  },
  'prov-28-6': {
    why: {
      ask: 'What does the poor person in this proverb have that the rich one lacks?',
      right: 'One road to walk, instead of two.',
      near: 'Fewer things that anybody could steal.',
      wrong: ['More sympathy from the people around him.', 'A better chance of being rich later on.'],
      because: 'The Hebrew hints at someone on two paths at once, saying this and doing that. It pays well, but he can never quite put either road out of his mind.',
    },
    weigh: {
      says: 'Easy for you to say. Integrity doesn’t pay the rent.',
      best: 'It may cost you, and the verse admits that. It still calls it better.',
      others: ['True, so bend a little now and be honest once you’re comfortable.', 'It always pays in the end. Honest people never stay poor.'],
      because: 'The proverb doesn’t pretend. Its honest man is still poor in the last line. It just asks you to look at both lives whole, and say which one you’d want.',
    },
    scenes: [
      { text: '‘The other one pays me more commission, but this suits you better.’', fits: true, note: 'One road: what he says and what he does are the same.' },
      { text: 'She preaches openness to her team, and keeps a second set of figures.', fits: true, note: 'Two roads at once, and she has to remember which one she’s on.' },
      { text: 'He’s hard up because he can’t find work.', fits: false, note: 'He may be as honest as anyone, but the verse isn’t about poverty by itself.' },
    ],
    moment: 'Telling the truth will lose you the bonus, and nobody would ever find out why.',
  },
  'prov-28-13': {
    why: {
      ask: 'Why doesn’t covering up a wrong make it go away?',
      right: 'It has to be guarded, and nobody can put it right.',
      near: 'Someone always finds out within a year or so.',
      wrong: ['Other people soon forget, but computers don’t.', 'It would have been forgiven anyway without a word.'],
      because: 'Hiding it is work: the careful phrasing, the file you keep an eye on. And while you guard it, the person it affected still hasn’t been told.',
    },
    weigh: {
      says: 'I said sorry, so she has to trust me again now.',
      best: 'Mercy is a gift, and trust takes time. Leaving it behind is your part.',
      others: ['Yes. Once you’ve confessed, the matter is closed for everyone.', 'Then owning up was a mistake. She’d have been happier if you had kept it to yourself.'],
      because: 'The proverb asks for two moves: “confesses and renounces”. The first takes a minute. The second is what she’ll be watching for, and she is allowed to.',
    },
    scenes: [
      { text: '‘The mistake was mine. Here’s what I’ve done to fix it,’ he writes before anyone asks.', fits: true, note: 'Confessed and renounced, in two sentences.' },
      { text: 'She deletes the email and hopes nobody checks the backup.', fits: true, note: 'Now there are two things to hide.' },
      { text: 'He tells his ex-wife everything, in front of the children, to clear his conscience.', fits: false, note: 'Confession is meant to help the person you wronged. This just hands them the weight.' },
    ],
    moment: 'Nobody has noticed the error. You have, and it’s affecting someone.',
  },
  'prov-28-20': {
    why: {
      ask: 'What does being in a hurry to be rich do to a person?',
      right: 'Everything, including people, gets judged by how fast it pays.',
      near: 'They earn less than they would if they were patient.',
      wrong: ['They lose interest in money sooner than others do.', 'They work so hard that they never have time to spend it.'],
      because: 'Hurry narrows things down to one question. The customer becomes a sale, and the partner becomes a cost. Being faithful means still being able to see them.',
    },
    weigh: {
      says: 'So wanting to do well in business is wrong.',
      best: 'No. The warning is about the hurry that uses people to get there.',
      others: ['A faithful person wouldn’t think about it. They’d leave the money side to God.', 'No. The faster you get rich, the more God has blessed you.'],
      because: 'Proverbs praises building something up by hand, slowly. The contrast here is between someone people can rely on and someone who hasn’t got the time.',
    },
    scenes: [
      { text: 'She has mended the village’s cars for thirty years, and never sold anyone a part they didn’t need.', fits: true, note: 'The faithful one. The blessings are the people waiting to see her.' },
      { text: 'He sells the pensioner the bigger policy, because the month ends today.', fits: true, note: 'The hurry chose for him, and she’ll be paying for it.' },
      { text: 'She launches a new product quickly, because she got there first.', fits: false, note: 'Quick isn’t the same as hurrying past people. Nobody has been used.' },
    ],
    moment: 'You’d hit the target this month if you didn’t mention that they don’t really need it.',
    yours: {
      ask: 'Where does hurry shrink people for you?',
      options: [
        { text: 'At work', reply: 'Pick the next person you deal with, and give them two extra minutes. See what you notice.' },
        { text: 'At home', reply: 'When someone starts to talk, put down whatever is in your hand. That’s most of it.' },
        { text: 'With people who serve me', reply: 'Look up and say thank you by name. It costs four seconds.' },
      ],
    },
  },
  'prov-29-7': {
    why: {
      ask: 'What does the proverb say the wicked lack when it comes to the poor?',
      right: 'Interest. They never trouble to find out.',
      near: 'Money. They have nothing left to give.',
      wrong: ['Courage. They know, but are afraid to act.', 'Sympathy. They feel nothing when they see them.'],
      because: 'Anybody can feel sorry for a minute. The righteous person in this verse asks how it actually works: what the form demands, what the fee is, where the bus stops.',
    },
    weigh: {
      says: 'I feel awful about poverty, but I don’t know much about it.',
      best: 'Then finding out is the next step. In this verse, caring means knowing.',
      others: ['Feeling awful is what counts. God looks at the heart.', 'It’s far too complicated for ordinary people. Best to leave it to the politicians.'],
      because: 'Sympathy that never learns anything can end up helping with the wrong thing. One conversation with someone who has been through it is worth a lot of concern.',
    },
    scenes: [
      { text: 'She sits in on a benefits hearing, to see what people are up against.', fits: true, note: 'Concern that goes and finds out.' },
      { text: '‘They should just get a job,’ he says, and has never asked one of them.', fits: true, note: 'He’s not concerned about knowing. That’s the second line.' },
      { text: 'He gives generously to anyone who asks, and never thinks about why they’re short.', fits: false, note: 'It’s kind, but this verse is after something else: understanding, and fairness.' },
    ],
    moment: 'You have a strong opinion about people in debt, and you’ve never asked one of them how it happened.',
    yours: {
      ask: 'What could you find out this week?',
      options: [
        { text: 'How something works for people with less', reply: 'Try it yourself: fill in the form, ring the helpline, or look up the bus fare to the appointment.' },
        { text: 'What a local group actually needs', reply: 'Ask them before you give. The answer is often surprising, and quite specific.' },
        { text: 'Someone’s own story', reply: 'If a person offers it, listen without fixing. Being asked properly is rarer than you’d think.' },
      ],
    },
  },
  'prov-29-11': {
    why: {
      ask: 'What’s lost when somebody lets out “all” of their anger?',
      right: 'The one point that mattered gets buried under the rest.',
      near: 'The energy they would need for the next argument.',
      wrong: ['Nothing. It’s healthier than keeping some of it back.', 'The respect of people who never get angry themselves.'],
      because: 'Nine hard sentences and one true one, and guess which they’ll remember. The wise person isn’t less angry. They’ve just worked out which sentence to keep.',
    },
    weigh: {
      says: 'I had to get it all off my chest.',
      best: 'Off your chest and onto theirs. What actually needed saying?',
      others: ['Of course. Bottling up even a bit of it is dangerous.', 'Next time, say nothing at all, and hope that they work it out by themselves.'],
      because: 'There’s nearly always one thing worth saying: ‘When you cancelled, I felt I didn’t matter.’ It takes a while to find it under all the others.',
    },
    scenes: [
      { text: 'He writes the whole furious email, saves it, and sends two lines in the morning.', fits: true, note: 'All of it came out, and only what mattered went to them.' },
      { text: 'She starts with the towels and ends up with his mother.', fits: true, note: 'All of it, at once, and the towels are still on the floor.' },
      { text: 'She laughs so loudly at the film that people turn round.', fits: false, note: 'That’s joy getting out, not anger, and nobody has to pick up the pieces.' },
    ],
    moment: 'Your thumbs are typing faster than you can think, and there are eight paragraphs already.',
  },
  'prov-29-18': {
    why: {
      ask: 'What happens when a people have no word from God, and why?',
      right: 'With nothing to steer by, everyone does as they please.',
      near: 'With no clear goals, they run out of energy and stop.',
      wrong: ['Without prophets to pay, they become richer and lazier.', 'With nobody watching, they forget how to work together.'],
      because: 'The second line then narrows down to a single person. A whole crowd can lose its bearings, and one person can still find north and walk by it.',
    },
    weigh: {
      says: 'You need a big vision for your life, or you’ll perish. It’s in Proverbs.',
      best: 'It’s about guidance from God, not goals. You can have no grand plan and be fine.',
      others: ['It is. Write yours down tonight, and look at it every morning until it all comes true.', 'No, God never gives guidance. We have to make up our own.'],
      because: 'This verse turns up on many office walls. In its own setting the vision is a message from God, and the blessing is for keeping it, not for thinking big.',
    },
    scenes: [
      { text: 'Everybody in the office fiddles the form now. She still fills hers in straight.', fits: true, note: 'The second line: one person who still keeps the law.' },
      { text: 'He spends the weekend on a five-year plan and a mood board.', fits: false, note: 'It may be useful, but it isn’t what the verse means by “revelation”.' },
      { text: 'Once nobody could say what was right, whoever shouted loudest decided.', fits: true, note: 'Restraint has been cast off, one meeting at a time.' },
    ],
    moment: 'Everyone around you has stopped asking what’s right, and is only asking what’s allowed.',
    yours: {
      ask: 'What do you steer by when it’s foggy?',
      options: [
        { text: 'What the people around me do', reply: 'Pick one thing you won’t do, even if everybody else does. Know it before you need it.' },
        { text: 'What feels right at the time', reply: 'Feelings change with the weather. Set one verse beside the feeling, and see what it adds.' },
        { text: 'Something I’ve read or been taught', reply: 'Keep it close. Write it where you’ll see it on an ordinary Tuesday.' },
      ],
    },
  },
  'prov-29-25': {
    why: {
      ask: 'A snare doesn’t chase anyone. How does the fear of people catch us?',
      right: 'Slowly, through one small yes after another to keep people pleased.',
      near: 'Other people set it on purpose, to get what they want.',
      wrong: ['It frightens us so much that we aren’t able to move.', 'It only catches those who were weak to begin with.'],
      because: 'Each yes is reasonable enough. Then one day you notice that you’re about to say something you don’t think, to somebody you don’t like, so that they won’t frown.',
    },
    weigh: {
      says: 'I’m scared of what he’ll do if I leave. I should just trust God and stay.',
      best: 'That fear is a warning worth heeding. Trusting God can mean getting out safely.',
      others: ['Wait a little longer and keep praying. Things may settle down by themselves.', 'This verse is about fear, so the fear must be the thing to fix.'],
      because: 'This snare is living for approval. Fear of someone dangerous is different, and it isn’t your fault. A domestic abuse service can help you plan a safe way out. In immediate danger, call the emergency services.',
    },
    scenes: [
      { text: '‘No problem!’ she says, for the fourth weekend running, and cries in the car.', fits: true, note: 'No one threatened her. What held her was the thought of letting them down.' },
      { text: '‘I can’t this time,’ he says kindly, and lets the silence be awkward.', fits: true, note: 'He could afford the frown.' },
      { text: 'She asks a colleague how the email might come across.', fits: false, note: 'Caring how you land isn’t the trap. It’s a trap when their verdict rules you.' },
    ],
    moment: 'You’re about to say yes again, mostly so that they won’t be cross with you.',
  },
  'prov-30-5': {
    why: {
      ask: 'The verse moves from God’s word being flawless to God being a shield. What links them?',
      right: 'You can shelter with someone whose word has never let anyone down.',
      near: 'If you know enough verses, nothing bad is able to reach you.',
      wrong: ['Soldiers used to write holy words along the edges of their shields.', 'A flawless word is hard to understand, so you need protecting from it.'],
      because: 'You ask a surgeon what they’ve promised, and then you lie down on the table. Trusting the words and trusting the person turn out to be the same act.',
    },
    weigh: {
      says: 'If God is a shield, why did this happen to me?',
      best: 'I don’t know. A shield means you’re not left alone in it, not that nothing hits.',
      others: ['Perhaps you weren’t sheltering properly when it came.', 'Then it clearly isn’t true, and there’s no point in reading it.'],
      because: 'Scripture is full of faithful people who suffered, and it never tidies them away. ‘I don’t know, but I’m here’ is often the most truthful thing a friend can say.',
    },
    scenes: [
      { text: 'He can’t make sense of any of it, so he goes back to the one line he’s sure of.', fits: true, note: 'It’s just what Agur does here: little understanding, and one solid place.' },
      { text: 'She opens the Bible at random to decide which car to buy.', fits: false, note: 'That uses it as a set of dice. The verse is about refuge.' },
      { text: 'She reads the same psalm in the waiting room every week.', fits: true, note: 'The words are the way in. The one she’s sheltering with is God.' },
    ],
    moment: 'Your own understanding has run out, and you need something that will bear weight.',
    yours: {
      ask: 'Which would help more just now?',
      options: [
        { text: 'One line to hold on to', reply: 'Copy this one onto a card, or your lock screen. A line you see every day becomes a handle.' },
        { text: 'Room for my questions', reply: 'Agur began by saying he didn’t understand. You can start there as well, and say it to God.' },
        { text: 'Someone to shelter with me', reply: 'Tell one person that it’s a hard week. A shield can be big enough for two.' },
      ],
    },
  },
  'prov-30-8-9': {
    why: {
      ask: 'Why does he pray against riches as well as poverty?',
      right: 'Each one brings a temptation he doesn’t trust himself with.',
      near: 'He thinks that both rich and poor people are godless.',
      wrong: ['He already has as much as he could ever need.', 'He believes that asking for little earns a larger reward.'],
      because: 'It takes some self-knowledge to say: too much and I’d forget you, too little and I might steal. He’s not judging anybody else. He is describing himself.',
    },
    weigh: {
      says: 'I’d never forget God if I were rich. I’d give most of it away.',
      best: 'Perhaps. This writer wasn’t so sure about himself, and he prayed about it.',
      others: ['Then ask for riches. God can see that you’d use them well.', 'You’d be no different from the rest. Everyone who gets rich forgets about God in the end.'],
      because: 'The odd thing about having plenty is that it doesn’t feel like a danger. That’s why he asks beforehand, while he can still see it clearly.',
    },
    scenes: [
      { text: 'Since the promotion he hasn’t prayed. He hasn’t really noticed.', fits: true, note: '“Lest I be full”: nothing dramatic, he just stopped needing to.' },
      { text: 'She asks for enough for this week, and means it.', fits: true, note: 'It’s “the food that is needful”, in a weekly shop.' },
      { text: 'He asks God to help him win, so that he can prove he’d stay humble.', fits: false, note: 'It’s a different prayer. This one asks not to be put to the test.' },
    ],
    moment: 'You’re praying about money, and you’re not sure whether to ask for more or for enough.',
    yours: {
      ask: 'Which end do you need more help with?',
      options: [
        { text: 'When I have plenty', reply: 'Put one thank-you into the good days, at a fixed time. It’s easiest to forget when it is going well.' },
        { text: 'When I’m short', reply: 'Being short is hard, and it isn’t shameful. Pray for what’s needful, and let one person know how it is.' },
        { text: 'Knowing what ‘enough’ is', reply: 'Ask what you’d need this month to be able to be honest, generous and calm. That’s a good first guess.' },
      ],
    },
  },
  'prov-30-32-33': {
    why: {
      ask: 'Milk, a nose, anger. What do the three pictures have in common?',
      right: 'Keep pressing, and something is bound to come out.',
      near: 'All of them begin by accident and are quickly over.',
      wrong: ['All of them turn into something useful in the end.', 'All of them are things that only a fool would try.'],
      because: 'Butter doesn’t appear on the first turn, and neither does a row. There’s a moment when you can stop the handle, and the verse puts your hand over your mouth.',
    },
    weigh: {
      says: 'I know I was wrong, but I’m not letting him have the last word.',
      best: 'Then this is the moment to stop. You’re churning.',
      others: ['Good. If you stop now, he’ll think that he’s won.', 'If you were wrong, you’ve lost the right to say anything ever again.'],
      because: 'The hand on the mouth isn’t for ever. It’s long enough to stop making more of it. After that, there’s usually a shorter sentence, and it starts with ‘sorry’.',
    },
    scenes: [
      { text: 'Halfway through, he realises she’s right. He keeps going, but louder.', fits: true, note: 'He’s still churning, and now he knows it.' },
      { text: '‘Hang on,’ she says. ‘I think I’m the one who got this wrong.’', fits: true, note: 'The hand has gone over the mouth, and the handle has stopped.' },
      { text: 'He raises the problem once, calmly, and asks for a date to sort it out.', fits: false, note: 'That isn’t pressing anger. Some things do need to be raised.' },
    ],
    moment: 'You’re winning the argument, and you’ve just realised that you’re the one in the wrong.',
    yours: {
      ask: 'What makes it hard to stop halfway?',
      options: [
        { text: 'It feels like losing', reply: 'Try: ‘I don’t want to win this one.’ It’s surprisingly hard to argue with.' },
        { text: 'I’m still working it out', reply: 'Say so: ‘I need to think. Can we pick this up at eight?’ Then turn up at eight.' },
        { text: 'I’d have to say sorry', reply: 'Make it short, and leave out the ‘but’. ‘I got that wrong’ is enough to start with.' },
      ],
    },
  },
  'prov-31-4-5': {
    why: {
      ask: 'Why does it matter more when a king has clouded judgement?',
      right: 'The people who suffer for it are the ones who can’t object.',
      near: 'A king is expected to set the fashion for his whole court.',
      wrong: ['Kings could afford stronger wine than anyone else could.', 'His enemies would find out, and attack while he was asleep.'],
      because: 'If I’m foggy, I might lose my keys. If a judge is foggy, somebody loses their home. The more people stand behind your decision, the clearer you need to be.',
    },
    weigh: {
      says: 'I’m no king, so this one isn’t for me.',
      best: 'Does anybody depend on your judgement? Then some of it is.',
      others: ['True. Only leaders need to worry about a clear head.', 'It is for you. It says that nobody should ever drink.'],
      because: 'Think of a parent on call, a driver, a carer or a shift manager. For an hour or two, somebody’s whole day depends on you being awake to it.',
    },
    scenes: [
      { text: 'She’s on call tonight, so she has a lemonade.', fits: true, note: 'It’s her sister’s party. Someone she hasn’t met yet may be glad of it.' },
      { text: 'After a long lunch he signs off the eviction list without reading it.', fits: true, note: 'He forgets the law, and the afflicted pay for it.' },
      { text: 'He has a beer on his day off, with nobody depending on him.', fits: false, note: 'The warning is about power and a clouded head together.' },
    ],
    moment: 'Someone vulnerable is relying on your decision tomorrow, and tonight is a big night out.',
    yours: {
      ask: 'What clouds your judgement most when others depend on it?',
      options: [
        { text: 'Tiredness', reply: 'Put off one decision that affects someone else until you’ve slept. Tell them when they’ll hear.' },
        { text: 'A drink', reply: 'Decide by the day, not the glass: which days does somebody need you clear?' },
        { text: 'Being cross', reply: 'Don’t sign, send or decide while it’s hot. If it’s fair, it’ll still be fair in an hour.' },
      ],
    },
  },
  'prov-31-8-9': {
    why: {
      ask: 'Why is this said to a king, of all people?',
      right: 'His voice already counts, and theirs isn’t heard.',
      near: 'A king has more free time than other people do.',
      wrong: ['The poor had asked for him by name.', 'Kings were trained to speak better than others.'],
      because: 'Everyone has rooms where they’re listened to: a meeting, a staffroom, a family table. The verse asks who isn’t in the room, and what you’ll do about it.',
    },
    weigh: {
      says: 'I always speak up for her. She’s a bit shy.',
      best: 'Have you asked her? Sometimes the job is to make room, not to speak.',
      others: ['Good. She would only have said it badly by herself.', 'Best to leave her to it. It’s none of your business.'],
      because: 'Speaking for someone can slide into speaking over them. ‘I think Mina was about to say something’ uses your voice to give her back her own.',
    },
    scenes: [
      { text: '‘We haven’t heard from the night staff,’ she says, just before the vote.', fits: true, note: 'She spends her own weight on people who aren’t in the room.' },
      { text: 'He campaigns for them loudly, and has never met one of them.', fits: false, note: 'It may be his own cause, carried in their name. The verse asks for their real case.' },
      { text: 'She goes with her neighbour to the housing office and helps him with the form.', fits: true, note: 'He has a voice, and now it’ll be heard.' },
    ],
    moment: 'They were talked over again, and you’re someone the room listens to.',
  },
  'prov-31-25-26': {
    why: {
      ask: 'How is she able to laugh at the time to come?',
      right: 'She has prepared, and her strength isn’t something bought.',
      near: 'She has never known what it is to have a hard time.',
      wrong: ['She refuses to think about anything that might go wrong.', 'She has enough money for nothing to matter to her.'],
      because: 'A few lines earlier she’s ready for snow, because everyone at home has warm clothes. Her laughter has a cupboard full of coats behind it.',
    },
    weigh: {
      says: 'I worry about the future, so I’m failing to be like her.',
      best: 'It isn’t a test. Let the worry tell you what to get ready, then pray.',
      others: ['You are, a little. Someone with enough faith would never lie awake feeling anxious.', 'Laugh it off, and don’t plan. That’s all she was doing.'],
      because: 'Worry sometimes has one useful message in it, such as ‘find out the date’ or ‘ring her’. Do that part, and you may find that the rest was only noise.',
    },
    scenes: [
      { text: 'The restructure is announced. She has six months’ savings, and makes everyone a coffee.', fits: true, note: 'She isn’t pretending. She’s ready, so she has some kindness to spare.' },
      { text: 'He’s frightened about money, and it comes out as snapping at the children.', fits: true, note: 'It’s the link seen from the other side: fear of tomorrow sharpens today’s words.' },
      { text: '‘It’ll all be fine,’ she laughs, and doesn’t open the letter.', fits: false, note: 'That’s not looking. The woman in the poem has looked, and got the coats out.' },
    ],
    moment: 'Everyone is frightened about next year, and one steady person is still speaking kindly.',
    yours: {
      ask: 'What would make tomorrow a little less frightening?',
      options: [
        { text: 'One thing prepared', reply: 'Choose the coat for the snow: one practical job that would help if it came. Do it this week.' },
        { text: 'One thing said kindly', reply: 'Notice who has been catching the edge of your worry. Say something warm to them tonight.' },
        { text: 'One thing prayed about', reply: 'Give it a name and a date, and hand it over. You can pick up the practical part in the morning.' },
      ],
    },
  },
  'prov-31-30': {
    why: {
      ask: 'What’s “deceitful” about charm?',
      right: 'It can be put on, so it tells you little about the person.',
      near: 'It’s only ever used by people who want to do you harm.',
      wrong: ['It takes so long to learn that few people really have it.', 'It fades faster than anything else that a person has.'],
      because: 'Charm is at its best in the first hour. What you want to know is what they’ll be like in the eleventh year, in a hospital corridor, when nobody’s looking.',
    },
    weigh: {
      says: 'So the Bible thinks it’s wrong to care about how you look.',
      best: 'No. Looks don’t last, so they can’t be what a life is praised for.',
      others: ['Yes. Beauty is a kind of lie, and it’s best avoided.', 'It only says that because the woman in the poem wasn’t much to look at herself.'],
      because: '“Vain” here means fleeting, like breath on a window. You can enjoy it while it’s there. You just can’t hang a coat on it.',
    },
    scenes: [
      { text: 'At the funeral nobody mentions her looks. They talk about whom she fed.', fits: true, note: 'It’s the praise that was left at the end.' },
      { text: 'He’s awkward at parties, and people decide that he’s unfriendly.', fits: false, note: 'Lacking charm proves nothing either. The verse asks what is underneath.' },
      { text: 'She puts on her favourite dress to visit her gran.', fits: false, note: 'There’s nothing deceitful in it. The verse isn’t against dressing up.' },
    ],
    moment: 'They’re delightful company, and you’re trying to work out what they’d be like in a crisis.',
    yours: {
      ask: 'What would you most like to be thanked for one day?',
      options: [
        { text: 'Turning up', reply: 'Then turn up for one person this week when it’s slightly inconvenient.' },
        { text: 'Being honest', reply: 'Say one true thing kindly today that charm would have left out.' },
        { text: 'Something I’m not doing yet', reply: 'Good. You’ve just named it. What would the first ten minutes of it look like?' },
      ],
    },
  },
};
