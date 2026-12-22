# UX-047 to UX-049: onboarding ends well

- **Problem:** the day's proverb changed after onboarding with no reason given, Wize never asked for a name, and setup dropped straight into Today.
- **Change:**
  - "Chosen for Speech" under the reference, today only, when the focus areas really chose the proverb (`selectPersonalDaily` returns `fromFocus`; `chosenForTopic` names the area). A library day that happens to match says nothing, and neither does a proverb kept from before the areas changed.
  - An optional name (`domain/name.ts`, `NameField`), first in onboarding and in Settings › Your name. It joins a hello ("Good morning, Ruth"), never a line about progress, and titles Profile. Stored in preferences without a version bump; a backup made before it keeps this device's name.
  - "You're all set, Ruth. Here's today's proverb." on the greeting line after onboarding. It is the heading's description too, so a screen reader hears it. The navigation state carries the date, so a tab restored the next day greets as usual.
- **Rejected:** a separate arrival screen (it would put a tap between setup and the proverb).
- **Tests:** `name.test.ts`, `greeting.test.ts`, `library.test.ts`, `backup.test.ts`, `Onboarding.test.tsx`, `TodayScreen.test.tsx`, `ProfileScreen.test.tsx`, `e2e/onboarding.spec.ts`.
