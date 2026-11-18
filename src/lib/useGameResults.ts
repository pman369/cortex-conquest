import { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabase';
import { useAuth } from '../context/AuthContext';
import { categoryForGame, extractTelemetry, toDbCategory } from './telemetry';
import type { GameCategory } from '../types';
import type { GameResultPayload } from '../games/types';
import {
  type CategoryRating,
  type DifficultyLevel,
  getDefaultRatings,
  updateRating,
  suggestDifficulty,
  ratingToDifficulty,
} from './adaptiveDifficulty';

export interface SavedGameResult {
  id: string;
  user_id: string;
  game_id: string;
  score: number;
  difficulty: number;
  duration_seconds: number;
  metadata: Record<string, unknown>;
  category: string | null;
  accuracy: number | null;
  avg_reaction_time_ms: number | null;
  streak_count: number | null;
  created_at: string;
}

export interface GameStats {
  totalGames: number;
  totalScore: number;
  bestScore: number;
  averageScore: number;
  recentResults: SavedGameResult[];
  categoryRatings: CategoryRating;
}

export function useGameResults() {
  const { user } = useAuth();
  const [stats, setStats] = useState<GameStats | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setStats(null);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('game_results')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Failed to load game results:', error);
      setLoading(false);
      return;
    }

    const results = (data || []) as unknown as SavedGameResult[];
    const totalGames = results.length;
    const totalScore = results.reduce((s, r) => s + r.score, 0);
    const bestScore = results.length > 0 ? Math.max(...results.map((r) => r.score)) : 0;
    const averageScore = totalGames > 0 ? Math.round(totalScore / totalGames) : 0;

    const categoryRatings = getDefaultRatings();
    for (const r of results) {
      const category = categoryForGame(r.game_id);
      if (category) {
        const maxScore = r.metadata?.maxPossibleScore as number | undefined;
        categoryRatings[category] = updateRating(
          categoryRatings[category],
          r.score,
          maxScore || r.score * 2,
          (r.difficulty || 1) as DifficultyLevel,
        );
      }
    }

    setStats({ totalGames, totalScore, bestScore, averageScore, recentResults: results, categoryRatings });
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveResult = useCallback(
    async (gameId: string, result: GameResultPayload, category: GameCategory | null) => {
      if (!user) return;

      const telemetry = extractTelemetry(result.metadata);

      const { error } = await supabase.from('game_results').insert({
        user_id: user.id,
        game_id: gameId,
        score: result.score,
        difficulty: result.difficulty,
        duration_seconds: result.duration_seconds,
        metadata: result.metadata,
        category: category ? toDbCategory(category) : null,
        accuracy: telemetry.accuracy,
        avg_reaction_time_ms: telemetry.avg_reaction_time_ms,
        streak_count: telemetry.streak_count,
      });

      if (error) {
        console.error('Failed to save game result:', error);
      } else {
        refresh();
      }
    },
    [user, refresh],
  );

  const getSuggestedDifficulty = useCallback(
    (category: string): DifficultyLevel => {
      if (!stats) return 1;
      const cat = category as keyof CategoryRating;
      const rating = stats.categoryRatings[cat];
      const recent = stats.recentResults
        .filter((r) => categoryForGame(r.game_id) === cat)
        .slice(0, 5)
        .map((r) => ({
          score: r.score,
          maxScore: (r.metadata?.maxPossibleScore as number) || r.score * 2,
        }));
      return suggestDifficulty(rating, recent);
    },
    [stats],
  );

  return { stats, loading, saveResult, getSuggestedDifficulty, refresh };
}

export { ratingToDifficulty };