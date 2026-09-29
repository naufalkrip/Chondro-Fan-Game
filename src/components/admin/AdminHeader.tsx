import React from 'react';
import { UserCheck } from 'lucide-react';

interface AdminHeaderProps {
  title: string;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ title }) => {
  return (
    <header className="w-full glass-panel border-b border-white/10 px-6 py-4 flex items-center justify-between sticky top-0 z-20 backdrop-blur-xl">
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white capitalize">{title}</h1>
        <p className="text-xs text-slate-400">Kelola & atur seluruh isi game interaktif MB Chondro</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3.5 py-1.5 bg-emerald-950/60 border border-emerald-500/30 rounded-full text-xs font-bold text-emerald-300">
          <UserCheck size={14} />
          <span>Admin Authenticated</span>
        </div>
      </div>
    </header>
  );
};
