import { createContext, useContext, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { useAchievements } from '../hooks/useAchievements';
import AchievementUnlockToast from '../components/achievements/AchievementUnlockToast';
import type { Achievement, UserAchievementProgress } from '../types/achievements';

interface AchievementContextValue {
  achievements: UserAchievementProgress[];
  newlyUnlockedQueue: Achievement[];
  dismissNotification: (achievementId: string) => Promise<void>;
  loading: boolean;
}

const AchievementContext = createContext<AchievementContextValue | null>(null);

export function AchievementProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const achievements = useAchievements(user?.id);

  return (
    <AchievementContext.Provider value={achievements}>
      {children}
      <AchievementUnlockToast queue={achievements.newlyUnlockedQueue} onDismiss={achievements.dismissNotification} />
    </AchievementContext.Provider>
  );
}

export function useAchievementsContext(): AchievementContextValue {
  const ctx = useContext(AchievementContext);
  if (!ctx) throw new Error('useAchievementsContext must be used within AchievementProvider');
  return ctx;
}
