-- Phase 1: Achievement System & Badges
-- Achievements catalog + per-user progress junction.
-- Unlock evaluation happens server-side (see 20261118000003_achievement_engine.sql)
-- so badges cannot be spoofed from the client.

CREATE TYPE achievement_category AS ENUM ('memory', 'attention', 'problem_solving', 'streak', 'global');
CREATE TYPE achievement_tier AS ENUM ('bronze', 'silver', 'gold', 'platinum');

CREATE TABLE public.achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category achievement_category NOT NULL,
    tier achievement_tier NOT NULL DEFAULT 'bronze',
    icon_name TEXT NOT NULL, -- maps to lucide-react keys via src/components/achievements/icons.ts
    xp_reward INTEGER NOT NULL DEFAULT 100,
    target_value NUMERIC NOT NULL DEFAULT 1, -- drives progress bars (e.g. 10 sessions, 7-day streak)
    criteria JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
    current_value NUMERIC NOT NULL DEFAULT 0,
    is_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
    unlocked_at TIMESTAMPTZ,
    is_notified BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, achievement_id)
);

CREATE INDEX idx_user_achievements_user ON public.user_achievements(user_id, is_unlocked);
CREATE INDEX idx_achievements_category ON public.achievements(category);

ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can read the badge catalog
CREATE POLICY "Public read access for achievements catalog"
    ON public.achievements FOR SELECT
    TO authenticated USING (true);

-- Users can only read their own achievement progress
CREATE POLICY "Users can view own achievement progress"
    ON public.user_achievements FOR SELECT
    TO authenticated USING (auth.uid() = user_id);

-- Users can acknowledge (mark notified) their own badge unlocks
CREATE POLICY "Users can acknowledge badge notifications"
    ON public.user_achievements FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Realtime broadcasts drive the frontend unlock toast
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_achievements;
