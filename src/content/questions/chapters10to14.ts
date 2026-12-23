import type { StudyQuestions } from '../../domain/types';

/** Practice questions for the studies in Proverbs 10–14. See `docs/CONTENT-STANDARD.md` §11. */
export const QUESTIONS_10_TO_14: Readonly<Record<string, StudyQuestions>> = {
  'prov-10-4': {
    why: {
      ask: 'How does a lazy hand end up poor, if nothing dramatic ever goes wrong?',
      right: 'Work done just well enough to pass has to be done again, and customers drift away.',
      near: 'Lazy people spend whatever they earn faster than careful people manage to do.',
      wrong: ['Poverty comes as a punishment, usually all at once and without any warning.', 'Diligent people take the good jobs before anyone else has a chance to apply.'],
      because: 'Picture a tap that has been half mended. It holds today and drips next month, and the next call goes to another plumber. Nobody ever decided to fail.',
    },
    weigh: {
      says: 'If someone’s poor, they can’t have worked hard enough.',
      best: 'Plenty of poor people work very hard. This is for judging my own effort.',
      others: ['That’s the proverb exactly: the diligent end up with the wealth.', 'Then effort can’t make any difference. Who ends up with money is only ever luck.'],
      because: 'Turned on other people, the proverb becomes an excuse not to care. Turned on yourself, it asks a useful question about today’s work.',
    },
    scenes: [
      { text: 'He tightens the wheel nuts by hand and tells himself that will do.', fits: true, note: 'A loose hand: the job was touched but never gripped.' },
      { text: 'She checks the order twice before it leaves, and the shop rings again next month.', fits: true, note: 'The diligent hand, and the slow way it pays.' },
      { text: 'A carer working two jobs still can’t cover the rent.', fits: false, note: 'Hard work and hardship together. The proverb must not be used to explain her away.' },
    ],
    moment: 'The repair looks finished, but you know it wouldn’t survive a second look.',
  },
  'prov-10-9': {
    why: {
      ask: 'Why does the honest person walk more securely?',
      right: 'There is no second version of events to protect.',
      near: 'People never bother to question someone they trust.',
      wrong: ['Honest people rarely do anything risky.', 'God removes every obstacle from their road.'],
      because: 'Whoever bends the truth has to remember which version went to whom, so an innocent question becomes a danger. Honesty leaves you nothing to keep track of.',
    },
    weigh: {
      says: 'I know someone who has cheated for years. Nobody has caught him.',
      best: 'Perhaps not yet. But look at how much he has to keep track of.',
      others: ['Then the proverb is wrong, and he has found the clever way to live.', 'He’ll be exposed within the year. These things always come out.'],
      because: 'The proverb says crooked ways come to light, and in time they often do. Even before that, he is already living without the ease it promises the honest.',
    },
    scenes: [
      { text: 'Asked where he was on Tuesday, he has to remember what he told her last time.', fits: true, note: 'That pause is the opposite of walking surely.' },
      { text: 'He strides into the meeting, because he has practised his story.', fits: false, note: 'That’s trusting a story. The sure step here comes from not needing one.' },
      { text: 'She trips over her words in an interview because she is nervous.', fits: false, note: 'Nerves are not crookedness. The proverb is about ways, not confidence.' },
    ],
    moment: 'A harmless question makes someone’s stomach drop, because they can’t remember which story they told.',
    yours: {
      ask: 'Where would a little more straightness make life lighter?',
      options: [
        { text: 'An excuse I keep repeating', reply: 'Swap it for the plain reason next time. ‘I didn’t want to’ is easier to remember than a story.' },
        { text: 'Something I’ve let people assume', reply: 'One sentence clears it: ‘I should have said this sooner.’ Pick the person who would most want to know.' },
        { text: 'I’m walking fairly straight at the moment', reply: 'Then notice how it feels to have nothing to keep track of. It is worth protecting.' },
      ],
    },
  },
  'prov-10-12': {
    why: {
      ask: 'What does hatred do that keeps a quarrel alive?',
      right: 'It stores each slight and brings it out again.',
      near: 'It makes people too upset to speak to each other.',
      wrong: ['It tells the truth, which nobody wants to hear.', 'It forgets quickly, so the same thing happens twice.'],
      because: 'Listen for ‘and another thing’. Once a row reaches for last year’s evidence, it is no longer about today.',
    },
    weigh: {
      says: 'Love covers all wrongs, so you should keep quiet about what he did to you.',
      best: 'Love lets a slight go. It never asks anyone to hide abuse or a crime.',
      others: ['A loving person wouldn’t bring it up, whatever it was, and neither should you.', 'No. Love means pointing out every single fault.'],
      because: 'Covering means not raking up or keeping score. Telling someone about real harm is a different act, and it can be a loving one.',
    },
    scenes: [
      { text: 'Halfway through a row about the bins, she brings up his mistake from 2019.', fits: true, note: 'Stirring: an old wrong pulled out to feed a new fight.' },
      { text: 'He notices she forgot again, sorts it out, and never mentions it.', fits: true, note: 'Covering, at everyday size.' },
      { text: 'A treasurer finds money missing and is told that love would keep it in the family.', fits: false, note: 'That borrows the verse to hide a crime. Covering is for slights, not theft.' },
    ],
    moment: 'The same old story about what he once did comes up at every family gathering.',
    yours: {
      ask: 'What makes an old wrong hard to put down?',
      options: [
        { text: 'Nobody ever said sorry', reply: 'You can stop replaying it without calling it fine. Those are two different decisions.' },
        { text: 'It keeps happening', reply: 'Then it may need naming rather than covering. Choose a calm moment and one clear example.' },
        { text: 'It makes a good story', reply: 'Next time the chance to tell it comes, leave it out. Notice what fills the space instead.' },
      ],
    },
  },
  'prov-11-1': {
    why: {
      ask: 'Why would God care about something as small as a market trader’s weights?',
      right: 'It steals from people who have no way of knowing it happened.',
      near: 'Markets were where people brought their offerings before they came to him.',
      wrong: ['Weights were sacred objects in the time of Proverbs.', 'Small sums add up to a serious amount over a lifetime.'],
      because: 'A robber can at least be seen. A tilted scale cheats someone who walks away saying thank you, which is why a tiny fraud can be such a cold one.',
    },
    weigh: {
      says: 'Everyone rounds their hours up. It’s built into the price.',
      best: 'If the client would object to seeing it, the scale is tilted.',
      others: ['True. If everybody does it, then nobody is being cheated.', 'Then round them down every time, to be on the safe side.'],
      because: 'An accurate weight can be shown to the person on the other side of the counter. That is a better test than what everyone else does.',
    },
    scenes: [
      { text: 'She charges the tourist more because he won’t know the usual price.', fits: true, note: 'Two weights in one bag: one for locals, one for strangers.' },
      { text: 'A shop gets the bill wrong, and refunds the difference when it’s pointed out.', fits: false, note: 'A slip that gets put right isn’t a false balance. The scale here is rigged.' },
      { text: 'A baker puts her prices up and says so on the door.', fits: false, note: 'Dearer is not dishonest. Everyone can see what they are paying.' },
    ],
    moment: 'The timesheet says seven hours. It was closer to five, and the client will never ask.',
  },
  'prov-11-2': {
    why: {
      ask: 'Why does shame tend to follow pride around?',
      right: 'Pride claims more than it can back up, and sooner or later it is asked to.',
      near: 'Other people enjoy watching a proud person fail, so they go out of their way to arrange it.',
      wrong: ['Proud people care less than others do about being embarrassed.', 'Shame is what makes people proud in the first place.'],
      because: 'Bluffing works until the follow-up question. Someone who has already said ‘I don’t know’ has nothing left to be caught out on.',
    },
    weigh: {
      says: 'If I admit I don’t know, they’ll think I’m not up to the job.',
      best: 'They might. But a bluff that gets called costs more than a question.',
      others: ['Say something confident for now, and look it up properly after they’ve all gone.', 'Best to tell them you’re no good at any of it, then.'],
      because: 'Humility isn’t running yourself down. It is being accurate about where your knowledge stops, which is the spot where wisdom can start.',
    },
    scenes: [
      { text: 'In the meeting he quotes a figure he made up. Then someone asks for the source.', fits: true, note: 'Pride took a position it couldn’t hold, and here comes the shame.' },
      { text: 'She asks what the acronym means, and two others look relieved.', fits: true, note: 'Ground given early. Now she knows, and so do they.' },
      { text: 'He tells everyone he is hopeless so that they will say he isn’t.', fits: false, note: 'That is still about him. Humility here is an honest gap, not a performance.' },
    ],
    moment: 'Everyone is nodding, you have no idea what the term means, and someone has just asked what you think.',
  },
  'prov-11-24-25': {
    why: {
      ask: 'How can someone who gives things away end up with more?',
      right: 'What is given tends to grow into trust, friendship and help.',
      near: 'People feel obliged to give you back exactly what they got.',
      wrong: ['Generous people stop wanting things, so they spend less.', 'Whatever you give away wasn’t worth very much to begin with.'],
      because: 'Seed in a barn stays the size it was. Thrown across a field it looks wasted for months, and then the field is what feeds you.',
    },
    weigh: {
      says: 'He’s asked to borrow money again. If I say no, I’m being stingy.',
      best: 'The verse assumes some keeping back is right. Look at what you can afford.',
      others: ['You are. A generous person never keeps anything back.', 'Have a rule: never lend to friends or give to strangers. Then it’s never personal.'],
      because: 'It faults withholding “more than is appropriate”. Rent, people who rely on you and savings for a hard month are all appropriate reasons.',
    },
    scenes: [
      { text: 'He gives a large gift, and brings it up whenever he wants something.', fits: false, note: 'That’s a loan with strings on it. Scattered seed is let go of.' },
      { text: 'He never lends his tools, and wonders why nobody offers to help him move.', fits: true, note: 'A closed hand keeps its tools and slowly loses its neighbours.' },
      { text: 'She gives more than she has, then can’t pay her own rent.', fits: false, note: 'The proverb praises an open hand, not giving beyond your means.' },
    ],
    moment: 'You have more than you need of something, and holding on to it feels like the safe choice.',
  },
  'prov-12-1': {
    why: {
      ask: 'Why does the proverb tie loving knowledge to loving correction?',
      right: 'Correction shows you what you couldn’t have spotted alone.',
      near: 'Correction stops hurting once you have had enough practice at it.',
      wrong: ['Anybody who criticises you must know more than you.', 'Knowledge only counts if somebody has argued with it.'],
      because: 'You can see almost everything in the room except the back of your own head. Someone standing behind you has news you can’t get any other way.',
    },
    weigh: {
      says: 'She criticised my work, so I should just accept that she’s right.',
      best: 'Hear it and weigh it. Loving correction isn’t believing all of it.',
      others: ['Yes. Arguing would show that you hate being corrected.', 'Ignore it. People who criticise usually have their own reasons.'],
      because: 'The aim is knowledge, not submission. Sometimes nine parts are unfair and the tenth is the thing you needed to hear.',
    },
    scenes: [
      { text: 'He asks the one person who always finds the hole in his plans to read it first.', fits: true, note: 'He goes looking for correction. That is loving it.' },
      { text: 'Told her talk ran long, she stops speaking to the friend who said so.', fits: true, note: 'She keeps her pride and loses the information.' },
      { text: 'A stranger shouts an insult at him from a passing van.', fits: false, note: 'Abuse isn’t reproof. There is nothing in it to learn from.' },
    ],
    moment: 'The feedback stings, and part of you already suspects that it’s fair.',
  },
  'prov-12-11': {
    why: {
      ask: 'What makes a fantasy so much more attractive than your own field?',
      right: 'It is always somewhere else and always quick, so it never shows you the dull part.',
      near: 'It usually pays better than the field does, but only for the people who start early.',
      wrong: ['Your own field is always the wrong place for you, so something else has to be better.', 'Fantasies need just as much steady work as a field, and people enjoy the challenge.'],
      because: 'A plan you haven’t started has no weeds in it. Your own ground does, because it is real, and that is also why it can feed you.',
    },
    weigh: {
      says: 'So the proverb is telling me to give up on my dreams.',
      best: 'No. A dream that directs your work is fine. One that replaces it isn’t.',
      others: ['It is, really. Contented people keep their heads down and stop hoping for more.', 'Ignore it. Chase the dream first and sort the bills out later.'],
      because: 'The test is what happens to your land in the meantime. A good dream gets you out to the field on a wet morning.',
    },
    scenes: [
      { text: 'He has redesigned the logo four times and hasn’t rung a single customer.', fits: true, note: 'The exciting part is standing in for the ploughing.' },
      { text: 'She writes for half an hour each morning before work, and the novel is growing.', fits: false, note: 'She has a dream, but she is working it. That is tilling, not chasing.' },
      { text: 'Every few months he has a new way to get rich. His real job is slipping.', fits: true, note: 'The chase costs twice: the effort, and the untended ground.' },
    ],
    moment: 'A brilliant new idea has arrived, just as the half-finished one reached the boring stage.',
    yours: {
      ask: 'What usually pulls you away from your own field?',
      options: [
        { text: 'Something newer and shinier', reply: 'Write the new idea down with a date to look at it again. It will keep, and your field won’t.' },
        { text: 'Boredom', reply: 'Pick the dullest useful job and give it fifteen minutes. The middle of most good things is dull.' },
        { text: 'Doubt that it’s worth it', reply: 'Look back over three months rather than three days. Slow ground shows its growth at that distance.' },
      ],
    },
  },
  'prov-12-15': {
    why: {
      ask: 'Why can’t the fool just notice that he is wrong?',
      right: 'Being wrong feels exactly like being right, until you ask someone else.',
      near: 'He does notice it, but he would rather not admit it to anybody else.',
      wrong: ['He isn’t intelligent enough to follow a proper argument about it.', 'Nobody around him has ever told him that he makes any mistakes at all.'],
      because: 'Certainty comes free with every opinion, good or bad. That is why the proverb points outside your own head and says: listen to counsel.',
    },
    weigh: {
      says: 'I’m certain I’m right about this, so asking around would waste time.',
      best: 'The fool in the proverb is certain too. A second view is a cheap check.',
      others: ['Good point. Advice is only for people who feel unsure.', 'Then ask as many people as you can, and do whatever most of them tell you to do.'],
      because: 'Listening to counsel isn’t handing over the decision. You still choose, but from two places to stand instead of one.',
    },
    scenes: [
      { text: 'She is sure about the new layout, and still shows it to the people who will use it.', fits: true, note: 'She listens even when she is sure. That is the wise half of the verse.' },
      { text: 'He asks three friends for advice, hoping that one of them will agree with him.', fits: true, note: 'He is still only listening to himself, by a longer route.' },
      { text: 'She can’t choose a paint colour, so she asks her sister to pick one.', fits: false, note: 'That is being undecided. The proverb is about being too sure.' },
    ],
    moment: 'You’ve decided, it feels obvious, and you’re slightly annoyed that anyone wants to discuss it.',
  },
  'prov-12-18': {
    why: {
      ask: 'Why does a rash word so often hit where someone is weakest?',
      right: 'It leaves before anyone has checked where it will land.',
      near: 'Rash speakers plan it, looking for the weak spot first.',
      wrong: ['People who are hurt by words are usually too sensitive.', 'Fast words are louder, so they do more damage.'],
      because: 'You tend to be least guarded with the people you know best, and you know exactly where they are tender. A blurted word can find the place without your meaning it to.',
    },
    weigh: {
      says: 'I was only joking. She shouldn’t take it so personally.',
      best: 'The sword went in either way. Say sorry for that, not for how she took it.',
      others: ['Fair. If you meant it as a joke, then it can’t have hurt.', 'From now on, never joke with anybody about anything.'],
      because: 'Most wounds from words are accidents. Healing doesn’t ask whether you meant it. It asks whether you will go back and see to it.',
    },
    scenes: [
      { text: '‘You sound just like your mother,’ he says, and the kitchen goes quiet.', fits: true, note: 'Six words, no thought, and straight through.' },
      { text: '‘I made you the joke tonight, and I shouldn’t have. I’m sorry,’ she says in the car.', fits: true, note: 'The tongue that heals: it names what was said, and adds no ‘but’.' },
      { text: 'A doctor explains the results plainly, and the patient cries.', fits: false, note: 'True words, given with care, can still bring tears. Rash is the problem here, not painful.' },
    ],
    moment: 'The line got a laugh from everyone except the person it was about.',
  },
  'prov-12-22': {
    why: {
      ask: 'Why does the proverb praise those who “do the truth”, rather than those who tell it?',
      right: 'You can say true things and still live in a way that misleads.',
      near: 'Actions are all that count, so what you say is unimportant.',
      wrong: ['Telling the truth was only a duty for judges and witnesses.', 'Some lies are harmless as long as you mean well by them.'],
      because: 'A promise nobody keeps was a true sentence once. Doing the truth means that a year later your life still agrees with what you said.',
    },
    weigh: {
      says: 'If I’m honest, I have to tell her everything he told me.',
      best: 'Keeping a confidence isn’t lying. The verse condemns deceiving people.',
      others: ['Yes. Holding anything back is a kind of lie.', 'Tell her he said nothing at all. That will be the kindest thing.'],
      because: '‘That’s his to tell, not mine’ is a completely honest answer. Proverbs praises the person who can keep a secret as well as the one who won’t deceive.',
    },
    scenes: [
      { text: 'She said she would be at the hospital by six, and at six she walks in.', fits: true, note: 'Truth done, not only said.' },
      { text: 'Every number in his report is correct, and he left out the one that mattered.', fits: true, note: 'No false sentence, and still a deception. Lips can lie by arranging.' },
      { text: 'She gets the year wrong when telling an old story.', fits: false, note: 'A mistake isn’t a lie. Nobody was meant to be misled.' },
    ],
    moment: 'Nothing you said was untrue, but you know they have gone away with the wrong idea.',
    yours: {
      ask: 'Where is it easiest to say it and not quite do it?',
      options: [
        { text: 'Promises I make in passing', reply: 'Catch one this week: either write it down on the spot, or say ‘I can’t promise that’.' },
        { text: 'Leaving out the awkward part', reply: 'Add the missing sentence first, before the good news. It gets harder the longer you leave it.' },
        { text: 'Saying I’m fine when I’m not', reply: 'You can be honest without telling everything: ‘Not my best week, but I’d rather not go into it.’' },
      ],
    },
  },
  'prov-12-25': {
    why: {
      ask: 'How can one kind word lift something as heavy as anxiety?',
      right: 'It tells the person that someone has noticed what they carry.',
      near: 'It proves to them that there was nothing to worry about.',
      wrong: ['It gives them something else to think about for the evening.', 'Kind words work because they come from cheerful people.'],
      because: 'From the outside, anxiety often looks like nothing at all. A message that says ‘I remembered it’s today’ means they are no longer holding it alone.',
    },
    weigh: {
      says: 'He’s anxious all the time. A few kind words should sort him out.',
      best: 'They can help, but they aren’t a cure. Listen, and help him find support.',
      others: ['They should. Remind him how much he’s got to be thankful for, and he’ll cheer up.', 'Words are useless. Leave him to the professionals and stay out of it.'],
      because: 'Quick cheer can feel like being told to stop. The good word is sometimes ‘that sounds hard’, followed by staying, and sometimes ‘shall I come with you to the doctor?’',
    },
    scenes: [
      { text: 'The night before the scan, a text arrives: ‘No need to reply. I’m thinking of you.’', fits: true, note: 'Short, specific, and it asks for nothing back.' },
      { text: '‘Don’t worry, it’ll be fine!’ he says, and changes the subject.', fits: false, note: 'It sounds kind, but the weight is still hers, and now she has to hide it.' },
      { text: '‘You were quiet today. How are you really?’ she asks, and waits.', fits: true, note: 'Somebody noticed. That is often where the lifting begins.' },
    ],
    moment: 'A friend seems fine, but you know what they are waking up to tomorrow.',
  },
  'prov-13-11': {
    why: {
      ask: 'Why does dishonest money tend to dwindle?',
      right: 'It has to be hidden and defended, and the trust it cost is hard to replace.',
      near: 'God takes the same sum away again, so that the total always comes out even.',
      wrong: ['People who get money quickly have always forgotten how to do any work at all.', 'The law nearly always catches up with it and hands all of it to someone else.'],
      because: 'Ill-gotten money needs constant looking after: the next lie, the next payment, the next person to keep quiet. A pound you can explain can be left alone.',
    },
    weigh: {
      says: 'It’s slow and steady, so it must be honest.',
      best: 'Slow isn’t the same as clean. You can cheat somebody a little every week.',
      others: ['If somebody built it up over years, you can be sure they came by it honestly.', 'No. Any money that grows has to have come from someone else.'],
      because: 'The proverb contrasts two ways of gathering, not two speeds. Ask where it came from before you ask how fast.',
    },
    scenes: [
      { text: 'A market trader sells out by noon, and doubles her order for next week.', fits: false, note: 'Quick, and perfectly honest. The contrast is about how it’s gained, not how fast.' },
      { text: 'She puts a little away each month and can say where every pound came from.', fits: true, note: 'Gathered by hand: nothing to hide, so nothing to defend.' },
      { text: 'An honest shop closes after a flood.', fits: false, note: 'Honest savings can be lost too. The proverb describes a tendency, not a guarantee.' },
    ],
    moment: 'The offer promises to double your money in a month, and nobody will quite say how.',
  },
  'prov-13-12': {
    why: {
      ask: 'What is it about deferred hope that makes the heart sick?',
      right: 'Being asked to brace again, and again, every time the date moves.',
      near: 'Hoping too strongly for something that was never likely to come.',
      wrong: ['Finding out in the end that you had wanted the wrong thing.', 'Seeing other people wait patiently while you can’t.'],
      because: 'One disappointment has an end. A postponed one keeps its appointment with you every month, and each time you have to get ready for it.',
    },
    weigh: {
      says: 'If my faith were stronger, the waiting wouldn’t hurt like this.',
      best: 'The proverb says waiting does hurt. That isn’t a failure of faith.',
      others: ['Probably. Strong faith would feel calm about it by now.', 'Then it’s time to stop hoping. If you want nothing, nothing can hurt you.'],
      because: 'Notice that the verse doesn’t tell the heartsick person off. It simply says what waiting does, which can be a comfort in itself.',
    },
    scenes: [
      { text: 'For the fourth time, the appointment has been moved to ‘some time next month’.', fits: true, note: 'Not a no, and not a yes: hope drawn out again.' },
      { text: 'After three years of forms the keys are in her hand, and she sleeps for twelve hours.', fits: true, note: 'The tree of life: the longing met, and the strength coming back.' },
      { text: 'He is cross because the parcel is a day late.', fits: false, note: 'That is impatience. The proverb has a deeper longing in view.' },
    ],
    moment: 'They said it would be spring. Now they are saying perhaps autumn.',
    yours: {
      ask: 'What helps most in a long wait?',
      options: [
        { text: 'Someone who asks how it’s going', reply: 'Tell one person the next date that matters to you, so they can ask without being told.' },
        { text: 'Something good in the meantime', reply: 'Put one small, certain thing in the diary this week. It doesn’t replace the hope. It feeds you while you wait.' },
        { text: 'Permission to feel tired of it', reply: 'You have it. This verse calls it heartsickness, and doesn’t ask you to pretend.' },
      ],
    },
  },
  'prov-13-20': {
    why: {
      ask: 'Why does the proverb say “walks with”, and not just ‘meets’?',
      right: 'Shared time slowly changes what feels normal to you.',
      near: 'Wise people teach best while they are out walking.',
      wrong: ['You need to agree with somebody before you can walk along.', 'One good conversation is enough to change a person.'],
      because: 'Nobody decides to take on a friend’s spending or sarcasm. A year of ordinary evenings does it, and the same slow drift works for wisdom.',
    },
    weigh: {
      says: 'My old friend is making a mess of his life. I should drop him.',
      best: 'Caring for him is one thing. Letting him set your direction is another.',
      others: ['It’s him or you. Anyone in that much trouble will only pull you down along with him.', 'Go everywhere with him. Your good sense is bound to rub off on him.'],
      because: 'The proverb is about who walks closest, not about who deserves kindness. You can help someone up without taking the same road.',
    },
    scenes: [
      { text: 'Since she joined the running club, getting up at six has stopped seeming odd.', fits: true, note: 'Her idea of normal has moved, and nobody ever argued her into it.' },
      { text: 'After a year with that crew, he thinks everybody lies on their forms.', fits: true, note: 'The same process, heading the other way.' },
      { text: 'She reads a biography of a great leader on the train.', fits: false, note: 'Useful, but the verb here is walking: people close by, over time.' },
    ],
    moment: 'You notice you’ve begun to talk, spend and joke like the people you see every week.',
  },
  'prov-13-24': {
    why: {
      ask: 'Why would the proverb call it hatred to leave a child uncorrected?',
      right: 'The adult’s comfort has quietly been put before the child’s good.',
      near: 'Children who aren’t corrected always grow up to hate their parents.',
      wrong: ['A parent who feels any anger towards a child doesn’t love them.', 'Correcting a child is the only way that love can ever be shown.'],
      because: 'Letting it go is easy at the end of a long day. The strong word is there because it can look like kindness while it leaves a child without a guide.',
    },
    weigh: {
      says: 'The Bible says “rod”, so smacking children is only being faithful.',
      best: 'No. This verse must never be used to justify hurting a child.',
      others: ['As long as it’s done out of love, it’s what the verse asks for.', 'Then it’s better never to correct a child about anything.'],
      because: 'The rod belonged to the discipline of its time. What carries over is careful, steady guidance. If a child is being hurt, call child protection or the emergency services.',
    },
    scenes: [
      { text: 'She is tired, but she sits down and explains again why he has to put it right.', fits: true, note: 'The harder road, taken early and calmly.' },
      { text: 'He sees his daughter being cruel to a younger boy, and turns the television up.', fits: true, note: 'The sparing this proverb is worried about: comfort first.' },
      { text: 'He loses his temper and shouts until she cries.', fits: false, note: 'That is an outburst. “Careful” is the word the verse uses.' },
    ],
    moment: 'It would be easier to let your child’s unkindness pass, just for tonight.',
    yours: {
      ask: 'Whoever you guide, a child or someone newer than you, what is the hard part?',
      options: [
        { text: 'Doing it while I’m tired', reply: 'Say when, not whether: ‘We’ll talk about this after breakfast.’ Then keep the appointment.' },
        { text: 'Staying calm', reply: 'Leave the room first if you need to. Guidance keeps for ten minutes, and it lands better cool.' },
        { text: 'Fear they’ll be upset with me', reply: 'They may be, for an hour. Start with what you like about them, then say the one thing.' },
      ],
    },
  },
  'prov-14-12': {
    why: {
      ask: 'What makes this road more dangerous than an obviously foolish one?',
      right: 'Every step looks reasonable, so nothing prompts you to stop.',
      near: 'It is always the more enjoyable of the two roads to be on.',
      wrong: ['It was put there on purpose, to catch out careful people.', 'Nobody else has ever been down it, so there are no warnings.'],
      because: 'We are good at building reasons for what we already want. The proverb skips the reasons and asks one thing: where does this road come out?',
    },
    weigh: {
      says: 'So I should never trust my own judgement again.',
      best: 'Trust it enough to test it. Follow the plan to its end, and look.',
      others: ['Right. If something feels good, it must be the wrong way.', 'Feeling unsure is the sign that you’ve chosen well.'],
      because: 'Doubt isn’t safer than certainty by itself. The proverb warns about a sure feeling that won’t let itself be checked.',
    },
    scenes: [
      { text: '‘One more loan, and then we’ll be straight,’ he says for the third time.', fits: true, note: 'Each step makes sense. The road as a whole doesn’t.' },
      { text: 'She writes down where the move would leave them in five years, then decides.', fits: true, note: 'She walks to the end of the road on paper first. That is taking the warning.' },
      { text: 'He takes a wrong turn on the way to a wedding and arrives late.', fits: false, note: 'An honest slip is not a way that seemed right because he wanted it to.' },
    ],
    moment: 'The plan has an answer for every objection, and you notice you’re the one supplying them all.',
  },
  'prov-14-15': {
    why: {
      ask: 'What does the prudent person have that the simple person doesn’t?',
      right: 'A pause between hearing something and acting on it.',
      near: 'A natural suspicion of everyone they happen to meet.',
      wrong: ['A better education and a much sharper memory.', 'A rule never to change their mind once it is made up.'],
      because: 'The “simple” in Proverbs aren’t stupid. They are open to everything, with no gap in which to ask who says so, and what they stand to gain.',
    },
    weigh: {
      says: 'I was scammed. The proverb says that makes me a fool.',
      best: 'No. Someone skilled deceived you, and the wrong belongs to them.',
      others: ['It’s blunt, but fair. Sensible people check things before they click on them.', 'The lesson is that you can’t trust anybody any more.'],
      because: 'The verse is there to help with the next message, not to blame anyone for the last one. Good liars work hard at looking trustworthy.',
    },
    scenes: [
      { text: '‘Your account closes today. Tap here.’ She rings the bank’s own number instead.', fits: true, note: 'One pause, one check. That is considering her ways.' },
      { text: 'He forwards the shocking story to forty people before reading past the headline.', fits: true, note: 'He believed it, then he spread it. The simple are easily led, and lead others.' },
      { text: 'She trusts her oldest friend with a spare key.', fits: false, note: 'That trust has years behind it. Prudence isn’t trusting nobody.' },
    ],
    moment: 'The message is urgent, looks official, and needs you to act before you can think.',
  },
  'prov-14-23': {
    why: {
      ask: 'Why might talking about a plan stop it from ever happening?',
      right: 'It gives you a taste of having done it, and that can be enough.',
      near: 'If you tell enough people, one of them will steal the idea before you begin.',
      wrong: ['Other people nearly always talk you out of a good plan.', 'Explaining a plan uses up the money you had set aside for it.'],
      because: 'Telling a friend about the marathon earns the well done now. The training still has to earn it one wet morning at a time, with nobody watching.',
    },
    weigh: {
      says: 'Planning meetings are a waste of time. Just get on with it.',
      best: 'Planning is part of the work. The warning is for talk instead of work.',
      others: ['Agreed. The people who get things done don’t stop to plan, they simply begin.', 'No. The more often we discuss it, the better it will go.'],
      because: 'A useful test at the end of any meeting: what will exist on Friday that doesn’t exist now? If nobody can say, it was only lips.',
    },
    scenes: [
      { text: 'He has told everyone about the shed for two summers. The wood is still under a sheet.', fits: true, note: 'He has had the pleasure of the shed already. There just isn’t one.' },
      { text: 'She rings a joiner for advice, then cuts the first board that afternoon.', fits: false, note: 'Her talk led straight to work. That isn’t what the proverb warns about.' },
      { text: 'Two friends talk all evening about their grandparents.', fits: false, note: 'That talk isn’t standing in for any work. It’s the thing they came to do.' },
    ],
    moment: 'It’s the third enthusiastic conversation about it this month, and nothing exists yet.',
    yours: {
      ask: 'Which kind of talk most often stands in for doing?',
      options: [
        { text: 'Telling people my plans', reply: 'Try keeping the next one quiet until the first hour is done. Then you’ll have news.' },
        { text: 'Researching one more thing', reply: 'Set a limit: two more sources, then one rough attempt. You’ll learn which questions were real.' },
        { text: 'Going over it with myself', reply: 'Make the first step small enough to finish in ten minutes, and start before you feel ready.' },
      ],
    },
  },
  'prov-14-29': {
    why: {
      ask: 'Why does the proverb link patience with understanding, rather than with kindness?',
      right: 'Waiting gives you time to find out what really happened.',
      near: 'Patient people are born with more understanding to use.',
      wrong: ['Understanding people don’t ever feel angry in the first place.', 'Staying quiet makes the other person admit they were wrong.'],
      because: 'Anger is quickest when we know least. An hour later there is often a missed message, a bad day or a different reason, and sometimes nothing left to be angry about.',
    },
    weigh: {
      says: 'At least I’m honest. I say what I feel straight away.',
      best: 'It’s honest about the feeling, but it may be wrong about the facts.',
      others: ['Good. It’s always healthier to let it all out at once.', 'Better never to tell anyone you’re angry at all.'],
      because: 'Slow isn’t silent. You can say ‘I’m angry, and I want to understand this first’, which is both true and wise.',
    },
    scenes: [
      { text: 'He reads the short reply twice, then rings to ask what was going on.', fits: true, note: 'He makes room for the part he doesn’t know yet.' },
      { text: 'She fires off three furious messages, then learns that the train broke down.', fits: true, note: 'The folly was in the speed. The facts were four minutes away.' },
      { text: 'He says he isn’t cross, and doesn’t speak to her for a week.', fits: false, note: 'That is anger in cold storage. Slow anger is trying to understand.' },
    ],
    moment: 'The email looks rude, your reply is already typed, and you haven’t asked what they meant.',
    yours: {
      ask: 'What do you most often find out too late?',
      options: [
        { text: 'That I’d misread the tone', reply: 'Read it again in the voice of someone who likes you. If it still sounds cross, ask.' },
        { text: 'That they were having a hard time', reply: 'Try opening with a question: ‘Is everything all right?’ It costs little if you were wrong.' },
        { text: 'That I was tired or hungry', reply: 'Eat, sleep or walk first. If it still matters afterwards, it will still be there.' },
      ],
    },
  },
  'prov-14-30': {
    why: {
      ask: 'Why doesn’t getting what the other person has cure envy?',
      right: 'The comparing simply moves on to the next person.',
      near: 'By then the thing itself has usually lost its value.',
      wrong: ['Envious people never manage to get what they want.', 'The other person will always buy a better one.'],
      because: 'Envy isn’t really about the house or the holiday. It is a habit of measuring, and a measuring habit always finds something else to measure.',
    },
    weigh: {
      says: 'I felt a stab of envy at her news. What is wrong with me?',
      best: 'Nothing. A flash is human. The rot comes from keeping it and feeding it.',
      others: ['A good friend wouldn’t have felt it even for a second.', 'It’s only ambition under another name. Use it to go out and get the same for yourself.'],
      because: 'Bones don’t rot in an afternoon. The proverb is about what settles in. You can feel the stab, and still pick up the phone to say congratulations.',
    },
    scenes: [
      { text: 'Their holiday photos arrive, and his own good week suddenly looks shabby.', fits: true, note: 'Nothing in his week has changed except what he is measuring it against.' },
      { text: 'She sees a friend’s garden and asks for a cutting.', fits: false, note: 'Admiring something isn’t envy. It leaves both of them better off.' },
      { text: 'She wishes for a second that the win had been hers, and then raises a glass to him.', fits: false, note: 'A passing wish isn’t rot. She kept her eyes on her friend.' },
    ],
    moment: 'A friend shares wonderful news, and your smile takes a second too long.',
  },
  'prov-14-31': {
    why: {
      ask: 'How can cheating a poor person be an insult to God?',
      right: 'They are his work, so contempt for them reaches him.',
      near: 'God counts the money as having been taken from him.',
      wrong: ['God made them poor, so he wants them left as they are.', 'Poor people were the ones who built the temple.'],
      because: 'Sneer at a painting while the painter is standing beside you, and you have spoken to the painter. The proverb says the maker is always in the room.',
    },
    weigh: {
      says: 'We pay the cleaners late, but we give a lot to charity.',
      best: 'The gift doesn’t cancel it. Pay the people you already owe.',
      others: ['Then it balances out, and far more people are helped in the end.', 'Then stop giving to charity. It’s only for show.'],
      because: 'Both halves of the proverb are about the same Maker. Honouring him in one place and slighting him in another still leaves someone waiting for their wages.',
    },
    scenes: [
      { text: 'He knows she can’t afford to argue, so he knocks forty pounds off her invoice.', fits: true, note: 'He is using her weak position. That is oppression at everyday size.' },
      { text: 'She asks the man outside the station his name, and what would actually help.', fits: true, note: 'Kindness that treats him as a person, not a project.' },
      { text: 'A shop refuses to lower its price for a wealthy customer.', fits: false, note: 'No power is being abused here. The proverb is watching for people who can’t push back.' },
    ],
    moment: 'They can’t afford to complain, so making them wait would cost you nothing.',
  },
};
