import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSocial, getGameName, type FriendProfile } from '../lib/useSocial';
import { GAMES } from '../games/types';

type Tab = 'friends' | 'challenges' | 'leaderboard';

export default function Social() {
  const { user } = useAuth();
  const {
    friends, challenges, leaderboard, searchResults, loading,
    searchUsers, sendFriendRequest, acceptFriendRequest, rejectFriendRequest, removeFriend,
    createChallenge, getFriendsForChallenge,
  } = useSocial();
  const [tab, setTab] = useState<Tab>('friends');
  const [searchQuery, setSearchQuery] = useState('');

  if (!user) {
    return (
      <div className="text-center py-12">
        <span className="text-4xl">👥</span>
        <h2 className="text-2xl font-bold mt-4">Sign in to access social features</h2>
        <p className="text-white/50 mt-2">Challenge friends and climb the leaderboards.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-cortex-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Social</h1>
        <p className="text-white/60 mt-1">Connect, compete, and climb</p>
      </div>

      <div className="flex gap-2">
        {([
          { key: 'friends', label: 'Friends' },
          { key: 'challenges', label: 'Challenges' },
          { key: 'leaderboard', label: 'Leaderboard' },
        ] as { key: Tab; label: string }[]).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === key ? 'bg-cortex-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'friends' && (
        <FriendsTab
          friends={friends}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchResults={searchResults}
          searchUsers={searchUsers}
          sendFriendRequest={sendFriendRequest}
          acceptFriendRequest={acceptFriendRequest}
          rejectFriendRequest={rejectFriendRequest}
          removeFriend={removeFriend}
        />
      )}

      {tab === 'challenges' && (
        <ChallengesTab
          challenges={challenges}
          friends={getFriendsForChallenge()}
          createChallenge={createChallenge}
        />
      )}

      {tab === 'leaderboard' && (
        <LeaderboardTab leaderboard={leaderboard} currentUserId={user.id} />
      )}
    </div>
  );
}

