-- Replace Templates with Library
-- Library stores completed transformations (raw input + generated output + tones + timestamp)
-- instead of reusable input presets like the old templates system.

-- Create the new library table
CREATE TABLE IF NOT EXISTS public.library (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  raw_input TEXT NOT NULL,
  generated_text TEXT NOT NULL,
  parent_tone TEXT NOT NULL,
  sub_tone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for efficient user lookups sorted by recency
CREATE INDEX IF NOT EXISTS idx_library_user_id ON public.library (user_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.library ENABLE ROW LEVEL SECURITY;

-- Users can manage (SELECT, INSERT, DELETE) their own library entries
CREATE POLICY "Users can manage their own library entries"
  ON public.library FOR ALL
  USING (auth.uid() = user_id);

-- Drop old templates table (fully replaced by library)
DROP TABLE IF EXISTS public.templates;
