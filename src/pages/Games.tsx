import { useSearchParams, Link } from 'react-router-dom';
import { GAMES, type GameCategory } from '../games/types';

export default function Games() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category') as GameCategory | null;

  const filtered = category ? GAMES.filter((g) => g.category === category) : GAMES;
  const categories = [...new Set(GAMES.map((g) => g.category))];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Games</h1>
        <p className="text-white/60 mt-1">Choose a game to play</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Link
          to="/games"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            !category ? 'bg-cortex-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
          }`}
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat}
            to={`/games?category=${cat}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
              category === cat ? 'bg-cortex-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
            }`}
          >
            {cat.replace('-', ' ')}
          </Link>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((game) => (
          <Link
            key={game.id}
            to={`/play/${game.slug}`}
            className="rounded-xl bg-white/5 border border-white/10 p-5 hover:bg-white/10 transition-all hover:border-cortex-500/50"
          >
            <span className="text-2xl">{game.icon}</span>
            <h3 className="text-lg font-semibold mt-2">{game.name}</h3>
            <p className="text-sm text-white/50 mt-1">{game.description}</p>
            <span className="inline-block mt-3 text-xs uppercase tracking-wider text-cortex-400 font-medium">
              {game.category}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
