# Balitex — Prototype nhân sự

Next.js 16 + TypeScript + Tailwind + mock API (`/api/v1/*`).

## Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:5000 — đăng nhập demo bằng cách chọn người dùng mẫu.

## Phạm vi màn hình

- Hồ sơ nhân sự, đối soát CCCD mẫu
- Chấm công (máy, import mẫu, điện thoại, nhập tay)
- Ngày công và phép
- Lộ trình điều chuyển
- Đánh giá, xếp hạng
- Tổ chức: phòng ban, chức danh, ca
- Điện thoại: tự chấm công và xin phép

## Cấu trúc

- `src/app/(office)/*` — văn phòng
- `src/app/(mobile)/mobile/*` — điện thoại nhân viên
- `src/lib/mock/*` — dữ liệu mẫu in-memory
- `apps/api` — NestJS scaffold (PostgreSQL — giai đoạn sau, chưa dùng)

## Kiểm thử E2E

```bash
npm run test:e2e
```

## API backend (tương lai)

Xem `apps/api/README.md`. Frontend gọi qua `src/services/api.ts`.
