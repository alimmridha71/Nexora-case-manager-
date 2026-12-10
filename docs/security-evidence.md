# Security control map

This map points reviewers to the implementation. The app uses custom signed sessions and server-side Supabase service-role access; it does not use Supabase Auth sessions or per-user `auth.uid()` RLS. Private tables have RLS enabled without `anon` or `authenticated` policies. Service-role access is restricted to server code.

| Control | Implementation | Check |
|---|---|---|
| Production secret requirements | `instrumentation.ts`, `lib/config.ts` | Production startup requires `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, a 32-character `SESSION_SECRET`, and Supabase URL/keys. Production rejects plaintext `ADMIN_DEFAULT_PASSWORD`. |
| Admin page/API guard | `middleware.ts`, `lib/auth/session.ts`, `app/actions/*.ts`, `app/api/admin/cases/route.ts` | Server actions call `requireAdmin()`; admin API handlers call `verifyAdminSession()` themselves. Middleware is defense in depth. |
| Client page and record scope | `app/client/cases/[caseId]/page.tsx`, `lib/client-data.ts` | Each request verifies the client session and checks the `client_case_access` grant for the exact case ID. Unknown or unshared cases return not found. |
| Signed file download | `app/api/files/[fileId]/route.ts`, `lib/file-access-policy.ts`, `lib/storage.ts` | The route authenticates before the service-role query, checks client status, case grant and `client_visible`, then returns a short-lived signed URL. |
| Scoped case writes | `lib/cases-service.ts`, `app/actions/cases.ts` | Zod validates case IDs; updates and deletes chain `.eq('case_id', caseId)`. Server-action callers require an admin session before delegation. |
| Public consultation intake | `app/api/intake/route.ts`, `app/actions/intake.ts`, `database/schema.sql` | 16 KiB request limit, Zod validation, hidden honeypot, per-instance IP throttle, and anonymous INSERT-only access to `consultations`. No other table is writable by the route. |
| Public status lookup | `app/cases/page.tsx`, `lib/auth/throttle.ts` | Bounded case reference, minimum verifier length, generic mismatch/not-found error, throttling, and minimal status fields only. |
| Database access | `database/schema.sql`, `database/migrations/001_*.sql`–`007_*.sql` | Tables enable RLS. Published content has narrow public read policies; consultation intake has INSERT only; private data is server-only. Foreign keys, indexes and delete behavior are defined alongside tables. |
| Automated checks | `tests/`, `.github/workflows/ci.yml` | Vitest auth/booking/access tests, rendered document-version component test, lint, dependency audit and production build. |

The in-memory throttles are best-effort per application instance. Deployments requiring a hard cross-instance quota should configure a shared rate-limiting service.
