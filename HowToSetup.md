# Nexora Case Manager v1.3.8 Setup

This guide sets up a fresh, isolated demo. Do not use a law firm's production database or credentials for a marketplace review.

## Requirements

- Node.js 22.12 or later and npm
- A Supabase project with Storage enabled
- Docker Engine and Docker Compose (only for the Docker option)
- A Vercel project (only for the Vercel option)

## 1. Create and configure Supabase

1. Create a new Supabase project dedicated to the demo. Do not use a production project.
2. In **Project Settings → API**, copy the project URL, anon key, and service-role key. The service-role key is server-only; never use it in browser code or commit it.
3. In **Storage**, create a private bucket named `case-documents` (or set `NEXT_PUBLIC_STORAGE_BUCKET` to a different bucket name).
4. Open **SQL Editor** and run `database/schema.sql` once on the empty project. It creates the base tables, consultation requests, RLS policies and invoker-security `clients`/`documents` views. Do not replay migrations 001–007 after the fresh schema.
5. Run `database/seed.sql` to add synthetic sample practices, cases, client-visible timeline entries, consultation requests and the disabled demo-client placeholder; then run `npm run seed-demo` with a demo password to activate the client account.

For an existing installation, back up the database first and apply only migrations newer than the schema currently deployed, in numeric order. Migration `007_consultations_and_audit_views.sql` adds the canonical consultations table and the named client/document views. Do not run the full fresh-install schema over an existing database.

## 2. Configure local environment

```sh
cp .env.example .env.local
```

Set the Supabase values, `ADMIN_EMAIL`, `BOOKING_TIME_ZONE` (IANA name such as `Asia/Dhaka`), and a strong `SESSION_SECRET` in `.env.local`. Set `ADMIN_PASSWORD_HASH` using the command below; production does not accept a plaintext password fallback.

```sh
npm ci
npm run hash-password -- "your unique password with at least 12 characters"
```

Copy the printed `ADMIN_PASSWORD_HASH` value into `.env.local`. Keep `.env.local` private and do not commit it. The administrator signs in at `/admin/login`.

## 3. Install on a VPS with a reverse proxy

Use Node.js 22.24.0 (or a later Node 22 patch), configure the required private environment values, and run:

```sh
npm ci
npm run build
PORT=3000 npm start
```

Keep the Node process behind HTTPS. `docker/nginx.conf` provides an Nginx reverse-proxy example; configure the hostname and TLS certificate for your deployment.

## 4. Prepare the isolated client demo account

Use a fictional email and a unique password of at least 10 characters. Provide these values only to your local shell or secret manager, then run:

```sh
npm run seed-demo
```

The script hashes the client password and associates the demo client with sample case `NEX-2026-001`. It does not print or store the password. Keep reviewer passwords in a private channel; do not commit them to a public repository.

## 5. Verify locally

```sh
npm run lint
npm test
npm run audit:prod
npm run build
npm run start
```

Open `http://localhost:3000`, then verify `/admin/login`, case management, client sign-in at `/client/login`, client case visibility, and signed document downloads. Use only fictional demo data.

## 6. Run with Docker

Copy the template to `.env` (Compose reads `.env`, not `.env.local`), set the required values, then build. The `NEXT_PUBLIC_*` variables are build-time inputs.

```sh
cp .env.example .env
docker compose up --build -d
```

The app listens on port 3000 by default. Use `docker compose logs -f nexora-law` to inspect startup, and `docker compose down` to stop the local demo.

## 7. Deploy to Vercel

1. Import the repository into Vercel and set the production Node.js runtime to 22.x (22.12 or later).
2. Add the required variables from `.env.example` in Vercel's environment settings. Add `NEXT_PUBLIC_*` variables to the build and runtime environments; keep `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, and `ADMIN_PASSWORD_HASH` server-side only.
3. Use a demo-only admin email and password hash. Set `NEXT_PUBLIC_SITE_URL` to the deployed URL.
4. Apply the fresh schema and seed steps to the isolated Supabase project before enabling the deployment.
5. Deploy, then verify both demo logins, sample case access, and file access against the live site.

## Security and verification notes

- Admin and client accounts use separate application-managed, signed sessions. Private database queries use the server-side service-role client only after application authorization checks. This is not Supabase Auth session-based RLS; private tables have no direct `anon` or `authenticated` policies, and service-role policies document server-only access.
- Public visitors may submit consultation requests; requests are not confirmed appointments.
- A live Vercel URL alone does not prove that the database, demo accounts, migrations, or protected routes work. Record those checks only after running them against the isolated live demo.
- The intake throttle is per application instance. Use a shared rate limiter for multi-instance production deployments.
