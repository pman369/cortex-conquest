-- Phase 1: Achievement telemetry on game_results.
-- ADR-001: PHASE1.md assumed a game_sessions table; the repo persists sessions
-- in game_results, so telemetry columns are added there instead of creating a
-- duplicate table. Columns are nullable: legacy rows and games that have not
-- been instrumented yet simply do not qualify for performance badges.

ALTER TABLE public.game_results
    ADD COLUMN IF NOT EXISTS category TEXT,
    ADD COLUMN IF NOT EXISTS accuracy NUMERIC,
    ADD COLUMN IF NOT EXISTS avg_reaction_time_ms INTEGER,
    ADD COLUMN IF NOT EXISTS streak_count INTEGER;

ALTER TABLE public.game_results
    ADD CONSTRAINT game_results_category_check
    CHECK (category IS NULL OR category IN ('memory', 'attention', 'problem_solving'));

ALTER TABLE public.game_results
    ADD CONSTRAINT game_results_accuracy_check
    CHECK (accuracy IS NULL OR (accuracy >= 0 AND accuracy <= 100));

-- Supports the cumulative-session counts evaluated by the achievement trigger
CREATE INDEX IF NOT EXISTS idx_game_results_user_category
    ON public.game_results(user_id, category);
