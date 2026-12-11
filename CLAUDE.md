# CLAUDE.md

## Start of every development session

1. Read `vision.md`. It holds the product vision, the two outcomes every run serves (§1.1), the quality standard (§6.1) and a record of what has shipped (§10). There is no roadmap: you choose the highest-impact work each time.
2. Follow its workflow (§13) and guardrails (§14): inspect and use the app, pick the highest-impact opportunity, work on a feature branch, validate, update `vision.md` Part B, report.
3. If the user gives a specific task, do that task. Use `vision.md` for principles and quality, not to override the request.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc -b
npm test           # Vitest unit tests
npm run build      # typecheck + production build into dist/
```

## Conventions

- Web app only. Do not start native iOS work or migrate frameworks unless the owner explicitly says so.
- Every run moves Wize toward the two outcomes in `vision.md` §1.1: a product worth paying for, and a world-class, polished experience (standard in §6.1). Substance over feature count; polish over complexity.
- Prioritise work that carries to the iOS app (`vision.md` §2.1). Web-only infrastructure is not a run's main work unless it fixes a real problem.
- Layers: `domain/` and `content/` stay free of React and browser APIs; browser APIs go in `platform/`; persistence goes through the stores; only `app/services.ts` knows about localStorage.
- Never rename or reuse study or scenario IDs. Append new studies to the end of `STUDIES`, then append an edition to `LIBRARY_EDITIONS` (`src/content/library.ts`) with the new total and a `from` date at least two days after deploy, and add it to `MERGED_EDITIONS` in `editions.test.ts`. Never edit an existing edition.
- Write and revise studies to `docs/CONTENT-STANDARD.md`; `src/content/contentQuality.test.ts` enforces its checkable rules, and its ratchets may only tighten.
- Never put journal text in URLs, share text or logs.
- Architecture details: `README.md`. Latest usability audit: `docs/UX-AUDIT.md`.
