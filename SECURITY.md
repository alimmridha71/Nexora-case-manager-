# Security Policy

## Reporting a vulnerability

Do not open a public issue containing exploit details, credentials, client records, or other sensitive information. Contact the project maintainer through a private channel and include the affected route or file, steps to reproduce, and observed impact. Do not include real client data.

## Current application controls

- Admin and client accounts have separate signed, HTTP-only session cookies.
- Passwords use scrypt hashes. Production admin login requires `ADMIN_PASSWORD_HASH`; there is no production plaintext fallback.
- Login attempts are throttled. Session revocation checks fail closed when the revocation store cannot be read.
- Server actions and API routes perform role checks. Client case access checks the explicit client-to-case relationship.
- Tables have RLS enabled. The anonymous role has a narrow insert policy for consultation intake and read policies for active public content. Private tables have no direct `anon` or `authenticated` policies; an explicit `service_role` policy documents server-only access.
- Private queries use the server-only Supabase service-role key after server-side authorization. The service-role key bypasses RLS and must be treated as a root credential.
- Admin and client sessions are custom application tokens, not Supabase Auth sessions. The current design does not provide per-user `auth.uid()` policies on private tables.

## Deployment requirements

1. Create an isolated Supabase project for demos and testing; never use client or production case data for a public demo.
2. Keep `.env.local`, `.env`, `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, admin password hashes, and demo passwords out of Git and source archives.
3. Apply `database/schema.sql` to an empty project. For an existing database, back it up and apply only missing migrations.
4. Use a private Storage bucket and set the least access required. Do not make client files public.
5. Set a unique admin password hash and at least 32-character session secret in the hosting provider's secret store.
6. Create fictional demo accounts with unique passwords. Share reviewer credentials privately and rotate them after review.
7. Verify admin/client separation, case ownership, document visibility, logout revocation, and protected downloads against the live isolated demo.
8. The intake throttle is in-memory and per instance. Add a shared limiter before scaling across multiple instances.

## Known limitations

- Custom app authentication plus service-role queries relies on application checks. It is not equivalent to Supabase Auth with user-scoped RLS policies.
- A successful local build does not verify live migrations, hosting environment variables, or real login behavior.
- The source archive intentionally does not include valid demo credentials.

