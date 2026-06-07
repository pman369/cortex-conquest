import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function SpatialMemory({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const gridSize = 3 + difficulty;
  const numActive = 2 + difficulty * 2;
  const [activeCells, setActiveCells] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [phase, setPhase] = useState<'memorize' | 'recall'>('memorize');
  const [round, setRound] = useState(1);

  useEffect(() => {
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase !== 'playing') return;
    const cells = new Set<number>();
    while (cells.size < numActive) {
      cells.add(Math.floor(Math.random() * gridSize * gridSize));
    }
    setActiveCells(cells);
    setSelected(new Set());
    setPhase('memorize');

    const timer = setTimeout(() => setPhase('recall'), 2000 + difficulty * 500);
    return () => clearTimeout(timer);
  }, [round, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCellClick = (idx: number) => {
    if (phase !== 'recall') return;
    const next = new Set(selected);
    if (next.has(idx)) {
      next.delete(idx);
    } else {
      next.add(idx);
    }
    setSelected(next);

    if (next.size === numActive) {
      const correct = [...next].every((c) => activeCells.has(c));
      if (correct) {
        addScore(15 * difficulty * round);
        setTimeout(() => setRound((r) => r + 1), 500);
      } else {
        onComplete(endGame({ rounds: round - 1, grid_size: gridSize }));
      }
    }
  };

  if (state.phase === 'results') {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">📍</span>
        <h2 className="text-2xl font-bold mt-4">Game Over</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points · {round - 1} rounds</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Round <span className="text-white font-bold">{round}</span></p>
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
        <p className="text-cortex-400 text-sm font-medium">{phase === 'memorize' ? '🔵 Memorize' : '🔴 Recall'}</p>
      </div>

      <div
        className="grid gap-2 mx-auto"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)`, maxWidth: `${gridSize * 4}rem` }}
      >
        {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
          const isActive = phase === 'memorize' && activeCells.has(idx);
          const isSelected = selected.has(idx);
          const wasActive = activeCells.has(idx);

          return (
            <motion.button
              key={idx}
              onClick={() => handleCellClick(idx)}
              className={`aspect-square rounded-lg border text-sm font-bold transition-colors ${
                phase === 'memorize'
                  ? isActive
                    ? 'bg-cortex-500 border-cortex-400'
                    : 'bg-white/5 border-white/10'
                  : isSelected
                    ? wasActive
                      ? 'bg-green-500/60 border-green-400'
                      : 'bg-red-500/60 border-red-400'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
              whileTap={{ scale: 0.95 }}
              disabled={phase === 'memorize'}
            >
              {phase === 'recall' && isSelected && (wasActive ? '✓' : '✗')}
            </motion.button>
          );
        })}
      </div>
      <p className="text-center text-sm text-white/40">
        {phase === 'memorize' ? 'Remember the highlighted cells' : `Select the ${numActive} cells you memorized`}
      </p>
    </div>
  );
}
