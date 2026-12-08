# App UI ↔ design artifacts

Status: living document (synced with the React prototype in `src/`).

This maps **implemented routes and patterns** to **module UI previews** (`M*/ui-preview/`) and **feature specs** (`features/**/feature.md`). API contracts in feature files stay the source of truth for backend integration; this file describes what the prototype actually renders today.

## Shell (all office routes)

| App | Design reference |
|-----|-------------------|
| Icon rail · block sub-nav · breadcrumb topbar · mobile tab bar | `C-main-layout/main-layout.md`, `B-design-system/design-system.md` (App chrome) |
| Home inbox `/dashboard` | `main-layout.html` — “Cần xử lý” pattern |
| Rail blocks without released screens show “Sắp có” (`navBlocks.soon`) | Same as design; **Hôm nay** block has no dedicated shortcut beyond dashboard |

## M01 — Auth & RBAC

| App route | Implemented | UI preview | Notes |
|-----------|-------------|------------|--------|
| `/login` | Yes | `M01-auth-rbac/ui-preview/auth/sign-in.html` | Locale switcher on login |
| `/users` | Yes (`system-users` CRUD table) | `auth/users.html` | Static RBAC via `can()`; one `role` per account |
| Permission admin (catalog, roles, assignments) | **No** | `permission/*.html` | Spec remains; implement later |

## M02 — Organization

| App route | Implemented | UI preview | Notes |
|-----------|-------------|------------|--------|
| `/catalog` (tabs) | Yes | `M02-organization/ui-preview/catalog.html` (+ per-feature HTML) | **Single page** with 4 tabs: Cơ cấu · Cấp bậc · Chức danh · Ca làm việc (`catalog-page.tsx`) |
| Tab **Cơ cấu** | Tree + CRUD dialogs | `org-units/org-unit-tree.html`, forms | Tree filters grades/positions lists by selected unit |
| Tab **Cấp bậc** | `job-grades` CRUD | `positions/job-grades.html` | |
| Tab **Chức danh** | `positions` CRUD | `positions/positions-list.html` | |
| Tab **Ca** | `shifts` CRUD | `catalog.html` (tab Ca) · dialog CRUD in app | Mock data only |

## M04 — Employee profile

| App route | Implemented | UI preview | Notes |
|-----------|-------------|------------|--------|
| `/hr` | Yes | `employee-profile/employees-list.html` | List stays on route; **no** full-page create/detail |
| Create / edit | `EmployeeFormDialog` on `/hr` | `employee-form.html` | **One scrollable dialog**, six field groups (identity → documents); single **Lưu** (not step Next/Back) |
| View detail | `EmployeeDetailDialog` on `/hr` | `employee-detail.html` | Fixed-size dialog, six **tabs**, no per-tab edit in prototype (footer **Sửa hồ sơ** opens edit dialog) |
| Row actions | Menu ⋮ (`alwaysRowMenu`) | `employees-list.html` | Extra action: Sửa hồ sơ; click row opens detail |
| `/hr/new`, `/hr/:id`, `/hr/:id/edit` | Redirect/state → `/hr` + dialog | — | Legacy URLs only |

## List / CRUD conventions (prototype)

- Toolbar primary: **Thêm** when `employees.manage` / equivalent.
- Table actions: **≥2 actions → ⋮ menu**; view opens record (dialog or drawer), edit in menu.
- Forms in **`AppDialog` + `DialogFormShell`** (`ds-dialog--wide` in previews).

When the app changes a pattern above, update this file, the module `feature.md` UI paragraph (if any), and the matching `ui-preview` frame in the same change.

## Sync rules (strict)

| Layer | Implemented routes (`src/`) | Not in app yet |
|-------|------------------------------|----------------|
| **UI preview** | Must match rendered React UI (components, copy via `messages.ts` vi, CrudDataTable, dialogs, tabs). | Must match `features/**/feature.md` + design system; mark with alert **Chưa có trong app prototype**. |
| **feature.md `UI` paragraph** | Describe prototype behaviour. | Describe planned API/UI; note static RBAC shortcut if any. |
| **module_overview.md** | List shipped routes and patterns. | Defer permission admin, attendance, etc. |

## Changelog

- **2026-12-08** — Full pass: `employees-list`, `users`, `sign-in`, `catalog.html`, permission hub banner; snippets `B-design-system/snippets/ds-crud-components.css`.
