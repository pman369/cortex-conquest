import { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabase';
import { useAuth } from '../context/AuthContext';
import { GAMES } from '../games/types';

export interface FriendProfile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
}

export interface FriendWithStatus {
  id: string;
  friend: FriendProfile;
  status: 'pending' | 'accepted';
  created_at: string;
  direction: 'sent' | 'received';
}

export interface ChallengeWithDetails {
  id: string;
  game_id: string;
  score_to_beat: number;
  status: 'pending' | 'accepted' | 'completed';
  created_at: string;
  challenger: FriendProfile;
  challenged: FriendProfile;
}

export interface LeaderboardEntry {
  user_id: string;
  email: string;
  total_score: number;
  total_games: number;
  average_score: number;
}

export function useSocial() {
  const { user } = useAuth();
  const [friends, setFriends] = useState<FriendWithStatus[]>([]);
  const [challenges, setChallenges] = useState<ChallengeWithDetails[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchResults, setSearchResults] = useState<FriendProfile[]>([]);

  const fetchAll = useCallback(async () => {
    if (!user) {
      setFriends([]);
      setChallenges([]);
      setLeaderboard([]);
      setLoading(false);
      return;
    }

    await Promise.all([
      fetchFriends(user.id),
      fetchChallenges(user.id),
      fetchLeaderboard(),
    ]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const fetchFriends = async (userId: string) => {
    const { data: sent } = await supabase
      .from('friends')
      .select('id, status, created_at, friend_id, profiles!friends_friend_id_fkey(email, display_name, avatar_url)')
      .eq('user_id', userId);

    const { data: received } = await supabase
      .from('friends')
      .select('id, status, created_at, user_id, profiles!friends_user_id_fkey(email, display_name, avatar_url)')
      .eq('friend_id', userId);

    const mapped: FriendWithStatus[] = [];

    (sent || []).forEach((r: Record<string, unknown>) => {
      const profile = r.profiles as Record<string, unknown>;
      mapped.push({
        id: r.id as string,
        friend: {
          id: r.friend_id as string,
          email: profile.email as string,
          display_name: profile.display_name as string | null,
          avatar_url: profile.avatar_url as string | null,
        },
        status: r.status as 'pending' | 'accepted',
        created_at: r.created_at as string,
        direction: 'sent',
      });
    });

    (received || []).forEach((r: Record<string, unknown>) => {
      const profile = r.profiles as Record<string, unknown>;
      mapped.push({
        id: r.id as string,
        friend: {
          id: r.user_id as string,
          email: profile.email as string,
          display_name: profile.display_name as string | null,
          avatar_url: profile.avatar_url as string | null,
        },
        status: r.status as 'pending' | 'accepted',
        created_at: r.created_at as string,
        direction: 'received',
      });
    });

    setFriends(mapped);
  };

  const fetchChallenges = async (userId: string) => {
    const { data } = await supabase
      .from('challenges')
      .select('*, challenger:profiles!challenges_challenger_id_fkey(email, display_name, avatar_url), challenged:profiles!challenges_challenged_id_fkey(email, display_name, avatar_url)')
      .or(`challenger_id.eq.${userId},challenged_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    setChallenges((data || []) as unknown as ChallengeWithDetails[]);
  };

  const fetchLeaderboard = async () => {
    const { data } = await supabase
      .from('game_results')
      .select('user_id, profiles!inner(email)')
      .then(async () => {
        const { data: agg } = await supabase
          .rpc('get_leaderboard');
        return agg;
      });

    if (data) {
      setLeaderboard(data as unknown as LeaderboardEntry[]);
    } else {
      const { data: results } = await supabase
        .from('game_results')
        .select('user_id, score');

      if (results) {
        const grouped: Record<string, { total: number; count: number }> = {};
        results.forEach((r) => {
          if (!grouped[r.user_id]) grouped[r.user_id] = { total: 0, count: 0 };
          grouped[r.user_id].total += r.score;
          grouped[r.user_id].count += 1;
        });

        const userIds = Object.keys(grouped);
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, email')
          .in('id', userIds);

        const emailMap: Record<string, string> = {};
        (profiles || []).forEach((p) => { emailMap[p.id] = p.email; });

        const entries: LeaderboardEntry[] = Object.entries(grouped)
          .map(([uid, stats]) => ({
            user_id: uid,
            email: emailMap[uid] || 'Unknown',
            total_score: stats.total,
            total_games: stats.count,
            average_score: Math.round(stats.total / stats.count),
          }))
          .sort((a, b) => b.total_score - a.total_score);

        setLeaderboard(entries);
      }
    }
  };

  const searchUsers = async (query: string) => {
    if (!query.trim() || !user) {
      setSearchResults([]);
      return;
    }
    const { data } = await supabase
      .from('profiles')
      .select('id, email, display_name, avatar_url')
      .ilike('email', `%${query}%`)
      .neq('id', user.id)
      .limit(10);

    setSearchResults((data || []) as FriendProfile[]);
  };

  const sendFriendRequest = async (friendId: string) => {
    if (!user) return;
    await supabase.from('friends').insert({ user_id: user.id, friend_id: friendId });
    fetchAll();
  };

  const acceptFriendRequest = async (friendshipId: string) => {
    await supabase.from('friends').update({ status: 'accepted' }).eq('id', friendshipId);
    fetchAll();
  };

  const rejectFriendRequest = async (friendshipId: string) => {
    await supabase.from('friends').update({ status: 'rejected' }).eq('id', friendshipId);
    fetchAll();
  };

  const removeFriend = async (friendshipId: string) => {
    await supabase.from('friends').delete().eq('id', friendshipId);
    fetchAll();
  };

  const createChallenge = async (challengedId: string, gameId: string, scoreToBeat: number) => {
    if (!user) return;
    await supabase.from('challenges').insert({
      challenger_id: user.id,
      challenged_id: challengedId,
      game_id: gameId,
      score_to_beat: scoreToBeat,
    });
    fetchAll();
  };

  const acceptChallenge = async (challengeId: string) => {
    await supabase.from('challenges').update({ status: 'accepted' }).eq('id', challengeId);
    fetchAll();
  };

  const getFriendsForChallenge = (): FriendProfile[] => {
    return friends.filter((f) => f.status === 'accepted').map((f) => f.friend);
  };

  return {
    friends,
    challenges,
    leaderboard,
    searchResults,
    loading,
    searchUsers,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    createChallenge,
    acceptChallenge,
    getFriendsForChallenge,
    refresh: fetchAll,
  };
}

export function getGameName(gameId: string): string {
  const game = GAMES.find((g) => g.id === gameId);
  return game?.name || gameId;
}
