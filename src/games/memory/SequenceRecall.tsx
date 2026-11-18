import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

const COLORS = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-cyan-500'];

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function SequenceRecall({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const correctRounds = useRef(0);
  const attemptedRounds = useRef(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [showSequence, setShowSequence] = useState(true);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [round, setRound] = useState(1);


  const generateSequence = useCallback(() => {
    const len = 3 + difficulty + Math.floor(round / 2);
    return Array.from({ length: Math.min(len, 12) }, () => Math.floor(Math.random() * COLORS.length));
  }, [difficulty, round]);

  useEffect(() => {
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase !== 'playing') return;
    const seq = generateSequence();
    setSequence(seq);
    setPlayerInput([]);
    setShowSequence(true);

    seq.forEach((colorIdx, i) => {
      setTimeout(() => setActiveIndex(colorIdx), i * 600);
      setTimeout(() => setActiveIndex(-1), i * 600 + 400);
    });

    const totalTime = seq.length * 600 + 500;
    setTimeout(() => setShowSequence(false), totalTime);
  }, [round, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleColorClick = (colorIdx: number) => {
    if (showSequence) return;
    const next = [...playerInput, colorIdx];
    const idx = playerInput.length;

    if (colorIdx !== sequence[idx]) {
      attemptedRounds.current += 1;
      onComplete(endGame({ rounds: round - 1, sequence_length: sequence.length, correct: correctRounds.current, total: attemptedRounds.current }));
      return;
    }

    setPlayerInput(next);

    if (next.length === sequence.length) {
      correctRounds.current += 1;
      attemptedRounds.current += 1;
      addScore(20 * difficulty * round);
      setTimeout(() => setRound((r) => r + 1), 600);
    }
  };

  if (state.phase === 'results') {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">ðŸŽ¯</span>
        <h2 className="text-2xl font-bold mt-4">Game Over</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points Â· {round - 1} rounds</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Round <span className="text-white font-bold">{round}</span></p>
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
      </div>

      <p className="text-center text-sm text-white/40">
        {showSequence ? 'Watch the sequence...' : 'Repeat the sequence!'}
      </p>

      <div className="flex justify-center gap-3">
        {COLORS.map((color, idx) => (
          <motion.button
            key={idx}
            onClick={() => handleColorClick(idx)}
            className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl ${color} ${
              activeIndex === idx ? 'ring-4 ring-white ring-offset-2 ring-offset-slate-950' : ''
            } ${showSequence ? 'cursor-default' : 'cursor-pointer hover:scale-105'}`}
            animate={{ scale: activeIndex === idx ? 1.15 : 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
            disabled={showSequence}
          />
        ))}
      </div>

      <div className="flex justify-center gap-1">
        {Array.from({ length: sequence.length }).map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full ${
              i < playerInput.length ? 'bg-green-500' : 'bg-white/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
