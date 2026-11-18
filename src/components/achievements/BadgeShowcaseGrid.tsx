import { useState } from 'react';
import type { UserAchievementProgress } from '../../types/achievements';
import { AchievementIcon } from './icons';

type Filter = 'all' | 'memory' | 'attention' | 'problem_solving' | 'streak';

const TABS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'memory', label: 'Memory' },
  { id: 'attention', label: 'Attention' },
  { id: 'problem_solving', label: 'Problem-Solving' },
  { id: 'streak', label: 'Streaks' },
];

const TIER_RING: Record<string, string> = {
  bronze: 'border-amber-700 text-amber-400',
  silver: 'border-slate-300 text-slate-200',
  gold: 'border-yellow-400 text-yellow-300',
  platinum: 'border-cyan-300 text-cyan-200',
};

interface Props {
  achievements: UserAchievementProgress[];
  loading?: boolean;
}

export default function BadgeShowcaseGrid({ achievements, loading = false }: Props) {
  const [filter, setFilter] = useState<Filter>('all');

  if (loading) {
    return <p className="text-center text-sm text-white/40">Loading badges...</p>;
  }

  const visible = achievements.filter((a) => filter === 'all' || a.achievement.category === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-center gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`rounded-lg px-3 py-1 text-sm font-semibold transition-colors ${
              filter === tab.id
                ? 'bg-cortex-600 text-white'
                : 'bg-white/10 text-white/60 hover:bg-white/20'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {visible.map(({ achievement, current_value, is_unlocked }) => {
          const progress = Math.min(100, Math.round((current_value / achievement.target_value) * 100));
          return (
            <div
              key={achievement.id}
              className={`rounded-2xl border p-4 text-center ${TIER_RING[achievement.tier]} ${
                is_unlocked ? 'border-current bg-white/5' : 'border-white/10 bg-white/5 opacity-50 grayscale'
              }`}
            >
              <AchievementIcon name={achievement.icon_name} className="mx-auto h-8 w-8" />
              <p className="mt-2 text-sm font-bold text-white">{achievement.title}</p>
              <p className="mt-1 text-xs text-white/50">{achievement.description}</p>
              <div className="mt-3 h-1.5 w-full rounded-full bg-white/10">
                <div
                  className="h-1.5 rounded-full bg-cortex-400"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-white/40">
                {is_unlocked ? 'Unlocked' : `${current_value}/${achievement.target_value}`}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}