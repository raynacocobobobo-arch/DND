# Daily execution update — 2026-12-23

Source branch: `feature/hermestodo-daily-calendar-20261223`, based on the live-source branch `feature/hermestodo-dashboard-subtasks-20261025`.

## Behavior
- `/` keeps the existing scene homepage. `/today` adds today/tomorrow, daily leaf-task progress, global search including children and notes. `/calendar` shows scheduled/actual completion dates and actual time.
- The existing date field selects execution dates. Children inherit the parent date/schedule if not configured separately. All dates are Asia/Shanghai.
- New five-entry navigation reuses existing artwork. No scene preparation cards, replacement theme, badges, XP, collection inbox or postpone controls.
- Task details include manual actual-minute records per date, prerequisite warnings and unchecked checklist copying. Dependencies are advisory; cycles are excluded in the picker. Copies retain external prerequisite links and remap internal links, reset dates, repeat settings and work logs, and preserve the source.
- Recurring rows are read-only before the selected occurrence is active or when the cached cycle is stale. Tab resume, midnight and schedule-boundary polling refresh the task snapshot.
- Calendar arithmetic directly projects the target date. It does not replay every day since task creation. Historical completion uses actual completion time.

## Release sequence
1. Back up the existing Supabase tables using the project's backup process.
2. Review and apply the additive SQL in `deploy/sql/daily-execution.sql` to the already configured project. It adds only a JSONB column to the owner-scoped `hermes_tasks` table; no RLS policy or existing task value is changed.
3. Merge the review branch into `feature/hermestodo-dashboard-subtasks-20261025`. Its existing workflow builds the public Pages version and publishes the assets to `gh-pages`.
4. Check `/DND/hermestodo/#/today` and `#/calendar` on the actual phone and desktop. Verify pre-existing scene tasks remain, recurring checkins are unchanged, and manual time records survive reload on both devices.
5. The SQLite server applies additive migration 3 at startup if this branch is deployed there; the public URL currently uses the Supabase bridge.

## Validation and limits
Unit/integration tests cover date boundaries, current-cycle protection, delayed checkins, recurring calendar performance, child search, time logging, copy dependency remapping and partial-copy cleanup. Production and static builds are required.
The native browser could not connect to the local preview in this execution environment. Source-based mobile CSS checks and DOM interactions do not replace a physical-phone visual check. No production migration, task edit or Pages publication is performed merely by pushing this isolated review branch.
Work-log edits use the existing online task update API; offline queueing and multi-device merge resolution remain outside this release. A scene/category-wide reusable template library is not added; reuse applies to a task/project and its child checklist.

Verified locally: 150 tests across 30 files, `npm run typecheck`, full-stack production build and GitHub Pages build all pass. The static main bundle is approximately 160kB gzip; Vite emits its non-fatal >500kB uncompressed chunk advisory. The ten year-old recurring-task month projection benchmark completes in 18ms locally after the calendar fix.
