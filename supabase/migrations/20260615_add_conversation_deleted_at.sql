-- Migration: Add deleted_at to conversations for soft deletes
ALTER TABLE public.conversations ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Drop the general FOR ALL policy
DROP POLICY IF EXISTS "Users can manage their own conversations" ON public.conversations;

-- Create granular policies
CREATE POLICY "Users can view their own non-deleted conversations"
  ON public.conversations FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert their own conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own conversations"
  ON public.conversations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own conversations"
  ON public.conversations FOR DELETE
  USING (auth.uid() = user_id);
