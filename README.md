# ROOT DENT

Multi-doctor dental clinic management system on Cloudflare (Workers + D1 + R2 + Durable Objects).

- Architecture: `docs/ARCHITECTURE.md`
- Layout: `frontend/` (React + Vite + Tailwind), `worker/` (Hono API + Durable Object), `shared/` (types), `migrations/` (D1 SQL), `tests/`, `docs/`
- Setup (once Phase 2 is added): `npm install`, `wrangler d1 create root-dent-db`, copy `.dev.vars.example` to `.dev.vars`, `npm run db:migrate:local`, `npm run dev:worker` and `npm run dev:frontend`.

Status: **Phase 1 – architecture and scaffold.**
