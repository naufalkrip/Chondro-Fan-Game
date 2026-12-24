import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { LoadingScreenPage } from '../pages/runner/LoadingScreenPage';
import {
  PlayerForgotPasswordPage,
  PlayerLoginPage,
  PlayerRegisterPage,
} from '../pages/runner/AuthPages';
import { HomeMenuPage } from '../pages/runner/HomeMenuPage';
import { CharacterSelectionPage } from '../pages/runner/CharacterSelectionPage';
import { PlayRunnerPage } from '../pages/runner/PlayRunnerPage';
import { ChondroSnapPage } from '../pages/snap/ChondroSnapPage';
import { AchievementsRunnerPage } from '../pages/runner/AchievementsRunnerPage';
import { LeaderboardRunnerPage } from '../pages/runner/LeaderboardRunnerPage';
import { SettingsRunnerPage } from '../pages/runner/SettingsRunnerPage';
import { ProfileRunnerPage } from '../pages/runner/ProfileRunnerPage';

import { AdminShell } from '../admin/components/AdminShell';
import { AdminLoginGuardPage } from '../admin/pages/AdminLoginGuardPage';
import { useRunnerStore } from '../hooks/useRunnerStore';
import { runnerService } from '../services/runnerService';

const ProtectedAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const authed = runnerService.isAdminAuthenticated();
  return authed ? <>{children}</> : <Navigate to="/admin/login" replace />;
};

const ProtectedPlayerRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useRunnerStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

export const AppRouter: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const { isAuthenticated } = useRunnerStore();

  return (
    <BrowserRouter>
      <Routes>
        {/* Main Entry: LoadingScreen -> Login (if not authenticated) -> HomeMenu */}
        <Route
          path="/"
          element={
            !isLoaded ? (
              <LoadingScreenPage onComplete={() => setIsLoaded(true)} />
            ) : isAuthenticated ? (
              <HomeMenuPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/loading" element={<LoadingScreenPage onComplete={() => setIsLoaded(true)} />} />
        <Route
          path="/home"
          element={
            !isLoaded ? (
              <Navigate to="/" replace />
            ) : isAuthenticated ? (
              <HomeMenuPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Player Auth Routes */}
        <Route path="/login" element={<PlayerLoginPage />} />
        <Route path="/register" element={<PlayerRegisterPage />} />
        <Route path="/forgot-password" element={<PlayerForgotPasswordPage />} />

        {/* Protected Player Game Routes */}
        <Route
          path="/play"
          element={
            <ProtectedPlayerRoute>
              <PlayRunnerPage />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/play/:stageId"
          element={
            <ProtectedPlayerRoute>
              <PlayRunnerPage />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/snap"
          element={
            <ProtectedPlayerRoute>
              <ChondroSnapPage />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/characters"
          element={
            <ProtectedPlayerRoute>
              <CharacterSelectionPage />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/achievements"
          element={
            <ProtectedPlayerRoute>
              <AchievementsRunnerPage />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <ProtectedPlayerRoute>
              <LeaderboardRunnerPage />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedPlayerRoute>
              <SettingsRunnerPage />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedPlayerRoute>
              <ProfileRunnerPage />
            </ProtectedPlayerRoute>
          }
        />

        {/* Protected Admin CMS Routes (15 Modules — keeps full SaaS responsive layout) */}
        <Route path="/admin/login" element={<AdminLoginGuardPage />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedAdminRoute>
              <AdminShell />
            </ProtectedAdminRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
