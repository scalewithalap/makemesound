-- Phase 4: Intelligence & Admin
-- Table: analytics_events
-- Flexible event tracking table for all user actions across the application

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  event_data JSONB NOT NULL DEFAULT '{}',
  session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for querying events by type over time (admin dashboard charts)
CREATE INDEX IF NOT EXISTS idx_analytics_event_type
  ON public.analytics_events (event_type, created_at DESC);

-- Index for querying events by user over time (user activity view)
CREATE INDEX IF NOT EXISTS idx_analytics_user_time
  ON public.analytics_events (user_id, created_at DESC);

-- Index for session-based queries
CREATE INDEX IF NOT EXISTS idx_analytics_session
  ON public.analytics_events (session_id, created_at DESC)
  WHERE session_id IS NOT NULL;

-- Enable Row Level Security
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- No public read access — analytics are accessed via service role key (admin only)
-- The admin dashboard and cron jobs use createAdmin() with the service role key,
-- which bypasses RLS. No user-facing RLS policy is needed.
-- If we want users to see their own events in the future:
-- CREATE POLICY "Users can view their own events"
--   ON public.analytics_events FOR SELECT
--   USING (auth.uid() = user_id);
