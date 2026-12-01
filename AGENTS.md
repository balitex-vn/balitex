# Balitex — agent notes

## Stack & dev

- **Stack**: React 19, Vite 7, React Router 7, Tailwind CSS 4, TypeScript.
- **Entry**: `index.html` → `src/main.tsx` → `src/App.tsx` → `src/router.tsx`.
- **Pages**: `src/pages/*` (office + mobile + login).
- **Dev**: `pnpm dev` runs the mock API (`server/dev-api.ts`, port 5001) and Vite (port 5000; proxies `/api` to the mock server).
- **Mock data**: `src/lib/mock/*`, handler in `src/lib/mock/http.ts`.
- **Do not** add Next.js (`next`, `src/app` App Router, `NEXT_PUBLIC_*`).

## Domain (13 phân hệ M01–M13)

Nguồn chính: `docs/business-overview.md`, `docs/technical-overview.md`, lộ trình `docs/implementation-roadmap.md`.

| Khối | Mã | Ghi chú prototype |
|------|-----|-------------------|
| Nền tảng | M01–M03 | Login/RBAC/org có một phần; **M03 workflow chưa có** |
| Con người | M04–M06 | HR, chấm công, phép ~50%; **M06 chưa có** |
| SX–KD | M07–M10 | Chưa scaffold |
| Tài chính | M11–M12 | Chưa có |
| Lãnh đạo | M13 | Dashboard tối thiểu |

Ưu tiên code giai đoạn 1: **M03** → chốt kỳ **M05** → **M06**, rồi **M07**.

Quy ước repo: enum/route/key tiếng Anh; copy UI qua `useI18n()` (`en` + `vi`). Không thêm test trừ khi user yêu cầu.

## Cursor agents & skills (máy local)

Sau khi cập nhật `cursor-agents`, chạy lại link (Git Bash hoặc PowerShell):

```powershell
& "$env:USERPROFILE\.cursor\cursor-agents\scripts\setup.ps1"
```

- **Agents**: `~/.cursor/agents` → `cursor-agents/agents/` (orchestrator, ba-agent, writer-agent, …).
- **Skills**: `~/.cursor/skills/*` → `cursor-agents/skills/*`.
- Business discovery: **`@business-discovery-orchestrator`** (thay tên cũ `brd-discovery-orchestrator`).
- Reload Cursor nếu `@` không gợi ý skill.

## Business discovery (đã xong job Balitex)

- **Job**: `balitex-garment-erp` — pipeline **R → user → B → V → user → W** (`BusinessDiscoveryJob`).
- **Output**: `artifacts/business-discovery/` (file phẳng; `job_id` chỉ trong `job.yaml`)
- **Bản khách**: `business_overview.md` (v1.3 visual-first / Mermaid, review **93/100** PASS_WITH_NOTES).
- **Snapshot**: `artifacts/business-discovery/job.yaml` — `status: completed`, `next_role: done`.
- **Legacy**: `artifacts/brd/balitex-garment-erp/` (chỉ tham chiếu).
- User gate: dùng **AskQuestion**, không bắt user gõ `Answers:` / `Proceed` trừ khi form không chạy được.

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
| `@business-discovery-orchestrator` job mới | `artifacts/business-discovery/<job_id>/` — không dùng `artifacts/brd/` |
| Code M03 / M07 / khác | Implement theo `docs/implementation-roadmap.md` + `business_overview.md` |
| `Proceed code …` | Coi như chuyển sang implement; giữ artifact discovery để resume sau |