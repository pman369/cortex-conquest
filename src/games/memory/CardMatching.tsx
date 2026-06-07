import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameEngine } from '../useGameEngine';

const EMOJIS = ['🐶', '🐱', '🐸', '🦊', '🐻', '🐼', '🐨', '🦁'];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Card {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

interface Props {
  difficulty: number;
  onComplete: (result: { score: number; difficulty: number; duration_seconds: number; metadata: Record<string, unknown> }) => void;
}

export default function CardMatching({ difficulty, onComplete }: Props) {
  const { state, startGame, addScore, endGame } = useGameEngine();
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const pairs = 4 + difficulty * 2;

  useEffect(() => {
    const emojis = shuffle(EMOJIS).slice(0, pairs);
    const deck = shuffle([...emojis, ...emojis]).map((emoji, i) => ({
      id: i, emoji, flipped: false, matched: false,
    }));
    setCards(deck);
    startGame(difficulty);
  }, [difficulty]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClick = (card: Card) => {
    if (locked || card.flipped || card.matched || state.phase !== 'playing') return;

    const newCards = cards.map((c) => (c.id === card.id ? { ...c, flipped: true } : c));
    setCards(newCards);

    const next = [...selected, card.id];
    if (next.length === 2) {
      setLocked(true);
      const [first, second] = next.map((id) => newCards.find((c) => c.id === id)!);
      if (first.emoji === second.emoji) {
        setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.emoji === first.emoji ? { ...c, matched: true } : c)));
          setSelected([]);
          setLocked(false);
          addScore(10 * difficulty);
          const allMatched = cards.every((c) => c.matched || c.emoji === first.emoji);
          if (allMatched) {
            setTimeout(() => onComplete(endGame({ pairs })), 500);
          }
        }, 400);
      } else {
        setTimeout(() => {
          setCards((prev) => prev.map((c) => (next.includes(c.id) ? { ...c, flipped: false } : c)));
          setSelected([]);
          setLocked(false);
        }, 800);
      }
    } else {
      setSelected(next);
    }
  };

  if (state.phase === 'results') {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">🎉</span>
        <h2 className="text-2xl font-bold mt-4">Game Complete!</h2>
        <p className="text-4xl font-bold text-cortex-400 mt-2">{state.score}</p>
        <p className="text-white/60">points</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60">Score: <span className="text-white font-bold">{state.score}</span></p>
        <p className="text-white/60">Matches: <span className="text-white font-bold">{cards.filter((c) => c.matched).length / 2}/{pairs}</span></p>
      </div>
      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
        <AnimatePresence>
          {cards.map((card) => (
            <motion.button
              key={card.id}
              onClick={() => handleClick(card)}
              className={`aspect-square rounded-xl text-2xl flex items-center justify-center transition-colors ${
                card.matched
                  ? 'bg-green-600/30 border-green-500/50'
                  : card.flipped
                    ? 'bg-white/15 border-white/30'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
              } border`}
              whileTap={{ scale: 0.95 }}
              layout
            >
              {card.flipped || card.matched ? card.emoji : '?'}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <p className="text-center text-sm text-white/40">
        {locked ? 'Processing...' : 'Click two cards to find a match'}
      </p>
    </div>
  );
}
