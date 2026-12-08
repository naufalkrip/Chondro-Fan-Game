import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Map,
  HelpCircle,
  Users,
  Music,
  Grid3X3,
  Gift,
  UserCheck,
  Trophy,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';

interface AdminSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentTab,
  onTabChange,
  onLogout,
}) => {
  const menuItems = [
    { id: 'dashboard', label: '1. Dashboard', icon: <LayoutDashboard size={17} /> },
    { id: 'chapters', label: '2. Manajemen Chapter', icon: <BookOpen size={17} /> },
    { id: 'levels', label: '3. Manajemen Level', icon: <Map size={17} /> },
    { id: 'questions', label: '4. Bank Soal', icon: <HelpCircle size={17} /> },
    { id: 'members', label: '5. Manajemen Anggota', icon: <Users size={17} /> },
    { id: 'songs', label: '6. Manajemen Lagu', icon: <Music size={17} /> },
    { id: 'formations', label: '7. Manajemen Formasi', icon: <Grid3X3 size={17} /> },
    { id: 'rewards', label: '8. Manajemen Reward', icon: <Gift size={17} /> },
    { id: 'players', label: '9. Manajemen Pemain', icon: <UserCheck size={17} /> },
    { id: 'leaderboard', label: '10. Leaderboard', icon: <Trophy size={17} /> },
    { id: 'settings', label: '11. Pengaturan Game', icon: <Settings size={17} /> },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0 z-30 p-4 shrink-0 text-white select-none">
      <div className="space-y-4 flex-1 flex flex-col min-h-0">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 px-2 py-2 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center font-black text-white text-sm shadow">
            MB
          </div>
          <div>
            <h2 className="text-xs font-black tracking-wide text-white uppercase">
              Chondro Adventure
            </h2>
            <span className="text-[10px] font-bold text-red-400 tracking-wider uppercase block">
              Admin Dashboard
            </span>
          </div>
        </div>

        {/* Navigation Items (Scrollable if needed) */}
        <nav className="space-y-1 overflow-y-auto flex-1 pr-1 custom-scrollbar">
          {menuItems.map(item => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls */}
      <div className="pt-3 border-t border-slate-800 space-y-1.5 shrink-0">
        <a
          href="/chapters"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink size={15} /> Buka Game
          </span>
          <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
            Player UI
          </span>
        </a>

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-400 hover:bg-red-950/30 transition-colors"
        >
          <LogOut size={15} />
          <span>Keluar Admin</span>
        </button>
      </div>
    </aside>
  );
};
