# UX-002 to UX-010: shared styles

- **Change:** curly quotes as text leaves the content library (stored writing is never altered); one pinned action bar on phones for Check and Next; only the 11 named text sizes and three icon sizes; one card padding, gap and section space; one styled Select; sage, not clay, for new outfits; 44px targets; drawn empty states.
- **Guards:** `styleRules.test.ts`, `curlyText.test.ts`, `text-scaling.spec.ts` (which now sees the pinned bar).
- **Fixed in review:** Next ran off the screen with very large text; the second tap of a double tap could skip the level step; journeys still had straight quotes; one full sentence was set at 12px.
