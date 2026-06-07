export type GameCategory = 'memory' | 'attention' | 'problem-solving';

export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  avatar_url?: string;
  created_at: string;
}

export interface GameResult {
  id: string;
  user_id: string;
  game_id: string;
  score: number;
  difficulty: number;
  duration_seconds: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface GameDefinition {
  id: string;
  name: string;
  description: string;
  category: GameCategory;
  icon: string;
  slug: string;
}

export interface Friend {
  id: string;
  user_id: string;
  friend_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}

export interface Challenge {
  id: string;
  challenger_id: string;
  challenged_id: string;
  game_id: string;
  score_to_beat: number;
  status: 'pending' | 'accepted' | 'completed';
  created_at: string;
}
