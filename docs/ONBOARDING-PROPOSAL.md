# Onboarding redesign: proposal

**Status: approved and built, 22 December 2026** (branch `ux/onboarding-redesign`). The paid trial (Form B) is built but switched off. The user test in section 8 has not been run.

Contents: [1. The app today](#1-the-app-today) · [2. Research](#2-research) · [3. Your five ideas](#3-your-five-ideas) · [4. The proposed flow](#4-the-proposed-flow) · [5. What each answer changes](#5-what-each-answer-changes) · [6. Events](#6-events) · [7. Risks](#7-risks) · [8. Test plan](#8-test-plan) · [9. Decisions needed](#9-decisions-needed)

---

## 1. The app today

### Niche, user and outcomes

- **Niche:** daily wisdom, reflection and journaling from the Book of Proverbs, with short practice lessons.
- **User:** someone who wants a few thoughtful minutes a day. Whether that means Christian readers or a wider audience is still an open owner decision, so the copy here works for both.
- **Outcomes:** understand one proverb well, find one thing to try today, and keep a lasting habit of reflection.

### Onboarding and sign-up

- Onboarding never opens by itself. A card on Today invites people to it.
- It has four steps: About you, Focus, Your day, Your level. There is a close button on most screens.
- Closing with × saves what was chosen. Closing the browser loses it.
- "What brings you here?" and "How well do you know Proverbs?" have no neutral option. They can only be left blank.
- There is no sign-up and no account. Everything stays on the device.
- There is no paywall or offer in onboarding.

### Basic and Premium

The app calls the lower tier **Free**, not Basic. This proposal uses Free.

| | Free | Premium |
|---|---|---|
| Daily session, journal, backup, export | Yes | Yes |
| All chapters, journeys, search, saved | Yes | Yes |
| Lessons on the path | Today's, plus 2 extra a day | Unlimited, every lesson open |
| Review | Up to 5 proverbs a day | Unlimited, weakest first, topic drills |
| Streak freezes | 1 | Up to 3 |
| Stats | Summary | Detailed |
| Price (working assumption) | £0 | £4.99 a month or £34.99 a year |

### Trials and billing

- **There is no trial, and there is no real billing.** "Try Premium free (demo)" switches Premium on for this device, with no end date and no payment.
- The Stripe provider is an unfinished skeleton. There are no privacy policy or terms pages yet.
- The app has no analytics. Its privacy text promises that.

---

## 2. Research

I sorted the evidence into three levels, because most onboarding advice is opinion presented as fact.

- **Tested:** a controlled experiment was reported.
- **Benchmark:** large data, but it shows what happens together, not what causes what.
- **Opinion:** guidance, teardowns and convention.

Nearly every tested result comes from a company selling onboarding or paywall tools. None of them tested an app like Wize.

### 2.1 Tested evidence

| Question | Result | Limits |
|---|---|---|
| Long or short? | [Everlove](https://www.revenuecat.com/blog/growth/everlove-onboarding-experiment) cut onboarding from 28 steps to 19, with 24,000 users. Completion rose from 78.1% to 86.7%. Trial starts among people who saw the paywall fell from 3.83% to 3.13%. Overall conversion showed no significant difference. | One couples app. The questions cut were heavy, personal ones. |
| Long or none? | An entertainment app saw [40% more payment conversions on iOS](https://adapty.io/blog/how-to-fix-your-onboarding-flow/) from a long flow than from no onboarding. Shortening it cut conversions by 13%. | Vendor report. No sample size or significance. |
| Do questions help? | [Headspace](https://irrationallabs.com/case-studies/headspace-doubled-course-starts/) raised course starts from about 31% to 63%. The questions themselves explain 7.6 points of that. The rest came from recommending a course inside onboarding. | **People did not meditate on more days.** |
| Does planning a time help? | In the same study, planning when and how to practise raised app opens by 7.5% and days opened by 4%. | The effect on practice faded after 2 to 3 days. |
| Does a taste of the product help? | An education app compared a lesson, a survey, and both. [Both together won, with 25% more trial starts](https://adapty.io/blog/how-to-fix-your-onboarding-flow/). | Vendor report. No sample size. |
| Outcomes or features? | A productivity app saw [17% higher trial conversions](https://adapty.io/blog/how-to-fix-your-onboarding-flow/) with outcome copy. Five Minute Journal's redesign (personal, outcome-led, with testimonials) raised [revenue per user by 20%, p = 0.04](https://www.revenuecat.com/blog/growth/five-minute-journal-onboarding-redesign-arpu). | The journal test changed several things at once. |
| Does a fake loading screen help? | An education app **removed** its loading screen, and [trial conversions rose 22%](https://adapty.io/blog/how-to-fix-your-onboarding-flow/). | Vendor report. |
| Forced or optional gates? | Duolingo moved sign-up later and gained [about 20% more daily users](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker). Its early prompts can be passed with "Later". | About sign-up, not paywalls. Several years old. |
| Does an honest trial offer hurt? | Blinkist showed a trial timeline and promised a reminder. Reported results: [23% more trials, 55% fewer complaints](https://b2bpricinginsights.substack.com/p/4-min-read-how-blinkists-new-paywall). | Secondary source. I could not open the original. |

**Two gaps matter.** I found no test showing that longer onboarding makes an app *feel* higher quality. I also found no test showing that length improves long-term retention.

The nearest quality evidence is [Buell and Norton's "labor illusion" study](https://econpapers.repec.org/RePEc:inm:ormnsc:v:57:y:2011:i:9:p:1564-1579). People valued a service more when they could see it working for them. That supports *showing* what an answer changed. It does not support length.

### 2.2 Benchmarks

- **Length:** across 986 apps, the [average is 25 screens, and 36 in Health & Fitness](https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows). Calm has 14, Headspace 21 and Duolingo 76. Mobbin says its data shows "what onboarding flows look like, not how they perform".
- **Free tier or hard paywall:** hard paywalls convert [10.7% of downloads by day 35, against 2.1% for freemium](https://www.revenuecat.com/state-of-subscription-apps). Retention after one year is nearly the same.
- **Trial timing:** in Health & Fitness, [82% of trial starts happen on day 0](https://www.revenuecat.com/state-of-subscription-apps). But 23% of freemium purchases come six or more weeks after download.
- **Trial length:** median conversion is [25.5% for trials of up to 4 days, 37.4% for 5 to 9 days and 42.5% for 17 to 32 days](https://www.revenuecat.com/state-of-subscription-apps).
- **Trial cancellations:** [55% of 3-day-trial cancellations happen on day 0, against 40% for 7-day trials](https://www.revenuecat.com/state-of-subscription-apps).

### 2.3 What other apps do

These come from third-party recordings and help pages, so treat them as snapshots. Flows change, and may differ by country. I did not install the apps.

| App | Flow | Offer |
|---|---|---|
| [Hallow](https://screensdesign.com/showcase/hallow-prayer-meditation) (prayer) | 6 steps: name, interests, short quiz | Soft paywall at the end, 7-day trial |
| [Glorify](https://screensdesign.com/showcase/glorify-devotional-prayer) (devotional) | 5 steps, then "Plant a new seed" | Soft paywall after sign-up, 7-day trial |
| [Bible Chat](https://screensdesign.com/apps/bible-chat-daily-devotional/) (devotional) | Testimonials, permissions, denomination, age, goals, "Building your plan" | Paywall after about two minutes |
| [stoic.](https://screensdesign.com/apps/journal-mental-health-stoic/) (journaling) | Priorities, age, tools, reminder, plan, privacy | Paywall at about 51 seconds |
| [Duolingo](https://screensdesign.com/articles/duolingo-onboarding-design/) (learning) | "Just 7 quick questions before we start your first lesson!" | Not clear from the recording |
| [Headspace](https://irrationallabs.com/case-studies/headspace-doubled-course-starts/) (meditation) | Quiz, then a recommended course | Trial offer |
| [Calm](https://support.calm.com/hc/en-us/articles/360000933454) (meditation) | Optional account, then the offer | 7-day trial, closed with an × (from a search extract; the page blocked me) |

YouVersion is the biggest free alternative. I found no reliable record of its first-run flow, so I left it out.

**What stands out:** faith apps mostly use short flows, a soft paywall and a 7-day trial. None of the four faith and journaling records shows a try-it-now moment *before* the offer. That is a gap Wize can fill, because its content works in 20 seconds.

### 2.4 Guidance (opinion)

- Apple's design guidance asks for onboarding that is ["fast, fun, and optional"](https://developer.apple.com/design/human-interface-guidelines/onboarding). It prefers letting people use an app before asking them to buy.
- Nielsen Norman Group accepts questions that shape content. It says to [keep them brief, explain why you ask, and drop any you can't justify](https://www.nngroup.com/articles/mobile-app-onboarding/).
- RevenueCat's report calls freemium right when free users drive word of mouth or long-term brand.

### 2.5 Rules

**Store rules.** Wize is a web app, so these do not bind it today. I treat them as the quality bar.

- Apple: the [amount billed must be the most prominent price](https://developer.apple.com/app-store/subscriptions/). A per-month equivalent must be smaller. State the trial length and the price after it. Link the terms and privacy policy.
- Apple: describe [what the user gets for the price](https://developer.apple.com/app-store/review/guidelines/#subscriptions) before asking them to subscribe (3.1.2(c)). Since January 2026, developers report [rejections of paywalls with a "free trial" toggle](https://www.revenuecat.com/blog/growth/rip-toggle-paywall).
- Google: state [how and when a trial becomes paid, the cost and how to cancel](https://support.google.com/googleplay/android-developer/answer/9900533?hl=en), before the user joins. A missing or unclear dismiss button is a listed violation. So is an annual plan that leads with a monthly price.

**UK law does apply to a UK web subscription.** New rules start on **1 January 2027** and cover contracts with a free trial. I read the draft text and law-firm summaries; I could not confirm the final version. This is not legal advice.

- Key terms must appear [together, close to the sign-up button, with no extra step to read them](https://www.tlt.com/insights-and-events/insight/dmcc-act-subscription-contracts-regime-brought-forward-by-the-pm-what-do-businesses-need-to-know).
- A reminder is required [before a free trial ends](https://cms.law/en/gbr/legal-updates/uk-subscription-contracts-the-government-publishes-the-missing-detail). It must be [in writing on a durable medium](https://www.legislation.gov.uk/ukdsi/2026/9780348287912/pdfs/ukdsi_9780348287912_en.pdf). A push notification that disappears [will not do](https://www.winstontaylor.com/insights/u-k-s-subscription-contract-rules-take-effect-on-january-1-2027-draft-legislation-and-guidance-published).
- There is a 14-day cooling-off period at the start, and another when a trial turns into a paid plan.
- Someone who signed up online must be able to cancel online, simply.

> **This affects Wize directly.** Wize has no accounts and no email addresses. It cannot send a lawful trial reminder today. A real paid trial needs a payment provider that collects an email and sends notices.

---

## 3. Your five ideas

### 1. "A longer onboarding makes the app feel higher quality." → **Change**

- No test I found supports this claim.
- The best test found a trade. The longer flow lost people early and won more trials from those who stayed. Overall conversion was level.
- **Instead:** use enough screens to do a job, and make each one pay the user back. I propose 9 steps, well under the averages above.

### 2. "Mainly questions, each with a neutral option." → **Keep, with one addition**

- Questions increased course starts and trials in tests. The neutral option is right, and two current questions lack one.
- Questions alone did not build a habit. Survey plus lesson beat survey alone.
- **Add:** one real taste of Wize in the middle.
- **Limit:** ask only what changes the app today.

### 3. "Sell outcomes, not features. Reflect answers subtly." → **Keep**

- The tests agree on outcome copy. Subtle is also right: echoing answers back feels mechanical.
- **Limit:** describe what a person will *do*, never what they will *become*. Wize has no data to back "become calmer in 30 days".
- Show the effect with real content chosen by the answers. That is the honest version of "building your plan".

### 4. "Full screen, with no exit until the end." → **Keep full screen. Drop the locked exit.**

- I found no test showing that a locked flow helps.
- Apple's guidance says optional. Duolingo's gains came from prompts people could pass.
- A trapped visitor on the web closes the tab, and is gone.
- **Instead:** no × and no menu, but a quiet "Skip setup" on every step. It goes straight to today's proverb and keeps the answers so far.

### 5. "End with a Premium trial, and a smaller button for Basic." → **Keep the place. Change the button.**

- The end of onboarding is a sound place. Most trials start on day 0, and the taste comes first.
- A less prominent button is fine. A hard-to-see one is not: Google lists that as a violation.
- **Instead:** "Continue with Free" is quieter in style, but full width, full contrast, the same text size, and visible without scrolling.
- **Blocked in part:** there is no billing, so this can only be an honest preview for now (see step 9 below).

---

## 4. The proposed flow

**Welcome, then 9 steps.** Six are questions, one is a taste, one is a preview and one is the offer. I estimate about two minutes; user testing should confirm that.

```text
Welcome → 1 Why → 2 Where → 3 Try one → 4 Proverbs → 5 Time → 6 When → 7 Name → 8 First week → 9 Offer → Today
```

### Rules for every step

- Full screen, with the app's navigation hidden.
- Top row: Back, a progress bar with "Step 3 of 9", and **Skip setup**.
- One question per screen, with one main button pinned at the bottom on a phone.
- Nothing is preselected. "Next" is always available, and leaving a question blank counts as neutral.
- Each answer saves at once. Closing and returning opens the same step with the same answers.
- Today opens onboarding once, for a new visitor with no saved activity. Existing users never see it by surprise.
- "Skip setup" goes to Today without showing the offer.
- A shared link to a proverb opens the proverb, not onboarding.
- It can be run again from Settings.

### Welcome

> **A little wisdom for the day you're having**
> One proverb a day, and one small way to live it. A few quick questions will help it fit you.
>
> [ Get started ]
> Skip setup
>
> *No account needed. Your answers stay on this device.*

### Step 1: Why

> **What brings you here?**

| Option | Detail |
|---|---|
| Wiser everyday decisions | Choices about work, money and time. |
| Growing in character | Patience, honesty and self-control. |
| Better words and relationships | How I speak, listen and treat people. |
| Getting to know Proverbs | The book itself, a little each day. |
| **Just looking around** *(neutral)* | No particular reason. That's fine. |

The first four keep the app's current wording and saved values.

### Step 2: Where

> **Where would some wisdom help most right now?**
> Choose up to three. Most of your daily proverbs will come from here.

- Options: the 12 existing topics, with the ones that suit step 1 listed first. They are suggested, not ticked.
- **A bit of everything** *(neutral)* clears the others and gives an even mix.

### Step 3: Try one

A real situation from the first topic chosen. All of this content already exists in the app.

> **Try one. There's no score.**
>
> *Criticised in the meeting.* A colleague criticises your work during a team meeting. You believe the criticism is unfair, and you can feel yourself getting defensive as everyone looks your way.
>
> How do you respond?
> - Defend yourself immediately.
> - Stay composed and ask for specifics.
> - Say nothing, but hold onto it.
> - **Just show me the proverb** *(neutral)*

After a choice, the same screen shows that option's existing feedback, then the proverb:

> *"A gentle answer turns away wrath, but a harsh word stirs up anger."*
> Proverbs 15:1
>
> That's how Wize works: a real moment, an old saying, and something to try.

**Branches:**

| First topic | What shows |
|---|---|
| 10 of the 12 topics | A situation written for that topic |
| Wisdom | A situation that includes wisdom among its topics |
| Trust in God | Proverbs 3:5–6 and its short meaning. No situation covers this topic yet. |
| A bit of everything, or blank | "Criticised in the meeting" |

The situation counts for nothing: no XP, no streak and no journal entry.

### Step 4: Proverbs

> **How well do you know the Book of Proverbs?**
> This sets how your lessons start. They adjust as you go.

| Option | Detail |
|---|---|
| New to it | Just starting out. |
| I know some | Some verses are familiar. |
| I know it well | I've read and studied it. |
| **Not sure** *(neutral)* | Start in the middle and adjust from there. |

**Branch:** "I know it well" also shows a small link, **Check my level (3 questions)**. It opens the existing placement check, then returns to step 5. Nobody else sees it. The step count does not change.

### Step 5: Time

> **How long feels right for most days?**

| Option | Detail |
|---|---|
| About 2 minutes | Read, practise, one question. |
| About 5 minutes | Room to think it through. |
| 10 minutes or more | Go further, with background and the whole chapter. |
| **It varies** *(neutral)* | Start with about 5. Change it any time. |

The daily XP goal is no longer asked. New users don't know what XP is yet, and the app already sets the goal from the time chosen.

### Step 6: When

> **When does your day have a little room?**

| Option | Detail |
|---|---|
| First thing | Before the day starts. |
| Middle of the day | A pause between things. |
| Evening | Once things slow down. |
| **No set time** *(neutral)* | Whenever it suits. |

This step does **not** ask for notification permission. After the first finished session, the existing reminder offer appears with this time already filled in.

### Step 7: Name

> **What should we call you?**
> It's only used to greet you here. Leave it blank if you'd rather.
>
> [ First name ]  [ Next ]

Blank is the neutral option.

### Step 8: First week

A preview built from real content. There is no loading screen.

> **Your first week in Wize**
> Built from your answers. *(one line, from the table below)*
>
> **Today:** *(today's actual proverb and its reference)*
> **Most days:** *(the topics chosen, or "a mix from across the book")*, *about 5 minutes, in the evening*
> **When you want more:** *(a matching journey, for example "Slow to anger": a journey about emotions)*
>
> [ Looks good ]   Change something

| Step 1 answer | Line |
|---|---|
| Decisions | Each day, one proverb to help you make wiser decisions. |
| Character | Each day, one proverb and a small way to practise patience, honesty or self-control. |
| Relationships | Each day, one proverb to help you listen, speak and treat people well. |
| Proverbs | Each day, one proverb explained in plain words. |
| Just looking, or blank | Each day, one proverb and one small way to live it. |

Reworded after launch (22 December 2026): the first version ("By the weekend, you'll have a few good questions to ask before you say yes") was unclear on a real phone and promised a result by a date. "Built from your answers" is left out when nothing was answered.

**Change something** goes back to step 1 with every answer kept.

### Step 9: Offer

Shown last, once. It has two forms, because Wize cannot take payments yet.

**Form A: what goes live now (honest preview)**

> **Want to go further than one a day?**
> *(one line, from the table below)*
>
> - Every lesson open, as many as you like
> - Review without a daily limit, weakest proverbs first
> - Up to 3 streak freezes for busy weeks
>
> **Try Premium free for 14 days**
> This is a preview. We don't take card details, nothing renews and you can't be charged.
> Premium turns itself off on **5 January 2027**. You can end it sooner in Settings.
>
> [ Try Premium for 14 days ]
> [ Continue with Free ]
>
> *Free keeps today's session, your journal, every chapter and every journey.*
> *We plan to charge £4.99 a month or £34.99 a year.*

*(Dates in both forms assume a start on 22 December 2026.)*

**Form B: built and tested, but switched off until billing is real**

> **Try Premium free for 14 days**
>
> ( ) **£34.99 a year** · works out at £2.92 a month
> ( ) **£4.99 a month**
>
> **Today:** Premium opens. You pay nothing.
> **2 January 2027:** We email you a reminder.
> **5 January 2027:** £34.99 is taken, then £34.99 every year until you cancel.
>
> Cancel in Settings → Premium → Cancel. If you cancel before 5 January, you pay nothing.
>
> [ Start 14-day free trial ]
> [ Continue with Free ]
>
> *Terms · Privacy · Restore Premium*

- Dates, prices and wording follow the plan chosen. Monthly starts selected, as in the app now. The example shows yearly chosen.
- The exact billed price is the largest price on the screen.
- There is no countdown, no discount that "expires", no testimonial and no second "are you sure?" screen.
- Someone who already has Premium skips this step.

| Step 2 answer | Line on the offer |
|---|---|
| One or more topics | Spend longer on the subjects you care about, and keep what you learn. |
| A bit of everything, or blank | Work through the whole path at your own pace. |

### Finish

Every route ends on Today with the first proverb ready. Skipping, choosing Free and starting the trial all arrive in the same place.

---

## 5. What each answer changes

| Step | Changes now | New work |
|---|---|---|
| 1 Why | Order of topics in step 2 | Outcome line in step 8 |
| 2 Where | Daily proverb two days in three, "Chosen for…" label, Explore suggestions | The situation in step 3, the journey in step 8, the offer line |
| 3 Try one | Nothing is saved | None. It is a taste, not a question. |
| 4 Proverbs | Starting lesson difficulty (1, 2 or 3) | "Not sure" option, saved as blank (starts at 2) |
| 5 Time | Reflection length, daily goal | "It varies" option, saved as standard |
| 6 When | Nothing today | Time filled in on the reminder offer (08:00, 12:30 or 20:00) |
| 7 Name | Greeting, Profile title | None |

**Flagged:**

- **Step 1 is the weakest question.** Its answer mostly shapes copy and topic order. I keep it because it opens the conversation, makes step 2 easier and drives the outcome line. If testing shows it adds little, cut it first.
- **Step 6 only helps if reminders are used.** Web reminders are limited, so the calendar reminder is the reliable route. I keep it because planning a time was one of the few things that raised return visits in a test.

**Left out on purpose:** age, denomination, "how did you hear about us?", tracking permission, email and notification permission. Nothing in Wize would use the first three. Beliefs are also [specially protected personal data](https://www.legislation.gov.uk/eur/2016/679/article/9).

---

## 6. Events

**Wize has no analytics, and its privacy text says so. I will not add any without your approval.**

What I recommend building now is an event log **on the device only**. Nothing is sent. You can read it on your own phone or in a user test. If you later choose an analytics service, the same events can feed it.

| Event | Properties | Tells us |
|---|---|---|
| `onboarding_started` | version | Starting number |
| `onboarding_step_viewed` | step, version | Drop-off per screen |
| `onboarding_step_done` | step, answered / neutral / blank, seconds | Which questions earn their place |
| `onboarding_back` | step | Confusing steps |
| `onboarding_resumed` | step | Whether saved progress matters |
| `onboarding_skipped` | step | Where patience ends |
| `onboarding_completed` | version, seconds | Completion |
| `offer_viewed` | version, form | Offer reach |
| `offer_choice` | trial / free, plan | Trial starts |
| `trial_ended` | cancelled / expired / converted | Trial quality |
| `session_completed` | days since start | First session, then days 1, 7 and 30 |

**Never recorded:** the answers themselves, the name, journal text or topics. "Answered" is enough to improve the flow. Topics can hint at someone's beliefs.

**Main measures, in order:**

1. First daily session finished on day 0.
2. Practising again in days 2 to 7.
3. Onboarding completion, and drop-off by step.
4. Trial starts per person who *started* onboarding, not only per person who saw the offer.
5. Trials that turn into paid plans, once billing exists.

---

## 7. Risks

| Risk | What reduces it |
|---|---|
| Opening onboarding automatically adds steps before the first proverb. | A real proverb at step 3, and "Skip setup" on every step. |
| The trial reads as real while billing is a demo. | Form A says plainly that nothing can be charged. Form B stays off. |
| A paid trial starts before the UK rules are met. | Form B needs email reminders, cooling-off notices, online cancellation, terms and a privacy policy first. |
| Preview users lose Premium after 14 days, where the demo has no end today. | Existing demo users keep what they have. Nothing is deleted when Premium ends. |
| Someone clears their browser and starts another trial. | Accept it for the preview. A payment provider must enforce it later. |
| Outcome copy promises too much. | Lines describe activity, not personal change. |
| A faith topic feels imposed, or missing. | It is one of 12 topics and never assumed. The audience decision can adjust the copy. |

---

## 8. Test plan

### First: watch 5 to 8 people use it

Wize has no measured traffic, so an A/B test cannot start yet. Watching people is the right first test. Ask each person to think aloud, then check:

- Can they say what Wize does after step 3?
- Do they find "Skip setup" and "Continue with Free" without help?
- Can they say what the trial costs, when it ends and how to stop it?
- Does it feel short, right or long? Does it feel considered? This tests your quality idea directly.

### Then: A/B tests, when there is traffic and approved analytics

**Test 1: short or full**

- **Full:** Welcome plus 9 steps, as above.
- **Short:** Welcome, Where, Try one, Offer. The other questions come later, in the app.
- **Decide on:** practising again in days 2 to 7. Also watch completion, trial starts per person who started, and "Skip setup" use.
- **My prediction:** Short wins completion. Full wins trials per offer viewed. The habit measure shows little difference.

**Test 2: offer timing.** End of onboarding, or after the first finished session.

**Test 3: trial length.** 7 days or 14 days. Judge it on paying customers, not trial starts.

Do not test a hidden Free button or a locked exit.

### People needed

Standard calculation: 80% power, 5% significance, two-sided, 50/50 split.

| Measure | Change to detect | People per version |
|---|---|---|
| Completion | 70% to 80% | about 290 |
| Trial starts | 5% to 10% | about 430 |
| Week-one return | 20% to 25% | about 1,090 |
| Trial starts | 5% to 7% | about 2,200 |
| Trial starts, Everlove-sized change | 3.8% to 3.1% | about 10,800 |

The starting rates are examples, not Wize data. If Wize gets 50 new visitors a week, the week-one test would take about 10 months. Set the sample size first, and do not stop early because a result looks good.

---

## 9. Decisions needed

1. **Flow:** approve the Welcome and 9 steps, with "Skip setup" on every step?
2. **Trial now:** show Form A, the honest preview? The alternative is no offer until billing is real.
3. **Trial length:** 14 days? Rivals mostly use 7. I prefer 14 because Premium review only becomes useful once there are proverbs to review, and longer trials convert better in the benchmarks. That is a judgement, not a tested result.
4. **Measuring:** the on-device log only for now?
5. **Name:** keep "Free", or rename it "Basic"? I would keep "Free". It is clearer and already used throughout the app.

**If approved,** I will build it on one branch in this order: saved progress and flow logic, the screens, the 14-day preview trial, then tests of every branch, accessibility checks and phone and desktop screenshots.
