import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

type Shape = 'circle' | 'square' | 'triangle' | 'diamond';
type Fill = 'solid' | 'outline' | 'hatched';

const SHAPES: Shape[] = ['circle', 'square', 'triangle', 'diamond'];
const FILLS: Fill[] = ['solid', 'outline', 'hatched'];

interface Cell {
  shape: Shape;
  fill: Fill;
}

function generatePattern(_difficulty: number): { matrix: Cell[][]; options: Cell[]; answer: number } {
  const baseShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  const baseFill = FILLS[Math.floor(Math.random() * FILLS.length)];

  const rowVariant = SHAPES[(Math.floor(Math.random() * 3) + 1) % 4];
  const colVariant = FILLS[(Math.floor(Math.random() * 2) + 1) % 3];

  const matrix: Cell[][] = [
    [
      { shape: baseShape, fill: baseFill },
      { shape: rowVariant, fill: baseFill },
    ],
    [
      { shape: baseShape, fill: colVariant },
      { shape: rowVariant, fill: colVariant },
    ],
  ];

  const correctCell = { shape: rowVariant, fill: colVariant };
  const options: Cell[] = [correctCell];
  while (options.length < 4) {
    const s = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const f = FILLS[Math.floor(Math.random() * FILLS.length)];
    if (!options.some((o) => o.shape === s && o.fill === f)) {
      options.push({ shape: s, fill: f });
    }
  }

  const shuffled = options.sort(() => Math.random() - 0.5);
  return { matrix, options: shuffled, answer: shuffled.findIndex((c) => c.shape === correctCell.shape && c.fill === correctCell.fill) };
}

function CellIcon({ shape, fill }: Cell) {
  const color = fill === 'solid' ? 'bg-cortex-500' : fill === 'outline' ? 'border-2 border-cortex-400 bg-transparent' : 'bg-cortex-500/40';

  if (shape === 'circle') return <div className={`w-8 h-8 rounded-full ${color} ${fill === 'outline' ? 'bg-transparent' : ''}`} />;
  if (shape === 'square') return <div className={`w-8 h-8 ${color} ${fill === 'outline' ? 'bg-transparent' : ''}`} />;
  if (shape === 'triangle') return <div className={`w-0 h-0 border-l-[16px] border-r-[16px] border-b-[28px] border-l-transparent border-r-transparent ${fill === 'solid' ? 'border-b-cortex-500' : fill === 'outline' ? 'border-b-cortex-400' : 'border-b-cortex-500/40'}`} />;
  return <div className={`w-8 h-8 rotate-45 ${color} ${fill === 'outline' ? 'bg-transparent' : ''}`} />;
}

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function PatternMatrix({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const correctAnswers = useRef(0);
  const totalAnswers = useRef(0);
  const roundStart = useRef(0);
  const [pattern, setPattern] = useState<{ matrix: Cell[][]; options: Cell[]; answer: number } | null>(null);
  const [round, setRound] = useState(1);
  const maxRounds = 8 + difficulty * 2;

  useEffect(() => {
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase !== 'playing') return;
    roundStart.current = Date.now();
    setPattern(generatePattern(difficulty));
  }, [round, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelect = (idx: number) => {
    if (!pattern) return;
    totalAnswers.current += 1;
    // Event handler: Date.now() is safe here (not called during render)
    // eslint-disable-next-line react-hooks/purity -- event-handler timestamp, not render
    const reactionMs = Date.now() - roundStart.current;
    if (idx === pattern.answer) {
      correctAnswers.current += 1;
      addScore(15 * difficulty);
      if (round >= maxRounds) {
        onComplete(endGame({ rounds: round, correct: correctAnswers.current, total: totalAnswers.current, reaction_times_ms: [reactionMs] }));
      } else {
        setRound((r) => r + 1);
      }
    } else {
      onComplete(endGame({ rounds: round - 1, correct: correctAnswers.current, total: totalAnswers.current, reaction_times_ms: [reactionMs] }));
    }
  };

  if (state.phase === 'results') {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">ðŸ”²</span>
        <h2 className="text-2xl font-bold mt-4">Game Over</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points Â· {round} rounds</p>
      </div>
    );
  }

  if (!pattern) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Round <span className="text-white font-bold">{round}</span>/{maxRounds}</p>
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
      </div>

      <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
        <CellIcon {...pattern.matrix[0][0]} />
        <CellIcon {...pattern.matrix[0][1]} />
        <div className="flex items-center justify-center text-2xl text-cortex-400">?</div>
        <CellIcon {...pattern.matrix[1][0]} />
        <CellIcon {...pattern.matrix[1][1]} />
      </div>

      <p className="text-center text-sm text-white/40">Which shape completes the pattern?</p>

      <div className="flex justify-center gap-4">
        {pattern.options.map((opt, idx) => (
          <motion.button
            key={idx}
            onClick={() => handleSelect(idx)}
            className="w-16 h-16 rounded-xl bg-white/5 border border-white/20 flex items-center justify-center hover:bg-white/15 hover:border-cortex-500 transition-all"
            whileTap={{ scale: 0.95 }}
          >
            <CellIcon {...opt} />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
