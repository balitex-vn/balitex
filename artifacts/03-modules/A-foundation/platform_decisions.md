# Platform decisions

Shared stack for every module. One technology per item. Infra, then backend, then frontend. Naming, source layout, and the JSON contract are not in this file.

**Prototype note (balitex repo):** the running UI uses **Vite + React 19** with an **in-memory mock API** (`src/lib/mock/`, `server/dev-api.ts`). Rows below describe the **target** production stack (NestJS + PostgreSQL + JWT), not what ships in the prototype today.

- **P-infra** — Infra: Docker Compose
- **P-database** — Database: PostgreSQL 16
- **P-runtime** — Runtime: Node.js 24
- **P-backend** — Backend: NestJS 11
- **P-api** — API: REST JSON
- **P-auth** — Auth: JWT
- **P-frontend** — Frontend: React 19
- **P-frontend-build** — Frontend build: Vite 7
- **P-frontend-style** — Frontend style: Tailwind CSS 4
