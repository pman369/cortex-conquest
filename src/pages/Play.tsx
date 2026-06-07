import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GAMES, type GameResultPayload } from '../games/types';
import { useGameResults } from '../lib/useGameResults';
import CardMatching from '../games/memory/CardMatching';
import SequenceRecall from '../games/memory/SequenceRecall';
import SpatialMemory from '../games/memory/SpatialMemory';
import NBack from '../games/attention/NBack';
import StroopTest from '../games/attention/StroopTest';
import SelectiveFocus from '../games/attention/SelectiveFocus';
import PatternMatrix from '../games/problemsolving/PatternMatrix';
import ArithmeticChallenge from '../games/problemsolving/ArithmeticChallenge';
import LogicGrid from '../games/problemsolving/LogicGrid';

const GAME_MAP: Record<string, React.ComponentType<{ difficulty: number; onComplete: (r: GameResultPayload) => void }>> = {
  'card-matching': CardMatching,
  'sequence-recall': SequenceRecall,
  'spatial-memory': SpatialMemory,
  'n-back': NBack,
  'stroop-test': StroopTest,
  'selective-focus': SelectiveFocus,
  'pattern-matrix': PatternMatrix,
  'arithmetic-challenge': ArithmeticChallenge,
  'logic-grid': LogicGrid,
};

const CATEGORY_MAP: Record<string, string> = {
  'card-matching': 'memory',
  'sequence-recall': 'memory',
  'spatial-memory': 'memory',
  'n-back': 'attention',
  'stroop-test': 'attention',
  'selective-focus': 'attention',
  'pattern-matrix': 'problem-solving',
  'arithmetic-challenge': 'problem-solving',
  'logic-grid': 'problem-solving',
};

export default function Play() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { saveResult, getSuggestedDifficulty } = useGameResults();
  const [difficulty, setDifficulty] = useState(1);
  const [suggested, setSuggested] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const [lastResult, setLastResult] = useState<GameResultPayload | null>(null);

  const game = GAMES.find((g) => g.slug === slug);
  const GameComponent = slug ? GAME_MAP[slug] : null;

  useEffect(() => {
    if (slug) {
      const cat = CATEGORY_MAP[slug];
      if (cat) {
        const sd = getSuggestedDifficulty(cat);
        setSuggested(sd);
        setDifficulty(sd);
      }
    }
  }, [slug, getSuggestedDifficulty]);

  if (!game || !GameComponent) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold">Game not found</h2>
        <button onClick={() => navigate('/games')} className="mt-4 text-cortex-400 hover:underline">
          Back to games
        </button>
      </div>
    );
  }

  const handleComplete = (result: GameResultPayload) => {
    saveResult(game.id, result.score, result.difficulty, result.duration_seconds, result.metadata);
    setLastResult(result);
  };

  if (lastResult) {
    return (
      <div className="max-w-md mx-auto text-center space-y-6 py-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <span className="text-6xl">🎉</span>
        </motion.div>
        <h2 className="text-3xl font-bold">Complete!</h2>
        <div className="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-3">
          <div>
            <p className="text-white/40 text-sm">Score</p>
            <p className="text-5xl font-bold text-cortex-400">{lastResult.score}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-white/40">Difficulty</p>
              <p className="font-semibold">{lastResult.difficulty}</p>
            </div>
            <div>
              <p className="text-white/40">Time</p>
              <p className="font-semibold">{lastResult.duration_seconds.toFixed(1)}s</p>
            </div>
          </div>
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => { setLastResult(null); setStarted(false); }}
            className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
          >
            Play Again
          </button>
          <button
            onClick={() => navigate('/games')}
            className="px-6 py-2 bg-cortex-600 hover:bg-cortex-500 rounded-xl transition-colors"
          >
            More Games
          </button>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="max-w-md mx-auto text-center space-y-6 py-12">
        <span className="text-6xl">{game.icon}</span>
        <h1 className="text-3xl font-bold">{game.name}</h1>
        <p className="text-white/60">{game.description}</p>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-4">
          <p className="text-sm text-white/40">Difficulty</p>
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`w-10 h-10 rounded-lg text-sm font-bold transition-all relative ${
                  difficulty === d
                    ? 'bg-cortex-600 text-white scale-110'
                    : 'bg-white/10 text-white/60 hover:bg-white/20'
                }`}
              >
                {d}
                {suggested === d && d !== 1 && (
                  <span className="absolute -top-2 -right-2 w-2 h-2 rounded-full bg-green-400" />
                )}
              </button>
            ))}
          </div>
          {suggested && (
            <p className="text-xs text-green-400/70">Suggested level based on your performance</p>
          )}
        </div>

        <button
          onClick={() => setStarted(true)}
          className="px-8 py-3 bg-cortex-600 hover:bg-cortex-500 rounded-xl font-semibold text-lg transition-all"
        >
          Start Game
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <button
        onClick={() => setStarted(false)}
        className="text-sm text-white/40 hover:text-white mb-4 transition-colors"
      >
        ← Back
      </button>
      <GameComponent difficulty={difficulty} onComplete={handleComplete} />
    </div>
  );
}
