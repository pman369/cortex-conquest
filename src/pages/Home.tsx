import { Link } from 'react-router-dom';
import { GAMES } from '../games/types';

const CATEGORIES = [
  { key: 'memory', label: 'Memory', color: 'from-violet-500 to-purple-700', icon: '🧠' },
  { key: 'attention', label: 'Attention', color: 'from-cyan-500 to-blue-700', icon: '🎯' },
  { key: 'problem-solving', label: 'Problem Solving', color: 'from-amber-500 to-orange-700', icon: '💡' },
] as const;

export default function Home() {
  const counts = GAMES.reduce<Record<string, number>>((acc, g) => {
    acc[g.category] = (acc[g.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-12">
      <section className="text-center py-12">
        <h1 className="text-5xl font-bold mb-4">
          Train Your <span className="text-cortex-400">Brain</span>
        </h1>
        <p className="text-lg text-white/60 max-w-xl mx-auto">
          Personalized cognitive training with adaptive games targeting memory, attention, and problem-solving.
        </p>
        <Link
          to="/games"
          className="inline-block mt-8 px-8 py-3 bg-cortex-600 hover:bg-cortex-500 rounded-xl font-semibold transition-all"
        >
          Start Training
        </Link>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        {CATEGORIES.map(({ key, label, color, icon }) => (
          <Link
            key={key}
            to={`/games?category=${key}`}
            className={`rounded-2xl p-6 bg-gradient-to-br ${color} hover:scale-[1.02] transition-transform`}
          >
            <span className="text-3xl">{icon}</span>
            <h3 className="text-xl font-bold mt-3">{label}</h3>
            <p className="text-white/70 text-sm mt-1">{counts[key]} games</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
