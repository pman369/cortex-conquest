import { useState, useCallback, useRef } from 'react';
import type { GameState, GameResultPayload } from './types';

export function useGameEngine() {
  const [state, setState] = useState<GameState>({
    phase: 'instructions',
    score: 0,
    difficulty: 1,
    startTime: 0,
  });
  const startTimeRef = useRef(0);

  const startGame = useCallback((difficulty = 1) => {
    startTimeRef.current = Date.now();
    setState({ phase: 'playing', score: 0, difficulty, startTime: startTimeRef.current });
  }, []);

  const addScore = useCallback((points: number) => {
    setState((prev) => ({ ...prev, score: prev.score + points }));
  }, []);

  const endGame = useCallback((metadata: GameResultPayload['metadata'] = {}): GameResultPayload => {
    const duration = (Date.now() - startTimeRef.current) / 1000;
    const result: GameResultPayload = {
      score: state.score,
      difficulty: state.difficulty,
      duration_seconds: duration,
      metadata,
    };
    setState((prev) => ({ ...prev, phase: 'results' }));
    return result;
  }, [state.score, state.difficulty]);

  const reset = useCallback(() => {
    setState({ phase: 'instructions', score: 0, difficulty: 1, startTime: 0 });
  }, []);

  return { state, startGame, addScore, endGame, reset };
}
