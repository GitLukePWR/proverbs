# Handoff: open review findings on ux/shared-styles

From the 21 December 23:07 run, which hit its usage limit and has stopped. The correctness reviewer reported these on c35de94. None was fixed on the branch at 096fb84. The craft reviewer never ran. Delete this file once they are handled.

1. **Next runs off the screen with large text (should-fix).** Browser text at 32px, onboarding step 2: Next ends at 394px on a 375px or 320px screen, and a fixed bar cannot be scrolled to. Let the pinned row in `ActionBar.tsx` wrap, or cap its padding and gap like `--space-card`.
2. **A double tap can skip the level step (should-fix).** Next on onboarding step 3 ignores a second tap, but the buttons it reveals in `PlacementCheck.tsx` do not. At 360x640 the second tap hits "Skip and begin"; at 375x667 it hits Back. Guard those buttons too, and test step 3 to step 4.
3. **Straight quotes on one journey (should-fix).** `src/content/journeys.ts:61` (jr-money) shows "enough" with straight quotes, because journeys skip `curlyContent`. Convert them and add journeys to `curlyText.test.ts`.
4. **The large-text test no longer sees the pinned bar (should-fix).** The bar now sits in `<body>`, outside the selector in `e2e/text-scaling.spec.ts`. Add `[data-action-bar] *` and `[data-tone] *`, check the bar's buttons are inside the screen width, and add onboarding step 2.
