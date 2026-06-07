import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

interface Problem {
  display: string;
  answer: number;
}

function generateProblem(difficulty: number): Problem {
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a: number, b: number, answer: number;

  switch (op) {
    case '+':
      a = Math.floor(Math.random() * 20 * difficulty) + 5;
      b = Math.floor(Math.random() * 20 * difficulty) + 5;
      answer = a + b;
      break;
    case '-':
      a = Math.floor(Math.random() * 30 * difficulty) + 10;
      b = Math.floor(Math.random() * a) + 1;
      answer = a - b;
      break;
    default:
      a = Math.floor(Math.random() * 10 * difficulty) + 2;
      b = Math.floor(Math.random() * 10) + 2;
      answer = a * b;
  }

  const display = `${a} ${op} ${b}`;

  const wrongOptions = new Set<number>();
  while (wrongOptions.size < 3) {
    const offset = Math.floor(Math.random() * 10) + 1;
    const variant = Math.random() > 0.5 ? answer + offset : answer - offset;
    if (variant !== answer && variant > 0) wrongOptions.add(variant);
  }

  return { display, answer };
}

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function ArithmeticChallenge({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [round, setRound] = useState(1);
  const maxRounds = 12 + difficulty * 3;

  useEffect(() => {
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase !== 'playing') return;
    setProblem(generateProblem(difficulty));
  }, [round, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnswer = (value: number) => {
    if (!problem) return;
    if (value === problem.answer) {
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
        <span className="text-5xl">➕</span>
        <h2 className="text-2xl font-bold mt-4">Game Over</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points · {round} rounds</p>
      </div>
    );
  }

  if (!problem) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Round <span className="text-white font-bold">{round}</span>/{maxRounds}</p>
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
      </div>

      <motion.div
        key={round}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-5xl font-bold text-center py-8 font-mono"
      >
        {problem.display} = ?
      </motion.div>

      <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
        {[
          { label: problem.answer - 1, value: problem.answer - 1 },
          { label: problem.answer, value: problem.answer },
          { label: problem.answer + 1, value: problem.answer + 1 },
          { label: problem.answer + 2, value: problem.answer + 2 },
        ].sort(() => Math.random() - 0.5).map((opt, idx) => (
          <motion.button
            key={idx}
            onClick={() => handleAnswer(opt.value)}
            className="py-3 rounded-xl bg-white/5 border border-white/20 text-xl font-bold hover:bg-white/15 hover:border-cortex-500 transition-all"
            whileTap={{ scale: 0.95 }}
          >
            {opt.label}
          </motion.button>
        ))}
      </div>
      <p className="text-center text-sm text-white/40">Answer as fast as you can!</p>
    </div>
  );
}
