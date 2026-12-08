import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Trophy, BookOpen, Crown, LogOut, Edit2 } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { GameButton } from '../../components/common/GameButton';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { UserProfile } from '../../types/adventure';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    adventureService.init();
    const curr = adventureService.getUserProfile();
    setUser(curr);
    if (curr) setEditName(curr.displayName);
  }, []);

  const handleSaveProfile = () => {
    if (user && editName.trim()) {
      const updated = { ...user, displayName: editName.trim() };
      adventureService.saveUserProfile(updated);
      setUser(updated);
      setIsEditing(false);
    }
  };

  const handleLogout = () => {
    adventureService.logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.playerProfile}
          alt="Profil Pemain"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Top Header */}
        <div className="relative z-10 p-4">
          <button
            onClick={() => navigate('/chapters')}
            className="w-10 h-10 rounded-full bg-amber-950/70 border-2 border-amber-400 flex items-center justify-center text-amber-200 hover:scale-110 active:scale-95 transition-transform shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Lower interactive section aligned with the parchment board in screen_22 */}
        <div className="relative z-10 px-5 pb-8 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-4 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-3">
            {/* User Info Header: Avatar & Details */}
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full border-3 border-amber-500 overflow-hidden bg-amber-200 shadow-lg shrink-0">
                <img
                  src={user.avatar}
                  alt={user.displayName}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1">
                {isEditing ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="w-full px-2 py-1 bg-white border border-amber-400 rounded-lg text-xs font-bold text-amber-950 focus:outline-none"
                    />
                    <button
                      onClick={handleSaveProfile}
                      className="px-2 py-1 bg-green-600 text-white text-[10px] font-bold rounded-lg"
                    >
                      Simpan
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-black text-amber-950 text-base leading-tight">
                        {user.displayName}
                      </h3>
                      <p className="text-[11px] font-semibold text-amber-800">
                        Level {user.level} • Marching Cadet
                      </p>
                    </div>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="text-amber-800 hover:text-amber-950 p-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* XP Progress Bar */}
                <div className="mt-2">
                  <div className="flex justify-between text-[10px] font-extrabold text-amber-900 mb-0.5">
                    <span>XP</span>
                    <span>{user.xp} / {user.maxXp}</span>
                  </div>
                  <div className="w-full h-2.5 bg-amber-200 rounded-full border border-amber-400 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (user.xp / user.maxXp) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Stat Columns (Stars, Trophies, Chapters, Global Rank) */}
            <div className="grid grid-cols-4 gap-1.5 bg-amber-100/90 p-2.5 rounded-xl border border-amber-300 text-center">
              <div className="flex flex-col items-center">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500 mb-0.5" />
                <span className="font-black text-amber-950 text-xs">{user.stars}</span>
                <span className="text-[9px] font-bold text-amber-800">Bintang</span>
              </div>
              <div className="flex flex-col items-center">
                <Trophy className="w-4 h-4 text-yellow-500 fill-yellow-400 mb-0.5" />
                <span className="font-black text-amber-950 text-xs">{user.trophies}</span>
                <span className="text-[9px] font-bold text-amber-800">Trofi</span>
              </div>
              <div className="flex flex-col items-center">
                <BookOpen className="w-4 h-4 text-red-500 mb-0.5" />
                <span className="font-black text-amber-950 text-xs">{user.chaptersCompleted}</span>
                <span className="text-[9px] font-bold text-amber-800">Chapter</span>
              </div>
              <div className="flex flex-col items-center">
                <Crown className="w-4 h-4 text-amber-600 mb-0.5" />
                <span className="font-black text-amber-950 text-xs">#6</span>
                <span className="text-[9px] font-bold text-amber-800">Peringkat</span>
              </div>
            </div>

            {/* Logout button */}
            <GameButton
              variant="red"
              size="sm"
              fullWidth
              onClick={handleLogout}
              iconLeft={<LogOut className="w-4 h-4" />}
              className="mt-1 font-bold uppercase text-xs"
            >
              KELUAR DARI AKUN
            </GameButton>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

