# Nexora Case Manager Architecture

## Application

Nexora Case Manager is a full-stack Next.js App Router application. Server components, server actions, API route handlers, and middleware run on the Node.js 22 runtime. The public site, admin console, and client portal are part of the same application.

```mermaid
flowchart LR
  Browser[Public visitor, staff, or client] -->|HTTPS| Vercel[Vercel or Node.js host]
  Vercel --> Next[Next.js routes, actions, and middleware]
  Next -->|Anon key: public content and intake only| SupabaseAPI[Supabase Data API]
  Next -->|Service role after server-side session and ownership checks| SupabaseDB[(Supabase PostgreSQL)]
  Next -->|Private bucket operations| Storage[(Supabase Storage)]
```

## Authentication and authorization

- Admin and client logins use separate application-managed HS256 session cookies. Passwords are stored as scrypt hashes.
- Admin actions and API routes verify the admin role on the server. Client routes and actions verify the client session and check the client-to-case access table before reading case data.
- The service-role Supabase client is server-only and bypasses RLS. Private database access is permitted only after the application has checked the session and relevant ownership/access rules. Private-table policies explicitly name `service_role`; they do not grant client roles direct access.
- RLS is enabled on the tables. Anonymous users can insert validated consultation requests and read active public site content. Private tables have no direct `anon` or `authenticated` policies.
- This implementation does not use Supabase Auth sessions or per-user `auth.uid()` RLS policies. Do not describe it as database-enforced per-user RLS. A future Supabase Auth migration is required if direct user-scoped database access becomes a product requirement.

## Main data areas

- Firm content: `practice_areas`, `attorneys`, `site_content`
- Cases and hearings: `cases`, `case_detail`, `case_events`, `court`, `case_type`
- Clients and access: `client_accounts`, `client_case_access`, `notifications`
- Consultation intake and preferred slots: `consultations` (unconfirmed requests; timezone stored)
- Legacy general inquiries: `contacts`
- Audit-facing names: `clients` and `documents` invoker-security views over `client_accounts` and `case_files`
- Documents: metadata in `case_files`; binary objects in the private `case-documents` bucket
- Security: `revoked_tokens`, `audit_logs`

`database/schema.sql` creates a fresh project. `database/migrations/` is for upgrading an existing project; follow the sequence in `HowToSetup.md` and do not run the full fresh schema over an existing deployment.

## Deployment

- Vercel: configure the variables from `.env.example`, run the schema and seed scripts against an isolated Supabase project, and verify both login paths after deployment.
- Docker: `Dockerfile` builds the Next.js standalone output and runs it as a non-root user. `docker-compose.yml` requires the production environment values.
- VPS: install dependencies, build with Node.js 22+, and run the Next.js server behind a reverse proxy with HTTPS.

The application requires a Node.js server; it is not a static-only site. Deployment and live authentication checks are environment-specific and must be completed before claiming the demo is production-ready.

