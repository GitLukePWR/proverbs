# Progression: slower levels, more achievements, more to unlock

- **Asked for by the owner:** more achievements, slower levelling and more character rewards. Audit and design: `docs/PROGRESSION-PROPOSAL.md`.
- **Change:** one config file (`domain/progression.ts`) for XP, levels, achievements and unlock rules. 43 achievements (was 11), 48 items (was 8), a reward at every level to 40.
- **Existing users:** a stored head start keeps each person's level and their place in it. XP is untouched. Achievements already reached are granted once, in one message. Outfits stay unlocked. Backups now carry achievement dates.
- **Guards:** `progression.test.ts` (level boundaries, every old boundary carried over, merges in any mix of old and new, original ids and rules held still), `e2e/progression.spec.ts` (a level 12 user from the version before).
- **Fixed in review:** a tab left open on the old version could erase new achievements and the look being worn (tested against the real old code); a locked item showed days from a run that had ended; achievements granted late showed today as the day they were reached; journals from before XP existed got no head start.
- **Not measured:** the days per level come from a simulation, because Wize has no usage data.
