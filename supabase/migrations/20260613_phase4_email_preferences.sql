-- Phase 4: Intelligence & Admin
-- Table: email_preferences
-- Tracks user email opt-in/out preferences for weekly digests and marketing

CREATE TABLE IF NOT EXISTS public.email_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  weekly_digest BOOLEAN NOT NULL DEFAULT TRUE,
  marketing_emails BOOLEAN NOT NULL DEFAULT FALSE,
  unsubscribed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.email_preferences ENABLE ROW LEVEL SECURITY;

-- Users can manage their own email preferences
CREATE POLICY "Users can manage their own email preferences"
  ON public.email_preferences FOR ALL
  USING (auth.uid() = user_id);

-- Auto-create email preferences row when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user_email_prefs()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.email_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: create email preferences row after profile is created
DROP TRIGGER IF EXISTS on_profile_created_create_email_prefs ON public.profiles;
CREATE TRIGGER on_profile_created_create_email_prefs
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_email_prefs();
