# Balitex — Prototype nhân sự

React 19 + Vite 7 + TypeScript + Tailwind + hybrid API (`/api/v1/*`): **balitex-api** (NestJS) cho M01/M02/M04, mock in-memory cho dashboard và các màn «Sắp có».

## Chạy local

```bash
pnpm install
pnpm dev
```

Mở http://localhost:5173 — đăng nhập demo bằng cách chọn người dùng mẫu. (Trên macOS không dùng cổng 5000 — trùng AirPlay, dễ gặp HTTP 403.)

`pnpm dev` chạy song song Vite (UI) và mock API dev (`server/dev-api.ts`).

### API thật (balitex-api)

1. Chạy PostgreSQL + API trong repo sibling `../balitex-api` (`docker compose up -d postgres`, `pnpm start:dev`).
2. Sao chép biến môi trường từ `.env.example` vào `.env.local` (hoặc `.env`) trong repo frontend:

```bash
API_PROXY_TARGET=http://localhost:4000
VITE_REAL_API=true
```

3. `pnpm dev` — Vite proxy các route đã có ở BE (`sessions`, `employees`, `org-units`, …) tới `API_PROXY_TARGET`; phần còn lại vẫn qua mock.

Đăng nhập seed: `admin` / `balitex` (cùng mật khẩu demo mock).

## Phạm vi màn hình

- Hồ sơ nhân sự, đối soát CCCD mẫu
- Chấm công (máy, import mẫu, điện thoại, nhập tay)
- Ngày công và phép
- Lộ trình điều chuyển
- Đánh giá, xếp hạng
- Tổ chức: phòng ban, chức danh, ca
- Điện thoại: tự chấm công và xin phép

## Cấu trúc

- `src/pages/*` — màn hình (văn phòng + mobile + login)
- `src/router.tsx` — định tuyến React Router
- `server/dev-api.ts` — mock HTTP API trong dev
- `src/lib/mock/*` — dữ liệu mẫu in-memory

## Kiểm thử E2E

```bash
pnpm test:e2e
```

Frontend gọi API qua `src/services/api.ts` (proxy `/api/v1` khi dev).
