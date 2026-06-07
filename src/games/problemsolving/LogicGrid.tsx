import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

const ITEMS = ['A', 'B', 'C', 'D', 'E'];

interface Clue {
  text: string;
}

interface Puzzle {
  size: number;
  solution: number[];
  clues: Clue[];
  grid: (string | null)[][];
}

function generatePuzzle(_difficulty: number): Puzzle {
  const size = 3 + _difficulty;
  const items = ITEMS.slice(0, size);
  const solution = [...Array(size).keys()].sort(() => Math.random() - 0.5);

  const grid: (string | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
  items.forEach((item, idx) => {
    grid[idx][solution[idx]] = item;
  });

  const clues: Clue[] = [];
  for (let i = 0; i < size; i++) {
    if (solution[i] !== i) {
      clues.push({ text: `${items[i]} is not in position ${i + 1}` });
    }
  }

  for (let i = 0; i < size - 1; i++) {
    if (solution[i] < solution[i + 1]) {
      clues.push({ text: `${items[i]} comes before ${items[i + 1]}` });
    }
  }

  clues.push({
    text: `${items[solution[0]]} is in position ${solution[0] + 1}`,
  });

  return { size, solution, clues: clues.slice(0, 3 + _difficulty), grid };
}

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function LogicGrid({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [placements, setPlacements] = useState<Record<number, string>>({});
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const maxRounds = 5 + difficulty;

  useEffect(() => {
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase !== 'playing') return;
    setPuzzle(generatePuzzle(difficulty));
    setPlacements({});
    setSelectedItem(null);
  }, [round, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCellClick = (posIdx: number) => {
    if (!selectedItem || !puzzle) return;
    const newPlacements = { ...placements };

    const existingItem = Object.entries(newPlacements).find(([, v]) => v === selectedItem);
    if (existingItem) delete newPlacements[Number(existingItem[0])];

    if (newPlacements[posIdx] === selectedItem) {
      delete newPlacements[posIdx];
    } else {
      newPlacements[posIdx] = selectedItem;
    }
    setPlacements(newPlacements);

    if (Object.keys(newPlacements).length === puzzle.size) {
      const isCorrect = puzzle.solution.every((solItem, idx) => newPlacements[idx] === ITEMS[solItem as unknown as number]);
      if (isCorrect) {
        addScore(20 * difficulty);
        if (round >= maxRounds) {
          onComplete(endGame({ rounds: round }));
        } else {
          setTimeout(() => setRound((r) => r + 1), 500);
        }
      } else {
        onComplete(endGame({ rounds: round - 1 }));
      }
    }
  };

  if (state.phase === 'results') {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">🧠</span>
        <h2 className="text-2xl font-bold mt-4">Game Over</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points · {round} rounds</p>
      </div>
    );
  }

  if (!puzzle) return null;

  const items = ITEMS.slice(0, puzzle.size);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Round <span className="text-white font-bold">{round}</span>/{maxRounds}</p>
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
      </div>

      <div className="space-y-2">
        <p className="text-sm text-white/40 font-medium">Clues:</p>
        {puzzle.clues.map((clue, idx) => (
          <p key={idx} className="text-sm text-white/70 bg-white/5 rounded-lg px-3 py-1.5">
            • {clue.text}
          </p>
        ))}
      </div>

      <div className="flex justify-center gap-4">
        {items.map((item) => (
          <button
            key={item}
            onClick={() => setSelectedItem(selectedItem === item ? null : item)}
            className={`px-4 py-2 rounded-lg text-sm font-bold border transition-all ${
              selectedItem === item
                ? 'bg-cortex-600 border-cortex-400 text-white'
                : Object.values(placements).includes(item)
                  ? 'bg-green-600/30 border-green-500/50 text-white/60'
                  : 'bg-white/5 border-white/20 text-white/60 hover:bg-white/10'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div
        className="grid gap-2 mx-auto"
        style={{ gridTemplateColumns: `repeat(${puzzle.size}, 1fr)`, maxWidth: `${puzzle.size * 5}rem` }}
      >
        {Array.from({ length: puzzle.size }).map((_, posIdx) => (
          <motion.button
            key={posIdx}
            onClick={() => handleCellClick(posIdx)}
            className={`aspect-square rounded-xl border text-sm font-bold flex items-center justify-center transition-all ${
              placements[posIdx]
                ? 'bg-green-600/30 border-green-500 text-white'
                : 'bg-white/5 border-white/10 hover:bg-white/15'
            }`}
            whileTap={{ scale: 0.95 }}
          >
            {placements[posIdx] || `?`}
          </motion.button>
        ))}
      </div>

      <p className="text-center text-sm text-white/40">
        Select an item, then click a position to place it
      </p>
    </div>
  );
}
