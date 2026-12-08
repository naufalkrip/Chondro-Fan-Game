import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, BookOpen, Mountain, Star, CheckCircle } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { AchievementItem } from '../../types/adventure';

export const AchievementsPage: React.FC = () => {
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);

  useEffect(() => {
    adventureService.init();
    setAchievements(adventureService.getAchievements());
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'trophy':
        return <Trophy className="w-5 h-5 text-amber-500 fill-amber-400" />;
      case 'book':
        return <BookOpen className="w-5 h-5 text-red-500" />;
      case 'mountain':
        return <Mountain className="w-5 h-5 text-emerald-600" />;
      case 'star':
        return <Star className="w-5 h-5 text-yellow-500 fill-yellow-400" />;
      default:
        return <Star className="w-5 h-5 text-amber-500" />;
    }
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.achievements}
          alt="Pencapaian"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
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

        {/* Lower interactive section over the parchment board in screen_24 */}
        <div className="relative z-10 px-5 pb-8 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-3.5 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-2 max-h-[380px] overflow-hidden">
            <h3 className="font-display font-black text-amber-950 text-base uppercase text-center tracking-wide">
              Daftar Pencapaian
            </h3>

            {/* List of Achievement cards */}
            <div className="flex flex-col gap-2 overflow-y-auto pr-1">
              {achievements.map(a => {
                const percent = Math.min(100, Math.floor((a.progress / a.maxProgress) * 100));
                return (
                  <div
                    key={a.id}
                    className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                      a.unlocked
                        ? 'bg-amber-100/90 border-amber-500 shadow-sm'
                        : 'bg-white/80 border-amber-300/80 opacity-80'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-200 border border-amber-400 flex items-center justify-center shrink-0 shadow-inner">
                      {getIcon(a.iconType)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-amber-950 truncate">
                          {a.title}
                        </h4>
                        {a.unlocked && (
                          <CheckCircle className="w-3.5 h-3.5 text-green-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] font-semibold text-slate-600 line-clamp-1">
                        {a.description}
                      </p>

                      {/* Progress bar */}
                      <div className="mt-1 flex items-center gap-1.5">
                        <div className="flex-1 h-2 bg-amber-200 rounded-full border border-amber-300 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              a.unlocked ? 'bg-green-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="text-[9px] font-extrabold text-amber-900 shrink-0">
                          {a.progress}/{a.maxProgress}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

