# Nexora Case Manager

> **Case management and client portal software for law firms.** Staff manage cases and timelines; clients sign in to follow their own matters and get notified when something changes. A configurable demo firm website is included.

[![CI](https://github.com/alimmridha71/Nexora-case-manager-/actions/workflows/ci.yml/badge.svg)](https://github.com/alimmridha71/Nexora-case-manager-/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.3.8-blue.svg)](CHANGELOG.md)

Demo URL: [nexora-case-manager.vercel.app](https://nexora-case-manager.vercel.app/). The v1.3.8 source is prepared for deployment to Vercel production on Node 22; `/admin/login` and `/client/login` return HTTP 200. The connected Supabase project has synthetic demo cases, a client account, timeline events and consultation requests.

## What you get

| Module | Who uses it | What it does |
|---|---|---|
| **Case register** (`/admin/cases`) | Firm staff | Open, search and manage cases; update status; document links |
| **Case timeline** (`/admin/cases/[id]`) | Firm staff | Add hearings, orders and notes; choose what clients may see |
| **Case files** (`/admin/cases/[id]`) | Firm staff | Upload PDFs/images/DOCX to a private Supabase Storage bucket; share per file with the client |
| **Client accounts** (`/admin/clients`) | Firm staff | Create client logins (temporary password shown once), reset, deactivate, grant access per case |
| **Client portal** (`/client`) | Clients | Sign in, see only their own cases, read the timeline, download shared files, see notifications |
| **Notifications** | Clients | Stored in the portal; optional email through Resend (generic text, no case details) |
| **Branding** | The buyer | Firm name, tagline, colors and contact details come from environment variables |
| **Public intake & status check** | Visitors | Consultation form (anon insert only) and a case-status lookup (case no. + mobile) |
| **Demo firm website** | Optional | Home, practice areas, attorneys: sample content you can replace or remove |

## Differentiating features (where they live in the code)

| # | Feature | Code |
|---|---|---|
| 1 | Client portal with separate client accounts and per-case access | `app/client/*`, `app/actions/client.ts`, `app/actions/clients.ts`, `lib/auth/`, `lib/client-data.ts` |
| 2 | Case timeline with client-visible entries | `app/actions/events.ts`, `app/admin/cases/[caseId]/page.tsx`, `app/client/cases/[caseId]/page.tsx` |
| 3 | Private document vault with signed downloads and visible version selection | `app/actions/files.ts`, `components/ClientDocumentVersions.tsx`, `app/api/files/[fileId]/route.ts`, `lib/storage.ts` |
| 4 | Status-change notifications (in portal + optional email) | `lib/notify.ts`, `app/actions/cases.ts`, `app/actions/events.ts` |
| 5 | White-label branding from environment variables | `lib/config.ts`, `lib/brand.ts`, `tailwind.config.ts`, `app/layout.tsx` |

## Demo
Live URL: https://nexora-case-manager.vercel.app/. Sign in at `/admin/login` with `demo.admin@example.com` or at `/client/login` with `demo.client@example.com`. The isolated Supabase project contains synthetic cases, client-visible timeline entries and consultation requests; the demo client is linked to `NEX-2026-001`.

Demo passwords are held in encrypted Vercel settings and should be shared with reviewers through a private channel. Both production sign-in pages return HTTP 200; verify successful sessions with the current reviewer credentials before claiming the login flow was tested.

## Security model
- Separate admin and client sessions (different JWT roles and cookies); a client token can never pass the admin guard.
- Every admin server action and API route verifies the session itself; middleware is a second layer.
- Clients are checked against an explicit access list on every page (no guessable ids).
- Passwords are salted scrypt hashes; login is throttled; session revocation fails closed.
- RLS is enabled on all tables. Private tables have no direct `anon` or `authenticated` policies; server-only queries use the service-role key after application session and access checks. This is not Supabase Auth or per-user `auth.uid()` RLS.

## Home page mode
`HOME_MODE=product` (default) makes `/` a landing page for the software, which is what the demo shows. A law firm that buys it sets `HOME_MODE=firm` to use the included firm website (practice areas, attorneys, consultation form) as its public home page.

## Configure the branding
Set `FIRM_NAME`, `FIRM_SHORT_NAME`, `FIRM_SUBTITLE`, `FIRM_TAGLINE`, `BRAND_PRIMARY_COLOR`, `BRAND_ACCENT_COLOR` and the `FIRM_*` contact variables (see `.env.example`). The sample page copy lives in `app/page.tsx` and `app/attorneys/`.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.5.1 (App Router, Server Actions, Server Components) |
| UI Library | React 19.3.1 |
| Styling | Tailwind CSS 3.4.19 + Vanilla CSS |
| Icons | Lucide React 0.577.0 |
| Fonts | System fallback stacks (serif and sans-serif) |
| Backend & DB | Supabase PostgreSQL and private Storage; custom app sessions; RLS |
| Container | Docker (Node.js 22.24.0 Alpine) & Docker Compose |
| Deployment | Vercel (Production Live Demo) |
| CI/CD | GitHub Actions (Build & Security Audit) |

---

## Documentation
- `HowToSetup.md` — install, database, environment, deploy
- `CLAUDE.md` / `AGENTS.md` — architecture and working rules
- `docs/api.md`, `docs/erd.md`, `docs/architecture.md` — actions/routes, data model, design
- `docs/security-evidence.md` — source paths and behavior for auth, RLS, intake, and scoped queries
- `CHANGELOG.md`, `SECURITY.md`, `LICENSE`

## 👥 Administrator Access

### Admin Setup
Set `ADMIN_PASSWORD_HASH` and `SESSION_SECRET` in private environment settings before logging in at `/admin/login`. Production startup requires the hash and required Supabase settings; plaintext fallback is development-only.

- **Admin Portal**: `/admin/login`
- **Session Verification**: Server-side Edge JWT with cryptographic HMAC-SHA256 signature verification, timing-safe credential validation, and brute-force throttling.

---

## ⚡ Quick Start & App Selection

The repository contains two operational modes. Follow the commands for your intended target:

### Prerequisites
- **Node.js**: `22.24.0` or a later Node 22 patch
- **Package Manager**: `npm >= 10.x`
- **Database**: PostgreSQL 14+ or a [Supabase](https://supabase.com) project instance

### Option A: Next.js App (Vercel or local)

1. **Initialize Database**: In the Supabase SQL Editor run `database/schema.sql`, then `database/seed.sql`.
2. **Configure Environment**:
   ```bash
   cp .env.example .env.local
   # Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY,
   # SESSION_SECRET (>= 32 chars), ADMIN_EMAIL and ADMIN_PASSWORD_HASH (npm run hash-password)
   ```
3. **Install & Run**:
   ```bash
   npm ci
   npm run build
   npm start
   # http://localhost:3000
   ```

### Option B: Docker

```bash
docker compose up -d --build
# http://localhost:3000
```

See [HowToSetup.md](HowToSetup.md) for full VPS (Ubuntu + Nginx) and Docker installation guides.

---

## 📁 Project Structure

```
.
├── app/                       # App Router pages, server actions, API routes
├── components/                # Reusable UI components
├── lib/                       # Supabase clients, config & server auth utilities
├── middleware.ts              # Edge middleware admin guard
├── database/
│   ├── schema.sql             # Tables, indexes, RLS
│   └── seed.sql               # Demo seed data
├── docs/                      # api.md, erd.md, architecture.md
├── docker/nginx.conf
├── Dockerfile
├── docker-compose.yml
├── .github/workflows/ci.yml
├── .env.example
├── package.json / package-lock.json
├── HowToSetup.md
├── AGENTS.md / CLAUDE.md
├── CHANGELOG.md
├── LICENSE / LICENSE-NOTE.md / SECURITY.md
└── README.md
```

---

## 🗄️ Database Schema & Tables

All tables are created from scratch in `database/schema.sql`:

| Table | Purpose | Indexes / Keys |
|---|---|---|
| `users` | Legacy firm accounts and role names | PK `user_id`, unique email/phone, checked `role` |
| `practice_areas` | Law firm practice areas and specialty descriptions | PK `id`, UNIQUE `slug`, INDEX `slug`, `status`, `created_at` |
| `attorneys` | Attorney bios, bar admissions, titles, and photos | PK `id`, UNIQUE `slug`, INDEX `slug`, `status`, `created_at` |
| `site_content` | Dynamic firm content, hero copy, and metadata | PK `id`, UNIQUE `section_key`, INDEX `section_key`, `status` |
| `court` | Court registry and jurisdictions | PK `id`, `name` |
| `case_type` | Case categorization | PK `id`, `name` |
| `assistant` | Legal assistant profiles | PK `id`, `user_id` FK |
| `cases` | Core case records | PK `case_id`, unique `case_no`, indexed court/type/owner references |
| `case_detail`, `case_events` | Hearing history and client-visible timeline | PKs, indexed case/date lookups |
| `case_documents`, `case_files` | Legacy file metadata and versioned private-bucket files | PKs, indexed case/version lookups |
| `client_accounts`, `client_case_access` | Client sign-in accounts and explicit case grants | PKs, unique normalized email, indexed case access |
| `consultations` | Public consultation requests with preferred date/time/timezone | PK `consultation_id`, indexed status/date |
| `contacts` | Legacy general-inquiry storage retained for compatibility | PK `id`, indexed status/created time |
| `clients`, `documents` | Invoker-security views over `client_accounts` and `case_files` | Base table RLS remains in force |
| `audit_logs`, `revoked_tokens` | Audit trail and server-side session revocation | PKs, indexed lookup/expiry fields |
| `subscriptions` | Subscription plans & retainer records | PK `id`, `user_id` FK |

---

## 🔐 Security & RLS Policy Isolation

- **Row Level Security (RLS)** is enabled across all application tables.
- **Intake Isolation**: `consultations` allows `anon` **INSERT only**. Anonymous visitors cannot read, update, or delete requests. `contacts` remains for older installs.
- **Private Data**: Private tables have no direct `anon` or `authenticated` policies. The server uses the service-role client only after custom app-session and ownership checks. This is not Supabase Auth or user-scoped RLS.
- **Role Verification**: Mutating endpoints verify the required admin or client session server-side using cryptographic session validation.
- See [SECURITY.md](SECURITY.md) for vulnerability reporting.
- See [docs/erd.md](docs/erd.md) for full ERD and RLS policy design notes.

---

## 📜 License & Notes

- **License**: MIT License — see [LICENSE](LICENSE)
- **Buyer & Third-Party Notice**: See [LICENSE-NOTE.md](LICENSE-NOTE.md)

---

## 📌 Versions

See [CHANGELOG.md](CHANGELOG.md) for the full version history.

Current version: **1.3.8**


## Consultation request, executive dashboard and document versions

- `/consultation-booking`: stores a preferred date/time and timezone in `consultations` as an **unconfirmed request**. It does not reserve a calendar slot. Set `BOOKING_TIME_ZONE` in `.env.example`.
- `/admin/executive-dashboard`: authenticated admin-only counts of cases, client accounts, consultation requests and case files.
- Admins can append a file version by selecting an existing file in the upload form. Clients with access can choose and download a shared version from `/client/cases/[caseId]`.

## Live demo verification

Live URL: https://nexora-case-manager.vercel.app/

1. Vercel built and deployed the v1.3.8 source to the production alias above using Node 22.
2. The isolated Supabase project has the schema, private `case-documents` bucket and synthetic demo data.
3. `/`, `/admin/login`, and `/client/login` return HTTP 200. Successful admin/client sessions still require a live credential check.
4. Keep demo passwords in encrypted Vercel settings and share them privately. Never reuse them for a firm's production database.

## v1.3.3 Document versions

Run `database/migrations/004_case_file_versions.sql` for existing installations, or use the updated schema on a fresh project. Admins can select a prior file in the case upload form to append a version. Clients with access can choose a shared version to download. Migration 007 adds the `consultations` table and the `clients` and `documents` invoker-security views.

## Audit evidence and limitations

- SQL schema creates the `users` role table, `cases`, `case_events`, `audit_logs`, `consultations`, `client_accounts`, and `case_files`. `clients` and `documents` are invoker-security views over `client_accounts` and `case_files`.
- Access is enforced by server-side custom signed cookies and service-role operations. This is **not** Supabase Auth session-based RLS. Client ownership is checked by application code; no claim is made that client row policies exist.
- Demo account names are listed above. Passwords are stored outside source control and shared privately.
- Local `npm run build` can be blocked by OneDrive's Windows file lock on `.next`; the current Vercel production build completed successfully. `npm test` runs the Node unit suite and Vitest component tests.

## v1.3.5 Security evidence
- `lib/file-access-policy.ts` and `app/api/files/[fileId]/route.ts`: only admins or clients with case access and a shared file can download.
- `app/cases/page.tsx`: public status lookup checks exact normalized mobile, generic errors, and bounded per-instance throttling. For distributed production rate limiting, configure a shared rate limiter.
- `database/schema.sql`: existing private tables have RLS enabled but use service-role server authorization, **not** Supabase Auth client RLS. Do not claim otherwise.
- `tests/booking.test.ts`, `tests/file-access-policy.test.ts`: pure-function unit tests.
- Reviewer passwords remain outside the public GitHub source and are shared privately.
