import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

const TARGET_SYMBOLS = ['★', '●', '◆', '▲'];
const DISTRACTOR_SYMBOLS = ['☆', '○', '◇', '△', '□', '♡'];

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function SelectiveFocus({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const [grid, setGrid] = useState<string[]>([]);
  const [targetSymbol, setTargetSymbol] = useState('');
  const [round, setRound] = useState(1);
  const gridSize = 4 + difficulty;
  const maxRounds = 10 + difficulty * 2;

  useEffect(() => {
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase !== 'playing') return;
    const target = TARGET_SYMBOLS[Math.floor(Math.random() * TARGET_SYMBOLS.length)];
    setTargetSymbol(target);

    const cells = gridSize * gridSize;
    const targetCount = 1 + Math.floor(Math.random() * 3);
    const available = Array.from({ length: cells }, (_, i) => i);
    const targetPositions = new Set<number>();
    while (targetPositions.size < targetCount) {
      targetPositions.add(available[Math.floor(Math.random() * available.length)]);
    }

    const newGrid = Array.from({ length: cells }, (_, i) => {
      if (targetPositions.has(i)) return target;
      const allDistractors = DISTRACTOR_SYMBOLS.concat(
        TARGET_SYMBOLS.filter((s) => s !== target)
      );
      return allDistractors[Math.floor(Math.random() * allDistractors.length)];
    });
    setGrid(newGrid);
  }, [round, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClick = (symbol: string, idx: number) => {
    if (symbol === targetSymbol) {
      addScore(10 * difficulty);
      const newGrid = [...grid];
      newGrid[idx] = '✓';
      setGrid(newGrid);

      if (!newGrid.some((s) => s === targetSymbol)) {
        if (round >= maxRounds) {
          onComplete(endGame({ rounds: round }));
        } else {
          setTimeout(() => setRound((r) => r + 1), 300);
        }
      }
    } else {
      onComplete(endGame({ rounds: round - 1, gridSize }));
    }
  };

  if (state.phase === 'results') {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">🎯</span>
        <h2 className="text-2xl font-bold mt-4">Game Over</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points · {round} rounds</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Round <span className="text-white font-bold">{round}</span>/{maxRounds}</p>
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
      </div>

      <p className="text-center">
        Find all: <span className="text-3xl ml-2">{targetSymbol}</span>
      </p>

      <div
        className="grid gap-2 mx-auto"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)`, maxWidth: `${gridSize * 3.5}rem` }}
      >
        {grid.map((symbol, idx) => (
          <motion.button
            key={idx}
            onClick={() => handleClick(symbol, idx)}
            className={`aspect-square rounded-lg text-xl flex items-center justify-center border transition-all ${
              symbol === '✓'
                ? 'bg-green-600/30 border-green-500'
                : 'bg-white/5 border-white/10 hover:bg-white/15'
            }`}
            whileTap={{ scale: 0.9 }}
            disabled={symbol === '✓'}
          >
            {symbol === '✓' ? '✓' : symbol}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
