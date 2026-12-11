import type { Scenario } from '../domain/types';

/**
 * Wisdom in Action scenarios.
 *
 * - Each scenario links to an existing study by `proverbId`; Scripture text is
 *   always resolved from the study library, never written here.
 * - All wording here is original Wize commentary.
 * - Feedback explains appeal, consequences and reasoning. It never labels an
 *   option "right" or "wrong", and some scenarios (alignedOptionId: null)
 *   genuinely depend on context.
 * - The most aligned option is deliberately placed in different positions.
 * - IDs are permanent: progress records reference them. Append new scenarios
 *   to the END of the list.
 */
export const SCENARIOS: Scenario[] = [
  {
    id: 'sc-unfair-criticism',
    proverbId: 'prov-15-1',
    topics: ['speech', 'work', 'emotions'],
    title: 'Criticised in the meeting',
    situation:
      'A colleague criticises your work during a team meeting. You believe the criticism is unfair, and you can feel yourself getting defensive as everyone looks your way.',
    question: 'How do you respond?',
    options: [
      {
        id: 'a',
        label: 'Defend yourself immediately.',
        detail: 'Explain why their criticism is unfair and point out their own mistakes in return.',
        feedback:
          'This is the instinctive response, and it can feel like standing up for yourself. But answering heat with heat usually turns a disagreement about work into a contest between people. Others in the room remember the tension more than the facts, and your colleague is now less likely to listen. You may win the moment and lose the working relationship.',
      },
      {
        id: 'b',
        label: 'Stay composed and ask for specifics.',
        detail: 'Listen, ask what exactly needs improving, and calmly correct anything inaccurate.',
        feedback:
          'This takes more self-control, but it lowers the temperature and moves the conversation onto facts. If part of the criticism is fair, you learn something; if it is not, specific questions often reveal that without you having to attack. Staying calm is not the same as agreeing: you can still say, "I see that differently, and here is why."',
      },
      {
        id: 'c',
        label: 'Say nothing, but hold onto it.',
        detail: 'Avoid confrontation in the meeting, even though you stay angry afterwards.',
        feedback:
          'Silence avoids a scene, and sometimes waiting is wise. The risk is that nothing gets resolved: inaccurate criticism stands unchallenged, and your frustration leaks out later in other ways. If you choose not to respond in the room, make it a deliberate pause and follow up privately once you are calm, rather than simply swallowing it.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'A gentle answer is not a passive one. The wiser path is to slow your response, ask what they mean, acknowledge anything that is fair, and calmly correct what is not, either in the room or in a follow-up conversation. That keeps the focus on the work and leaves the door open for the relationship.',
    connection:
      'Proverbs 15:1 observes that the tone of a reply often decides where a conflict goes next. A gentle answer can defuse anger without giving up the truth.',
    followUp: 'Think of a recent disagreement. How might a different first response have changed the conversation?',
  },
  {
    id: 'sc-mistake-nobody-saw',
    proverbId: 'prov-28-13',
    topics: ['integrity', 'work', 'humility'],
    title: 'The error nobody noticed',
    situation:
      'You realise a report you sent to a client last week contained a pricing error in your company’s favour. No one has noticed, and correcting it now will be awkward and cost your team money.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Quietly fix it in the next version.',
        detail: 'Correct the figure going forward without drawing attention to the original mistake.',
        feedback:
          'This feels like a reasonable compromise: the error stops, and nobody is embarrassed. But the client has already acted on the wrong number, and the decision to stay quiet is now yours, not an accident. If it surfaces later, the question will not be "how did this happen?" but "why didn’t you tell us?", which is far harder to recover from.',
      },
      {
        id: 'b',
        label: 'Leave it. It’s their job to check.',
        detail: 'The client agreed to the figure, so it isn’t your responsibility to reopen it.',
        feedback:
          'It is tempting to treat this as the client’s problem, especially when correcting it costs you. In the short term nothing happens. In the long term you carry a small secret that shapes how you deal with this client, and it quietly trains you to see honesty as optional when it is expensive. Trust, once found to be misplaced, is costly to rebuild.',
      },
      {
        id: 'c',
        label: 'Tell your manager and the client.',
        detail: 'Explain the error plainly, correct it, and suggest how to prevent it next time.',
        feedback:
          'This is uncomfortable and may cost money or a little pride. But owning the mistake early usually earns more trust than it loses: the client learns that your figures can be relied on because you correct them even when no one is looking. Handled plainly, without excessive self-criticism, it becomes evidence of integrity rather than incompetence.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Bring it into the open promptly and plainly: name the error, correct it, and suggest a safeguard. Involve your manager so you are not deciding alone. Confession here is not about punishing yourself; it is about refusing to let a mistake turn into a cover-up.',
    connection:
      'Proverbs 28:13 contrasts concealing wrongdoing with confessing and turning from it. Hiding tends to compound a problem; honesty opens the way to a fresh start.',
    followUp: 'Is there a small mistake you have been hoping no one will notice? What would owning it look like?',
  },
  {
    id: 'sc-pay-later',
    proverbId: 'prov-22-7',
    topics: ['money', 'decisions', 'discipline'],
    title: 'Buy now, pay later',
    situation:
      'You find a jacket you love at 30% off, today only. You can’t really afford it this month, but the checkout offers to split the cost into four interest-free payments.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Split the payments. It’s interest-free.',
        detail: 'The discount is real, and four small payments feel manageable.',
        feedback:
          'This feels sensible: no interest and a genuine saving. But it commits next month’s income to this month’s want, and small instalments are easy to stack across several purchases. If money gets tight, late fees and stress follow. The jacket may be worth it; the habit of spending money you do not yet have is what quietly builds the borrower’s burden.',
      },
      {
        id: 'b',
        label: 'Wait 48 hours before deciding.',
        detail: 'Leave it in the basket, and buy it later only if you could pay in full.',
        feedback:
          'You might lose the discount, and that can sting. But a short pause separates genuine wants from the pressure of a deadline designed to rush you. If you still want it and can pay outright, you buy it freely; if not, you have kept your future income uncommitted. Either way, you are the one deciding, not the countdown timer.',
      },
      {
        id: 'c',
        label: 'Skip it, and feel bad about missing out.',
        detail: 'Close the tab immediately, even though you keep thinking about it.',
        feedback:
          'Walking away protects your budget, which is a real win. But if self-denial comes with resentment, it often rebounds into a bigger impulse purchase later. Restraint works best when it is chosen for a reason you value, such as freedom from debt or saving for something that matters, rather than as a grim act of willpower.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Pause, then decide based on what you can pay for now. Discounts and "interest-free" offers are tools, not traps, but they are built to make borrowing feel effortless. Treat any purchase you cannot pay in full as borrowing, and ask whether it is worth tying up your future self for.',
    connection:
      'Proverbs 22:7 soberly notes that borrowing places you under the lender’s control. Even small, friendly-looking debts limit tomorrow’s freedom.',
    followUp: 'What spending decision this month would you make differently if you treated it as borrowing?',
  },
  {
    id: 'sc-office-gossip',
    proverbId: 'prov-18-21',
    topics: ['speech', 'relationships', 'work'],
    title: 'The juicy rumour',
    situation:
      'At lunch, a colleague leans in and starts sharing a rumour about why another team member was moved off a project. Everyone at the table is listening.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Listen, but don’t add anything.',
        detail: 'You stay quiet, so you’re not really taking part.',
        feedback:
          'This feels neutral, and it avoids an awkward moment. But listening with interest still gives the story an audience, and silence can read as agreement. You also now carry information you cannot unknow. It is better than spreading it, yet it leaves the rumour, and the absent person, undefended.',
      },
      {
        id: 'b',
        label: 'Gently change the subject.',
        detail: 'Say something like, "I’d rather hear it from them," then move the conversation on.',
        feedback:
          'This takes a little courage and may cost you a moment of social ease. But it quietly withdraws the audience without shaming anyone, and it signals that you are someone people can trust not to talk about them. Over time, that reputation is worth far more than being first to hear the news.',
      },
      {
        id: 'c',
        label: 'Join in. It’s just harmless chat.',
        detail: 'Share what you’ve heard too; everyone does it.',
        feedback:
          'Gossip bonds people quickly, which is exactly why it is tempting. In the short term it feels like belonging. In the long term, words about an absent colleague can damage their reputation in ways you cannot undo, and listeners quietly wonder what you say about them when they are not there.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Decline to feed the story without preaching. A light redirection, or a simple "I don’t think that’s ours to share," protects the absent person and lowers the temperature. If you are genuinely concerned for them, speak to them directly rather than about them.',
    connection:
      'Proverbs 18:21 says death and life are in the power of the tongue. What we say about others plants something that grows, for them and for us.',
    followUp: 'When did words spoken about you, kind or unkind, stay with you? What did that teach you?',
  },
  {
    id: 'sc-job-offer',
    proverbId: 'prov-15-22',
    topics: ['decisions', 'work', 'wisdom'],
    title: 'The offer with a deadline',
    situation:
      'You’ve been offered a job with better pay in another city. It would mean a big change for you and the people close to you. They want an answer by Friday.',
    question: 'How do you decide?',
    options: [
      {
        id: 'a',
        label: 'Trust your gut and decide tonight.',
        detail: 'You know yourself best; overthinking will only confuse you.',
        feedback:
          'Intuition matters, and endless deliberation can be paralysing. But big decisions made alone, under time pressure, often miss things: costs to others, questions you forgot to ask, or a better counter-offer. Your gut is one voice worth hearing, not the only one.',
      },
      {
        id: 'b',
        label: 'Talk it through with a few wise people.',
        detail: 'Speak to those affected and someone with relevant experience before Friday.',
        feedback:
          'This takes time you may feel you do not have, and other people’s views can be uncomfortable. But a few honest conversations often reveal blind spots, and asking those affected treats them with respect. You still make the decision; you simply make it with more light.',
      },
      {
        id: 'c',
        label: 'Ask for more time, and keep researching.',
        detail: 'Request an extension and gather as much information as possible.',
        feedback:
          'Asking for a few more days is often reasonable, and many employers will agree. The risk is using research to avoid deciding at all, or losing the offer by stalling. More information helps up to a point; beyond that, what you need is judgement and counsel, not more data.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Seek counsel within the time you have. Talk honestly with those affected and one or two people who have made similar moves, list what you would gain and lose, and ask for a short extension only if it serves a clear purpose. Then decide and commit.',
    connection:
      'Proverbs 15:22 observes that plans fail without counsel but are established with many advisers. Wise input does not remove the decision; it strengthens it.',
    followUp: 'What decision are you facing where another perspective might help? Who could you ask?',
  },
  {
    id: 'sc-heated-message',
    proverbId: 'prov-29-11',
    topics: ['emotions', 'speech', 'discipline'],
    title: 'The message you want to send',
    situation:
      'A family member sends a message that feels dismissive of something important to you. You’re furious, and you’ve already typed a long reply telling them exactly what you think.',
    question: 'What do you do with it?',
    options: [
      {
        id: 'a',
        label: 'Delete it and pretend it’s fine.',
        detail: 'Keeping the peace matters more than how you feel.',
        feedback:
          'This avoids an immediate fight and can come from a good place. But pretending you are fine does not make the hurt go away; it often returns as distance or resentment. Restraint is wise, yet the issue may still need addressing, just not in the heat of the moment.',
      },
      {
        id: 'b',
        label: 'Send it. They need to hear it.',
        detail: 'You’re only being honest about how they made you feel.',
        feedback:
          'Saying everything at once can feel cleansing, and some of it may be true. But messages written in anger tend to wound more than they inform, and they cannot be unsent. The other person is likely to respond to your tone rather than your point, and a misunderstanding can harden into a rift.',
      },
      {
        id: 'c',
        label: 'Save it as a draft and revisit tomorrow.',
        detail: 'Let the anger settle, then decide what actually needs to be said.',
        feedback:
          'Waiting can feel unsatisfying when you want to be heard now. But writing the reply has already helped you name what hurts, and time lets you separate the core issue from the heat. Tomorrow you may send a shorter, clearer message, ask for a call, or realise you misread their tone.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Feel the anger, but do not let it hold the pen. Write privately if it helps, then wait. When you are calmer, say what matters plainly, ideally in conversation rather than text, and leave out what was only there to hurt.',
    connection:
      'Proverbs 29:11 contrasts venting all of one’s anger with bringing it under control. Anger is not denied; it is simply not put in charge.',
    followUp: 'When did you last say something in anger? What would a calmer version have sounded like?',
  },
  {
    id: 'sc-new-crowd',
    proverbId: 'prov-13-20',
    topics: ['relationships', 'decisions'],
    title: 'The new crowd',
    situation:
      'Since starting a new job, you’ve been spending your evenings with a fun group of colleagues. You’ve noticed you’re drinking more, spending more, and becoming more cynical about work.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Keep going. It’s just a phase.',
        detail: 'You’re enjoying yourself and it isn’t doing any real harm.',
        feedback:
          'It may well be a phase, and enjoying new friends is good. But the changes you have noticed are exactly how influence works: gradually and pleasantly. If you do nothing, the habits and attitudes of the group can become yours by default rather than by choice.',
      },
      {
        id: 'b',
        label: 'Cut them off completely.',
        detail: 'Stop going out with them and keep things strictly professional.',
        feedback:
          'This decisively removes the influence, and in some situations a clean break is necessary. But it can be an overcorrection: these people may be good company in other settings, and abruptly withdrawing can isolate you at work. The goal is to choose your influences, not to judge people.',
      },
      {
        id: 'c',
        label: 'Rebalance who you spend time with.',
        detail: 'Join them sometimes, set limits, and invest in friendships that build you up.',
        feedback:
          'This is less dramatic than cutting ties and asks more of you: deciding in advance what you will and will not do, and making time for people who sharpen you. It keeps the friendships while ensuring they do not set the direction of your life.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Notice the drift honestly, then choose your company deliberately. Spend regular time with people whose wisdom you admire, set clear limits in situations that pull you off course, and be the influence you would want others to be. A clean break is wise only if limits are not enough.',
    connection:
      'Proverbs 13:20 says that walking with the wise makes you wise. Whoever you keep closest slowly shapes your habits, attitudes and choices.',
    followUp: 'Whose influence is shaping you most right now? Is it moving you in a direction you want?',
  },
  {
    id: 'sc-launch-now',
    proverbId: 'prov-19-2',
    topics: ['decisions', 'work', 'wisdom'],
    title: 'Launch now or wait?',
    situation:
      'You’re excited about a side business idea and want to quit your job to pursue it full time. You haven’t tested it with real customers yet, but a friend says, "If you wait, you’ll never do it."',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Quit and go all in.',
        detail: 'Passion and pressure will make you work harder.',
        feedback:
          'Boldness is attractive, and some ventures do need full commitment. But enthusiasm without evidence can lead you confidently in the wrong direction. If the idea needs changes, you will be learning them with no income and rising pressure, which tends to narrow your thinking rather than sharpen it.',
      },
      {
        id: 'b',
        label: 'Test it alongside your job first.',
        detail: 'Find a handful of paying customers before deciding to leave.',
        feedback:
          'This is slower and harder on your evenings, and it may feel less heroic. But it turns excitement into knowledge: you learn whether people will pay, what needs to change, and what it really demands of you. If it works, you leave with confidence; if not, you have lost little.',
      },
      {
        id: 'c',
        label: 'Drop the idea. It’s too risky.',
        detail: 'Stay safe; most new businesses fail anyway.',
        feedback:
          'Caution protects your stability, and that matters, especially if others depend on you. But dismissing the idea untested means deciding on fear rather than knowledge. You may never know whether it could have worked, and regret can weigh as heavily as failure.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Keep the zeal, add knowledge. Test the idea in small, real ways, set a clear signal for when you would commit fully, and seek advice from someone who has done it. Decisiveness is good when it rests on understanding, not on pressure or impatience.',
    connection:
      'Proverbs 19:2 warns that zeal without knowledge is not good and that haste misses the way. Passion is meant to be paired with understanding.',
    followUp: 'Where are you tempted to rush ahead, or to hold back out of fear? What would you need to know to decide well?',
  },
  {
    id: 'sc-the-promotion',
    proverbId: 'prov-16-18',
    topics: ['humility', 'work', 'decisions'],
    title: 'After the promotion',
    situation:
      'You’ve just been promoted after a string of successes. In your first planning meeting, a junior colleague questions your proposed approach in front of the team.',
    question: 'How do you handle it?',
    options: [
      {
        id: 'a',
        label: 'Ask them to explain their concern.',
        detail: 'Take the question seriously, even if you still think your plan is right.',
        feedback:
          'It can feel risky to let your authority be questioned so early. But genuinely listening shows the team that good ideas are welcome regardless of rank, and you may catch a flaw before it becomes expensive. If your plan holds up, explaining why builds confidence rather than undermining it.',
      },
      {
        id: 'b',
        label: 'Politely move on.',
        detail: 'Thank them, but keep to your plan; you were promoted for a reason.',
        feedback:
          'This keeps the meeting on track and avoids looking unsure. But it quietly tells the team that questions are not really welcome. Over time people stop raising concerns, and a leader who no longer hears dissent is far more likely to walk into avoidable mistakes.',
      },
      {
        id: 'c',
        label: 'Address it privately afterwards.',
        detail: 'Explain to them that challenging you publicly wasn’t appropriate.',
        feedback:
          'There can be a fair conversation to have about how concerns are raised. But if the main message is "don’t challenge me", it protects your image at the cost of the team’s honesty. Success can make us sensitive to questioning precisely when we most need it.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Treat success as a reason for more listening, not less. Invite the concern, weigh it honestly, and either adapt or explain your reasoning. Build in habits, such as asking "what am I missing?", that protect you from the blind spots that confidence creates.',
    connection:
      'Proverbs 16:18 observes that pride goes before destruction. The danger is not success itself, but the refusal to be questioned that it can breed.',
    followUp: 'Where might confidence be making you less open to being questioned?',
  },
  {
    id: 'sc-shared-credit',
    proverbId: 'prov-11-2',
    topics: ['humility', 'work', 'integrity'],
    title: 'Praise for a team effort',
    situation:
      'Your director publicly praises you for a successful project. You led it, but two colleagues did much of the hardest work behind the scenes, and their names weren’t mentioned.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Accept it. You did lead the project.',
        detail: 'Leaders get the credit; that’s how it works.',
        feedback:
          'You did play a central role, and accepting praise graciously is not wrong in itself. But staying silent when others carried much of the load lets an incomplete picture stand. Your colleagues will notice, and trust in your leadership may quietly erode.',
      },
      {
        id: 'b',
        label: 'Name them publicly, right away.',
        detail: 'Thank the director and specifically credit your colleagues’ work.',
        feedback:
          'This can feel like diminishing your own moment. In practice it usually does the opposite: it shows you see and value your team, and it gives credit where it is due. People want to work with leaders who share recognition.',
      },
      {
        id: 'c',
        label: 'Downplay your role entirely.',
        detail: 'Insist you didn’t really do much and it was all them.',
        feedback:
          'This comes from a modest instinct, but false modesty is also inaccurate. It can make the moment awkward and undervalue the real contribution you made. Humility is not pretending you did nothing; it is seeing your part truthfully, alongside everyone else’s.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Receive the thanks, then widen the circle: name the people whose work made it possible, specifically. Humility is honest about your own contribution and generous about others’. It costs little and builds a team that wants to succeed together.',
    connection:
      'Proverbs 11:2 contrasts pride, which leads to shame, with humility, which keeps company with wisdom. Seeing yourself accurately includes seeing others clearly.',
    followUp: 'Whose hidden contribution to your life or work could you acknowledge this week?',
  },
  {
    id: 'sc-friends-plan',
    proverbId: 'prov-27-6',
    topics: ['relationships', 'speech', 'integrity'],
    title: 'Your friend’s big plan',
    situation:
      'A close friend excitedly tells you they’re about to put their savings into opening a café. From what they describe, you have serious doubts about the location and the costs.',
    question: 'What do you say?',
    options: [
      {
        id: 'a',
        label: 'Be encouraging. It’s their dream.',
        detail: 'Support them now; they didn’t ask for criticism.',
        feedback:
          'Encouragement matters, and it is not your job to crush someone’s hopes. But if you see real risks and say nothing, your support may be costly to them later. Flattery feels kind in the moment; it is far less kind if they lose their savings on something you could have helped them think through.',
      },
      {
        id: 'b',
        label: 'Share your concerns honestly and kindly.',
        detail: 'Ask questions, name your specific doubts, and make clear you’re on their side.',
        feedback:
          'This is uncomfortable and may disappoint them at first. But concerns raised with care and good questions give them a chance to test their plan, not abandon it. Even if they go ahead, they will know you told them the truth because you care, which deepens trust.',
      },
      {
        id: 'c',
        label: 'Tell them bluntly it’s a bad idea.',
        detail: 'Better to be harsh now than watch them fail.',
        feedback:
          'Your honesty may be well meant, and directness has its place. But bluntness without care tends to make people defensive, so they dismiss the substance along with the tone. The aim is to help them see clearly, not to be proven right.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Be a faithful friend: affirm their courage, then honestly share specific concerns and ask questions that help them test the plan. Offer practical help. Then respect that the decision is theirs, and support them either way.',
    connection:
      'Proverbs 27:6 says the wounds of a friend are faithful. Honest words from someone who loves you are worth more than easy flattery.',
    followUp: 'Is there someone who needs you to be honest with them, lovingly? What would you say?',
  },
  {
    id: 'sc-jumping-to-fix',
    proverbId: 'prov-18-13',
    topics: ['relationships', 'speech'],
    title: 'The problem you could fix',
    situation:
      'Your partner starts telling you about a difficult conversation with their boss. Thirty seconds in, you already know what they should have said, and you’re itching to tell them.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Offer your solution straight away.',
        detail: 'You’re trying to help, and the answer seems obvious.',
        feedback:
          'Wanting to help is good, and your advice might be sound. But jumping in before they have finished often leaves people feeling unheard, and you may be solving a problem they did not actually have. They may simply need understanding, or there may be details that change everything.',
      },
      {
        id: 'b',
        label: 'Listen fully, then ask what they need.',
        detail: 'Let them finish, reflect back what you heard, then ask if they want advice.',
        feedback:
          'This takes patience when you think you already know the answer. But it ensures you respond to what they actually said, and it shows they matter more than your solution. If they want advice, they will be far more open to it.',
      },
      {
        id: 'c',
        label: 'Nod along while thinking about your reply.',
        detail: 'You’ll let them finish, then explain what they should do.',
        feedback:
          'This looks like listening, and it avoids interrupting. But mentally rehearsing your answer means you are still not really hearing them, and people can usually tell. Real listening means being willing to have your initial view changed by what they say.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Hear the whole story before forming a response. Summarise what you heard, ask how they are feeling, and ask whether they want ideas or just a listening ear. Understanding first makes any advice you offer more accurate and more welcome.',
    connection:
      'Proverbs 18:13 calls answering before hearing both folly and shame. Wisdom waits to understand before it speaks.',
    followUp: 'Who do you tend to answer before they have finished? What might you hear if you waited?',
  },
  {
    id: 'sc-forgotten-birthday',
    proverbId: 'prov-19-11',
    topics: ['relationships', 'emotions', 'humility'],
    title: 'The forgotten birthday',
    situation:
      'A good friend forgot your birthday this year, even though you always remember theirs. They haven’t mentioned it, and you’re feeling hurt.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Let it go.',
        detail: 'They’re probably busy; it’s not worth making an issue of it.',
        feedback:
          'Overlooking a small slight can be a real act of grace, and friendships thrive on it. This works well if you can genuinely release it. If you find yourself still keeping score weeks later, it was not truly let go, and a gentle conversation may be better for the friendship.',
      },
      {
        id: 'b',
        label: 'Mention it lightly.',
        detail: 'Say something like, "You missed my birthday — you owe me a coffee!"',
        feedback:
          'This can work well: it names the hurt without accusation and gives them an easy way to respond. It depends on your tone and the friendship. If there is a pattern of feeling overlooked, a lighter comment may not be enough, and a more honest conversation could be needed.',
      },
      {
        id: 'c',
        label: 'Pull back to show them how it feels.',
        detail: 'Be a little distant until they realise what they did.',
        feedback:
          'This is a natural response when you feel unvalued. But withdrawing as a signal rarely works: they may not notice, or may misread it, and the distance can grow. Small hurts handled through silent punishment tend to become larger ones.',
      },
    ],
    alignedOptionId: null,
    wiserPath:
      'For a one-off slight in a good friendship, overlooking it is often the most gracious choice. A light, warm mention is also healthy if it helps you move on. What matters is not holding onto it. If it is part of a wider pattern, an honest conversation is better than either silence or withdrawal.',
    connection:
      'Proverbs 19:11 says it is a person’s glory to overlook an offence. Good sense chooses which hurts to release, and does so freely.',
    followUp: 'Is there a small hurt you are still holding? Would it be better released or gently discussed?',
  },
  {
    id: 'sc-saying-yes',
    proverbId: 'prov-29-25',
    topics: ['work', 'emotions', 'relationships'],
    title: 'One more favour',
    situation:
      'Your manager asks if you can take on an extra project. You’re already stretched, but you want them to think well of you, and everyone else seems to say yes.',
    question: 'What do you say?',
    options: [
      {
        id: 'a',
        label: 'Say yes and make it work.',
        detail: 'You don’t want to look less committed than your colleagues.',
        feedback:
          'This keeps your manager happy in the moment and avoids an awkward conversation. But if you are already stretched, quality and wellbeing usually suffer, and the reputation you were protecting can be damaged by missed deadlines or burnout. Approval gained this way is fragile.',
      },
      {
        id: 'b',
        label: 'Explain your capacity and suggest options.',
        detail: 'Say what you’re working on and ask which priority should move if you take this on.',
        feedback:
          'This can feel exposing, especially if you want to be seen as dependable. But it is honest and constructive: your manager gets a clear picture and can make a good decision. Most managers respect people who know their limits and help solve the problem.',
      },
      {
        id: 'c',
        label: 'Say yes, then quietly do the minimum.',
        detail: 'Agree to avoid conflict, but don’t put much into it.',
        feedback:
          'This avoids saying no while protecting some of your time. But it trades an honest conversation now for disappointment later, and the gap between what you promised and what you delivered will eventually show. It is still being driven by the fear of what others think.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Be honest about your capacity and work with your manager on priorities. Saying yes or no should come from a clear view of what you can do well, not from fear of disappointing someone. Security that does not rest on others’ approval makes honesty possible.',
    connection:
      'Proverbs 29:25 calls the fear of man a snare and contrasts it with trust in God. When approval stops ruling us, we can be both honest and kind.',
    followUp: 'Where do you say yes mainly to avoid disappointing someone? What would an honest answer be?',
  },
  {
    id: 'sc-hot-tip',
    proverbId: 'prov-13-11',
    topics: ['money', 'decisions', 'integrity'],
    title: 'The can’t-miss opportunity',
    situation:
      'A friend shows you how much they’ve made in a few weeks from a new investment app and urges you to put in your emergency savings before "it takes off".',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Invest a small amount you can afford to lose.',
        detail: 'Satisfy your curiosity without risking your savings.',
        feedback:
          'This limits the damage if things go wrong, and curiosity is natural. But it is worth asking why you are investing: if it is fear of missing out, small sums can easily grow. Check what you are actually buying and whether the platform is properly regulated before putting in anything.',
      },
      {
        id: 'b',
        label: 'Put in your emergency fund.',
        detail: 'Your friend’s results speak for themselves.',
        feedback:
          'Seeing real gains is persuasive, and missing out feels painful. But returns that look fast and easy are often unsustainable, and sometimes fraudulent. An emergency fund exists for emergencies; losing it could leave you in debt when life goes wrong.',
      },
      {
        id: 'c',
        label: 'Decline, and stick to your slower plan.',
        detail: 'Keep building savings steadily, even if you might miss a big win.',
        feedback:
          'This can feel dull, and you may see others boast about gains you missed. But steady, understood saving tends to compound reliably over time, without the stress of watching a volatile balance. Missing a possible win is often far less costly than losing what you depend on.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Protect what you depend on and build wealth patiently. Treat promises of quick returns with caution, keep emergency savings untouched, and only invest money you understand and can afford to lose. Slow and steady is less exciting, but it tends to last.',
    connection:
      'Proverbs 13:11 contrasts wealth gained "dishonestly", which dwindles, with wealth gathered "by hand". The Hebrew pictures the first as gain from thin air, and some translations read \'hastily\'. Gain with nothing solid behind it tends to slip away; patient, understood growth tends to last.',
    followUp: 'Where are you tempted by a shortcut, in money or elsewhere? What would the slower path look like?',
  },
  {
    id: 'sc-overlooked-voice',
    proverbId: 'prov-31-8-9',
    topics: ['justice', 'speech', 'work'],
    title: 'The voice that gets talked over',
    situation:
      'In team meetings, a quieter new colleague keeps getting interrupted, and twice now someone else has repeated her idea and been credited for it.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Say something in the moment.',
        detail: 'Next time, say, "I think that was Priya’s point — Priya, do you want to finish?"',
        feedback:
          'This takes courage and may create a brief awkward moment. But it is direct, practical and restores her voice without attacking anyone. Done consistently, it quietly changes the culture of the meeting, and others often follow your lead.',
      },
      {
        id: 'b',
        label: 'Speak to her privately.',
        detail: 'Encourage her to be more assertive and offer support.',
        feedback:
          'Supporting her is kind, and she may appreciate knowing someone noticed. But placing the responsibility on her to change risks implying the problem is her quietness rather than the team’s habits. Private support works best alongside, not instead of, using your own voice.',
      },
      {
        id: 'c',
        label: 'Stay out of it.',
        detail: 'It’s not your place, and she might not want the attention.',
        feedback:
          'It is true that she may not want a fuss, and it is wise to be sensitive. But doing nothing lets the pattern continue, and those with more voice in the room are often best placed to change it. Asking her what would help is a respectful middle ground.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Use your voice where you have it. Redirect credit and space in the moment, and check privately with her about what kind of support she would welcome. Advocacy is most effective when it is consistent, specific, and respectful of the person you are standing with.',
    connection:
      'Proverbs 31:8–9 calls those with influence to speak up for people who are overlooked. Voice is a responsibility as well as a privilege.',
    followUp: 'Who around you is easily overlooked? How could you use your voice on their behalf?',
  },
  {
    id: 'sc-online-argument',
    proverbId: 'prov-26-4-5',
    topics: ['speech', 'wisdom', 'decisions'],
    title: 'The comment thread',
    situation:
      'Someone you vaguely know posts something misleading and mocking about a cause you care about. Their friends are piling on, and you’re tempted to reply.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Reply with a calm, factual correction.',
        detail: 'Post one clear response with a reliable source, then step away.',
        feedback:
          'This can help readers who are quietly watching, and a single calm reply models a better tone. The risk is being drawn into a long exchange. It works best if you decide in advance to say your piece once and not get pulled into point-scoring.',
      },
      {
        id: 'b',
        label: 'Reply in kind.',
        detail: 'Match their sarcasm; it’s the only language they understand.',
        feedback:
          'It can feel satisfying to hit back, and it may get laughs from your own side. But matching mockery with mockery usually hardens positions and drags you into behaviour you would not respect in others. It rarely changes minds.',
      },
      {
        id: 'c',
        label: 'Scroll past.',
        detail: 'Nothing you say will change their mind, so don’t engage.',
        feedback:
          'This protects your peace and is often wise when someone is not open to listening. The cost is that misleading claims go unanswered. Whether that matters depends on who is reading and how much harm the post could cause.',
      },
    ],
    alignedOptionId: null,
    wiserPath:
      'There is no single right move here. If the post is likely to mislead people or cause harm, one calm, factual reply may be worth it. If engaging would only feed a pointless fight, letting it go is equally wise. What matters is choosing deliberately, and never becoming like the thing you object to.',
    connection:
      'Proverbs 26:4–5 deliberately places "don’t answer a fool" next to "answer a fool". Wisdom is discerning which situation you are in.',
    followUp: 'Think of a recent argument, online or off. Did responding help? How might you decide next time?',
  },
  {
    id: 'sc-bad-builder',
    proverbId: 'prov-20-22',
    topics: ['justice', 'emotions', 'integrity'],
    title: 'The job left unfinished',
    situation:
      'A builder took a large deposit, did shoddy work, and stopped replying to your messages. You’re angry and want everyone to know what they did.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Post a furious review everywhere.',
        detail: 'Exaggerate a little if needed; they deserve it.',
        feedback:
          'Your anger is understandable, and warning others has value. But exaggeration turns a legitimate complaint into revenge, may expose you to legal risk, and undermines your credibility. It also keeps you emotionally tied to the person who wronged you.',
      },
      {
        id: 'b',
        label: 'Write an honest review and pursue a fair remedy.',
        detail: 'Describe what happened factually, and use proper channels to recover your money.',
        feedback:
          'This is slower and less satisfying than an outburst. But a factual account protects others, and formal complaints or small-claims routes address the actual wrong. It separates seeking justice from seeking to make them suffer.',
      },
      {
        id: 'c',
        label: 'Let it go and absorb the loss.',
        detail: 'Getting involved will only cause more stress.',
        feedback:
          'This can bring peace, and sometimes the cost of pursuing a matter outweighs the benefit. But it can also leave others vulnerable to the same treatment, and unaddressed injustice can turn into lingering bitterness. Letting go of revenge is different from giving up on fairness.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Refuse revenge, but do not abandon justice. Keep your account accurate, use legitimate channels to seek redress, and protect others with honest information. Then hand the outcome over, rather than letting the desire to see them pay take over your life.',
    connection:
      'Proverbs 20:22 says not to set out to pay back evil, but to wait for God’s justice. Seeking fairness is not the same as seeking revenge.',
    followUp: 'Is there someone you want to see "pay" for something? What would releasing that look like?',
  },
  {
    id: 'sc-performance-review',
    proverbId: 'prov-12-1',
    topics: ['discipline', 'work', 'humility'],
    title: 'The hard feedback',
    situation:
      'In your review, your manager says your work is strong but that you often miss details and come across as dismissive in meetings. It stings, especially the second part.',
    question: 'How do you respond?',
    options: [
      {
        id: 'a',
        label: 'Explain why they’re wrong.',
        detail: 'Give examples of your attention to detail and say others misunderstand you.',
        feedback:
          'Wanting to correct an unfair picture is natural, and some of it may be inaccurate. But leading with defence makes it harder to hear what might be true, and it signals that feedback is risky to give you. You may win the argument and lose the insight.',
      },
      {
        id: 'b',
        label: 'Thank them and ask for examples.',
        detail: 'Take time to reflect, then agree on one or two specific changes.',
        feedback:
          'This takes humility when you feel hurt. But asking for specifics turns vague criticism into something you can act on, and taking time to reflect means you can respond rather than react. If some of it is unfair, you can still discuss that once you understand it.',
      },
      {
        id: 'c',
        label: 'Accept it all and resolve to change everything.',
        detail: 'Agree with every point and promise to fix it immediately.',
        feedback:
          'This avoids conflict and shows willingness, which is good. But agreeing to everything without understanding it can lead to vague promises you cannot keep, or to internalising criticism that is not accurate. Teachability includes thinking carefully about what you have heard.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Receive correction with curiosity rather than defence or collapse. Thank them, ask for concrete examples, reflect privately, and choose one or two specific changes to work on. You can still disagree with parts of it, after you have truly understood it.',
    connection:
      'Proverbs 12:1 links loving correction with loving knowledge. Feedback that stings is often one of the fastest routes to growth.',
    followUp: 'What feedback have you received recently that you have been resisting? What might be true in it?',
  },
  {
    id: 'sc-friends-news',
    proverbId: 'prov-14-30',
    topics: ['emotions', 'relationships'],
    title: 'Their good news',
    situation:
      'An old friend posts that they’ve bought a beautiful house and been promoted, all in the same month. You’re still renting and feel stuck in your career. Your stomach sinks.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Like the post and move on quickly.',
        detail: 'Avoid thinking about it; you don’t want to feel this way.',
        feedback:
          'This avoids dwelling on a painful feeling, which can be healthy. But pushing envy away without understanding it means it often returns, especially if you keep scrolling. It can help to notice what the feeling is pointing to.',
      },
      {
        id: 'b',
        label: 'Congratulate them sincerely, then reflect.',
        detail: 'Send a warm message, then think about what the envy reveals about your own hopes.',
        feedback:
          'This asks you to celebrate someone else while you feel behind, which is not easy. But choosing to be glad for them loosens envy’s grip, and reflecting on what you want helps you act on it. Gratitude for your own life can sit alongside honest ambition.',
      },
      {
        id: 'c',
        label: 'Look for flaws in their story.',
        detail: 'Remind yourself that social media isn’t real and they probably have debt.',
        feedback:
          'It is true that posts show highlights, and that perspective can help. But hunting for reasons to diminish someone’s good news feeds envy rather than easing it, and it can sour a friendship. It also keeps your attention on their life instead of your own.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Name the feeling honestly, then choose generosity. Celebrate them sincerely, ask what the envy reveals about your own hopes, and take one step toward them. Limiting comparison triggers, such as endless scrolling, helps cultivate a heart at peace.',
    connection:
      'Proverbs 14:30 says a heart at peace gives life, but envy rots the bones. Envy damages the one who carries it far more than the one envied.',
    followUp: 'Who or what do you find yourself comparing yourself to? What is that comparison telling you?',
  },
  {
    id: 'sc-rounding-hours',
    proverbId: 'prov-11-1',
    topics: ['integrity', 'work', 'money'],
    title: 'Rounding up the hours',
    situation:
      'You freelance for a client who pays by the hour. This week you logged about 31 hours at your desk, though you lost focus for parts of several days. The timesheet is due, and everyone you know rounds up.',
    question: 'What do you put on the timesheet?',
    options: [
      {
        id: 'a',
        label: 'Round up to 35.',
        detail: 'It evens out over time, the client will never check, and you are underpaid anyway.',
        feedback:
          'This is common, and the reasons can feel fair: rates are tight and some unbilled work goes unrecorded. But the client is paying for hours you did not work, based on a number they trust you to measure. Small adjustments rarely stay small, and if the client ever compares output with hours, the trust that keeps the work coming is hard to rebuild.',
      },
      {
        id: 'b',
        label: 'Record what you actually worked.',
        detail: 'Bill the real hours, and raise your rate openly if it is too low.',
        feedback:
          'This costs you a few hours of pay this week. It also means every number you send can be checked and will hold up. If your rate is genuinely too low, the honest fix is to say so and renegotiate, not to correct it quietly through the timesheet. Over time, that reliability is part of what you are selling.',
      },
      {
        id: 'c',
        label: 'Deduct every lapse in focus.',
        detail: 'Knock off every lapse in focus, down to about 26 hours, to be safe.',
        feedback:
          'This comes from a good instinct and avoids any chance of overcharging. But an honest measure is accurate in both directions. Normal breaks and the ordinary ups and downs of focus are part of paid work, and consistently underbilling out of anxiety can quietly breed resentment or make the work unsustainable. It is worth asking what an honest, ordinary measure would be.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Use a measure you would be happy for the client to see you apply. Record the hours you genuinely worked, treating ordinary breaks the way a fair employer would. If the rate no longer covers your costs, raise it openly. Honest weights cut both ways: no padding, and no punishing yourself either.',
    connection:
      'Proverbs 11:1 says a false balance is detestable to Yahweh and accurate weights are his delight. A timesheet is a modern set of scales: the other person trusts that you have measured honestly.',
    followUp: 'Where in your work do you report a number that someone else simply has to trust?',
  },
  {
    id: 'sc-sure-thing',
    proverbId: 'prov-14-12',
    topics: ['decisions', 'humility', 'money'],
    title: 'The move that feels certain',
    situation:
      'You have decided to put most of your savings into opening a café. You have done the sums, and it feels completely right. A friend who has run a small business asks if you have talked it through with anyone who might disagree.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Ask the friend to pick holes in it.',
        detail: 'Show them the numbers and invite their hardest questions before you sign anything.',
        feedback:
          'This is uncomfortable, because it risks hearing that something you love has a flaw. But a sceptic who knows the trade can spot what enthusiasm hides: rent reviews, slow months, how long it takes to break even. If the plan survives, you go ahead with more confidence. If it does not, you have saved far more than a little pride.',
      },
      {
        id: 'b',
        label: 'Trust your gut and go ahead.',
        detail: 'You have thought about it for months, and second-guessing will only make you nervous.',
        feedback:
          'Conviction matters, and no plan comes with a guarantee. But certainty is a feeling, not evidence. The more you want something, the easier it is to read every number in its favour. Going ahead without testing it means the first honest critique might come from the market, when changing course is much more expensive.',
      },
      {
        id: 'c',
        label: 'Ask people who will cheer you on.',
        detail: 'Talk it through with family who are excited for you, to settle your nerves.',
        feedback:
          'Encouragement is valuable, and you will need people in your corner. But asking only those who already agree feels like taking advice while really just confirming the decision. It can leave you more confident and no better informed. Their support will matter later; right now, what the plan needs is a test.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Keep your enthusiasm, but test the plan before you commit. Ask someone experienced and honest to look for weaknesses, check how much you could lose, and decide in advance what would make you change course. If it still seems right after honest scrutiny, you will go ahead on firmer ground.',
    connection:
      'Proverbs 14:12 warns that a way can seem right and still lead to death in the end. The danger is not obvious foolishness but confident self-deception, so the wise test what feels certain.',
    followUp: 'What decision are you sure about that you have not yet let anyone question?',
  },
  {
    id: 'sc-after-the-rejection',
    proverbId: 'prov-24-16',
    topics: ['discipline', 'emotions'],
    title: 'The third rejection',
    situation:
      'You have just been turned down for a job you really wanted. It is the third rejection this month, and the feedback was vague. Part of you wants to stop applying for a while.',
    question: 'What do you do next?',
    options: [
      {
        id: 'a',
        label: 'Stop applying for now.',
        detail: 'Take a break from job hunting until you feel more confident.',
        feedback:
          'Rest can be wise, and repeated rejection is tiring. The risk is that a break with no end date quietly turns into giving up, and confidence rarely returns by itself while you wait. If you need to pause, it helps to set a date to start again and to do something small in the meantime that keeps you moving.',
      },
      {
        id: 'b',
        label: 'Apply for everything straight away.',
        detail: 'Send out as many applications as you can this week to prove the rejections wrong.',
        feedback:
          'The energy is good, and getting back up quickly matters. But rushing out applications without looking at what went wrong can repeat the same mistakes at a faster pace, and a run of quick rejections can hurt more. Resilience is not only getting up; it is getting up a little wiser each time.',
      },
      {
        id: 'c',
        label: 'Take stock, then try again.',
        detail: 'Allow yourself a day to be disappointed, ask for specific feedback, adjust, and apply again.',
        feedback:
          'This takes the disappointment seriously without letting it decide what happens next. Asking for specific feedback is awkward, and not everyone will reply, but even one useful answer can change your next application. A short, deliberate pause followed by a concrete step is often what rising again looks like.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Let the disappointment be real, but not final. Give yourself a short pause, look honestly at what you can learn, ask for specific feedback, and set a date to try again. Getting back up is rarely dramatic; it is usually the next small, deliberate step.',
    connection:
      'Proverbs 24:16 says the righteous fall seven times and rise again. Falling is not the end of the story; the righteous get back up.',
    followUp: 'Is there a setback you have been treating as the end of the story? What would one step back up look like?',
  },
  {
    id: 'sc-loan-request',
    proverbId: 'prov-11-24-25',
    topics: ['money', 'relationships', 'decisions'],
    title: 'A friend asks to borrow money',
    situation:
      'A close friend is struggling and asks to borrow £600 to cover rent. You could afford it, but it would use most of what you have saved this year, and they have not always repaid small amounts before.',
    question: 'How do you respond?',
    options: [
      {
        id: 'a',
        label: 'Lend the full amount.',
        detail: 'Agree a repayment plan and trust them to keep it.',
        feedback:
          'This meets the need fully and shows real trust. It can work well if the repayment plan is realistic and written down. The risk, given their history, is that the loan goes unpaid and the money becomes a quiet strain on the friendship. It is worth asking honestly whether you could live with that outcome.',
      },
      {
        id: 'b',
        label: 'Give a smaller amount as a gift.',
        detail: 'Give what you can genuinely afford to lose, say £200, with nothing to repay.',
        feedback:
          'This is generous and protects the friendship from debt, because nothing is owed. It may not cover the whole problem, though, so it helps to say plainly what you can do and to think together about other help: a payment plan with the landlord, advice services or other support.',
      },
      {
        id: 'c',
        label: 'Say no, gently.',
        detail: 'Explain that you cannot lend money, but offer other help such as working out a budget together.',
        feedback:
          'This can be the honest answer if lending would put you at risk or repeat an unhealthy pattern. Practical help can be valuable too. But if you could help without real harm to yourself, it is worth asking honestly whether caution is protecting you or just feels safer.',
      },
    ],
    alignedOptionId: null,
    wiserPath:
      'There is no single right answer. Ask what would genuinely help, and what you can give without harm to yourself or the friendship. Then be wise about the form: give only what you could lose without resentment, make any terms clear, and keep the friendship more important than the money.',
    connection:
      'Proverbs 11:24–25 says the generous are refreshed while those who hold on too tightly end up poorer. Proverbs also values sound judgement, so generosity and good judgement belong together.',
    followUp: 'Where might you be holding on more tightly than you need to: money, time or attention?',
  },
  {
    id: 'sc-difficult-neighbour',
    proverbId: 'prov-25-21-22',
    topics: ['relationships', 'emotions'],
    title: 'The neighbour you are at odds with',
    situation:
      'Your neighbour complained about you to the council over a fence, and you have not spoken for months. Now you hear they are unwell and struggling to get their shopping.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Leave it to someone else.',
        detail: 'Others on the street can help, and your neighbour made it clear they want nothing to do with you.',
        feedback:
          'This is understandable. The hurt was real, and you are not obliged to fix their week. But it lets the dispute decide how you act when someone is in need. It may also close off the one moment that could change things between you. It is worth asking whether staying away protects you, or simply protects the grudge.',
      },
      {
        id: 'b',
        label: 'Offer practical help.',
        detail: 'Leave a note offering to pick up their shopping this week, with no mention of the fence.',
        feedback:
          'This is harder than it sounds, because it means acting kindly toward someone who has not apologised. It meets a real need and keeps the offer simple, so they can accept without anyone losing face. It does not settle the fence dispute, and it does not have to. They may say no, but you will have refused to let hostility set the terms.',
      },
      {
        id: 'c',
        label: 'Help, but raise the dispute.',
        detail: 'Offer help, and use the chance to sort out the fence while they are more open.',
        feedback:
          'Wanting to resolve the conflict is good. But linking help to the dispute can make the kindness feel like leverage, especially while they are unwell and less able to push back. It is usually better to meet the need first and talk about the fence later, when both of you are on an equal footing.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Meet the need simply and safely, with no conditions and no mention of the quarrel. Kindness to an opponent is not weakness or pretending nothing happened. It means their hostility does not decide your behaviour. Where someone has been abusive or unsafe, this never means putting yourself at risk.',
    connection:
      'Proverbs 25:21–22 tells us to give food and water to an enemy in need. Kindness that is not deserved can break a cycle of hostility, and the proverb says Yahweh rewards it.',
    followUp: 'Who is hardest for you to wish well at the moment? What is one small, safe kindness you could show them?',
  },
  {
    id: 'sc-cleaner-pay',
    proverbId: 'prov-14-31',
    topics: ['justice', 'money'],
    title: 'The window cleaner’s invoice',
    situation:
      'Your window cleaner sends this month’s invoice a few days early, with a note saying his rent is due. Money is a little tight for you too, and you know he is unlikely to chase you if you pay late.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Pay it today.',
        detail: 'It means moving some money around, but you can cover it without real hardship.',
        feedback:
          'This takes his situation seriously and costs you some planning rather than real hardship. It treats prompt payment as a kindness that is in your power to give. It also tells him that his work and his rent matter to you, which builds the kind of trust that makes a working arrangement good for both of you.',
      },
      {
        id: 'b',
        label: 'Pay on your usual date.',
        detail: 'That is what you agreed, and paying at the end of the month suits your budget.',
        feedback:
          'This keeps to what was agreed, and it is fair. If paying early would genuinely strain you, it may be the sensible choice. A quick message saying when the money will arrive still shows you have noticed his note, and it lets him plan.',
      },
      {
        id: 'c',
        label: 'Pay a little later than usual.',
        detail: 'He won’t chase you, and it gives you some breathing room until your own pay arrives.',
        feedback:
          'This eases your month, but it does so by relying on the fact that he won’t chase you, at a time when he has told you money is tight. Small delays like this are how people with less margin end up carrying other people’s cash-flow problems.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'If you can pay now without real harm, do. Prompt, fair payment is one of the most practical kindnesses you can offer someone with less margin than you. If you genuinely cannot, pay when agreed and tell him the date, so he is not left guessing.',
    connection:
      'Proverbs 14:31 says that oppressing the poor shows contempt for their Maker, while kindness to the needy honours him. Kindness can be as ordinary as paying promptly when you are able to.',
    followUp: 'Who depends on you being prompt and fair, and might not feel able to say so?',
  },
  {
    id: 'sc-reference-request',
    proverbId: 'prov-21-3',
    topics: ['justice', 'integrity'],
    title: 'The volunteer and the reference',
    situation:
      'You serve on your church’s welcome team every Sunday and are known for it. At work this week, a colleague you dislike asks you for a reference. Their work has been solid, but you are tempted to write something lukewarm.',
    question: 'How do you write it?',
    options: [
      {
        id: 'a',
        label: 'Write it fairly.',
        detail: 'Describe their work as it actually is, solid and reliable, setting your feelings aside.',
        feedback:
          'This is justice in a small, unseen place. Nobody would praise you for it, and nobody would know if you did otherwise. It gives the colleague what their work deserves, not what your mood allows. Your Sunday service is real devotion, and fairness here belongs alongside it.',
      },
      {
        id: 'b',
        label: 'Keep it brief and neutral.',
        detail: 'Confirm their role and dates, without any comment on their work.',
        feedback:
          'A brief reference is sometimes standard, and it is not dishonest. But if you would normally say more for someone whose work is this good, cutting it short only for them uses silence to do what a negative word would. It is worth asking whether the format is policy or punishment.',
      },
      {
        id: 'c',
        label: 'Undersell them a little.',
        detail: 'Stick to the facts, and leave out the warm words you would use for a friend.',
        feedback:
          'This is the trade the proverb refuses: letting good deeds in one place excuse unfairness in another. Faint praise can cost someone a job as surely as criticism. Your Sunday service is real devotion, but it does not balance out a quiet unfairness during the week.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Write what is true about their work, as you would for someone you like. If your dislike has a real cause, deal with it separately and directly. Visible devotion is good; it simply cannot stand in for fairness where no one is watching.',
    connection:
      'Proverbs 21:3 says that doing righteousness and justice is more acceptable to Yahweh than sacrifice. Visible devotion matters, but it cannot make up for treating someone unfairly.',
    followUp: 'Is there a place where your good reputation makes it easier to get away with being unfair?',
  },
  {
    id: 'sc-good-enough-report',
    proverbId: 'prov-22-29',
    topics: ['work', 'discipline'],
    title: 'Good enough to send',
    situation:
      'It is 4:30 on Friday. Your report is finished and would pass, but you know the summary is muddled and two charts are hard to read. Nobody would mind if you sent it now.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Send it now.',
        detail: 'It meets the brief, and you have earned your weekend.',
        feedback:
          'Sometimes this is the wiser call: rest matters, and not everything deserves polish. But you have noticed specific, fixable weaknesses, and someone will have to work around them on Monday. Settling for "well enough" every time also limits how much your skill grows.',
      },
      {
        id: 'b',
        label: 'Spend thirty minutes on the weak spots.',
        detail: 'Rewrite the summary and fix the two charts, then send it.',
        feedback:
          'This is the kind of care that builds real skill: attention to the parts others would skip, in proportion to the task. Thirty minutes is a sensible limit. It makes the work genuinely useful to the reader without turning it into a weekend project.',
      },
      {
        id: 'c',
        label: 'Send it, and flag the weak spots.',
        detail: 'Add a note that you will tidy the summary and the two charts on Monday.',
        feedback:
          'This is honest about the gaps and protects your weekend. It works if the reader can wait, though they may act on the muddled summary before Monday, and the fixes are quick now while the work is fresh in your mind.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Fix the weaknesses you can already see, within a sensible limit, and then let it go. Skill grows from repeated, proportionate care about details, not from heroic effort or from always stopping at "it will do".',
    connection:
      'Proverbs 22:29 pictures someone skilled in their work who ends up serving kings. Skill like that is built from many small choices to do the work well.',
    followUp: 'Which piece of your work would benefit most from ten more minutes of real care?',
  },
  {
    id: 'sc-commission-mismatch',
    proverbId: 'prov-28-6',
    topics: ['integrity', 'money'],
    title: 'The higher commission',
    situation:
      'You sell phone contracts. A customer on a tight budget asks for advice. A premium plan would earn you a large commission and help you hit your target, but a cheaper plan clearly fits how they use their phone.',
    question: 'Which do you recommend?',
    options: [
      {
        id: 'a',
        label: 'Recommend the premium plan.',
        detail: 'It is a good product, and they can always change later.',
        feedback:
          'The plan is not bad in itself, but you know it does not fit this customer, and they trusted your advice. Changing later is often harder and costlier than it sounds. This is the kind of slightly crooked gain the proverb ranks below an honest, smaller income.',
      },
      {
        id: 'b',
        label: 'Show both, and let them decide.',
        detail: 'Explain each plan fairly, and leave it to them.',
        feedback:
          'This respects their choice, but it is incomplete: they asked for advice, and you know which plan fits better. They asked what you would recommend, and a neutral list leaves the judging to the person with less knowledge. Honest advice includes saying plainly what you would choose in their place.',
      },
      {
        id: 'c',
        label: 'Recommend the cheaper plan.',
        detail: 'Tell them it suits how they use their phone, even though it costs you commission.',
        feedback:
          'This costs you something real, and it may make your target harder this month. It also makes you someone whose advice can be trusted, which is worth more over a working life than any one sale. If targets regularly push against honesty, that is worth raising with your manager.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Recommend what genuinely fits, and accept the cost. Integrity is not proved in easy moments, but when honesty pays less. If a target system keeps rewarding the opposite, say so to someone who can change it.',
    connection:
      'Proverbs 28:6 says it is better to be poor and walk in integrity than to be rich and perverse in your ways. The proverb ranks integrity above gain, even when integrity pays less.',
    followUp: 'Where does your income, or your targets, pull against telling people the plain truth?',
  },
  {
    id: 'sc-something-not-right',
    proverbId: 'prov-24-11-12',
    topics: ['justice', 'integrity'],
    title: 'Something is not right',
    situation:
      'A young teenager on your street is often out late on their own, and has asked neighbours for food more than once. Last night you heard shouting from their house again. You do not know the family well, and you are not sure it is your business.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Stay out of it.',
        detail: 'You might be wrong, and you don’t want to cause trouble for the family.',
        feedback:
          'The fear of getting it wrong is understandable, and nobody wants to make false accusations. But staying out of it relies on the hope that someone else will notice. Raising a concern is not an accusation. It hands what you have seen to people trained to judge it.',
      },
      {
        id: 'b',
        label: 'Talk to the teenager first.',
        detail: 'Offer them something to eat next time, and ask gently whether they are OK.',
        feedback:
          'Kindness and a safe adult to talk to can matter a great deal. But do not promise to keep secrets, and do not question them closely. Whatever they say, or don’t say, it is still worth passing on what you have seen, because one conversation cannot show the whole picture.',
      },
      {
        id: 'c',
        label: 'Tell someone who can act.',
        detail: 'Share what you have seen with people trained to look into it.',
        feedback:
          'This is the safe, responsible step. You do not need proof or certainty: describing what you have seen lets professionals decide what, if anything, needs to happen. It gives the child the best chance of the right help, without you stepping in alone.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Do not look away, and do not step in alone. Note down what you have seen, then share it. That means your local child protection or social services, or a child protection helpline, and the emergency services if a child is in immediate danger. You do not need to be certain to raise a concern. Kindness to the child can sit alongside this, never instead of it.',
    connection:
      'Proverbs 24:11–12 calls us to rescue those being led away to death, and warns that "we didn’t know" does not hide anything from the one who weighs hearts. Today, rescue usually means telling the right people, not acting alone.',
    followUp: 'Is there a situation you have been hoping someone else will notice? What is one safe step you could take?',
  },
  {
    id: 'sc-nobody-checking',
    proverbId: 'prov-6-6-8',
    topics: ['work', 'discipline'],
    title: 'Nobody is checking',
    situation:
      'You work from home and set your own pace. A big quarterly report is due in three weeks. Today is quiet, nothing is urgent, and no one would notice if you spent the afternoon on easy jobs.',
    question: 'How do you use the afternoon?',
    options: [
      {
        id: 'a',
        label: 'Make a start on the report.',
        detail: 'Spend an hour or two outlining it and gathering what you will need, while things are calm.',
        feedback:
          'This is the less exciting choice: nothing forces it, and no one will notice it today. But calm days are when preparation costs least. A rough outline now shows you what is missing while there is still time to ask for it, and turns a looming deadline into steady, manageable work.',
      },
      {
        id: 'b',
        label: 'Clear the easy jobs first.',
        detail: 'Answer emails and tidy up small tasks. The report can start next week, when it feels pressing.',
        feedback:
          'This feels productive, and small tasks do need doing. But it lets the deadline, not you, decide when the real work starts. Next week will have its own interruptions, and the report may end up squeezed into the final days, with no room left to think, ask questions or fix problems.',
      },
      {
        id: 'c',
        label: 'Coast for the afternoon.',
        detail: 'You have earned some slack, and you work better under pressure anyway.',
        feedback:
          'Rest matters, and a lighter afternoon is not a failing. If you need a break, take it openly and on purpose. The risk is the belief that pressure is when you do your best work, when often it is just when you finally start. The work still gets done, but with less care and more stress than it needed.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Use quiet time for the work that will matter later. Block a short session for the report, aim for one small first milestone, and decide when the next session will be. Then enjoy the easy jobs, or a proper break, without the report hanging over you. Self-motivation is often less about willpower than about starting before you have to.',
    connection:
      'Proverbs 6:6–8 points to the ant, which has no overseer yet provides its food in summer and gathers it at harvest. The lesson is foresight that does not wait for someone to make you.',
    followUp: 'What is one piece of future work you could start while things are still quiet?',
  },
  {
    id: 'sc-rushed-repairs',
    proverbId: 'prov-10-4',
    topics: ['work', 'money', 'discipline'],
    title: 'The bike that came back',
    situation:
      'You repair bikes at weekends for extra income. Lately you have been rushing jobs, replying to messages days late and skipping the bookkeeping. A regular customer mentions that her bike came back with the brakes still rubbing.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Apologise and fix that one bike.',
        detail: 'Sort the brakes for free, then carry on as before.',
        feedback:
          'Putting the mistake right quickly is good, and she will likely appreciate it. But it treats the complaint as bad luck rather than a signal. If the rushing, late replies and skipped records continue, more small slips will follow, and work that relies on word of mouth can fade quietly before you notice why.',
      },
      {
        id: 'b',
        label: 'Fix it, then reset how you work.',
        detail: 'Put the bike right, then take fewer jobs so each one gets proper attention.',
        feedback:
          'This costs something now: fewer jobs may mean less money for a few weeks. But it deals with the pattern, not just the symptom. Careful work and prompt replies are what usually bring customers back and send their friends your way, and up-to-date records show you what the work actually earns.',
      },
      {
        id: 'c',
        label: 'Take on more jobs to keep the income up.',
        detail: 'Money has been tight, so squeeze in extra work at weekends and in the evenings.',
        feedback:
          'When money is tight, more work can look like the only answer, and sometimes it is. But adding volume to a routine that is already slipping usually multiplies the mistakes. Rushed jobs can cost more in redos and reputation than they bring in, so the extra hours may not leave you better off.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Put the customer’s bike right first, without excuses. Then look honestly at what has slipped and why: too many jobs, too little time, or fading interest. Set a number of jobs you can do properly, a regular time for replies and a weekly half hour for the books. Diligence is rarely dramatic. It is doing the ordinary parts properly, again and again.',
    connection:
      'Proverbs 10:4 contrasts a lazy hand with a diligent one. It describes a general pattern, not a promise: steady, careful work usually builds up over time, while carelessness slowly wears away what you have.',
    followUp: 'Where has your effort quietly slipped, and what small habit would bring it back?',
  },
  {
    id: 'sc-late-night-scroll',
    proverbId: 'prov-25-28',
    topics: ['discipline', 'emotions'],
    title: 'Still scrolling at midnight',
    situation:
      'It is 11:30pm. After a stressful day you meant to be asleep an hour ago, but you are still scrolling short videos in bed. You have an early start tomorrow, and stopping feels harder than it should.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Allow yourself ten more minutes.',
        detail: 'You will stop after a few more, once you have properly wound down.',
        feedback:
          'Winding down after a hard day is a real need, and this feels like a fair compromise. But endless feeds make "a few more" easy to stretch, and late at night the line is hard to hold. Ten minutes often becomes forty, and tomorrow starts with less in reserve.',
      },
      {
        id: 'b',
        label: 'Set a curfew for tomorrow night.',
        detail: 'Decide on a firm phone curfew from tomorrow, and finish this video first.',
        feedback:
          'Planning a better habit is sensible, and a curfew may well help. The catch is that "from tomorrow" lets tonight off the hook, and tomorrow night brings the same pull. Habits are built in the moments you would rather skip, so the best time to begin is often the one you are in.',
      },
      {
        id: 'c',
        label: 'Put the phone out of reach.',
        detail: 'Plug it in across the room and settle down for the night.',
        feedback:
          'This feels abrupt, and lying awake for a while can be uncomfortable. But it settles the choice once, instead of re-making it every few minutes, which is where good intentions tend to slip. With the phone across the room, sticking to your decision no longer depends on saying no to the next video.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Make tonight’s choice once: put the phone out of reach and settle down, even if sleep takes a while. Tomorrow, notice what made stopping hard. Perhaps the stress of the day needed somewhere to go. Then plan a wind-down you will actually use, such as a set time to put the phone away and something calmer to do instead.',
    connection:
      'Proverbs 25:28 compares a person without self-restraint to a city whose walls are broken down, open to whatever comes. Small, practical limits are one way to rebuild those walls.',
    followUp: 'Which part of your day leaves your walls weakest, and what one limit would help?',
  },
  {
    id: 'sc-joke-that-stung',
    proverbId: 'prov-12-18',
    topics: ['speech', 'relationships'],
    title: 'The joke at dinner',
    situation:
      'At a family dinner you joked about your sister’s cooking disasters. Everyone laughed, including her, but she went quiet afterwards and left early. She has not replied to your message about the weekend.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Apologise for the joke.',
        detail: 'Tell her you are sorry for the joke about her cooking, and ask how she is.',
        feedback:
          'This risks a slightly awkward moment, and she may say it was nothing. But it shows you noticed, and that she matters more than the joke did. A plain apology for what you said, without "I was only joking", is often how healing begins. If she really was not bothered, you have lost nothing.',
      },
      {
        id: 'b',
        label: 'Give it time.',
        detail: 'She probably had a long day, and mentioning it might make it bigger than it was.',
        feedback:
          'You may be right that it was nothing, and not every quiet moment needs a conversation. But if the joke did sting, silence leaves her to guess what you meant. Small hurts that are never acknowledged often settle into distance, and waiting can make them harder, not easier, to raise later.',
      },
      {
        id: 'c',
        label: 'Joke about yourself next time.',
        detail: 'Even things up with some humour at your own expense at the next family gathering.',
        feedback:
          'This can feel like a gentle, face-saving fix, and humour does help families get along. But it does not speak to what she may have felt, and it waits until the next gathering. It can also come across as brushing the moment aside. Repair usually needs words aimed at the person, not at the room.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Reach out soon and keep it simple: say you are sorry for the joke about her cooking, and that you did not think about how it would land. Do not explain why it was funny or point out that everyone laughed. Then listen. If she says it was fine, take her at her word. Careless words can wound, but honest words afterwards can help heal.',
    connection:
      'Proverbs 12:18 contrasts rash words that pierce "like the piercing of a sword" with "the tongue of the wise", which heals. The voice that caused a hurt can also help repair it.',
    followUp: 'Is there something you said recently that might have landed harder than you meant?',
  },
  {
    id: 'sc-new-rota',
    proverbId: 'prov-12-15',
    topics: ['decisions', 'humility', 'wisdom'],
    title: 'The new rota',
    situation:
      'You have redesigned the volunteer rota for your local sports club and plan to launch it on Saturday. A volunteer who ran the old rota for years offers to look it over first. You feel confident, and suspect she will just defend hers.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Thank her, but launch as planned.',
        detail: 'You have thought it through, and reopening it now would only cause delay.',
        feedback:
          'Momentum matters, and a plan can be reworked forever. You probably have thought it through carefully. But reluctance to hear objections is worth noticing, because it can mean part of you expects some. A problem spotted on paper takes minutes to fix. Once forty volunteers are using the new rota, the same problem costs goodwill.',
      },
      {
        id: 'b',
        label: 'Ask her only about the details.',
        detail: 'Get her view on the wording of the sign-up form, and keep the main design to yourself.',
        feedback:
          'This feels like a sensible middle way: help without losing control. The risk is that advice then reaches only the areas you already knew were uncertain. Blind spots are often the parts you feel surest about. Narrow questions tend to bring reassurance rather than a fresh perspective.',
      },
      {
        id: 'c',
        label: 'Ask what she would change.',
        detail: 'Walk her through the whole rota and ask what she would do differently.',
        feedback:
          'This takes humility, especially when you feel sure and expect resistance. She may simply prefer the old way, and you are free to decline her suggestions. But years of running the rota mean she knows what tends to go wrong: last-minute gaps, unclear swaps, people who never read the emails. Asking what she would change, rather than for approval, gets her honest view.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Take up the offer before Saturday, and ask an open question: what would you change? Listen without defending each choice, and separate habit from experience: "we always did it that way" is different from "this is what goes wrong". Then decide for yourself. Seeking counsel does not mean handing over the decision. It means testing your plan while changes are still easy.',
    connection:
      'Proverbs 12:15 observes that "the way of a fool is right in his own eyes, but he who is wise listens to counsel." Feeling sure is not the same as being right.',
    followUp: 'What decision are you sure about that you have not yet let anyone question?',
  },
  {
    id: 'sc-offer-not-signed',
    proverbId: 'prov-27-1',
    topics: ['humility', 'decisions', 'work'],
    title: 'Before the offer is signed',
    situation:
      'Your final interview went brilliantly, and the hiring manager hinted that the job is yours. A formal offer should arrive next week. You are tempted to tell your team you are leaving and start winding down your projects.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Wait for the written offer.',
        detail: 'Keep working as normal and say nothing at work until it is confirmed and accepted.',
        feedback:
          'This can feel overly cautious when the signs are so good, and a week is a long time to keep exciting news to yourself. But a hint is not an offer: budgets get frozen, roles change and approvals stall. Waiting costs you a few quiet days. Announcing too early could cost you trust in a job you may still need.',
      },
      {
        id: 'b',
        label: 'Tell a few close colleagues.',
        detail: 'Let a couple of people know quietly, so they are not caught off guard.',
        feedback:
          'Wanting to be considerate to colleagues is a good instinct. But news shared quietly at work rarely stays quiet, and if your manager hears it second-hand, the timing of that conversation is no longer yours. If the offer falls through, you are left explaining a departure that never happened.',
      },
      {
        id: 'c',
        label: 'Start handing things over now.',
        detail: 'Begin winding down your projects so you can leave on good terms.',
        feedback:
          'Leaving well matters, and planning a handover shows care. Starting it before the offer is real, though, means acting on a future that has not arrived. People will notice, and if the job does not come through, your role and reputation may have quietly shifted. A private handover plan keeps the benefit without the risk.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Enjoy the good news privately and keep doing your current job well. If it helps, sketch a handover plan for your own use. Once a written offer arrives and you have accepted it, tell your manager first, then your team. Hoping is fine and planning is wise. What Proverbs warns against is acting as though tomorrow is already settled.',
    connection:
      'Proverbs 27:1 says, "Don’t boast about tomorrow; for you don’t know what a day may bring." It is not against planning, only against treating an uncertain future as certain.',
    followUp: 'Where are you treating something you hope for as if it were already settled?',
  },
  {
    id: 'sc-night-before-interview',
    proverbId: 'prov-12-25',
    topics: ['emotions', 'speech', 'relationships'],
    title: 'The night before the interview',
    situation:
      'Your brother has a job interview tomorrow morning for a role he really wants. At ten at night he messages: “Can’t sleep. Pretty sure I’m going to mess this up.”',
    question: 'How do you reply?',
    options: [
      {
        id: 'a',
        label: 'Send him some interview tips.',
        detail: 'Remind him to research the company, prepare examples and ask good questions.',
        feedback:
          'This comes from a good place: you want him to feel prepared. But at ten the night before, the preparation is mostly done, and a list of things to remember can quietly add to the pile he is already carrying. Tips answer the interview. His message is about how he feels about it.',
      },
      {
        id: 'b',
        label: 'Tell him not to worry.',
        detail: '“You’ll be fine. Stop overthinking it and get some sleep.”',
        feedback:
          'It is quick, it is meant kindly, and it may even be true. But being told not to worry rarely makes worry go away, and it can leave someone feeling that their nerves are a silly overreaction. He reached out because the feeling is real. A brush-off, however warm, closes that door.',
      },
      {
        id: 'c',
        label: 'Send a short, warm message.',
        detail: 'Tell him it makes sense to be nervous, and that you believe in him.',
        feedback:
          'This takes the feeling seriously without feeding it. It does not argue with his worry or try to solve it. It reminds him that he is not alone and that his worth does not hang on one morning. A few honest, kind words like these are often what is easiest to take in late at night.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Name the feeling, then lighten it. A message such as “Of course you’re nervous, it matters to you. You’ve got more to offer than you think, and I’m proud of you however it goes” acknowledges the weight without adding to it. Tips can wait for another time. If he wants to talk, a quick call is a kind word too.',
    connection:
      'Proverbs 12:25 does not dismiss anxiety or tell anyone to stop feeling it. It notices that a kind word can lift some of the weight.',
    followUp: 'Who in your life is carrying something heavy this week, and what kind word could you send them?',
  },
  {
    id: 'sc-car-with-a-fault',
    proverbId: 'prov-16-8',
    topics: ['money', 'integrity', 'justice'],
    title: 'Selling the car',
    situation:
      'You are selling your car privately. The gearbox makes a grinding noise for the first few minutes on a cold morning, and a buyer on a short afternoon test drive would never hear it. Mentioning it could knock hundreds off the price.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Mention it only if asked.',
        detail: 'You won’t lie, but it is the buyer’s job to ask the right questions.',
        feedback:
          'This feels honest enough: you are not saying anything false. But you know something the buyer cannot easily find out, and you know it affects what they would pay. Staying quiet means the cost of the repair moves from you to them without their agreement. Silence chosen for profit is a decision, not an accident.',
      },
      {
        id: 'b',
        label: 'Get it repaired before selling.',
        detail: 'Have a garage fix the gearbox, then sell the car with the receipt.',
        feedback:
          'This is honest and leaves the buyer with a sound car. It costs you the repair up front, which may be more than the price drop would have been, and it takes time. It is only fair if the repair is done properly: a cheap fix that quietens the noise for a few weeks just hides the problem better.',
      },
      {
        id: 'c',
        label: 'Tell buyers about it up front.',
        detail: 'Describe the noise in the advert or at the viewing, and price the car to reflect it.',
        feedback:
          'This will probably cost you money, and some buyers will walk away. That is the real price of honesty here, and it is not small. But the buyer who does go ahead knows what they are getting, and you can hand over the keys without anything to hide. The lower figure is closer to the car’s true value.',
      },
    ],
    alignedOptionId: null,
    wiserPath:
      'Disclosing the fault or repairing it properly can both be fair. Which is better depends on the cost of the repair and your budget. What matters is that the buyer does not pay for a fault they could not know about. You may get less, but the money will be fairly earned.',
    connection:
      'Proverbs 16:8 ranks a little gained fairly above a lot gained unjustly. A higher price that someone else quietly pays for is not a better deal.',
    followUp: 'Where might a gain of yours be quietly paid for by someone else?',
  },
  {
    id: 'sc-going-fine',
    proverbId: 'prov-20-5',
    topics: ['relationships', 'work', 'speech'],
    title: '“It’s going fine”',
    situation:
      'A colleague you share a project with says her part is “going fine”. You can see from the shared tracker that two of her deadlines have slipped, and she seems more tired and guarded than usual.',
    question: 'How do you respond?',
    options: [
      {
        id: 'a',
        label: 'Accept it and move on.',
        detail: 'Take her at her word for now, and keep an eye on the tracker yourself.',
        feedback:
          'This respects her privacy and avoids an awkward conversation, and sometimes people do need space. But it leaves you knowing something is off while acting as if it isn’t. The gap tends to grow, and she may take your silence as a sign that you don’t want to hear about problems.',
      },
      {
        id: 'b',
        label: 'Ask an open question, then listen.',
        detail: '“What’s taking longer than you expected?” Then give her time to answer.',
        feedback:
          'This is slower and less certain: she may still say very little. But an open, specific question invites the real story without accusing her of hiding it. Listening without rushing to judge makes it safer to be honest. You may find a blocker you can remove, or something outside work that matters more than the dates.',
      },
      {
        id: 'c',
        label: 'Point to the slipped deadlines.',
        detail: 'Bring up the tracker and ask why the delays weren’t flagged sooner.',
        feedback:
          'Being direct has real value, and the deadlines do matter. Leading with the evidence, though, turns the conversation into a case to answer. She will probably explain the dates and defend herself, which leaves whatever is really going on still buried. You may get an update and lose the chance of the truth.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Start with curiosity, not evidence. Ask what is taking longer than expected, or what would make the next fortnight easier, and leave silence for her to fill. If the delays still need to be addressed, raise them after you have heard her. People rarely share what is underneath until they feel it is safe to.',
    connection:
      'Proverbs 20:5 pictures what a person really thinks as deep water. Understanding draws it out, and that takes patience and good questions.',
    followUp: 'Who has told you they are “fine” lately, and what question could you ask them next time?',
  },
  {
    id: 'sc-birthday-money',
    proverbId: 'prov-22-6',
    topics: ['relationships', 'money', 'wisdom'],
    title: 'The birthday money',
    situation:
      'Your eleven-year-old niece is staying with you for the weekend. She wants to spend all her birthday money, saved for months, on an item in a game she may soon tire of. Her parents have said the money is hers to decide.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Talk her out of it.',
        detail: 'Explain why it is a waste and suggest something better to spend it on.',
        feedback:
          'You can see what she can’t yet, and wanting to protect her is natural. But her parents have left the choice to her. If you steer her to your answer, she learns that adults decide, not how to decide. She may go along with it this time without being convinced, or simply wait until no one is watching.',
      },
      {
        id: 'b',
        label: 'Let her go ahead, and say nothing.',
        detail: 'It is her money, and some lessons are best learned by experience.',
        feedback:
          'There is real wisdom in letting young people make small mistakes while the stakes are low. The risk is that she misses the thinking behind a good decision. If she regrets it later, she may simply feel foolish rather than wiser about how to weigh a choice next time.',
      },
      {
        id: 'c',
        label: 'Ask questions, then let her choose.',
        detail: 'Ask what she likes about it and how she will feel in a month, then leave it to her.',
        feedback:
          'This takes patience, and she may still buy it. But a few honest questions show her how to think it through, which is a habit she can take into much bigger decisions. Respecting her choice afterwards tells her that her judgement matters, and it keeps her willing to talk money with you again.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Help her think, then let her choose. Ask what she likes about it, what else the money could do, and how she might feel about it next month. Share your view once, honestly and briefly, if she asks. Then respect her decision, and if she regrets it, help her learn from it without saying “I told you so”.',
    connection:
      'Proverbs 22:6 describes a general pattern: early training tends to last. Training is less about any one decision than the habits of thought you pass on.',
    followUp: 'What habit of thinking would you most like to pass on to a younger person in your life?',
  },
  {
    id: 'sc-overdue-thank-you',
    proverbId: 'prov-3-27',
    topics: ['relationships', 'justice'],
    title: 'The thank-you you never gave',
    situation:
      'While you were away for a fortnight, your neighbour fed your cat twice a day and would not take any money. You meant to thank her properly. A month has passed, and now it feels awkward to bring it up.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Let it go now.',
        detail: 'You said thanks on the doorstep, and she probably isn’t expecting more.',
        feedback:
          'This is the easy path, and she may genuinely not mind. But you know you meant to do more, and that small, unfinished debt can make you feel slightly awkward every time you see her. Gratitude that stays in your head does her no good. The awkwardness of lateness fades. Unspoken thanks tends to linger.',
      },
      {
        id: 'b',
        label: 'Thank her today, lateness and all.',
        detail: 'Drop round with a note and something small, and admit it is overdue.',
        feedback:
          'This means a moment of embarrassment, but it is only a moment. Late thanks is still thanks, and saying “I should have done this weeks ago” is honest rather than shameful. She receives the recognition she earned, and the neighbourly goodwill between you grows instead of quietly cooling.',
      },
      {
        id: 'c',
        label: 'Wait for the right occasion.',
        detail: 'Hold on until an occasion comes up, like her birthday or the end of the year.',
        feedback:
          'Waiting for a natural moment avoids the awkwardness, and a gift then would still be kind. The risk is that “later” keeps moving. Folded into another occasion, your thanks may also read as general goodwill rather than recognition for what she actually did.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Do the good that is within reach now. A short, sincere note naming what she did, such as “thank you for feeding the cat twice a day for two weeks”, matters more than the size of any gift. Admitting it is late costs you a moment of pride and gives her the thanks she was due.',
    connection:
      'Proverbs 3:27 asks you not to hold back good that someone is due “when it is in the power of your hand to do it”. Thanks you can give today is within your power.',
    followUp: 'Is there thanks, credit or help you owe someone that you could give this week?',
  },
  {
    id: 'sc-two-clients',
    proverbId: 'prov-22-1',
    topics: ['integrity', 'money', 'work'],
    title: 'Two clients, one week',
    situation:
      'You work for yourself. You promised a small local business their new logo by Friday, at an agreed fee. On Monday a much larger client offers you well-paid work, but only if you can start this week.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Keep your promise.',
        detail: 'Finish the logo by Friday, and tell the large client the earliest date you can start.',
        feedback:
          'This may cost you the larger job, which is a real loss for someone self-employed. But your word holds exactly as given, and the small client will never know how close you came to letting them down. Some large clients respect a person who keeps commitments, and may wait. Others won’t, and that is the price.',
      },
      {
        id: 'b',
        label: 'Ask for a few more days.',
        detail: 'Ask the small client if next Wednesday would work instead, without going into why.',
        feedback:
          'This is polite, and a few days rarely sinks a small business. But they will probably assume a good reason and agree, and the real reason is that someone else is paying more. Local businesses talk to each other. If that comes out, the damage is not to one deadline but to how people describe you.',
      },
      {
        id: 'c',
        label: 'Be honest and offer a choice.',
        detail: 'Explain the situation to the small client, and offer a delay at a lower fee or a trusted designer to finish it.',
        feedback:
          'This is honest, and it gives the small client a real say, rather than presenting a decision you have already made. Some clients will happily take the discount. The risk is that, however openly you ask, they may feel they cannot say no. If they hesitate, honour the original promise.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Your word comes first. If you can keep the promise, keep it. If you genuinely want to renegotiate, do it openly, make it easy for them to say no, and accept their answer. What protects a good name is not never changing plans, but never changing them behind someone’s back.',
    connection:
      'Proverbs 22:1 sets “a good name” above great riches. A reputation is built from small promises kept, especially when keeping them costs something.',
    followUp: 'Is there a promise you have made that you are tempted to quietly bend this week?',
  },
  {
    id: 'sc-friday-night-invite',
    proverbId: 'prov-17-22',
    topics: ['emotions', 'relationships'],
    title: 'The Friday night invitation',
    situation:
      'After several draining weeks, a few old friends invite you to a comedy night on Friday. You feel flat and behind on everything. Part of you thinks you haven’t earned a night off yet.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Stay in and catch up.',
        detail: 'Use the evening to clear emails and chores so next week feels lighter.',
        feedback:
          'Getting on top of things can bring real relief, and sometimes it is the right call. But “I’ll enjoy myself once everything is done” can become a rule that never ends, because the list never does. If gladness always comes last, it may not come at all.',
      },
      {
        id: 'b',
        label: 'Go, and let yourself enjoy it.',
        detail: 'Put work out of your mind for one evening and laugh with people you like.',
        feedback:
          'This treats joy as something worth making room for, not a reward you have to earn. Time with old friends and a good laugh can lift a heavy week in ways that rest alone may not. The only risk is going when you are truly exhausted. If that is the case, a shorter evening still counts.',
      },
      {
        id: 'c',
        label: 'Decline, and rest at home.',
        detail: 'Say no kindly, and spend a quiet evening doing something you enjoy.',
        feedback:
          'Rest is a good thing, and knowing when you have nothing left to give is wise. Chosen deliberately, a quiet evening you enjoy can restore you. The question to ask is whether this is rest you would welcome, or a way of withdrawing because you feel too flat to try.',
      },
    ],
    alignedOptionId: null,
    wiserPath:
      'Either going or resting can be wise. What matters is that the evening holds something that genuinely restores you, rather than more work or quiet withdrawal. Gladness is not a luxury to earn. If the flatness lingers, it can help to tell someone you trust.',
    connection:
      'Proverbs 17:22 calls a cheerful heart “good medicine”. Joy is worth making room for, not only when life is easy.',
    followUp: 'When did you last do something just because it made you glad?',
  },
  {
    id: 'sc-chores-conversation',
    proverbId: 'prov-25-11',
    topics: ['speech', 'relationships'],
    title: 'The chores conversation',
    situation:
      'For weeks you have done most of the cleaning in the flat you share, and you have decided to raise it. Your flatmate has just walked in after what was clearly an awful day at work.',
    question: 'When do you bring it up?',
    options: [
      {
        id: 'a',
        label: 'Now, while it’s on your mind.',
        detail: 'You have finally worked up to it, and if you wait you may lose your nerve.',
        feedback:
          'Momentum matters, and putting it off has already cost you weeks. But tonight your flatmate has little left to listen with. Even fair, calmly worded points may land as one more thing going wrong, and the conversation becomes about their bad day rather than a fairer arrangement.',
      },
      {
        id: 'b',
        label: 'Leave a note on the fridge.',
        detail: 'Write down what is bothering you so they can read it in their own time.',
        feedback:
          'A note avoids the awkward moment and lets you choose your words carefully. But written complaints often read colder than they were meant, and a fridge note can feel like a public reprimand. It also leaves no room for their side, so the conversation you need still hasn’t happened.',
      },
      {
        id: 'c',
        label: 'Choose a calmer moment soon.',
        detail: 'Ask if you can talk at the weekend, and raise it then, face to face.',
        feedback:
          'This means sitting with it a little longer, and it only works if you actually follow through. But a time you both expect, when neither of you is worn out, gives your words the best chance of being heard. Saying “Can we talk about the flat at the weekend?” also stops it feeling like an ambush.',
      },
    ],
    alignedOptionId: 'c',
    wiserPath:
      'Tonight, be kind about their day. Then suggest a time to talk soon, and keep to it. Start with what you would like to change, not a list of what they haven’t done: “Can we work out a fairer way to split the cleaning?” The same words land very differently when the moment is right.',
    connection:
      'Proverbs 25:11 compares a word “fitly spoken” to “apples of gold in settings of silver”. Fit is about timing and manner as well as truth.',
    followUp: 'What conversation have you been saving for the right moment, and when will that moment be?',
  },
  {
    id: 'sc-urgent-bank-message',
    proverbId: 'prov-14-15',
    topics: ['decisions', 'money', 'wisdom'],
    title: 'The urgent message',
    situation:
      'A message arrives from a number you don’t recognise, saying it is your bank. It warns of a suspicious payment and asks you to move your savings to a “safe account” today. It looks official, and it is very urgent.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Stop, and call your bank yourself.',
        detail: 'Ignore the links and number in the message, and use the number on your card or the bank’s own website.',
        feedback:
          'This takes a few minutes and can feel over-cautious if the message turns out to be real. But it separates the claim from the person making it. If there is a problem, your bank will tell you and you have lost nothing; if there isn’t, you have avoided a costly trap. It is a habit worth keeping for any urgent request about money.',
      },
      {
        id: 'b',
        label: 'Reply and ask for proof.',
        detail: 'Message back asking them to confirm details that only your bank would know.',
        feedback:
          'This feels careful, and it is better than acting straight away. The trouble is that you are still checking with the person who sent the message. A scammer can sound convincing, may already know some of your details, and will use the conversation to build trust. Checking only helps if it goes through a route you already know is genuine.',
      },
      {
        id: 'c',
        label: 'Follow the instructions quickly.',
        detail: 'If your money really is at risk, every minute counts, so act now and ask questions later.',
        feedback:
          'Urgency is exactly what makes this feel right: if the threat is real, waiting seems reckless. But that pressure is the point. A genuine bank will not ask you to move money to a new account by message, and once money is sent it can be very hard to get back. Acting before checking hands control to whoever wrote the message.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Pause, and check the claim through a route you already trust: the number on your card, the bank’s app or its official website, never the links or numbers in the message. Real organisations will not mind you checking. If you think you have already been caught out, contact your bank straight away. Being deceived by a skilled scam is not a sign of foolishness; the wrong is the scammer’s.',
    connection:
      'Proverbs 14:15 says “a simple man believes everything, but the prudent man carefully considers his ways.” Prudence means checking before acting, not trusting nobody.',
    followUp: 'What is one claim or request you could check more carefully before acting on it this week?',
  },
  {
    id: 'sc-honest-opinion',
    proverbId: 'prov-24-26',
    topics: ['speech', 'relationships', 'integrity'],
    title: 'What do you really think?',
    situation:
      'A close friend is about to hand in their notice to start a business. They show you their plan and ask what you honestly think. You can see real strengths, but the numbers look worryingly thin.',
    question: 'How do you answer?',
    options: [
      {
        id: 'a',
        label: 'Tell them it looks great.',
        detail: 'They are excited and have clearly worked hard, so you focus on encouragement.',
        feedback:
          'This protects the moment and your friend’s mood, and encouragement matters. But they asked what you honestly think, and they are about to make a big decision. If the money does run short, they may wonder why you said nothing. Praise that hides a real concern can feel kind now and cost them later.',
      },
      {
        id: 'b',
        label: 'Name the strengths, then the concern.',
        detail: 'Say what you genuinely admire, explain plainly why the numbers worry you, and ask how they see it.',
        feedback:
          'This takes more courage and some care with words. It treats your friend as someone who can handle the truth and make their own choice. You may be wrong about the numbers, and asking how they see it leaves room for that. Even if they go ahead, they go ahead better informed, and they know your praise can be trusted.',
      },
      {
        id: 'c',
        label: 'List every problem you can find.',
        detail: 'They asked for honesty, so you go through the plan line by line and point out each weakness.',
        feedback:
          'This is honest, and you may catch something important. But a long list of faults, delivered all at once, can feel like an attack, and your friend may stop listening before you reach the point that matters most. Honesty means telling the truth that helps, not every criticism you can think of.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Be honest and kind together. Start with what you genuinely admire, then name the one or two concerns that matter most, plainly and without drama. Ask questions rather than handing down a verdict: “How would you manage the first six months if sales are slow?” Then respect that the decision is theirs.',
    connection:
      'Proverbs 24:26 says “an honest answer is like a kiss on the lips.” A truthful reply, given with care, is a sign of real friendship.',
    followUp: 'Who in your life deserves a more honest answer from you, and how could you give it kindly?',
  },
  {
    id: 'sc-group-chat-row',
    proverbId: 'prov-26-17',
    topics: ['relationships', 'decisions', 'speech'],
    title: 'The row in the group chat',
    situation:
      'Two people in a large group chat you belong to start arguing about something that happened between them. Others are joining in and taking sides. You know one of them a little, and you have an opinion.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Post your view to settle it.',
        detail: 'Explain who you think is right, so the argument can end.',
        feedback:
          'It is tempting to think one clear voice could end it. But you only know part of the story, and another opinion in a public row tends to give it more fuel. Both people may now be annoyed with you, and the argument has a new front. Good intentions do not stop you getting bitten.',
      },
      {
        id: 'b',
        label: 'Stay out of the thread, and check in privately.',
        detail: 'Don’t add to the argument; if you are close enough, message the person you know to see if they are all right.',
        feedback:
          'This can feel like doing nothing while things get worse. But the row is theirs to resolve, and a public crowd rarely helps. A private message asking how they are, rather than who is right, offers support without joining the fight. If anyone is being threatened or abused, that changes things: say so, or tell someone who can act.',
      },
      {
        id: 'c',
        label: 'Mute the chat for a while.',
        detail: 'Step away from the thread entirely until things calm down.',
        feedback:
          'This protects your peace and keeps you out of a quarrel that isn’t yours, which is often wise. The only risk is if someone you care about is struggling in it and would value a quiet word from you. Muting the noise does not have to mean muting your care.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Let the people in the argument sort it out between themselves, and resist the pull to post a verdict when you only know part of the story. If you are close to one of them, a private message asking how they are can help more than any public opinion. If someone is being threatened or bullied, step in or report it: that is not meddling.',
    connection:
      'Proverbs 26:17 compares one who “meddles in a quarrel not his own” to someone who grabs a dog by the ears. Getting involved uninvited tends to hurt you and help no one.',
    followUp: 'Is there a quarrel around you that you need to step back from, or one where someone needs your quiet support?',
  },
  {
    id: 'sc-holiday-handover',
    proverbId: 'prov-18-9',
    topics: ['work', 'integrity'],
    title: 'The handover',
    situation:
      'It is your last afternoon before two weeks off. You are meant to write handover notes for the colleague covering your work. You are tired, and a quick list of bullet points would take ten minutes.',
    question: 'What do you leave them?',
    options: [
      {
        id: 'a',
        label: 'Proper notes, even if you leave late.',
        detail: 'Spend an hour writing out deadlines, contacts and anything likely to go wrong.',
        feedback:
          'This costs you an hour you would rather not spend, and you may leave tired. But it protects your colleague, the people relying on the work and your own break. Doing it properly is a way of caring for whoever picks up what you put down, and it means you can actually switch off.',
      },
      {
        id: 'b',
        label: 'The quick list.',
        detail: 'They are capable, and they can message you if they get stuck.',
        feedback:
          'This gets you out of the door, and your colleague probably is capable. But a list that makes sense to you can leave gaps for someone else: the deadline you didn’t mention, the client who needs a call. Messages on your holiday, or mistakes while you are away, are the likely cost. Slack work rarely looks harmful at the moment it is done.',
      },
      {
        id: 'c',
        label: 'Skip the notes and stay reachable.',
        detail: 'Tell them to call you whenever they need anything while you are away.',
        feedback:
          'This sounds generous, and it saves writing anything down. But it turns your holiday into an on-call shift and leaves your colleague guessing what to ask. They may not like to disturb you, and things can slip quietly. It solves this afternoon’s problem by moving it onto your break and their shoulders.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Give the handover the time it needs, even if that means leaving a little later. Write down what is due, who to contact and what is most likely to go wrong. If you truly have nothing left, do the most important parts properly and say clearly what is missing. Careful work now protects your colleague and your rest.',
    connection:
      'Proverbs 18:9 says one who is “slack in his work is brother to him who is a master of destruction.” Half-hearted work can do real damage to the people who rely on it.',
    followUp: 'Which piece of work that others depend on could you do more thoroughly this week?',
  },
  {
    id: 'sc-neighbour-hard-month',
    proverbId: 'prov-21-13',
    topics: ['money', 'justice', 'relationships'],
    title: 'A neighbour’s hard month',
    situation:
      'Chatting on the doorstep, a neighbour mentions they lost their job a few weeks ago. They laugh it off, then say this month has been the hardest they can remember, and change the subject.',
    question: 'How do you respond?',
    options: [
      {
        id: 'a',
        label: 'Ask gently, and offer something practical.',
        detail: 'Say you are sorry to hear it, ask how they are really doing, and offer specific help if it seems welcome.',
        feedback:
          'This means stepping into an awkward moment, and perhaps giving time or money. It also needs care, so that they keep their dignity: a specific offer, such as a meal or a lift, is easier to accept than a vague one. Above all, it shows them their words were heard.',
      },
      {
        id: 'b',
        label: 'Send them a list of support services.',
        detail: 'Later, message them links to local help with money and finding work.',
        feedback:
          'Information can genuinely help, and some people prefer it to personal help. But on its own it can feel like passing them on rather than taking them seriously. It answers the problem without answering the person. It works best alongside a kind word or a practical offer, not instead of one.',
      },
      {
        id: 'c',
        label: 'Follow their lead and move on.',
        detail: 'They changed the subject, so it would be awkward to press.',
        feedback:
          'This respects their cue, and nobody wants to embarrass a neighbour. But a hard truth said lightly can be a quiet test of whether anyone is listening. Moving on quickly may leave them feeling unseen at a difficult time, and it closes a door they had briefly opened.',
      },
    ],
    alignedOptionId: 'a',
    wiserPath:
      'Take what they said seriously, gently. Say you are sorry, ask how they are really doing, and listen. If it seems welcome, make a specific offer, such as a meal, help with a job application or a lift to an interview. Pointing them to support services can help too, alongside your own care. Respect their pride and their choices.',
    connection:
      'Proverbs 21:13 warns that whoever “stops his ears at the cry of the poor” will one day cry out and not be heard. Generosity begins with being willing to hear.',
    followUp: 'Whose quiet signs of struggle might you have been tuning out?',
  },
  {
    id: 'sc-snow-warning',
    proverbId: 'prov-22-3',
    topics: ['decisions', 'wisdom', 'relationships'],
    title: 'The forecast',
    situation:
      'You are due to drive three hours to a celebration with family or friends tomorrow. Tonight the forecast warns of ice and heavy snow on your route, and the authorities are advising against travel unless it is necessary.',
    question: 'What do you do?',
    options: [
      {
        id: 'a',
        label: 'Set off as planned.',
        detail: 'Forecasts can be wrong, and you don’t want to let them down.',
        feedback:
          'This keeps your promise and avoids disappointing people you love, and forecasts can be wrong. But when a warning is clear and specific, carrying on as if it doesn’t apply to you is the risk the proverb describes. Missing a celebration is sad; an accident on an icy road is far worse, for you and for them.',
      },
      {
        id: 'b',
        label: 'Change the plan tonight.',
        detail: 'Call them tonight, explain, and either travel another day or join them by video.',
        feedback:
          'This is disappointing, and you may feel you overreacted if the roads turn out fine. But you are acting on the best information you have, and the people expecting you are far more likely to want you safe than present. Telling them tonight also gives everyone time to adjust instead of worrying.',
      },
      {
        id: 'c',
        label: 'Decide in the morning.',
        detail: 'Go to bed, see how things look, and make the call then.',
        feedback:
          'Waiting for more information can be sensible, and forecasts do change. The risk is that a morning decision is made in a rush, with people expecting you and pressure to just go. If you choose to wait, set a clear rule tonight, such as staying put if the warning still stands at seven, so the decision is made calmly.',
      },
    ],
    alignedOptionId: 'b',
    wiserPath:
      'Take the warning seriously and decide while you are calm. Tell them tonight, and look for another way to share the day, such as a video call or a visit soon after. If you do wait until morning, settle tonight what would make you stay at home. Prudence is not fear; it is acting on what you can see coming.',
    connection:
      'Proverbs 22:3 says “a prudent man sees danger and hides himself; but the simple pass on, and suffer for it.” Foresight means taking a clear warning seriously.',
    followUp: 'What warning in your life could you act on now, while there is still time?',
  },
];
