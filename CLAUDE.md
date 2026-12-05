# CLAUDE.md

## Start of every development session

1. Read `vision.md`. It holds the product vision, the current roadmap and the next recommended task (§12).
2. Follow its workflow (§13) and guardrails (§14): inspect the repo, pick the highest-value task, work on a feature branch, validate, update `vision.md` Part B, report.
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
- Prioritise usability, features and content that will carry to the iOS app (`vision.md` §2.1, §5.1). Web-only infrastructure is not roadmap work unless it fixes a real problem.
- Layers: `domain/` and `content/` stay free of React and browser APIs; browser APIs go in `platform/`; persistence goes through the stores; only `app/services.ts` knows about localStorage.
- Never rename or reuse study or scenario IDs. Append new studies to the end of `STUDIES`.
- Never put journal text in URLs, share text or logs.
- Architecture details: `README.md`. Latest usability audit: `docs/UX-AUDIT.md`.
