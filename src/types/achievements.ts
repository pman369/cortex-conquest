export type AchievementCategory = 'memory' | 'attention' | 'problem_solving' | 'streak' | 'global';
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface Achievement {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  icon_name: string;
  xp_reward: number;
  target_value: number;
}

export interface UserAchievementProgress {
  id: string;
  achievement_id: string;
  current_value: number;
  is_unlocked: boolean;
  unlocked_at: string | null;
  is_notified: boolean;
  achievement: Achievement;
}

export interface GameSessionTelemetry {
  game_type: string;
  category: 'memory' | 'attention' | 'problem_solving';
  score: number;
  accuracy: number; // 0 to 100
  avg_reaction_time_ms: number;
  difficulty_level: number;
}
