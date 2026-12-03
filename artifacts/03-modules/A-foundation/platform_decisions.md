# Platform decisions

Shared stack for every module. One technology per item. Infra, then backend, then frontend. Naming, source layout, and the JSON contract are not in this file.

- **P-infra** — Infra: Docker Compose
- **P-database** — Database: PostgreSQL 16
- **P-runtime** — Runtime: Node.js 24
- **P-backend** — Backend: NestJS 11
- **P-api** — API: REST JSON
- **P-auth** — Auth: JWT
- **P-frontend** — Frontend: React 19
- **P-frontend-build** — Frontend build: Vite 7
- **P-frontend-style** — Frontend style: Tailwind CSS 4
