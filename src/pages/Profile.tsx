import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ProgressDashboard from '../components/ProgressDashboard';
import BadgeShowcaseGrid from '../components/achievements/BadgeShowcaseGrid';
import { useAchievementsContext } from '../context/AchievementContext';

export default function Profile() {
  const { user, signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const { achievements, loading: badgesLoading } = useAchievementsContext();
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignUp) {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  if (user) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-cortex-600 flex items-center justify-center text-2xl mx-auto">
            {user.email?.[0].toUpperCase()}
          </div>
          <h1 className="text-xl font-bold mt-3">{user.email}</h1>
        </div>
        <ProgressDashboard />
        <BadgeShowcaseGrid achievements={achievements} loading={badgesLoading} />
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto pt-12">
      <div className="rounded-2xl bg-white/5 border border-white/10 p-8">
        <h1 className="text-2xl font-bold text-center mb-6">
          {isSignUp ? 'Create Account' : 'Sign In'}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-white/60 block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:border-cortex-500"
              required
            />
          </div>
          <div>
            <label className="text-sm text-white/60 block mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:border-cortex-500"
              required
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full py-2 bg-cortex-600 hover:bg-cortex-500 rounded-lg font-semibold transition-colors"
          >
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>
        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="w-full text-sm text-white/40 hover:text-white mt-4 text-center transition-colors"
        >
          {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
}
