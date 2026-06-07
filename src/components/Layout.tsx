import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/games', label: 'Games' },
  { to: '/profile', label: 'Profile' },
  { to: '/social', label: 'Social' },
];

export default function Layout() {
  const { pathname } = useLocation();
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-cortex-950 to-slate-950 text-white">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <Link to="/" className="text-xl font-bold tracking-tight">
          <span className="text-cortex-400">Cortex</span> Conquest
        </Link>
        <div className="flex items-center gap-6">
          {NAV.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`text-sm transition-colors ${
                pathname === to ? 'text-cortex-400' : 'text-white/60 hover:text-white'
              }`}
            >
              {label}
            </Link>
          ))}
          {user ? (
            <button
              onClick={signOut}
              className="text-sm text-white/40 hover:text-white transition-colors"
            >
              Sign Out
            </button>
          ) : (
            <Link to="/profile" className="text-sm text-cortex-400 hover:text-cortex-300">
              Sign In
            </Link>
          )}
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
