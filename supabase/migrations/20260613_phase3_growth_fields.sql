-- Phase 3: Growth & Virality
-- Add variation fields to messages table and cancellation feedback to profiles table

-- 1. Modify public.messages table to track variations
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS variation_index INT DEFAULT NULL;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS parent_message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE DEFAULT NULL;

-- Create index for faster variation querying
CREATE INDEX IF NOT EXISTS idx_messages_parent_message_id ON public.messages(parent_message_id);

-- 2. Modify public.profiles table to store cancellation feedback
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cancellation_feedback JSONB DEFAULT NULL;
