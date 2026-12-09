# Nexora Case Manager v1.3.4 Setup

1. Install Node.js 22 and Docker (optional).
2. Create a separate Supabase project and a private Storage bucket as described in `lib/storage.ts`.
3. **Fresh install:** run `database/schema.sql` once in the SQL editor. It already includes definitions from migrations 001-004. Do **not** blindly replay every migration after a fresh schema install.
4. **Upgrade:** back up database first, then apply only migrations newer than the deployed schema, in numeric order (001-004); migration 004 adds document version fields.
5. Optionally seed fictional demo records using `database/seed.sql` after inspecting dependencies.
6. Copy `.env.example` to a local `.env`; set personal Supabase keys and a hashed admin password. Never commit `.env`.
7. Run `npm ci`, `npm run lint`, `npm test`, `npm run audit:prod`, `npm run build`, then `npm run start`.
8. For Docker, `docker compose up --build`; `next.config.mjs` must set `output: 'standalone'`.
9. Deploy updated source to Vercel, configure environment variables and verify admin and client demo logins manually.
10. Share isolated, expiring demo account credentials privately with Vibe96 reviewers, not in the public repository or downloadable source.

**Not verified here:** dependency installation, actual live login, database migrations and production build. The in-memory intake rate limit is per-instance; use a shared external limiter for production-scale abuse protection.
