import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

const LETTERS = 'ABCDEFGHJKLMNPQRTUVWXYZ';

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function NBack({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const [currentLetter, setCurrentLetter] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const n = 1 + difficulty;

  useEffect(() => {
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextTrial = useCallback(() => {
    const isMatch = Math.random() < 0.3 && history.length >= n;
    const letter = isMatch ? history[history.length - n] : LETTERS[Math.floor(Math.random() * LETTERS.length)];
    setCurrentLetter(letter);
    setHistory((prev) => [...prev, letter]);
    setRound((r) => r + 1);
  }, [history, n]);

  useEffect(() => {
    if (state.phase !== 'playing') return;
    const timer = setTimeout(nextTrial, 2500);
    return () => clearTimeout(timer);
  }, [currentLetter, state.phase]); // eslint-disable-line react-hooks/exhaustive-diffs

  const handleMatch = () => {
    if (history.length >= n && history[history.length - n] === currentLetter) {
      addScore(10 * difficulty);
      const correct = [...history, currentLetter];
      if (correct.length >= 20 + difficulty * 5) {
        onComplete(endGame({ rounds: round, n }));
      }
    }
  };

  const handleNonMatch = () => {
    if (history.length >= n && history[history.length - n] === currentLetter) {
      onComplete(endGame({ rounds: round, n }));
    }
  };

  if (state.phase === 'results') {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">🔁</span>
        <h2 className="text-2xl font-bold mt-4">Game Over</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points · {round} rounds</p>
      </div>
    );
  }

  if (!currentLetter) return null;

  const isMatch = history.length >= n && history[history.length - n] === currentLetter;

  return (
    <div className="space-y-8 text-center">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Round <span className="text-white font-bold">{round}</span></p>
        <p className="text-white/60">N-back: <span className="text-cortex-400 font-bold">{n}</span></p>
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
      </div>

      <motion.div
        key={currentLetter + round}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-8xl font-bold text-white my-12"
      >
        {currentLetter}
      </motion.div>

      <div className="flex justify-center gap-4">
        <button
          onClick={handleMatch}
          className={`px-8 py-4 rounded-xl font-bold text-lg transition-all ${
            isMatch ? 'bg-green-600 hover:bg-green-500' : 'bg-white/10 hover:bg-white/20'
          }`}
        >
          Match {isMatch ? '(✓)' : ''}
        </button>
        <button
          onClick={handleNonMatch}
          className={`px-8 py-4 rounded-xl font-bold text-lg transition-all ${
            !isMatch ? 'bg-red-600/80 hover:bg-red-500' : 'bg-white/10 hover:bg-white/20'
          }`}
        >
          Non-Match
        </button>
      </div>
      <p className="text-sm text-white/40">Is this letter the same as {n} step{n > 1 ? 's' : ''} ago?</p>
    </div>
  );
}
