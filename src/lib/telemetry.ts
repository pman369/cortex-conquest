import type { GameCategory } from '../types';

// Canonical mapping of game catalog ids to cognitive domains.
export const GAME_CATEGORIES: Record<string, GameCategory> = {
  'card-matching': 'memory',
  'sequence-recall': 'memory',
  'spatial-memory': 'memory',
  'n-back': 'attention',
  'stroop-test': 'attention',
  'selective-focus': 'attention',
  'pattern-matrix': 'problem-solving',
  'arithmetic-challenge': 'problem-solving',
  'logic-grid': 'problem-solving',
};

export function categoryForGame(gameId: string): GameCategory | null {
  return GAME_CATEGORIES[gameId] ?? null;
}

// DB enum uses snake_case; the frontend uses kebab-case.
export function toDbCategory(category: GameCategory): string {
  return category === 'problem-solving' ? 'problem_solving' : category;
}

export interface SessionTelemetry {
  accuracy: number | null;
  avg_reaction_time_ms: number | null;
  streak_count: number | null;
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) return Number(value);
  return null;
}

// Normalizes the per-game metadata payload emitted at round end into the
// telemetry columns persisted on game_results.
export function extractTelemetry(metadata: Record<string, unknown>): SessionTelemetry {
  const correct = toNumber(metadata.correct);
  const total = toNumber(metadata.total);
  const accuracy =
    correct !== null && total !== null && total > 0
      ? Math.round((correct / total) * 100)
      : null;

  const rawTimes = Array.isArray(metadata.reaction_times_ms)
    ? (metadata.reaction_times_ms as unknown[])
    : [];
  const times = rawTimes.map(toNumber).filter((n): n is number => n !== null);
  const avgReaction =
    times.length > 0 ? Math.round(times.reduce((sum, t) => sum + t, 0) / times.length) : null;

  return {
    accuracy,
    avg_reaction_time_ms: avgReaction,
    streak_count: toNumber(metadata.streak_count),
  };
}
