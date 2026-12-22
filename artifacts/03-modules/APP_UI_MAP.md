# App UI ↔ design artifacts

Status: living document (synced with the React prototype in `src/`).

This maps **implemented routes and patterns** to **module UI previews** (`M*/ui-preview/`) and **feature specs** (`features/**/feature.md`). API contracts in feature files stay the source of truth for backend integration; this file describes what the prototype actually renders today.

## Shell (all office routes)

| App | Design reference |
|-----|-------------------|
| Icon rail · block sub-nav · breadcrumb topbar · mobile tab bar | `C-main-layout/main-layout.md`, `B-design-system/design-system.md` (App chrome) |
| Home inbox `/dashboard` | `main-layout.html` — “Cần xử lý” pattern (`TodayInbox`, mock `dashboard` API) |
| Rail blocks | `navBlocks` in `src/lib/auth/navigation.ts` — unreleased blocks show **Sắp có** (`soon: true` on block or nav item) |
| Sub-nav | Released items only (`groupOfficeNav` skips `soon`); attendance/leave/career/performance/payroll listed but **soon** until product release |
| Mobile office | `MobileShell` + `mobile-tabbar.tsx` (4 tabs); employee self-service at `/mobile/clock`, `/mobile/leave` |

## M01 — Auth & RBAC

| App route | Implemented | UI preview | Notes |
|-----------|-------------|------------|--------|
| `/login` | Yes | `M01-auth-rbac/ui-preview/auth/sign-in.html` | Locale switcher on login |
| `/users` | Yes (`system-users` CRUD table) | `auth/users.html` | Static RBAC via `can()`; one `role` per account |
| Permission admin (catalog, roles, assignments) | **No** | `permission/*.html` | Spec remains; implement later |

## M02 — Organization

| App route | Implemented | UI preview | Notes |
|-----------|-------------|------------|--------|
| `/catalog` (tabs) | Yes | `M02-organization/ui-preview/catalog.html` (+ per-feature HTML) | **Single page** with **7 tabs** (`catalog-page.tsx`): Cơ cấu · Cấp bậc · Danh mục chức danh · Định biên · Loại HĐ · Trình độ · Ca |
| `/org` | Redirect → `/catalog` | — | Legacy alias |
| Tab **Cơ cấu** | Tree + CRUD dialogs | `org-units/org-unit-tree.html`, forms | Tree filters grades/positions lists by selected unit |
| Tab **Cấp bậc** | `job-grades` CRUD | `positions/job-grades.html` | `JobGrade` — `src/lib/hr/types.ts` |
| Tab **Danh mục chức danh** | `job-titles` CRUD | — (preview hub only) | Titles under a grade; not org-scoped |
| Tab **Định biên** | `positions` CRUD | `positions/positions-list.html` | Headcount per org unit; `jobGradeId` → `grade` sync on save |
| Tab **Loại HĐ** | `contract-types` CRUD | — | `type`: `probation` \| `official` |
| Tab **Trình độ** | `education-levels` CRUD | — | Used for future diploma docs (`diploma` on `employee-documents`) |
| Tab **Ca** | `shifts` CRUD | `catalog.html` (tab Ca) | Mock data only |

Mock collections and field lists: [`PROTOTYPE_SCHEMA.md`](PROTOTYPE_SCHEMA.md).

## M04 — Employee profile

No `M04-employee/ui-preview/` — UI lives in `src/` (`hr-page.tsx`, `employee-form-dialog.tsx`, `employee-detail-dialog.tsx`).

| App route | Implemented | UI preview | Notes |
|-----------|-------------|------------|--------|
| `/hr` | Yes | — | List on route; create/edit/detail via **dialogs** on same page |
| Create / edit | `EmployeeFormDialog` on `/hr` | — | Dialog wizard 5 tabs; **Tiếp** / **Quay lại** + **Lưu** |
| View detail | `EmployeeDetailDialog` on `/hr` | — | Fixed-size dialog, eight **tabs**; **Sửa hồ sơ** opens edit dialog |
| Row actions | Menu ⋮ (`alwaysRowMenu`) | — | Extra action: Sửa hồ sơ; click row opens detail |
| `/hr/new`, `/hr/:id`, `/hr/:id/edit` | Redirect/state → `/hr` + dialog | — | Legacy URLs (`HrEmployeeFormPage` / `HrEmployeeDetailPage`) |

## M05 / M06 — Time & payroll (prototype only)

No `M05-*` / `M06-*` module design folders yet. Screens below are **scaffold** in `src/pages/`; nav marks them **Sắp có** except where noted.

| App route | Implemented | UI preview | Notes |
|-----------|-------------|------------|--------|
| `/attendance` | Yes (CRUD `punches` + import dialog) | — | `attendance.manage`; sub-nav **soon** |
| `/leave` | Yes (tabs: workdays, balances, leave-requests) | — | Mock `workdays`, `leave-balances`, `leave-requests` |
| `/career` | Yes (assignment cards by employee) | — | Mock `assignments`; feature spec hoãn on M04 |
| `/performance` | Yes (reviews list) | — | Mock `reviews` |
| `/payroll` | **No** route | — | Nav item **soon** only |
| `/mobile/clock` | Yes | — | Mobile shell; `attendance.self` |
| `/mobile/leave` | Yes | — | Mobile shell; `leave.request` |

## M13 — Dashboard / inbox

| App route | Implemented | UI preview | Notes |
|-----------|-------------|------------|--------|
| `/dashboard` | Yes (today inbox + preview panel) | `main-layout.html` inbox region | Not full reporting module; mock approvals/anomalies |

## List / CRUD conventions (prototype)

- Toolbar primary: **Thêm** when `*.manage` permission exists.
- Table actions: **≥2 actions → ⋮ menu**; view opens record (dialog), edit in menu.
- Forms in **`AppDialog` + `DialogFormShell`** (`ds-dialog--wide` in previews).
- Faceted columns / global search on `CrudDataTable` where used (`employees`, `users`, org catalog).

When the app changes a pattern above, update this file, the module `feature.md` UI paragraph (if any), and the matching `ui-preview` frame in the same change.

## Sync rules (strict)

| Layer | Implemented routes (`src/`) | Not in app yet |
|-------|------------------------------|----------------|
| **UI preview** | Must match rendered React UI (components, copy via `messages.ts` vi, CrudDataTable, dialogs, tabs). | Must match `features/**/feature.md` + design system; mark with alert **Chưa có trong app prototype**. |
| **feature.md `UI` paragraph** | Describe prototype behaviour. | Describe planned API/UI; note static RBAC shortcut if any. |
| **module_overview.md** | List shipped routes and patterns. | Defer permission admin, full M05/M06, production modules, etc. |

## Changelog

- **2026-12-22** — Removed `M04-employee/ui-preview/`; M04 UI source of truth is React prototype in `src/`.
- **2026-12-18** — Catalog **7 tabs** (`job-titles`, `contract-types`, `education-levels`); add [`PROTOTYPE_SCHEMA.md`](PROTOTYPE_SCHEMA.md) for mock DB ↔ `src` types.
- **2026-12-18** — Sync with router: M05/M06 scaffold routes (`/attendance`, `/leave`, `/career`, `/performance`, mobile); nav `soon` flags; dashboard inbox; drop stale “no dedicated preview” notes where app gained catalog tab Ca.
- **2026-12-08** — Full pass: `employees-list`, `users`, `sign-in`, `catalog.html`, permission hub banner; snippets `B-design-system/snippets/ds-crud-components.css`.