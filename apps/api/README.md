# Balitex API (NestJS)

Scaffold giai đoạn 14+: PostgreSQL + Prisma.

```bash
cd apps/api
pnpm install
export DATABASE_URL=postgresql://user:pass@localhost:5432/balitex
npx prisma generate
pnpm start:dev
```

Health: http://localhost:4000/api/health

Thay mock Next.js: đặt `NEXT_PUBLIC_API_URL=http://localhost:4000/api` và mở rộng `src/services/api.ts`.