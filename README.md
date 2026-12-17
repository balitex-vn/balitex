# Balitex — Prototype nhân sự

React 19 + Vite 7 + TypeScript + Tailwind + mock API (`/api/v1/*`).

## Chạy local

```bash
pnpm install
pnpm dev
```

Mở http://localhost:5173 — đăng nhập demo bằng cách chọn người dùng mẫu. (Trên macOS không dùng cổng 5000 — trùng AirPlay, dễ gặp HTTP 403.)

`pnpm dev` chạy song song Vite (UI) và mock API dev (`server/dev-api.ts`).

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