function FriendsTab({
  friends, searchQuery, setSearchQuery, searchResults, searchUsers,
  sendFriendRequest, acceptFriendRequest, rejectFriendRequest, removeFriend,
}: {
  friends: ReturnType<typeof useSocial>['friends'];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchResults: ReturnType<typeof useSocial>['searchResults'];
  searchUsers: (q: string) => void;
  sendFriendRequest: (id: string) => void;
  acceptFriendRequest: (id: string) => void;
  rejectFriendRequest: (id: string) => void;
  removeFriend: (id: string) => void;
}) {
  const pending = friends.filter((f) => f.status === 'pending');
  const accepted = friends.filter((f) => f.status === 'accepted');

  return (
    <div className="space-y-6">
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); searchUsers(e.target.value); }}
          placeholder="Search users by email..."
          className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-cortex-500"
        />
        {searchQuery && searchResults.length > 0 && (
          <div className="absolute top-full mt-1 w-full rounded-xl bg-slate-800 border border-white/10 shadow-xl z-10">
            {searchResults.map((p) => (
              <button
                key={p.id}
                onClick={() => { sendFriendRequest(p.id); setSearchQuery(''); }}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
              >
                <span className="text-sm">{p.email}</span>
                <span className="text-xs text-cortex-400">Add Friend +</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {pending.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-white/50 mb-3 uppercase tracking-wider">
            Pending Requests ({pending.length})
          </h3>
          <div className="space-y-2">
            {pending.map((f) => (
              <motion.div
                key={f.id}
                layout
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-cortex-600 flex items-center justify-center text-sm font-bold">
                    {f.friend.email[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{f.friend.email}</p>
                    <p className="text-xs text-white/40">
                      {f.direction === 'sent' ? 'Awaiting response' : 'Wants to be friends'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {f.direction === 'received' ? (
                    <>
                      <button onClick={() => acceptFriendRequest(f.id)} className="px-3 py-1.5 text-xs bg-green-600 hover:bg-green-500 rounded-lg transition-colors">Accept</button>
                      <button onClick={() => rejectFriendRequest(f.id)} className="px-3 py-1.5 text-xs bg-red-600/50 hover:bg-red-500 rounded-lg transition-colors">Decline</button>
                    </>
                  ) : (
                    <button onClick={() => removeFriend(f.id)} className="px-3 py-1.5 text-xs bg-white/10 hover:bg-red-500/50 rounded-lg transition-colors">Cancel</button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-medium text-white/50 mb-3 uppercase tracking-wider">
          Friends ({accepted.length})
        </h3>
        {accepted.length === 0 ? (
          <div className="rounded-xl bg-white/5 border border-white/10 p-8 text-center">
            <p className="text-white/40">No friends yet. Search for users above!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {accepted.map((f) => (
              <div key={f.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-cortex-600 flex items-center justify-center text-sm font-bold">
                    {f.friend.email[0].toUpperCase()}
                  </div>
                  <p className="text-sm font-medium">{f.friend.email}</p>
                </div>
                <button onClick={() => removeFriend(f.id)} className="px-3 py-1.5 text-xs bg-white/10 hover:bg-red-500/50 rounded-lg transition-colors">Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ChallengesTab({
  challenges, friends, createChallenge,
}: {
  challenges: ReturnType<typeof useSocial>['challenges'];
  friends: FriendProfile[];
  createChallenge: (challengedId: string, gameId: string, scoreToBeat: number) => void;
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState('');
  const [selectedGame, setSelectedGame] = useState(GAMES[0].id);
  const [scoreToBeat, setScoreToBeat] = useState(100);

  const handleCreate = () => {
    if (!selectedFriend) return;
    createChallenge(selectedFriend, selectedGame, scoreToBeat);
    setShowCreate(false);
  };

  const incoming = challenges.filter((c) => c.status === 'pending');
  const history = challenges.filter((c) => c.status !== 'pending');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider">
          Challenges
        </h3>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="px-4 py-2 text-sm bg-cortex-600 hover:bg-cortex-500 rounded-lg transition-colors"
        >
          {showCreate ? 'Cancel' : 'New Challenge'}
        </button>
      </div>

      {showCreate && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-4"
        >
          <h4 className="font-semibold">Create Challenge</h4>
          <div>
            <label className="text-xs text-white/50 block mb-1">Friend</label>
            <select
              value={selectedFriend}
              onChange={(e) => setSelectedFriend(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm"
            >
              <option value="">Select a friend</option>
              {friends.map((f) => (
                <option key={f.id} value={f.id}>{f.email}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/50 block mb-1">Game</label>
            <select
              value={selectedGame}
              onChange={(e) => setSelectedGame(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm"
            >
              {GAMES.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/50 block mb-1">Score to Beat</label>
            <input
              type="number"
              value={scoreToBeat}
              onChange={(e) => setScoreToBeat(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm"
            />
          </div>
          <button onClick={handleCreate} className="w-full py-2 bg-cortex-600 hover:bg-cortex-500 rounded-lg font-semibold transition-colors">
            Send Challenge
          </button>
        </motion.div>
      )}

      {incoming.length > 0 && (
        <div className="space-y-2">
          {incoming.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
              <div>
                <p className="text-sm font-medium">{getGameName(c.game_id)}</p>
                <p className="text-xs text-white/40">
                  {c.challenger.email} challenged you to beat {c.score_to_beat}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {/* navigate to game with score target */}}
                  className="px-3 py-1.5 text-xs bg-green-600 hover:bg-green-500 rounded-lg transition-colors"
                >
                  Play
                </button>
                <span className="text-xs text-white/30 self-center">pending</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {history.length === 0 && incoming.length === 0 && (
        <div className="rounded-xl bg-white/5 border border-white/10 p-8 text-center">
          <p className="text-white/40">No challenges yet. Create one!</p>
        </div>
      )}
    </div>
  );
}

function LeaderboardTab({ leaderboard, currentUserId }: { leaderboard: ReturnType<typeof useSocial>['leaderboard']; currentUserId: string }) {
  return (
    <div>
      <div className="rounded-xl bg-white/5 border border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-4 py-3 text-xs text-white/40 uppercase tracking-wider border-b border-white/10">
          <span className="col-span-1">#</span>
          <span className="col-span-5">Player</span>
          <span className="col-span-2 text-right">Games</span>
          <span className="col-span-2 text-right">Avg</span>
          <span className="col-span-2 text-right">Total</span>
        </div>
        {leaderboard.length === 0 ? (
          <div className="p-8 text-center text-white/40">No scores yet</div>
        ) : (
          <div className="divide-y divide-white/5">
            {leaderboard.map((entry, idx) => {
              const isMe = entry.user_id === currentUserId;
              return (
                <div
                  key={entry.user_id}
                  className={`grid grid-cols-12 gap-2 px-4 py-3 text-sm items-center ${
                    isMe ? 'bg-cortex-600/10' : ''
                  }`}
                >
                  <span className="col-span-1 font-bold text-white/40">
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                  </span>
                  <span className="col-span-5 font-medium truncate">
                    {entry.email}
                    {isMe && <span className="ml-2 text-xs text-cortex-400">(you)</span>}
                  </span>
                  <span className="col-span-2 text-right text-white/60">{entry.total_games}</span>
                  <span className="col-span-2 text-right text-white/60">{entry.average_score}</span>
                  <span className="col-span-2 text-right font-bold text-cortex-400">{entry.total_score}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
