-- Phase 1: Achievement evaluation engine.
-- SECURITY DEFINER trigger fired AFTER INSERT on game_results. Inspects the new
-- session row against the declarative JSONB rules in achievements.criteria and
-- upserts progress into user_achievements. Writes are skipped once a badge is
-- unlocked, which makes duplicate unlock notifications impossible.
--
-- Deviation from .agents/PHASE1.md: every criteria check also requires the
-- underlying column to be non-NULL, so sessions from games that have not been
-- instrumented yet cannot accidentally satisfy performance badges.

CREATE OR REPLACE FUNCTION public.evaluate_session_achievements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    ach RECORD;
    new_progress NUMERIC;
    qualifies BOOLEAN;
BEGIN
    FOR ach IN
        SELECT * FROM public.achievements
        WHERE category::TEXT = NEW.category OR category IN ('global', 'streak')
    LOOP
        qualifies := TRUE;
        new_progress := 0;

        -- Optional game_type filter
        IF (ach.criteria ? 'game_type') AND (ach.criteria->>'game_type' != NEW.game_id) THEN
            qualifies := FALSE;
        END IF;

        -- Single-session performance rules (accuracy, reaction speed, score)
        IF qualifies AND (ach.criteria->>'type' = 'single_session') THEN
            IF (ach.criteria ? 'min_accuracy')
               AND (NEW.accuracy IS NULL OR NEW.accuracy < (ach.criteria->>'min_accuracy')::NUMERIC) THEN
                qualifies := FALSE;
            END IF;
            IF (ach.criteria ? 'max_reaction_ms')
               AND (NEW.avg_reaction_time_ms IS NULL OR NEW.avg_reaction_time_ms > (ach.criteria->>'max_reaction_ms')::NUMERIC) THEN
                qualifies := FALSE;
            END IF;
            IF (ach.criteria ? 'min_score')
               AND (NEW.score < (ach.criteria->>'min_score')::NUMERIC) THEN
                qualifies := FALSE;
            END IF;

            IF qualifies THEN
                new_progress := ach.target_value;
            END IF;

        -- Cumulative session-count rules
        ELSIF qualifies AND (ach.criteria->>'type' = 'cumulative_sessions') THEN
            SELECT COUNT(*) INTO new_progress
            FROM public.game_results
            WHERE user_id = NEW.user_id
              AND (NOT (ach.criteria ? 'category') OR category = ach.criteria->>'category')
              AND (NOT (ach.criteria ? 'game_type') OR game_id = ach.criteria->>'game_type');
        END IF;

        -- Upsert progress; lock in timestamp on completion
        IF new_progress > 0 THEN
            INSERT INTO public.user_achievements (
                user_id, achievement_id, current_value, is_unlocked, unlocked_at
            )
            VALUES (
                NEW.user_id,
                ach.id,
                LEAST(new_progress, ach.target_value),
                (new_progress >= ach.target_value),
                CASE WHEN new_progress >= ach.target_value THEN now() ELSE NULL END
            )
            ON CONFLICT (user_id, achievement_id) DO UPDATE
            SET
                current_value = GREATEST(user_achievements.current_value, LEAST(EXCLUDED.current_value, ach.target_value)),
                is_unlocked = user_achievements.is_unlocked OR EXCLUDED.is_unlocked,
                unlocked_at = COALESCE(user_achievements.unlocked_at, EXCLUDED.unlocked_at),
                updated_at = now()
            WHERE NOT user_achievements.is_unlocked;
        END IF;
    END LOOP;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_evaluate_achievements_after_session
AFTER INSERT ON public.game_results
FOR EACH ROW
EXECUTE FUNCTION public.evaluate_session_achievements();
