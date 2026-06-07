import { useGameResults, type SavedGameResult, ratingToDifficulty } from '../lib/useGameResults';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const CATEGORY_LABELS: Record<string, string> = {
  memory: 'Memory',
  attention: 'Attention',
  'problem-solving': 'Problem Solving',
};

const CATEGORY_COLORS: Record<string, string> = {
  memory: '#a855f7',
  attention: '#0ea5e9',
  'problem-solving': '#f59e0b',
};

export default function ProgressDashboard() {
  const { stats, loading } = useGameResults();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-cortex-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!stats || stats.totalGames === 0) {
    return (
      <div className="rounded-2xl bg-white/5 border border-white/10 p-12 text-center">
        <span className="text-4xl">📊</span>
        <h3 className="text-xl font-semibold mt-4">No Data Yet</h3>
        <p className="text-white/50 mt-2">Play some games to see your progress!</p>
      </div>
    );
  }

  const recentChartData = stats.recentResults.slice(0, 20).reverse().map((r) => ({
    name: r.game_id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 12),
    score: r.score,
    difficulty: r.difficulty,
  }));

  const categoryChartData = Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
    name: label,
    rating: stats.categoryRatings[key as keyof typeof stats.categoryRatings],
    fill: CATEGORY_COLORS[key],
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Games" value={stats.totalGames.toString()} />
        <StatCard label="Total Score" value={stats.totalScore.toLocaleString()} />
        <StatCard label="Best Score" value={stats.bestScore.toLocaleString()} />
        <StatCard label="Average" value={stats.averageScore.toLocaleString()} />
      </div>

      <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
        <h3 className="text-lg font-semibold mb-4">Cognitive Ratings</h3>
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          {categoryChartData.map(({ name, rating }) => (
            <div key={name} className="text-center p-4 rounded-xl bg-white/5">
              <p className="text-sm text-white/50">{name}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: CATEGORY_COLORS[name.toLowerCase() === 'memory' ? 'memory' : name.toLowerCase() === 'attention' ? 'attention' : 'problem-solving'] }}>
                {rating}
              </p>
              <p className="text-xs text-white/40">Level {ratingToDifficulty(rating)}</p>
            </div>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={categoryChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 12 }} />
            <YAxis stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
            />
            <Bar dataKey="rating" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Scores</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={recentChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={60} />
            <YAxis stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
            />
            <Line type="monotone" dataKey="score" stroke="#0c8ee7" strokeWidth={2} dot={{ fill: '#0c8ee7', r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
        <h3 className="text-lg font-semibold mb-4">Game History</h3>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {stats.recentResults.map((r) => (
            <GameResultRow key={r.id} result={r} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/10 p-4 text-center">
      <p className="text-sm text-white/50">{label}</p>
      <p className="text-2xl font-bold mt-1 text-cortex-400">{value}</p>
    </div>
  );
}

function GameResultRow({ result }: { result: SavedGameResult }) {
  const date = new Date(result.created_at).toLocaleDateString();
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/5 text-sm">
      <div className="flex items-center gap-3">
        <span className="text-white/40">{date}</span>
        <span className="font-medium capitalize">{result.game_id.replace(/-/g, ' ')}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-white/40">Lv.{result.difficulty}</span>
        <span className="font-bold text-cortex-400">{result.score}</span>
      </div>
    </div>
  );
}
