import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AchievementProvider } from './context/AchievementContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Games from './pages/Games';
import Play from './pages/Play';
import Profile from './pages/Profile';
import Social from './pages/Social';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AchievementProvider>
          <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/games" element={<Games />} />
            <Route path="/play/:slug" element={<Play />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/social" element={<Social />} />
          </Route>
        </Routes>
        </AchievementProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
