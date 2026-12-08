# Vibe96 Audit Remediation: v1.3.3

## Changes
- Version metadata aligned in package.json and package-lock.json.
- Explicit Next.js standalone output for Docker.
- Versioned case-file metadata and additive migration 004. Admin-only upload can receive previous_file_id to create a new version without overwriting prior objects.
- Existing consultation request and executive dashboard routes retained.
- README now documents actual authentication/RLS model and demo requirements rather than claiming Supabase Auth integration.

## Still required before Vibe96 resubmission
- Deploy this revision to Vercel, apply migration, create demo-only admin/client users, seed realistic sample cases and files, and manually verify login.
- Complete client/staff/admin Supabase Auth and policy design if Vibe96 strictly requires Supabase sessions; current system uses custom JWT and server-side authorization.
- Add test runner and booking/component coverage after resolving npm dependencies.
- Verify npm ci, lint, test, build and npm audit in a network-enabled environment.
- Do not publish secrets or real reviewer passwords in this source ZIP.
