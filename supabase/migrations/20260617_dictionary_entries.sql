-- Phase 5: Dictionary & Personal Vocabulary
-- Table: dictionary_entries
-- Stores user-defined vocabulary rules to preserve terminology during transformations

CREATE TABLE IF NOT EXISTS public.dictionary_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  word TEXT NOT NULL,                          -- The word/phrase (max 60 chars)
  category TEXT NOT NULL DEFAULT 'general',     -- name, brand, technical, slang, general
  preservation_note TEXT,                       -- How to handle during transformation
  correct_spelling TEXT,                        -- Misspelling correction (optional)
  alternatives TEXT[],                          -- Related alternatives/synonyms (optional)
  is_starred BOOLEAN NOT NULL DEFAULT false,    -- Pinned for priority
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Case-insensitive uniqueness for (user_id, word)
CREATE UNIQUE INDEX IF NOT EXISTS idx_dict_user_word_unique ON public.dictionary_entries (user_id, LOWER(word));

-- Indexes for efficient querying and transformation prompt injection
CREATE INDEX IF NOT EXISTS idx_dict_entries_user_id ON public.dictionary_entries (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dict_entries_starred ON public.dictionary_entries (user_id, is_starred DESC, updated_at DESC);

-- Enable Row Level Security
ALTER TABLE public.dictionary_entries ENABLE ROW LEVEL SECURITY;

-- Users can manage (SELECT, INSERT, UPDATE, DELETE) their own dictionary entries
CREATE POLICY "Users can manage their own dictionary entries"
  ON public.dictionary_entries FOR ALL
  USING (auth.uid() = user_id);
