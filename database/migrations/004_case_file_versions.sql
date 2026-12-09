-- Apply to existing installations before deploying versioned uploads.
ALTER TABLE public.case_files ADD COLUMN IF NOT EXISTS version_group_id UUID;
ALTER TABLE public.case_files ADD COLUMN IF NOT EXISTS version_number INTEGER NOT NULL DEFAULT 1;
CREATE INDEX IF NOT EXISTS idx_case_files_versions ON public.case_files(version_group_id, version_number DESC);
-- Existing files keep version_group_id NULL and remain accessible.
