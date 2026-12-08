import React from 'react';
import { Star, Coins } from 'lucide-react';
import { HOME_BUTTON_ASSETS } from '../../../utils/assets';
import type { UserProfile } from '../../../types/adventure';

interface PlayerHeaderProps {
  user: UserProfile | null;
  hasUnreadNotification?: boolean;
  onProfileClick: () => void;
  onNotificationClick: () => void;
  onSettingsClick: () => void;
}

export const PlayerHeader: React.FC<PlayerHeaderProps> = ({
  user,
  onProfileClick,
  onNotificationClick,
  onSettingsClick,
}) => {
  return (
    <header className="w-full pt-3 pb-1 px-4 flex items-center justify-between relative z-20 select-none">
      {/* Left: Player Profile Pill */}
      <button
        onClick={onProfileClick}
        title="Buka Profil Pemain"
        className="flex items-center gap-2.5 bg-slate-950/45 backdrop-blur-md border border-white/25 hover:border-amber-400/60 rounded-full pl-1.5 pr-3.5 py-1 transition-all duration-150 active:scale-95 shadow-md text-left group"
      >
        {/* Avatar */}
        <div className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-amber-300 overflow-hidden bg-amber-100 shrink-0 shadow-inner group-hover:scale-105 transition-transform">
          <img
            src={user?.avatar || 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=chondro'}
            alt="Avatar"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Info Name & Currency */}
        <div className="flex flex-col leading-tight">
          <span className="text-white font-extrabold text-[12px] md:text-[13px] tracking-wide line-clamp-1 drop-shadow-sm">
            {user?.displayName || 'Pemain'}
          </span>
          <div className="flex items-center gap-2.5 text-[10px] md:text-[11px] font-black text-amber-300 mt-0.5">
            <span className="flex items-center gap-1 drop-shadow-sm">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {user?.stars ?? 0}
            </span>
            <span className="flex items-center gap-1 drop-shadow-sm text-yellow-300">
              <Coins className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              {user?.coins ?? 0}
            </span>
          </div>
        </div>
      </button>

      {/* Right: Notification and Settings using official 3D button assets without extra border/frame */}
      <div className="flex items-center gap-2.5">
        {/* 3D Notification Button */}
        <button
          onClick={onNotificationClick}
          title="Notifikasi"
          className="w-9 h-9 md:w-10 md:h-10 p-0 bg-transparent border-none outline-none cursor-pointer transition-transform duration-100 active:scale-90 hover:scale-105 flex items-center justify-center shrink-0"
        >
          <img
            src={HOME_BUTTON_ASSETS.notifications}
            alt="Notifikasi"
            className="w-full h-full object-contain filter drop-shadow-md select-none pointer-events-none"
          />
        </button>

        {/* 3D Settings Button */}
        <button
          onClick={onSettingsClick}
          title="Pengaturan Game"
          className="w-9 h-9 md:w-10 md:h-10 p-0 bg-transparent border-none outline-none cursor-pointer transition-transform duration-100 active:scale-90 hover:scale-105 flex items-center justify-center shrink-0"
        >
          <img
            src={HOME_BUTTON_ASSETS.settings}
            alt="Pengaturan"
            className="w-full h-full object-contain filter drop-shadow-md select-none pointer-events-none"
          />
        </button>
      </div>
    </header>
  );
};
