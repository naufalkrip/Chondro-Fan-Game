import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminSidebar } from '../admin/AdminSidebar';
import { AdminDashboardPage } from '../../pages/admin/AdminDashboardPage';
import { AdminChapterPage } from '../../pages/admin/AdminChapterPage';
import { AdminLevelPage } from '../../pages/admin/AdminLevelPage';
import { AdminQuestionBankPage } from '../../pages/admin/AdminQuestionBankPage';
import { AdminPlayerPage } from '../../pages/admin/AdminPlayerPage';
import { AdminSongPage } from '../../pages/admin/AdminSongPage';
import { AdminFormationPage } from '../../pages/admin/AdminFormationPage';
import { AdminRewardPage } from '../../pages/admin/AdminRewardPage';
import { AdminPlayerManagePage } from '../../pages/admin/AdminPlayerManagePage';
import { AdminLeaderboardPage } from '../../pages/admin/AdminLeaderboardPage';
import { AdminSettingsPage } from '../../pages/admin/AdminSettingsPage';
import { adventureService } from '../../services/adventureService';

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  const handleLogout = () => {
    adventureService.adminLogout();
    navigate('/admin/login');
  };

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <AdminDashboardPage onNavigateTab={tab => setCurrentTab(tab)} />;
      case 'chapters':
        return <AdminChapterPage />;
      case 'levels':
        return <AdminLevelPage />;
      case 'questions':
        return <AdminQuestionBankPage />;
      case 'members':
        return <AdminPlayerPage />;
      case 'songs':
        return <AdminSongPage />;
      case 'formations':
        return <AdminFormationPage />;
      case 'rewards':
        return <AdminRewardPage />;
      case 'players':
        return <AdminPlayerManagePage />;
      case 'leaderboard':
        return <AdminLeaderboardPage />;
      case 'settings':
        return <AdminSettingsPage />;
      default:
        return <AdminDashboardPage onNavigateTab={tab => setCurrentTab(tab)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex overflow-x-hidden font-sans">
      <AdminSidebar
        currentTab={currentTab}
        onTabChange={tab => setCurrentTab(tab)}
        onLogout={handleLogout}
      />
      <main className="flex-1 p-6 lg:p-8 max-w-7xl overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
};

