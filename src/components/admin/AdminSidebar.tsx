import React from 'react';
import { LayoutDashboard, Music, User, LayoutGrid, Trophy, Settings, LogOut, ExternalLink } from 'lucide-react';
import { authService } from '../../services/authService';

interface AdminSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentTab,
  onTabChange,
  onLogout
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'songs', label: 'Tebak Lagu', icon: <Music size={18} /> },
    { id: 'players', label: 'Tebak Pemain', icon: <User size={18} /> },
    { id: 'formations', label: 'Tebak Formasi', icon: <LayoutGrid size={18} /> },
    { id: 'leaderboard', label: 'Leaderboard', icon: <Trophy size={18} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  return (
    <aside className="w-64 bg-chondro-card border-r border-white/10 flex flex-col justify-between h-screen sticky top-0 z-30 p-4">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-3 border-b border-white/10">
          <img src="/logo.png" alt="MB Chondro Logo" className="w-9 h-9 object-contain drop-shadow" />
          <div>
            <h2 className="text-sm font-black text-white leading-tight">CHONDRO FAN GAME</h2>
            <span className="text-[10px] font-bold text-chondro-red tracking-wider uppercase">ADMIN PANEL</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-extrabold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-chondro-red-dark to-chondro-red text-white shadow-lg shadow-chondro-red/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls */}
      <div className="pt-4 border-t border-white/10 space-y-2">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-chondro-surface hover:bg-white/10 text-xs font-bold text-slate-300 transition-colors"
        >
          <span>Ke Website Publik</span>
          <ExternalLink size={14} />
        </a>

        <button
          onClick={() => {
            authService.logout();
            onLogout();
          }}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 text-xs font-bold transition-colors"
        >
          <LogOut size={16} />
          <span>Logout Admin</span>
        </button>
      </div>
    </aside>
  );
};
