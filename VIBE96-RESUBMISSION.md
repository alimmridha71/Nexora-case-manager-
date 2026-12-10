# Vibe96 audit evidence (v1.3.7)

## Must-have evidence

- Complete source is under `app/`, `components/`, `lib/`, `database/`, and `tests/`; the archive excludes generated output, dependencies, Git metadata, and real environment files.
- `database/schema.sql` builds from an empty project. It creates users/roles, cases, case details/events, client accounts and access links, consultations, document metadata, audit logs, indexes and RLS. The `clients` and `documents` views use invoker security over RLS-enabled base tables.
- `consultations` is the canonical public intake table. `anon` can insert validated requests only; anonymous reads/writes are blocked. Preferred times are stored with an IANA timezone and remain unconfirmed until staff respond.
- `middleware.ts`, server guards, and each write action enforce the admin or client session. Client case pages and download handlers check the explicit client-to-case grant and `client_visible` file flag.
- Admin upload controls can append file versions. Client case pages expose a version selector backed by the same guarded download endpoint.
- `npm test` runs Vitest for the auth, booking, file-policy, portal, and React component suites. `npm run lint` type-checks the application.
- `Dockerfile`, `docker-compose.yml`, Node 22.12+ requirements, pinned packages, lockfile and `HowToSetup.md` cover reproducible deployment. Vercel built the current source with Node 22.
- Production URL: https://nexora-case-manager.vercel.app/. Login pages return HTTP 200. Demo account names are documented in README; the admin and client passwords are held in encrypted Vercel settings and must be shared privately.

## Security limits stated accurately

The application uses separate custom signed admin/client sessions and server-side Supabase service-role queries. It does not use Supabase Auth or per-user `auth.uid()` RLS policies. RLS denies direct anon/authenticated access to private tables; server-side role and ownership checks protect application queries.

## Previous audit follow-up

This version adds a Vitest component test, removes fixed password fixtures from tests, adds timezone-aware consultation storage, documents the empty-project schema and Node/Vercel build, and exposes document-version selection in admin and client UI. Verify sign-in sessions with the current private demo credentials before claiming those login flows were tested.

