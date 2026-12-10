-- Migration 007 — canonical consultation intake table and explicit schema names for buyers.
-- Keep existing contacts data/table for backward compatibility.

CREATE TABLE IF NOT EXISTS public.consultations (
  consultation_id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 100),
  email VARCHAR(120),
  phone VARCHAR(30),
  service TEXT NOT NULL DEFAULT 'General Legal Inquiry',
  message TEXT,
  preferred_date DATE,
  preferred_time TIME,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Retained', 'Closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CHECK (email IS NOT NULL OR phone IS NOT NULL),
  CHECK ((preferred_date IS NULL) = (preferred_time IS NULL))
);

CREATE INDEX IF NOT EXISTS idx_consultations_status ON public.consultations(status);
CREATE INDEX IF NOT EXISTS idx_consultations_created_at ON public.consultations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_consultations_preferred_slot ON public.consultations(preferred_date, preferred_time);

ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anon consultation request insert only" ON public.consultations;
CREATE POLICY "Anon consultation request insert only"
  ON public.consultations FOR INSERT TO anon
  WITH CHECK (
    name IS NOT NULL AND length(name) BETWEEN 2 AND 100
    AND (email IS NOT NULL OR phone IS NOT NULL)
  );
DROP POLICY IF EXISTS "Service role only" ON public.consultations;
CREATE POLICY "Service role only" ON public.consultations
  FOR ALL TO service_role USING (true) WITH CHECK (true);
REVOKE ALL ON public.consultations FROM PUBLIC, authenticated;
REVOKE SELECT, UPDATE, DELETE ON public.consultations FROM anon;
GRANT INSERT ON public.consultations TO anon;
GRANT ALL ON public.consultations TO service_role;

-- Canonical names for the existing app tables; invoker security keeps base-table RLS active.
CREATE OR REPLACE VIEW public.clients WITH (security_invoker = true) AS
SELECT client_id, email, full_name, mobile, is_active, created_at FROM public.client_accounts;
CREATE OR REPLACE VIEW public.documents WITH (security_invoker = true) AS
SELECT file_id, case_id, file_name, content_type, size_bytes, client_visible,
       version_group_id, version_number, created_at FROM public.case_files;
REVOKE ALL ON public.clients, public.documents FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.clients, public.documents TO service_role;

