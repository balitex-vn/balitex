# Choice proposal

Open: 0

Does not ask runtime, database, API style, or the auth mechanism. Those are the accepted platform rows.

## Module

| ID | Decision | Recommended | Rejected | Why | Features |
|----|----------|-------------|----------|-----|----------|
| M-org-effective-history | How structural changes are kept for past dates | Current state only in M02: single `org_units` row per unit; PATCH updates in place; soft delete via `is_active`; `created_at` / `updated_at` only; no as-of reads. | Effective-dated versions: each structural change writes `org_unit_versions` with `effective_from`; reads accept optional as-of. | Product scope for M02: master org tree for RBAC and catalogs now; structural replay deferred (node 4.1.2 history out of M02). | org-units, positions |
| M-org-unit-event | How other modules learn that a unit changed | Publish domain event `org_unit.changed` after commit (payload: `org_unit_id`, `change_type`, `occurred_at`; no `effective_from`). | No event in M02: consumers poll or read latest row only. | Technical overview links organization to auth-rbac with org-change event; M01 updates denormalized scope names. | org-units, positions |

## Feature: org-units

| ID | Decision | Recommended | Rejected | Why |
|----|----------|-------------|----------|-----|
| F-org-units-manager | Where the unit manager is stored | Nullable `manager_employee_id` on `org_units` (one active manager per unit). | Separate `unit_manager_assignments` table with its own effective dates and history. | 4.1 node Trưởng đơn vị is one role per unit in this design pass. A second table adds scope without a user request. |

## Feature: positions

| ID | Decision | Recommended | Rejected | Why |
|----|----------|-------------|----------|-----|
| F-positions-grade | Job grade levels | Shared catalog table `job_grades` (code, name, rank order); each position references `job_grade_id`. | Free-text `grade` on each position only, no shared catalog in M02. | 4.1 subgraph Chức danh includes Cấp bậc as a catalog step before positions. |
| F-positions-headcount | Staffing quota (định biên) | Optional integer `headcount_quota` on `positions` (null means no quota tracked in M02). | No quota field in M02; định biên only in HR or payroll later. | 4.1 node Định biên nhân sự theo chức danh is in scope for this feature group. |
