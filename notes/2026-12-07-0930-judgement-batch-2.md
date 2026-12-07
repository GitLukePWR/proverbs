# 2026-12-07 09:30 — "Where it needs judgement": batch 2 (16 studies due next)

## Change

Writes "Where it needs judgement" notes for the 16 studies that reach the daily rotation next without one (default rotation, 14 Dec 2026 – 9 Jan 2027). Content only: `src/content/studies.ts` gains a `judgement` field on each, and `src/content/judgement.test.ts` raises its floor from 19 to 35 notes. No UI or logic change; the field and its rendering shipped in PR #17.

## Research

## Ideas

## Rejected

## Concerns

## Proposed vision.md updates

## Progress

Status: in progress
Resumed: 0

- [x] Baseline tests: typecheck pass, 260 tests pass, build pass
- [x] Change made (16 notes, 229–267 characters each)
- [x] Tests added (floor raised 19 → 35; each note gets the 3 existing per-note guards)
- [x] Tests pass: typecheck pass, 308 tests pass, build pass
- [ ] Review done
- [ ] PR opened
