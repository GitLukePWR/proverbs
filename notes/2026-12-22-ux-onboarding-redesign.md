# Onboarding redesign: how it was built

- **Problem:** setup was a card on Today and a four-step form. It asked for a level and an XP goal before showing anything, lost its place when closed, and never mentioned Premium.
- **Change:** a welcome and nine one-question steps (`docs/ONBOARDING-PROPOSAL.md` §4). The proposal's five recommendations were approved as written.
- **Choices made while building:**
  - On the offer, the trial's terms come before the benefits, so its end date is in view beside the buttons on a small phone.
  - With storage blocked there is no offer: a trial that vanished with the tab would break its promise.
  - Only the plain address of Today starts setup. An address with a step in it (`/?step=reflect`) is a day under way.
  - Leaving setup takes its history entries away, so Back from Today never lands in it.
  - Running it again keeps a reminder already on, a daily goal chosen by hand, and anything not changed.
  - Running it again, the way out reads “Save and close”, because leaving keeps what was answered.
- **Independent review:** 12 findings, all fixed. The main ones: Back or Skip while the trial was starting could leave setup twice; the log gave away one topic (Trust in God, the only one with no situation); a half-finished second run could put old choices back over newer settings.
- **Rejected:** dates as countdowns, a second "are you sure?", and logging which option was picked.
- **Tests:** `Onboarding.test.tsx` (every step, branch, skip and resume), `OfferStep.test.tsx` (the paid form), `useTrialEnd.test.tsx`, `onboarding.test.ts`, `onboardingStore.test.ts`, `provider.test.ts`, `e2e/onboarding.spec.ts`, `e2e/first-day.spec.ts`.
