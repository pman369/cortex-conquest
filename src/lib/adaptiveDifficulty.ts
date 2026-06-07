export const DIFFICULTY_LEVELS = [1, 2, 3, 4, 5] as const;
export type DifficultyLevel = typeof DIFFICULTY_LEVELS[number];

const RATING_K = 32;
const INITIAL_RATING = 1200;

const DIFFICULTY_RATING_THRESHOLDS = [
  { min: 0, level: 1 },
  { min: 1100, level: 2 },
  { min: 1300, level: 3 },
  { min: 1500, level: 4 },
  { min: 1700, level: 5 },
];

export interface CategoryRating {
  memory: number;
  attention: number;
  'problem-solving': number;
}

export function getDefaultRatings(): CategoryRating {
  return { memory: INITIAL_RATING, attention: INITIAL_RATING, 'problem-solving': INITIAL_RATING };
}

export function ratingToDifficulty(rating: number): DifficultyLevel {
  for (let i = DIFFICULTY_RATING_THRESHOLDS.length - 1; i >= 0; i--) {
    if (rating >= DIFFICULTY_RATING_THRESHOLDS[i].min) {
      return DIFFICULTY_RATING_THRESHOLDS[i].level as DifficultyLevel;
    }
  }
  return 1;
}

export function difficultyToRating(level: DifficultyLevel): number {
  const idx = DIFFICULTY_RATING_THRESHOLDS.findIndex((t) => t.level === level);
  return idx >= 0 ? DIFFICULTY_RATING_THRESHOLDS[idx].min + 50 : INITIAL_RATING;
}

export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

export function updateRating(
  currentRating: number,
  score: number,
  maxPossibleScore: number,
  difficulty: DifficultyLevel,
): number {
  const opponentRating = difficultyToRating(difficulty);
  const normalizedScore = maxPossibleScore > 0 ? score / maxPossibleScore : 0;
  const expected = expectedScore(currentRating, opponentRating);
  const newRating = currentRating + RATING_K * (normalizedScore - expected);
  return Math.max(0, Math.round(newRating));
}

export function suggestDifficulty(
  rating: number,
  recentScores: { score: number; maxScore: number }[],
): DifficultyLevel {
  if (recentScores.length === 0) {
    return ratingToDifficulty(rating);
  }

  const avgPerformance = recentScores.reduce((sum, s) => sum + (s.maxScore > 0 ? s.score / s.maxScore : 0), 0) / recentScores.length;

  let adjustedRating = rating;
  if (avgPerformance > 0.8) adjustedRating += 100;
  else if (avgPerformance > 0.6) adjustedRating += 50;
  else if (avgPerformance < 0.3) adjustedRating -= 100;

  return ratingToDifficulty(adjustedRating);
}
