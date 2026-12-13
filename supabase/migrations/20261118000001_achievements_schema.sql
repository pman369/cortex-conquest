-- Phase 1: Achievement System & Badges
-- Achievements catalog + per-user progress junction.
-- Unlock evaluation happens server-side (see 20261118000003_achievement_engine.sql)
-- so badges cannot be spoofed from the client.

-- Only the owner can see their own achievements
CREATE POLICY "Users can view own achievements"
  ON public.achievements
  FOR SELECT
  USING ((select auth.uid()) = user_id);

-- Or public read of completed/global achievements only
CREATE POLICY "Public can view completed achievements"
  ON public.achievements
  FOR SELECT
  USING (is_public = true OR completed_at IS NOT NULL);