# Balitex — Prototype số hóa sản xuất may

Next.js 16 + TypeScript + Tailwind + mock API (`/api/v1/*`).

## Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:5000 — đăng nhập demo bằng cách chọn người dùng mẫu.

## Cấu trúc

- `src/app/(office)/*` — văn phòng
- `src/app/(mobile)/mobile/*` — tablet xưởng
- `src/lib/mock/*` — dữ liệu mẫu in-memory
- `apps/api` — NestJS scaffold (PostgreSQL — giai đoạn sau)

## Kiểm thử E2E

```bash
npm run test:e2e
```

## API backend (tương lai)

Xem `apps/api/README.md`. Frontend gọi qua `src/services/api.ts`.