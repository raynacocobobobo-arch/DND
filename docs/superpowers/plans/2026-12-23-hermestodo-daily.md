# HermesTodo Daily Execution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add daily execution, calendar, search, dependencies, time records and reusable checklists to the live-version source.
**Architecture:** Existing React query and task APIs; shared pure day projection, optional execution JSON persisted by SQLite, preview and Supabase bridge.
**Tech Stack:** React, TypeScript, Vite, Vitest, Express, SQLite, Supabase REST.
**Spec:** docs/superpowers/specs/2026-12-23-hermestodo-daily-design.md

## Global Constraints
- Existing scene homepage, task IDs, cloud ownership and artwork remain intact.
- All dates Asia/Shanghai; no collection inbox, postponement, XP or theme replacement.
- Cloud migration additive only; production deployment not automatic from this branch.

## Review Focus
- Midnight and overdue completion: use actual completion day and do not count historic totals today.
- Repeating task checkins: historical and future dates use the schedule and checkins, not current checkbox.
- Nested tasks: leaf totals, inherited dates and global search include children.
- Missing prerequisites/deleted tasks: advisory warning, never silently allow data loss.
- Duplicate submissions or partial copy: disable writes while pending and retain visible failure.

### Task 1: Day projection and persistence
- [x] Add tests for leaf totals, Shanghai boundary, recurring history, search and work log validation; run to observe failure.
- [x] Add shared execution schema, day projection helper and checkins on task records.
- [x] Persist execution on server, preview and cloud bridge; prepare additive cloud SQL.
- [x] Verify domain, server API and bridge tests.

### Task 2: Daily and calendar pages
- [x] Add interaction tests for route navigation, searching child tasks, switching day and selected-date records.
- [x] Build /today and /calendar with date controls, daily totals, month grid and real task detail actions.
- [x] Extend existing navigation to five destinations and mobile-safe spacing.
- [x] Verify tests and TypeScript.

### Task 3: Task tools and reuse
- [x] Add tests for minute logging, dependencies, unchecked cloning and partial failure recovery.
- [x] Add task detail dependency/time controls, child editing and checklist-copy action.
- [x] Reuse existing artwork and styles; verify form and interaction tests.

### Task 4: Verification and review
- [x] Run complete test suite, typecheck and production/static builds.
- [ ] Inspect mobile/desktop local render: blocked by local Vite network-interface failure and remote browser connection refusal; physical-phone verification remains a release check.
- [x] Review full diff and commit on feature/hermestodo-daily-calendar-20261223.
- [ ] Push isolated review branch and open PR if supported; report migration and publishing status accurately.

## Verification result
150/150 tests passed across 30 files (`npm test -- --maxWorkers=2`); TypeScript passed; production and Pages builds passed. A month of 10 year-old daily tasks projects in 18ms locally. Builds report a non-fatal >500kB bundle warning (main static bundle ~160kB gzip). Browser visual verification and production cloud migration/publication are pending.
