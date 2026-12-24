import React, { useState } from 'react';
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Film,
  Image,
  ShieldAlert,
  Sparkles,
  Map,
  Target,
  UserCheck,
  Trophy,
  Award,
  Music,
  Sliders,
  Palette,
  UserCog,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { runnerService } from '../../services/runnerService';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { AdminCharacterManagerPage } from '../pages/AdminCharacterManagerPage';
import { AdminAnimationEditorPage } from '../pages/AdminAnimationEditorPage';
import {
  AdminDashboardOverview,
  AdminBackgroundPage,
  AdminObstaclePage,
  AdminItemPage,
  AdminStagePage,
} from '../pages/AdminWorldPages';
import {
  AdminMissionPage,
  AdminPlayersPage,
  AdminLeaderboardModPage,
  AdminAchievementPage,
  AdminAudioPage,
  AdminGameSettingsPage,
  AdminBrandingPage,
  AdminAccountPage,
} from '../pages/AdminSystemPages';

const MENU_ITEMS = [
  { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/characters', label: 'Character Management', icon: Users },
  { to: '/admin/animations', label: 'Animation Editor', icon: Film },
  { to: '/admin/backgrounds', label: 'Background Management', icon: Image },
  { to: '/admin/obstacles', label: 'Obstacle Management', icon: ShieldAlert },
  { to: '/admin/items', label: 'Item Management', icon: Sparkles },
  { to: '/admin/stages', label: 'Level & Stage', icon: Map },
  { to: '/admin/missions', label: 'Mission Management', icon: Target },
  { to: '/admin/players', label: 'Player Management', icon: UserCheck },
  { to: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/admin/achievements', label: 'Achievement', icon: Award },
  { to: '/admin/audio', label: 'Audio Management', icon: Music },
  { to: '/admin/settings', label: 'Game Settings', icon: Sliders },
  { to: '/admin/branding', label: 'Branding & Assets', icon: Palette },
  { to: '/admin/account', label: 'Admin Account', icon: UserCog },
];

export const AdminShell: React.FC = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await runnerService.logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 w-64 border-r border-slate-800">
      <div className="p-4 border-b border-slate-800">
        <div className="font-display font-black text-base text-amber-400 tracking-wide">
          CHONDRO ADMIN
        </div>
        <div className="text-[11px] font-semibold text-slate-400 mt-0.5 flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              isSupabaseConfigured ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
          {isSupabaseConfigured ? 'Supabase Cloud Active' : 'Local Preview Storage'}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-1.5">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4" /> Buka Game
          </span>
        </a>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-400 hover:bg-red-950/50"
        >
          <LogOut className="w-4 h-4" /> Keluar Admin
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] w-full bg-slate-50 text-slate-900 flex overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarBody}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="relative z-10">{sidebarBody}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="font-display font-black text-sm sm:text-base text-slate-800">
              CMS Manajemen Chondro Adventure
            </h1>
          </div>

          <button
            onClick={() => navigate('/')}
            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs"
          >
            Lihat Game
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Routes>
            <Route index element={<AdminDashboardOverview />} />
            <Route path="characters" element={<AdminCharacterManagerPage />} />
            <Route path="animations" element={<AdminAnimationEditorPage />} />
            <Route path="backgrounds" element={<AdminBackgroundPage />} />
            <Route path="obstacles" element={<AdminObstaclePage />} />
            <Route path="items" element={<AdminItemPage />} />
            <Route path="stages" element={<AdminStagePage />} />
            <Route path="missions" element={<AdminMissionPage />} />
            <Route path="players" element={<AdminPlayersPage />} />
            <Route path="leaderboard" element={<AdminLeaderboardModPage />} />
            <Route path="achievements" element={<AdminAchievementPage />} />
            <Route path="audio" element={<AdminAudioPage />} />
            <Route path="settings" element={<AdminGameSettingsPage />} />
            <Route path="branding" element={<AdminBrandingPage />} />
            <Route path="account" element={<AdminAccountPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};
