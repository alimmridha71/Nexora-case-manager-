# Nexora Case Manager: Phase 1 Security and Runtime Fixes

## Applied changes
1. `app/api/files/[fileId]/route.ts`: authenticate before privileged file metadata lookup. Client file visibility and case ownership checks remain mandatory.
2. `lib/auth/password.ts`: fail closed in production when `ADMIN_PASSWORD_HASH` is absent. No production plaintext fallback.
3. Node 22 alignment in `.nvmrc`, `Dockerfile`, CI, package engines and root lockfile metadata.
4. Package and lockfile version metadata aligned at 1.3.1.

## Important: NOT YET RESUBMISSION READY
- Rotate ALL Supabase database passwords, service-role and secret keys, legacy JWT signing secrets, admin passwords and session secrets that were stored in the supplied outer RAR's text files. Do not reuse the old values.
- The original outer RAR includes secrets; **do not upload or share that RAR**. This ZIP is made from the inner source archive, excluding the outer credential notes.
- Review authorization across all server actions, public case lookup enumeration/rate limits, dependency advisories, and documentation consistency.
- Run `npm ci`, `npm run lint`, `npm test`, `npm run build`, `npm run audit:prod` on Node 22. These commands have not been successfully run as part of this phase.
- Test admin/client logins and private file download authorization against a disposable Supabase environment before submission.
