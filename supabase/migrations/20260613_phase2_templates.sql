-- Phase 2: Engagement & Stickiness
-- Table: templates
-- Stores reusable input+tone preset combinations for one-click reuse

CREATE TABLE IF NOT EXISTS public.templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  input_text TEXT NOT NULL,
  tone_setting TEXT NOT NULL,
  parent_tone TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '📝',
  use_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for efficient user lookups sorted by usage
CREATE INDEX IF NOT EXISTS idx_templates_user_id ON public.templates (user_id, use_count DESC);

-- Enable Row Level Security
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

-- Users can manage (SELECT, INSERT, UPDATE, DELETE) their own templates
CREATE POLICY "Users can manage their own templates"
  ON public.templates FOR ALL
  USING (auth.uid() = user_id);
