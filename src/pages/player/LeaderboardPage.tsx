import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Star } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { LeaderboardUser } from '../../types/adventure';

export const LeaderboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);

  useEffect(() => {
    adventureService.init();
    setUsers(adventureService.getLeaderboard());
  }, []);

  const getRankBadgeClass = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 border-amber-500 text-amber-950 font-black shadow-md';
    if (rank === 2) return 'bg-gradient-to-r from-slate-200 via-gray-300 to-slate-400 border-slate-400 text-slate-800 font-bold';
    if (rank === 3) return 'bg-gradient-to-r from-amber-700/30 via-orange-300 to-amber-600/40 border-amber-600 text-amber-950 font-bold';
    return 'bg-amber-100/70 border-amber-300 text-amber-950';
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Visual Asset Background */}
        <img
          src={SCREEN_ASSETS.leaderboard}
          alt="Leaderboard"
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

        {/* Lower interactive section over the parchment board in screen_23 */}
        <div className="relative z-10 px-5 pb-8 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-3.5 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-2 max-h-[380px] overflow-hidden">
            <h3 className="font-display font-black text-amber-950 text-base uppercase text-center tracking-wide">
              Peringkat Teratas
            </h3>

            {/* Scrollable list of ranks */}
            <div className="flex flex-col gap-1.5 overflow-y-auto pr-1">
              {users.map(u => (
                <div
                  key={u.id}
                  className={`flex items-center justify-between p-2 rounded-xl border transition-transform hover:scale-[1.01] ${getRankBadgeClass(
                    u.rank
                  )}`}
                >
                  <div className="flex items-center gap-2">
                    {/* Rank Number / Trophy Icon */}
                    <span className="w-6 h-6 rounded-full bg-amber-950/20 flex items-center justify-center text-xs font-black">
                      {u.rank <= 3 ? (
                        <Trophy
                          className={`w-3.5 h-3.5 ${
                            u.rank === 1
                              ? 'text-amber-800'
                              : u.rank === 2
                              ? 'text-slate-700'
                              : 'text-orange-900'
                          }`}
                        />
                      ) : (
                        u.rank
                      )}
                    </span>

                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-7 h-7 rounded-full border border-amber-500 bg-amber-100"
                    />

                    <div className="leading-tight">
                      <span className="text-xs font-black line-clamp-1">{u.name}</span>
                      <span className="text-[10px] opacity-75 font-semibold">
                        Chapter {u.chapter}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black block">{u.score} pts</span>
                    <span className="text-[10px] font-bold text-amber-900 flex items-center justify-end gap-0.5">
                      <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-600" />
                      {u.stars}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

