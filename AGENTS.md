# Balitex — agent notes

## Artifacts

Product specs and UI previews live in `artifacts/` in this repository. See `artifacts/README.md`. Paths like `artifacts/03-modules/...` in this file are relative to **this repo root**.

## Stack & dev

- **Stack**: React 19, Vite 7, React Router 7, Tailwind CSS 4, TypeScript.
- **Entry**: `index.html` → `src/main.tsx` → `src/App.tsx` → `src/router.tsx`.
- **Pages**: `src/pages/*` (office + mobile + login).
- **Dev**: `pnpm dev` runs the mock API (`server/dev-api.ts`, port 5001) and Vite (port **5173** by default — set `VITE_PORT`; on macOS avoid 5000, AirPlay returns 403). Path-based proxy (`vite.config.ts` & `api/v1/[...path].ts`) forwards M01/M02/M04 resources (`sessions`, `me`, `system-users`, `org-units`, `job-grades`, `job-titles`, `positions`, `shifts`, `employees`, `contract-types`, `education-levels`, `files`) to `API_PROXY_TARGET` (`balitex-api`); `dashboard` and «Sắp có» resources stay on the mock API.
- **Types**: `src/types/{api,auth,org,employees}.ts` match `balitex-api` contracts; R2 upload helper in `src/lib/files/upload.ts`.
- **Mock data**: `src/lib/mock/*`, handler in `src/lib/mock/http.ts` (kept for `/dashboard` and deferred screens).
- **Do not** add Next.js (`next`, `src/app` App Router, `NEXT_PUBLIC_*`).

## Design system (Concept 1 "Xưởng")

- **Nguồn token (app)**: `src/globals.css` — giấy ấm (`background`/`sunk`/`card`), mực (`foreground`/`primary`), **chàm** (`cham`, `cham-soft`) là màu nhấn duy nhất; font Inter (UI 13px), **Newsreader** (tiêu đề/số lớn, `font-serif`), JetBrains Mono (mã). Radius `0.75rem` (`rounded-sm/md/lg` = 4/8/12px), đổ bóng `shadow-e1/e2/e3`, hỗ trợ `.dark`.
- **Nguồn token (preview)**: `artifacts/03-modules/B-design-system/theme.css` — **cùng tên và giá trị** với `globals.css`; tài liệu: `design-system.md` (có changelog), `catalog.html`, `icon-glyphs.md`; shell + "Cần xử lý": `artifacts/03-modules/C-main-layout/`.
- **Đổi giao diện = đổi cả hai**: sửa `globals.css` → sửa `theme.css` → inline lại vào mọi `catalog.html`, `main-layout.html`, `M*/ui-preview/**/*.html` → cập nhật `design-system.md` + changelog + `theme_synced_hash` trong `artifacts/03-modules/index.yaml`.
- **Không** dùng màu thô của Tailwind (teal/violet/sky…) hay hex trong component; chỉ dùng token. Icon: `lucide-react`, nét 1.75.
- **Layout**: rail 7 khối (`navBlocks` trong `src/lib/auth/navigation.ts`) → sub-nav theo khối → topbar breadcrumb; mobile = header + tab bar 4 mục.

## Domain (13 phân hệ M01–M13)

Nguồn chính: `artifacts/01-business-discovery/business_overview.md`, `artifacts/02-technical-overview/technical_overview.md`, living UI map `artifacts/03-modules/APP_UI_MAP.md`, mock data shape `artifacts/03-modules/PROTOTYPE_SCHEMA.md` (sync với `src/lib/mock/*`, `hr/types.ts`).

| Khối | Mã | Ghi chú prototype |
|------|-----|-------------------|
| Nền tảng | M01–M03 | Login/users (`/login`, `/users`), org catalog (`/catalog`); **M03 workflow chưa có** |
| Con người | M04–M06 | HR dialog CRUD (`/hr`); scaffold `/attendance`, `/leave`, `/career`, `/performance` + mobile clock/leave (**sub-nav Sắp có**); **M06 payroll chưa có route** |
| SX–KD | M07–M10 | Chưa scaffold |
| Tài chính | M11–M12 | Chưa có |
| Lãnh đạo | M13 | Inbox `/dashboard` (mock), chưa báo cáo đầy đủ |

Ưu tiên code giai đoạn 1: **M03** → chốt kỳ **M05** → **M06**, rồi **M07**.

Quy ước repo: enum/route/key tiếng Anh; copy UI qua `useI18n()` (`en` + `vi`). Không thêm test trừ khi user yêu cầu.

## Cursor agents & skills (máy local)

