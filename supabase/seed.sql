-- Deterministic badge catalog for Phase 1 (see .agents/PHASE1.md section 3).
-- game_type values are mapped to the implemented catalog ids in src/games/types.ts
-- (speed_focus -> stroop-test, spot_the_difference -> selective-focus,
-- maze_navigation -> pattern-matrix; those games are not implemented yet).

INSERT INTO public.achievements (id, slug, title, description, category, tier, icon_name, xp_reward, target_value, criteria)
VALUES
    ('00000000-0000-4000-8000-000000000001', 'eidetic-recall', 'Eidetic Recall', 'Score 1500+ with 100% accuracy in Sequence Recall', 'memory', 'gold', 'brain', 300, 1,
     '{"type": "single_session", "game_type": "sequence-recall", "min_accuracy": 100, "min_score": 1500}'),
    ('00000000-0000-4000-8000-000000000002', 'card-shark', 'Card Shark', 'Complete 25 Card Matching sessions', 'memory', 'silver', 'layers', 200, 25,
     '{"type": "cumulative_sessions", "game_type": "card-matching"}'),
    ('00000000-0000-4000-8000-000000000003', 'hyper-focus', 'Hyper Focus', 'Answer within 400ms at 95%+ accuracy in Stroop Test', 'attention', 'gold', 'zap', 300, 1,
     '{"type": "single_session", "game_type": "stroop-test", "max_reaction_ms": 400, "min_accuracy": 95}'),
    ('00000000-0000-4000-8000-000000000004', 'eagle-eye', 'Eagle Eye', 'Score 100% accuracy in Selective Focus', 'attention', 'bronze', 'eye', 100, 1,
     '{"type": "single_session", "game_type": "selective-focus", "min_accuracy": 100}'),
    ('00000000-0000-4000-8000-000000000005', 'maze-runner', 'Maze Runner', 'Score 100% accuracy in Pattern Matrix (maze game pending)', 'problem_solving', 'silver', 'compass', 200, 1,
     '{"type": "single_session", "game_type": "pattern-matrix", "max_reaction_ms": 15000, "min_accuracy": 100}'),
    ('00000000-0000-4000-8000-000000000006', 'logic-architect', 'Logic Architect', 'Complete 50 problem-solving sessions', 'problem_solving', 'platinum', 'puzzle', 500, 50,
     '{"type": "cumulative_sessions", "category": "problem_solving"}'),
    ('00000000-0000-4000-8000-000000000007', 'cortex-initiate', 'Cortex Initiate', 'Complete 10 training sessions of any kind', 'global', 'bronze', 'rocket', 100, 10,
     '{"type": "cumulative_sessions"}')
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    category = EXCLUDED.category,
    tier = EXCLUDED.tier,
    icon_name = EXCLUDED.icon_name,
    xp_reward = EXCLUDED.xp_reward,
    target_value = EXCLUDED.target_value,
    criteria = EXCLUDED.criteria;
