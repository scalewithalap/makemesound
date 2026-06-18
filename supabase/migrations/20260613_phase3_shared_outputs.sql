-- Phase 3: Growth & Virality
-- Table: shared_outputs
-- Tracks publicly shared transformation outputs with unique slugs and view counts

CREATE TABLE IF NOT EXISTS public.shared_outputs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  share_slug TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  view_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT shared_outputs_slug_unique UNIQUE (share_slug)
);

-- Index for fast slug lookups (only active shares)
CREATE INDEX IF NOT EXISTS idx_shared_outputs_slug
  ON public.shared_outputs (share_slug)
  WHERE is_active = TRUE;

-- Index for user's shared outputs
CREATE INDEX IF NOT EXISTS idx_shared_outputs_user_id
  ON public.shared_outputs (user_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.shared_outputs ENABLE ROW LEVEL SECURITY;

-- Users can manage their own shared outputs (create, update, delete)
CREATE POLICY "Users can manage their own shared outputs"
  ON public.shared_outputs FOR ALL
  USING (auth.uid() = user_id);

-- Anyone can read active shared outputs (public sharing)
CREATE POLICY "Anyone can view active shared outputs"
  ON public.shared_outputs FOR SELECT
  USING (is_active = TRUE);
