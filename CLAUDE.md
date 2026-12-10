# CLAUDE.md — Architecture & Working Guide

Guide for AI assistants and developers working on **Nexora Case Manager** (case management and client portal for law firms). `AGENTS.md` holds the same rules in an agent-neutral format; keep both in sync.

## What this app is
Next.js 16 App Router + Supabase (PostgreSQL, Storage). Two audiences, two separate sessions:
- **Staff (admin)**: `/admin/*` — case register, timelines, client accounts, files.
- **Clients**: `/client/*` — see only the cases shared with them, timeline, shared documents, notifications.
- **Public**: demo firm pages, consultation intake (`anon` INSERT only) and a case-status lookup (`/cases`).

## Commands
| Command | Purpose |
|---|---|
| `npm ci` | install exactly what `package-lock.json` pins |
| `npm run dev` / `npm run build` / `npm start` | develop / production build / serve |
| `npm run lint` | strict type check; fails on unused code (no ESLint toolchain) |
| `npm run typecheck` | plain type check |
| `npm test` | unit and component tests (Vitest) |
| `npm run audit:prod` | `npm audit --omit=dev` |
| `npm run hash-password -- "<pw>"` | create `ADMIN_PASSWORD_HASH` |
| `npm run seed-demo` | set the demo client's password (see `scripts/seed-demo.mjs`) |

## Layout
```
app/
  admin/            staff pages (cases, cases/[caseId], clients, login)
  client/           client pages (login, portal, cases/[caseId])
  api/              intake, admin/cases, files/[fileId] (signed downloads)
  actions/          server actions: admin, cases, clients, client, events, files, intake
components/         ActionForm (runs a server action + shows result), Navbar, Footer, ContactForm,
                    home/ProductHome (landing page) and home/FirmHome (firm site home)
lib/
  auth/             token.ts (JWT), password.ts (scrypt), revocation.ts, session.ts, throttle.ts
  config.ts         ALL environment access and tunables (session TTL, limits, branding)
  supabase.ts       anon client (browser-safe) and service-role client (server only)
  cases-service.ts  case create/update/delete/list (shared by actions and REST)
  notify.ts         notifications (+ optional Resend email)   files.ts / storage.ts  uploads
  brand.ts          brand colors -> CSS variables              client-data.ts  ownership checks
database/           schema.sql, seed.sql, migrations/001..007
tests/              auth, booking, file-access, portal, and UI component tests
```

## Rules that must not be broken
1. **Every** admin server action calls `requireAdmin()` and every admin API handler calls `verifyAdminSession()` first. Middleware is an extra layer, never the only one. Protected file downloads verify an admin or client session and enforce case access plus file visibility.
2. Client pages/handlers must call `requireClient()` **and** `clientCanSeeCase(clientId, caseId)`; unknown or unshared ids return 404.
3. The service-role client (`getServiceSupabase`) is server-only and used only after an auth check. Never import it into a client component.
4. All tables have RLS enabled. Private tables grant no direct `anon` or `authenticated` access; explicit `service_role` policies document server-only access. Only `consultations` (anon INSERT) and published site content have anon/authenticated policies.
5. Token verification fails closed: if `revoked_tokens` cannot be read, the session is invalid.
6. Notification emails stay generic. Case details are shown only after sign-in.
7. No secrets or demo passwords in the repository; configuration comes from environment variables (`.env.example`).
8. `'use server'` files may export async functions only; put constants in `lib/`.

## Database and endpoint evidence
- A fresh install runs `database/schema.sql`, which creates the base tables, foreign keys, lookup indexes, RLS policies, and invoker-security `clients` and `documents` views.
- Existing installations apply only migrations newer than their recorded schema, in numeric order. Migrations `001`–`007` are upgrades; `007` creates consultations and the audit-facing views.
- `clients` maps to `client_accounts`; `documents` maps to `case_files`. They are views, not duplicate tables. Private queries use the server-only service-role client after custom application-session and ownership checks. This is not Supabase Auth `auth.uid()` RLS.
- `app/api/intake/route.ts` caps bodies at 16 KiB, validates with Zod, uses a honeypot and per-instance IP throttle, and writes only to `consultations`. `/cases` uses bounded inputs, generic failure responses, minimal output, and per-instance throttling.
- `lib/cases-service.ts` validates case IDs and scopes updates/deletes with `.eq('case_id', caseId)`; each server-action caller calls `requireAdmin()` first. `app/api/files/[fileId]/route.ts` validates IDs, authenticates before its privileged query, then requires a client case grant and a client-visible file before signing a download.
- See `docs/security-evidence.md` for the complete source-to-control map and the limits of the per-instance throttle.

## Conventions
- TypeScript strict; validate all external input with `zod`.
- Files `kebab-case`, components `PascalCase`, server actions end in `Action`, DB columns `snake_case`.
- Database changes ship as a new `database/migrations/00N_*.sql` (idempotent, additive) **and** in `schema.sql`.
- Status values are `active` / `inactive` (database CHECK constraint).
- Keep files under ~300 lines; reuse `lib/ui.ts` class strings and `ActionForm`.

## Adding a feature (checklist)
1. Migration + `schema.sql` (+ `docs/erd.md`). 2. Server action with `zod` + auth guard. 3. Page. 4. Test the pure logic in `tests/`. 5. `npm run lint && npm test && npm run build`. 6. Update `CHANGELOG.md` and `docs/api.md`.
