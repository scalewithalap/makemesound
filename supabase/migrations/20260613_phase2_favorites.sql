-- Phase 2: Engagement & Stickiness
-- Table: favorites
-- Stores user-favorited transformation outputs for quick access

CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT favorites_user_message_unique UNIQUE (user_id, message_id)
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_favorites_message_id ON public.favorites (message_id);

-- Enable Row Level Security
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Users can manage (SELECT, INSERT, UPDATE, DELETE) their own favorites
CREATE POLICY "Users can manage their own favorites"
  ON public.favorites FOR ALL
  USING (auth.uid() = user_id);
