import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

const COLORS = [
  { name: 'Red', value: '#ef4444' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Yellow', value: '#eab308' },
  { name: 'Purple', value: '#a855f7' },
];

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function StroopTest({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const [word, setWord] = useState('');
  const [color, setColor] = useState('');
  const [round, setRound] = useState(1);
  const maxRounds = 15 + difficulty * 5;

  useEffect(() => {
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase !== 'playing') return;
    const wordColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    const textColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    setWord(wordColor.name);
    setColor(textColor.value);
  }, [round, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnswer = (selectedColor: string) => {
    const correctColor = COLORS.find((c) => c.value === color)!.name;
    if (selectedColor === correctColor) {
      addScore(10 * difficulty);
      if (round >= maxRounds) {
        onComplete(endGame({ rounds: round }));
      } else {
        setRound((r) => r + 1);
      }
    } else {
      onComplete(endGame({ rounds: round - 1 }));
    }
  };

  if (state.phase === 'results') {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">🎨</span>
        <h2 className="text-2xl font-bold mt-4">Game Over</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points · {round} rounds</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Round <span className="text-white font-bold">{round}</span>/{maxRounds}</p>
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
      </div>

      <motion.div
        key={round}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-6xl font-bold text-center py-12"
        style={{ color }}
      >
        {word}
      </motion.div>

      <p className="text-center text-sm text-white/40">What is the INK color (not the word)?</p>

      <div className="flex justify-center gap-3 flex-wrap">
        {COLORS.map(({ name, value }) => (
          <button
            key={name}
            onClick={() => handleAnswer(name)}
            className="w-20 h-20 rounded-xl border-2 border-white/20 hover:border-white/40 transition-all"
            style={{ backgroundColor: value }}
          />
        ))}
      </div>
    </div>
  );
}
