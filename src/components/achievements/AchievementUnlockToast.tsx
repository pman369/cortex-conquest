import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Achievement } from '../../types/achievements';
import { AchievementIcon } from './icons';

const TIER_RING: Record<string, string> = {
  bronze: 'border-amber-700 text-amber-400',
  silver: 'border-slate-300 text-slate-200',
  gold: 'border-yellow-400 text-yellow-300',
  platinum: 'border-cyan-300 text-cyan-200',
};

interface Props {
  queue: Achievement[];
  onDismiss: (achievementId: string) => void;
}

export default function AchievementUnlockToast({ queue, onDismiss }: Props) {
  const current = queue[0];

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => onDismiss(current.id), 5000);
    return () => clearTimeout(timer);
  }, [current, onDismiss]);

  if (!current) return null;

  const ring = TIER_RING[current.tier] ?? TIER_RING.bronze;

  return (
    <AnimatePresence>
      <motion.div
        key={current.id}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -80, opacity: 0 }}
        className="fixed top-4 left-1/2 z-50 -translate-x-1/2"
      >
        <div className={`flex items-center gap-4 rounded-2xl border-2 bg-slate-900/95 px-5 py-4 shadow-2xl ${ring}`}>
          <AchievementIcon name={current.icon_name} className="h-8 w-8" />
          <div>
            <p className="text-xs uppercase tracking-wider text-white/50">Achievement Unlocked</p>
            <p className="font-bold text-white">{current.title}</p>
          </div>
          <span className="ml-4 rounded-full bg-cortex-600 px-3 py-1 text-xs font-bold text-white">
            +{current.xp_reward} XP
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}