import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Achievement, UserAchievementProgress } from '../types/achievements';

export interface AchievementState {
  achievements: UserAchievementProgress[];
  newlyUnlockedQueue: Achievement[];
  dismissNotification: (achievementId: string) => Promise<void>;
  loading: boolean;
}

export function useAchievements(userId: string | undefined): AchievementState {
  const [achievements, setAchievements] = useState<UserAchievementProgress[]>([]);
  const [newlyUnlockedQueue, setNewlyUnlockedQueue] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAchievements = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const [{ data: catalog }, { data: progress }] = await Promise.all([
      supabase.from('achievements').select('*').order('tier'),
      supabase.from('user_achievements').select('*').eq('user_id', userId),
    ]);

    if (catalog) {
      const progressMap = new Map(
        (progress ?? []).map((p) => [(p as UserAchievementProgress).achievement_id, p as UserAchievementProgress]),
      );
      const merged = (catalog as Achievement[]).map((ach) => {
        const userRec = progressMap.get(ach.id);
        return {
          id: userRec?.id ?? `virtual-${ach.id}`,
          achievement_id: ach.id,
          current_value: userRec?.current_value ?? 0,
          is_unlocked: userRec?.is_unlocked ?? false,
          unlocked_at: userRec?.unlocked_at ?? null,
          is_notified: userRec?.is_notified ?? false,
          achievement: ach,
        };
      });
      setAchievements(merged);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchAchievements();
    if (!userId) return;

    const channel = supabase
      .channel(`achievements:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_achievements',
          filter: `user_id=eq.${userId}`,
        },
        async (payload) => {
          const updated = payload.new as UserAchievementProgress | null;
          await fetchAchievements();
          if (updated?.is_unlocked && !updated.is_notified) {
            const { data: badge } = await supabase
              .from('achievements')
              .select('*')
              .eq('id', updated.achievement_id)
              .single();
            if (badge) {
              setNewlyUnlockedQueue((prev) => [...prev, badge as Achievement]);
            }
          }
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, fetchAchievements]);

  const dismissNotification = useCallback(
    async (achievementId: string) => {
      setNewlyUnlockedQueue((prev) => prev.filter((a) => a.id !== achievementId));
      if (!userId) return;
      await supabase
        .from('user_achievements')
        .update({ is_notified: true })
        .eq('user_id', userId)
        .eq('achievement_id', achievementId);
    },
    [userId],
  );

  return { achievements, newlyUnlockedQueue, dismissNotification, loading };
}
