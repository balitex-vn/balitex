# Prototype data model (mock in-memory)

Living document aligned with `src/lib/mock/crud.ts`, `src/lib/mock/seed.ts`, `src/lib/hr/types.ts`, and `src/lib/org/types.ts`.

Module feature files under `M*/features/**/feature.md` often describe **PostgreSQL target** tables (`snake_case`, `uuid`). This file is the **source of truth for what the React prototype stores and exposes** today via the mock REST API (`/api/{collection}`).

**UI map:** [`APP_UI_MAP.md`](APP_UI_MAP.md). **Target architecture ER (rút gọn):** [`technical_overview.md` §6.6](../02-technical-overview/technical_overview.md#s66-data-model).

## CRUD collections

Registered in `crudCollections` (`src/lib/mock/crud.ts`). Count: **16**.

| API path | `MockDatabase` key | Primary owner (module) | App surface |
|----------|-------------------|------------------------|-------------|
| `employees` | `employees` | M04 | `/hr` |
| `employee-documents` | `employeeDocuments` | M04 | HR form tab Tài liệu |
| `job-grades` | `jobGrades` | M02 | `/catalog` tab Cấp bậc |
| `job-titles` | `jobTitles` | M02 | `/catalog` tab Danh mục chức danh |
| `contract-types` | `contractTypes` | M02 | `/catalog` tab Loại HĐ |
| `education-levels` | `educationLevels` | M02 | `/catalog` tab Trình độ |
| `org-units` | `orgUnits` | M02 | `/catalog` tab Cơ cấu |
| `positions` | `positions` | M02 | `/catalog` tab Định biên (headcount) |
| `shifts` | `shifts` | M02 | `/catalog` tab Ca |
| `system-users` | `systemUsers` | M01 | `/users` |
| `punches` | `punches` | M05 (scaffold) | `/attendance` |
| `workdays` | `workdays` | M05/M06 (scaffold) | `/leave` tab ngày công |
| `leave-requests` | `leaveRequests` | M06 (scaffold) | `/leave` |
| `leave-balances` | `leaveBalances` | M06 (scaffold) | `/leave` |
| `assignments` | `assignments` | M04 hoãn / career scaffold | `/career` |
| `reviews` | `reviews` | performance scaffold | `/performance` |

Non-CRUD mock routes: `GET /api/health`, `GET /api/dashboard` (aggregate inbox).

## Org unit (`org-units`)

Type: `OrgUnit` in `src/lib/org/types.ts`.

| Field | Type | Notes |
|-------|------|--------|
| `id`, `code`, `name` | string | |
| `parentId`, `parentName` | string | Root group: empty parent |
| `type` | enum | `group`, `company`, `division`, `factory`, `department`, `team` |
| `segment` | enum? | `office`, `production_direct`, `production_support` (inferred on save if missing) |
| `sortOrder` | number? | |
| `active` | boolean | |
| `managerEmployeeId`, `managerName` | string? | Linked from `employees` on save |

Integrity rules: `src/lib/org/tree.ts` + `finalizeOrgUnit` in `crud.ts` (single company root, no cycles, team has no children, block delete if children/employees/positions remain).

## HR catalogs (M02 tabs)

| Entity | Key fields | Types in |
|--------|------------|----------|
| `JobGrade` | `code`, `name`, `description`, `rankOrder`, `active` | `hr/types.ts` |
| `JobTitle` | `jobGradeId`, `name`, `description`, `active` | `hr/types.ts` |
| `ContractType` | `code`, `name`, `type` (`probation` \| `official`), `active` | `hr/types.ts` |
| `EducationLevel` | `code`, `name`, `rankOrder`, `active` | `hr/types.ts` |
| `Position` | `code`, `name`, `orgUnitId`, `department`, `grade`, `jobGradeId`, `headcountQuota?`, `active` | `seed.ts` |
| `Shift` | `code`, `name`, `startTime`, `endTime`, `active` | `seed.ts` |

`positions.grade` is kept in sync from `jobGradeId` on write (`syncPositionGradeFromJobGrade`).

## Employee (`employees`)

Full shape: `Employee` in `src/lib/hr/types.ts`. JSON **camelCase**; ids are strings in the prototype (not uuid enforcement).

**Form UI** (`/hr`): wizard tabs `profile` | `placement` | `employment` | `payroll` | `attachments` (profile tab folds identity + contact). Field layout: `src/lib/ui/record-form-fields.ts` + `employee-form-dialog.tsx`.

| Group | Prototype fields (representative) |
|-------|-----------------------------------|
| Identity | `code`, `name`, `preferredName`, `gender`, `birthDate`, `birthPlace`, `nationality`, `ethnicity`, `nationalId`, `nationalIdIssuedOn`, `nationalIdIssuedAt`, `avatarFileName`, `avatarDataUrl` |
| Contact | `phone`, `workEmail`, `personalEmail`, `permanentAddress`, `address`, `emergencyContact` |
| Placement | `orgUnitId`, `department` (denormalized unit name), `positionId`, `position` (label), `jobTitleId`, `managementTitle`, `jobGradeId`, `workLocation`, `managerEmployeeId`, `dottedManagerEmployeeId` |
| Employment | `employmentType` (`fullTime` \| `partTime`), `status` (`active` \| `probation` \| `resigned`), `hireDate`, `probationEndDate`, `officialDate`, `lastWorkingDate`, `terminationReason`, `isActive` |
| Compensation | `salaryType` (`daily` \| `pieceProduct` \| `piecePerformance` \| `hybrid`), `baseSalaryGross`, `socialInsuranceSalary`, allowances, `socialInsuranceMode` (`full` \| `partial`), `bankAccountNo`, `bankName`, `bankBranch`, `bankAccount` (legacy display), `personalTaxCode`, `socialInsuranceNumber`, `hospitalRegCode` |
| Time / leave (on row for demo) | `timekeeperId`, `shiftId`, `shiftName`, `annualLeaveQuota`, `carryOverLeave` — **still on `employees` in prototype**; target production may move to M05/M06 only |

**Target PostgreSQL mapping** (when backend exists): see `M04-employee/features/employee-profile/feature.md` §4 (`full_name` → prototype `name`, `org_unit_id` → `orgUnitId`, etc.).

## Employee documents (`employee-documents`)

| Field | Type |
|-------|------|
| `id`, `employeeId` | string |
| `documentType` | `national_id_scan` \| `labor_contract` \| `diploma` \| `other` |
| `title`, `fileName` | string |

Prototype: metadata + `fileName` only; uploads in the browser create rows via `POST /api/employee-documents` (no blob volume). Target spec adds `storage_key`, MIME, byte size, audit columns.

## Denormalization and linking

On create/update, `crud.ts` runs helpers: `linkEmployee`, `linkOrg`, `linkSystemUser`, `syncUnitDenormalizedName`, catalog code normalization via `src/lib/catalog/reference-codes.ts`. Child rows often carry `employeeName`, `department`, `orgUnitId` for table display without joins.

## Changelog

- **2026-12-18** — Initial sync: 16 CRUD collections, org `group`/`factory`, job grades/titles, contract/education catalogs, `employee-documents`, expanded `Employee` fields vs outdated feature §4-only view.