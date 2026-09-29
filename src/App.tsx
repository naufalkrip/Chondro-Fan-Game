import React, { useState, useEffect } from 'react';
import { initializeStorage } from './services/storageService';
import { authService } from './services/authService';
import { GameMode } from './types/game';

// Components
import { ParticlesBackground } from './components/common/ParticlesBackground';

// Pages
import { HomePage } from './pages/HomePage';
import { GameSelectPage } from './pages/GameSelectPage';
import { SongGamePage } from './pages/SongGamePage';
import { PlayerGamePage } from './pages/PlayerGamePage';
import { FormationGamePage } from './pages/FormationGamePage';
import { LeaderboardPage } from './pages/LeaderboardPage';

// Admin Pages & Components
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminSidebar } from './components/admin/AdminSidebar';
import { AdminHeader } from './components/admin/AdminHeader';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminSongPage } from './pages/admin/AdminSongPage';
import { AdminPlayerPage } from './pages/admin/AdminPlayerPage';
import { AdminFormationPage } from './pages/admin/AdminFormationPage';
import { AdminLeaderboardPage } from './pages/admin/AdminLeaderboardPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export const App: React.FC = () => {
  // Navigation State
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname || '/');
  const [playerName, setPlayerName] = useState<string>('');
  const [selectedMode, setSelectedMode] = useState<GameMode>('song');
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    // Seed database on app load
    initializeStorage();
    setIsAdminAuthenticated(authService.isAuthenticated());

    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  // Route Handlers
  const handleStartGame = (name: string) => {
    setPlayerName(name);
    navigateTo('/game');
  };

  const handleSelectMode = (mode: GameMode) => {
    setSelectedMode(mode);
    if (mode === 'song') navigateTo('/game/song');
    else if (mode === 'player') navigateTo('/game/player');
    else if (mode === 'formation') navigateTo('/game/formation');
    else navigateTo('/game/song'); // Marathon mode starts with song
  };

  // Admin Route Protection
  if (currentPath.startsWith('/admin')) {
    if (currentPath === '/admin/login') {
      return (
        <AdminLoginPage
          onLoginSuccess={() => {
            setIsAdminAuthenticated(true);
            navigateTo('/admin');
          }}
          onBackToGame={() => navigateTo('/')}
        />
      );
    }

    if (!isAdminAuthenticated) {
      return (
        <AdminLoginPage
          onLoginSuccess={() => {
            setIsAdminAuthenticated(true);
            navigateTo('/admin');
          }}
          onBackToGame={() => navigateTo('/')}
        />
      );
    }

    // Authenticated Admin Dashboard Layout
    return (
      <div className="min-h-screen bg-chondro-dark text-white flex">
        <AdminSidebar
          currentTab={adminTab}
          onTabChange={tab => setAdminTab(tab)}
          onLogout={() => {
            setIsAdminAuthenticated(false);
            navigateTo('/admin/login');
          }}
        />

        <main className="flex-1 min-w-0 flex flex-col h-screen overflow-y-auto">
          <AdminHeader title={`Kelola ${adminTab}`} />

          <div className="flex-1">
            {adminTab === 'dashboard' && <AdminDashboardPage onNavigateTab={tab => setAdminTab(tab)} />}
            {adminTab === 'songs' && <AdminSongPage />}
            {adminTab === 'players' && <AdminPlayerPage />}
            {adminTab === 'formations' && <AdminFormationPage />}
            {adminTab === 'leaderboard' && <AdminLeaderboardPage />}
            {adminTab === 'settings' && <AdminSettingsPage />}
          </div>
        </main>
      </div>
    );
  }

  // Public Player Application Layout
  return (
    <div className="min-h-screen bg-chondro-dark text-white flex flex-col justify-between relative overflow-x-hidden">
      {/* Background Animated Particles */}
      <ParticlesBackground />

      <main className="relative z-10 flex-1 flex flex-col">
        {currentPath === '/' && (
          <HomePage
            onStartGame={handleStartGame}
            onNavigateLeaderboard={() => navigateTo('/leaderboard')}
            onNavigateAdmin={() => navigateTo('/admin/login')}
          />
        )}

        {currentPath === '/game' && (
          <GameSelectPage
            playerName={playerName}
            onSelectMode={handleSelectMode}
            onBack={() => navigateTo('/')}
          />
        )}

        {currentPath === '/game/song' && (
          <SongGamePage
            playerName={playerName}
            onExit={() => navigateTo('/game')}
            onViewLeaderboard={() => navigateTo('/leaderboard')}
          />
        )}

        {currentPath === '/game/player' && (
          <PlayerGamePage
            playerName={playerName}
            onExit={() => navigateTo('/game')}
            onViewLeaderboard={() => navigateTo('/leaderboard')}
          />
        )}

        {currentPath === '/game/formation' && (
          <FormationGamePage
            playerName={playerName}
            onExit={() => navigateTo('/game')}
            onViewLeaderboard={() => navigateTo('/leaderboard')}
          />
        )}

        {currentPath === '/leaderboard' && (
          <LeaderboardPage
            onBack={() => navigateTo('/')}
            highlightPlayerName={playerName}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-xs text-slate-500 border-t border-white/5 bg-black/40">
        <p>© 2026 CHONDRO FAN GAME — Official Fan Website MB Chondro Wonopringgo.</p>
      </footer>
    </div>
  );
};
