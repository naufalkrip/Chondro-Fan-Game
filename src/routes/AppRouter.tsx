import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Player Auth & Main
import { SplashScreen } from '../pages/auth/SplashScreen';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';

// Chapter & Level Map
import { ChapterSelectionPage } from '../pages/chapter/ChapterSelectionPage';
import { ChapterMapPage } from '../pages/chapter/ChapterMapPage';
import { LevelDetailPage } from '../pages/chapter/LevelDetailPage';

// Gameplay
import { GameplayPage } from '../pages/gameplay/GameplayPage';

// Player Features
import { ProfilePage } from '../pages/player/ProfilePage';
import { LeaderboardPage } from '../pages/player/LeaderboardPage';
import { AchievementsPage } from '../pages/player/AchievementsPage';
import { DailyRewardPage } from '../pages/player/DailyRewardPage';
import { SettingsPage } from '../pages/player/SettingsPage';
import { NotificationsPage } from '../pages/player/NotificationsPage';
import { AboutPage } from '../pages/player/AboutPage';

// Admin
import { AdminLayout } from '../components/layout/AdminLayout';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { adventureService } from '../services/adventureService';

// Admin Guard component
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    setAuthed(adventureService.isAdminLoggedIn());
  }, []);

  if (authed === null) return null;
  return authed ? <>{children}</> : <Navigate to="/admin/login" replace />;
};

export const AppRouter: React.FC = () => {
  useEffect(() => {
    adventureService.init();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Splash & Entry */}
        <Route path="/" element={<SplashScreen />} />
        <Route path="/home" element={<Navigate to="/chapters" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Chapters & Levels */}
        <Route path="/chapters" element={<ChapterSelectionPage />} />
        <Route path="/map/:chapterId" element={<ChapterMapPage />} />
        <Route path="/level/:levelId" element={<LevelDetailPage />} />

        {/* Gameplay */}
        <Route path="/gameplay/:levelId" element={<GameplayPage />} />

        {/* Player Profile & Features */}
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/daily-reward" element={<DailyRewardPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/about" element={<AboutPage />} />

        {/* Admin Panel */}
        <Route
          path="/admin/login"
          element={
            <AdminLoginPage
              onLoginSuccess={() => {
                adventureService.adminLogin('chondro2026');
                window.location.href = '/admin';
              }}
              onBackToGame={() => {
                window.location.href = '/chapters';
              }}
            />
          }
        />
        <Route
          path="/admin/*"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/chapters" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

