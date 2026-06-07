export type GameCategory = 'memory' | 'attention' | 'problem-solving';

export interface GameState {
  phase: 'instructions' | 'playing' | 'results';
  score: number;
  difficulty: number;
  startTime: number;
}

export interface GameConfig {
  difficulty: number;
  onComplete: (result: GameResultPayload) => void;
}

export interface GameResultPayload {
  score: number;
  difficulty: number;
  duration_seconds: number;
  metadata: Record<string, unknown>;
}

export const GAMES = [
  {
    id: 'card-matching',
    name: 'Card Matching',
    description: 'Match pairs of cards by remembering their positions',
    category: 'memory' as const,
    icon: '🃏',
    slug: 'card-matching',
  },
  {
    id: 'sequence-recall',
    name: 'Sequence Recall',
    description: 'Remember and repeat increasingly long sequences',
    category: 'memory' as const,
    icon: '🔢',
    slug: 'sequence-recall',
  },
  {
    id: 'spatial-memory',
    name: 'Spatial Memory',
    description: 'Recall the positions of objects in a grid',
    category: 'memory' as const,
    icon: '🧩',
    slug: 'spatial-memory',
  },
  {
    id: 'n-back',
    name: 'N-Back',
    description: 'Identify when a stimulus matches the one N steps ago',
    category: 'attention' as const,
    icon: '🔁',
    slug: 'n-back',
  },
  {
    id: 'stroop-test',
    name: 'Stroop Test',
    description: 'Name the color of a word, not the word itself',
    category: 'attention' as const,
    icon: '🎨',
    slug: 'stroop-test',
  },
  {
    id: 'selective-focus',
    name: 'Selective Focus',
    description: 'Filter out distractions and identify target stimuli',
    category: 'attention' as const,
    icon: '🎯',
    slug: 'selective-focus',
  },
  {
    id: 'pattern-matrix',
    name: 'Pattern Matrix',
    description: 'Identify the missing pattern in a matrix',
    category: 'problem-solving' as const,
    icon: '🔲',
    slug: 'pattern-matrix',
  },
  {
    id: 'arithmetic-challenge',
    name: 'Arithmetic Challenge',
    description: 'Solve arithmetic problems under time pressure',
    category: 'problem-solving' as const,
    icon: '➕',
    slug: 'arithmetic-challenge',
  },
  {
    id: 'logic-grid',
    name: 'Logic Grid',
    description: 'Use clues to deduce the correct arrangement',
    category: 'problem-solving' as const,
    icon: '🧠',
    slug: 'logic-grid',
  },
];
