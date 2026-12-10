-- Migration 005 — make private-table access explicit and pin function search paths.
-- The app uses custom sessions and server-side service-role queries; it does not use
-- Supabase Auth or user-scoped auth.uid() policies. No anon/authenticated access is added.

ALTER FUNCTION public.set_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.purge_expired_revoked_tokens() SET search_path = public, pg_temp;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users', 'court', 'case_type', 'assistant', 'cases', 'case_detail',
    'case_documents', 'subscriptions', 'audit_logs', 'revoked_tokens',
    'client_accounts', 'client_case_access', 'case_events', 'notifications', 'case_files'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'Service role only', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
      'Service role only', t
    );
  END LOOP;
END $$;

