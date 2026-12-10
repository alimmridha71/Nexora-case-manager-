# Nexora Case Manager

> **Case management and client portal software for law firms.** Staff manage cases and timelines; clients sign in to follow their own matters and get notified when something changes. A configurable demo firm website is included.

[![CI](https://github.com/alimmridha71/Nexora-case-manager-/actions/workflows/ci.yml/badge.svg)](https://github.com/alimmridha71/Nexora-case-manager-/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.3.6-blue.svg)](CHANGELOG.md)

Demo URL: [nexora-case-manager.vercel.app](https://nexora-case-manager.vercel.app/). The source archive does not prove that the current deployment, database, or demo logins are working; verify them using `HowToSetup.md` before presenting the demo as ready.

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
| 3 | Document upload to private Supabase Storage + signed downloads | `app/actions/files.ts`, `app/api/files/[fileId]/route.ts`, `lib/files.ts`, `lib/storage.ts` |
| 4 | Status-change notifications (in portal + optional email) | `lib/notify.ts`, `app/actions/cases.ts`, `app/actions/events.ts` |
| 5 | White-label branding from environment variables | `lib/config.ts`, `lib/brand.ts`, `tailwind.config.ts`, `app/layout.tsx` |

## Demo
Live URL: https://nexora-case-manager.vercel.app/ — sample data comes from `database/seed.sql` (cases, timeline, intake submissions, a demo client). Demo credentials are **not** stored in this repository; they are in the buyer datasheet. Create the demo client password with `npm run seed-demo` (see `HowToSetup.md`).

The live deployment, demo accounts, and protected-route behavior must be verified against the isolated demo environment before they are described as working. This source archive contains no reviewer passwords.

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
| Container | Docker (Node.js 22 Alpine) & Docker Compose |
| Deployment | Vercel (Production Live Demo) |
| CI/CD | GitHub Actions (Build & Security Audit) |

---

## Documentation
- `HowToSetup.md` — install, database, environment, deploy
- `CLAUDE.md` / `AGENTS.md` — architecture and working rules
- `docs/api.md`, `docs/erd.md`, `docs/architecture.md` — actions/routes, data model, design
- `CHANGELOG.md`, `SECURITY.md`, `LICENSE`

## 👥 Administrator Access

### Admin Setup
Set `ADMIN_PASSWORD_HASH` (or `ADMIN_DEFAULT_PASSWORD`) and `SESSION_SECRET` in your `.env.local` or host settings before logging in at `/admin/login`.

- **Admin Portal**: `/admin/login`
- **Session Verification**: Server-side Edge JWT with cryptographic HMAC-SHA256 signature verification, timing-safe credential validation, and brute-force throttling.

---

## ⚡ Quick Start & App Selection

The repository contains two operational modes. Follow the commands for your intended target:

### Prerequisites
- **Node.js**: `>= 22.x`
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
| `users` | Multi-role accounts (admin, lawyer, client, assistant) | PK `id`, UNIQUE `email`, `role` |
| `practice_areas` | Law firm practice areas and specialty descriptions | PK `id`, UNIQUE `slug`, INDEX `slug`, `status`, `created_at` |
| `attorneys` | Attorney bios, bar admissions, titles, and photos | PK `id`, UNIQUE `slug`, INDEX `slug`, `status`, `created_at` |
| `site_content` | Dynamic firm content, hero copy, and metadata | PK `id`, UNIQUE `section_key`, INDEX `section_key`, `status` |
| `court` | Court registry and jurisdictions | PK `id`, `name` |
| `case_type` | Case categorization | PK `id`, `name` |
| `assistant` | Legal assistant profiles | PK `id`, `user_id` FK |
| `cases` | Core client litigation records | PK `id`, `case_number`, `client_id` FK |
| `case_detail` | Hearing history, orders, diary | PK `id`, `case_id` FK |
| `case_documents` | Document vault (Supabase Storage) | PK `id`, `case_id` FK |
| `contacts` | Website consultation inquiry submissions | PK `id`, INDEX `status`, `created_at` |
| `subscriptions` | Subscription plans & retainer records | PK `id`, `user_id` FK |

---

## 🔐 Security & RLS Policy Isolation

- **Row Level Security (RLS)** is enabled across all application tables.
- **Intake Isolation**: The `contacts` table strictly allows `anon` role **INSERT ONLY**. Anonymous visitors cannot SELECT, UPDATE, or DELETE consultation entries.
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

Current version: **1.3.6**


## Consultation request and executive dashboard (v1.3.1 audit follow-up)

- `/consultation-booking`: submits preferred date/time as an **unconfirmed request** to the existing contacts intake workflow. It does not reserve a calendar slot.
- `/admin/executive-dashboard`: authenticated admin-only counts of cases, client accounts, contacts and case files.
- Existing differentiators: client portal, case timeline, document vault, notifications, white-label branding. **Document versioning metadata is supported; the version-selection UI remains pending.**

## Live demo verification (must be completed by the seller)

Live URL: https://nexora-case-manager.vercel.app/

1. Deploy this updated source to the URL above. Uploading a ZIP to Vibe96 does **not** deploy it to Vercel.
2. Set demo-only Supabase credentials in Vercel environment settings. Apply `database/schema.sql` and `database/seed.sql` to an isolated demo database.
3. Set a unique demo admin account via `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH`; never publish production credentials.
4. Provision a fictional client account using the documented demo setup script; verify both logins, sample cases and document access.
5. Provide time-limited demo credentials to reviewers through a secure channel, **not in this publicly distributed source archive**.

**Deployment checks are environment-specific:** a source build does not verify live Supabase migrations, Vercel environment variables, or admin/client logins. Run the steps in `HowToSetup.md` against an isolated demo before claiming those checks passed.

## v1.3.3 Document versions

Run `database/migrations/004_case_file_versions.sql` for existing installations, or use the updated schema on a fresh project. Admin uploads may optionally include `previous_file_id` in FormData to append a version of a file in the same case. Earlier versions remain in storage. This is a server-side versioning foundation; the existing upload UI does not yet expose a version selector.

## Audit evidence and limitations

- SQL schema contains `users`, `cases`, `audit_logs`, `client_accounts`, `case_files`, and RLS statements. `contacts` stores consultation requests, not confirmed appointments.
- Access is enforced by server-side custom signed cookies and service-role operations. This is **not** Supabase Auth session-based RLS. Client ownership is checked by application code; no claim is made that client row policies exist.
- Reviewer demo accounts must be provisioned in an isolated environment and shared privately. No valid accounts or credentials can be manufactured from source alone.
- Dependency installation, build, runtime tests, and deployed demo login require independent verification before resale.

## v1.3.5 Security evidence
- `lib/file-access-policy.ts` and `app/api/files/[fileId]/route.ts`: only admins or clients with case access and a shared file can download.
- `app/cases/page.tsx`: public status lookup checks exact normalized mobile, generic errors, and bounded per-instance throttling. For distributed production rate limiting, configure a shared rate limiter.
- `database/schema.sql`: existing private tables have RLS enabled but use service-role server authorization, **not** Supabase Auth client RLS. Do not claim otherwise.
- `tests/booking.test.ts`, `tests/file-access-policy.test.ts`: pure-function unit tests.
- Reviewer accounts must be provisioned separately; never publish credentials in source code.

