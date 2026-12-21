# Balitex — HR Frontend

React 19 + Vite 7 + TypeScript + Tailwind CSS 4 + hybrid API (`/api/v1/*`): **balitex-api** cho M01/M02/M04, mock in-memory cho dashboard và các màn «Sắp có».

## Chạy local

1. Chạy backend `balitex-api` (mặc định `http://localhost:3000`; nếu đổi cổng thì cập nhật `API_PROXY_TARGET` trong `.env`).
2. Chạy frontend:

```bash
pnpm install
pnpm dev
```

Mở `http://localhost:5173` (hoặc cổng trong `VITE_PORT`). Đăng nhập tài khoản seed mặc định: `admin` / `password`. Trên macOS không dùng cổng 5000 — trùng AirPlay, dễ gặp HTTP 403.

`pnpm dev` chạy song song Vite (UI) và mock API dev (`server/dev-api.ts`, cổng `5001`). Khi đặt `API_PROXY_TARGET`, Vite proxy các resource M01/M02/M04 tới **balitex-api**; phần còn lại vẫn qua mock.

## Phân luồng API (proxy theo path)

Cả Vite dev (`vite.config.ts`) và Vercel (`api/v1/[...path].ts`) đều định tuyến theo resource:

- **Backend thật (`API_PROXY_TARGET`)**: `sessions`, `me`, `system-users`, `org-units`, `job-grades`, `job-titles`, `positions`, `shifts`, `employees`, `employee-documents`, `contract-types`, `education-levels`, `files`, `health`.
  - Màn hình đang bật: `/login`, `/users` (M01), `/catalog` (M02), `/hr` (M04 — hồ sơ, tài liệu, bằng cấp, hợp đồng, ảnh đại diện qua R2 presigned URL).
- **Mock API (`server/dev-api.ts` / `src/lib/mock/*`)**: `dashboard`, `workdays`, `leave-*`, `punches`, `assignments`, `reviews`, `audit-logs` (dùng cho `/dashboard` và các màn hình «Sắp có»).

## Kiểm tra

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```