Sau khi cập nhật `cursor-agents`, chạy lại link (Git Bash hoặc PowerShell):

```powershell
& "$env:USERPROFILE\.cursor\cursor-agents\scripts\setup.ps1"
```

- **Agents**: `~/.cursor/agents` → `cursor-agents/agents/` (orchestrator, ba-agent, **solution-decomposition-agent**, writer-agent, …).
- **Skills**: `~/.cursor/skills/*` → `cursor-agents/skills/*` — **5 skill**: `appsec-research-orchestrator`, **`@business-discovery-orchestrator`**, **`@technical-overview-orchestrator`**, **`@module-design-orchestrator`**, `kb-write-topic`.
- Thứ tự thiết kế: **business discovery** → **technical overview** → **module design** (mỗi skill một job; xong bước trước không tự chạy bước sau).
- Business discovery: **`@business-discovery-orchestrator`** (thay tên cũ `brd-discovery-orchestrator`).
- Technical overview: **`@technical-overview-orchestrator`** hoặc `@orchestrator` + `Pipeline: TechnicalOverview` — **P → V → user → W**; SSoT: `artifacts/01-business-discovery/business_overview.md`.
- Module design: **`@module-design-orchestrator`** hoặc `Pipeline: ModuleDesign` — một **Mxx** mỗi job; cần technical overview `completed`; output `artifacts/03-modules/`.
- Reload Cursor (hoặc **Agent chat mới**) nếu `/` hoặc `@` không gợi ý skill mới.

## Business discovery (đã xong job Balitex)

- **Job**: `balitex-garment-erp` — pipeline **R → user → B → V → user → W** (`BusinessDiscoveryJob`).
- **Output**: `artifacts/01-business-discovery/` (file phẳng; `job_id` chỉ trong `job.yaml`)
- **Bản khách**: `business_overview.md` (v1.3 visual-first / Mermaid, review **93/100** PASS_WITH_NOTES).
- **Snapshot**: `artifacts/01-business-discovery/job.yaml` — `status: completed`, `next_role: done`.
- **Legacy**: `artifacts/brd/balitex-garment-erp/` (chỉ tham chiếu).
- User gate: dùng **AskQuestion**, không bắt user gõ `Answers:` / `Proceed` trừ khi form không chạy được.

## Technical overview

- **Điều kiện**: business discovery `status: completed` (đạt — `artifacts/01-business-discovery/job.yaml`).
- **Output**: `artifacts/02-technical-overview/technical_overview.md` (SSoT; không có bản `docs/` riêng trong repo).
- **Template**: `cursor-agents/templates/technical-overview-template.md`.

## Module design (đã có M01 · M02 · M04; thêm module qua orchestrator)

- **Điều kiện**: technical overview `status: completed` (đạt — `artifacts/02-technical-overview/job.yaml`).
- **Output**: `artifacts/03-modules/` — `platform_decisions.md`, `coding_conventions.md`, `index.yaml`, per-module `Mxx-…/module_overview.md` + `features/<id>/feature.md`.
- **Gọi**: `@module-design-orchestrator` — chọn **một** module (Mxx) + nhóm mục **4.1**; không sửa business/technical overview trong pipeline này.

### BLOCKING đã chốt (ảnh hưởng thiết kế)

| ID | Chọn | Ghi chú |
|----|------|---------|
| Q1 | Quy mô **lớn** | Đa nhà máy, phân quyền/báo cáo |
| Q2 | **Tổ trưởng/quản đốc nhập** | Công nhân không account |
| Q3 | Tạm **A3** (lương hỗn hợp) | Chưa chốt hẳn với khách |
| Q4 | Tạm **A4** (FOB) | Chưa chốt hẳn với khách |

## Khi user muốn tiếp tục

| Ý user | Hành động agent |
|--------|------------------|
| Revise business overview | `Revise BA` / `Revise research` theo skill; đọc `job.yaml` + `domain_context.md` |
| Technical overview từ bản BA đã chốt | `@technical-overview-orchestrator`; output `artifacts/02-technical-overview/` |
| Thiết kế module (M03, M07, …) | `@module-design-orchestrator`; output `artifacts/03-modules/<Mxx-…>/` |
| `@business-discovery-orchestrator` job mới | `artifacts/01-business-discovery/` (phẳng) — không dùng `artifacts/brd/` |
| Code M03 / M07 / khác | Implement theo `docs/implementation-roadmap.md` + `business_overview.md` |
| `Proceed code …` | Coi như chuyển sang implement; giữ artifact discovery để resume sau |