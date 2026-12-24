import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, CheckCircle2, Coins, Target, Lock } from 'lucide-react';
import { MobilePortraitShell } from '../../components/layout/MobilePortraitShell';
import { MobileBottomNav } from '../../components/layout/MobileBottomNav';
import { useRunnerStore } from '../../hooks/useRunnerStore';

export const AchievementsRunnerPage: React.FC = () => {
  const navigate = useNavigate();
  const { achievements, missions, currentPlayer } = useRunnerStore();
  const [tab, setTab] = useState<'achievements' | 'missions'>('achievements');

  const activeAchievements = achievements.filter((a) => a.isActive);
  const activeMissions = missions.filter((m) => m.isActive);

  return (
    <MobilePortraitShell overlayMode="subpage" bgPosition="center 22%">
      <header className="shrink-0 px-3 pt-3 pb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/75 text-white font-extrabold text-xs border-2 border-amber-400 shadow-md active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <h1 className="font-display font-black text-base text-white uppercase drop-shadow">
          Pencapaian
        </h1>

        <div className="flex items-center gap-1 bg-slate-950/80 border-2 border-amber-400 px-2.5 py-1 rounded-full">
          <Coins className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-black text-amber-300 text-xs">{currentPlayer.coins}</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-3 pb-3 flex flex-col gap-3">
        <div className="flex gap-1.5 bg-white/90 p-1 rounded-2xl border-2 border-amber-400 shadow">
          <button
            type="button"
            onClick={() => setTab('achievements')}
            className={`flex-1 py-2 rounded-xl text-[11px] font-black uppercase flex items-center justify-center gap-1 transition-colors ${
              tab === 'achievements'
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            <Award className="w-3.5 h-3.5" /> Lencana ({currentPlayer.unlockedAchievementIds.length}/{activeAchievements.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('missions')}
            className={`flex-1 py-2 rounded-xl text-[11px] font-black uppercase flex items-center justify-center gap-1 transition-colors ${
              tab === 'missions'
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            <Target className="w-3.5 h-3.5" /> Misi ({currentPlayer.completedMissionIds.length}/{activeMissions.length})
          </button>
        </div>

        {tab === 'achievements' ? (
          <div className="flex flex-col gap-2.5">
            {activeAchievements.map((ach) => {
              const unlocked = currentPlayer.unlockedAchievementIds.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3 rounded-2xl border-[3px] flex items-center gap-3 shadow-md ${
                    unlocked
                      ? 'bg-amber-50 border-emerald-400'
                      : 'bg-white/95 border-amber-300 opacity-90'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border-2 ${
                      unlocked
                        ? 'bg-emerald-500 border-emerald-200 text-white'
                        : 'bg-slate-200 border-slate-300 text-slate-500'
                    }`}
                  >
                    {unlocked ? <CheckCircle2 className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-black text-slate-900 text-sm truncate">
                      {ach.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                      {ach.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black border border-amber-300">
                        <Coins className="w-2.5 h-2.5 text-amber-600" /> +{ach.rewardCoins}
                      </span>
                      <span className="text-[10px] font-extrabold text-slate-500 uppercase">
                        {unlocked ? 'Terbuka' : 'Terkunci'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {activeMissions.map((m) => {
              const done = currentPlayer.completedMissionIds.includes(m.id);
              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-2xl border-[3px] flex items-center justify-between gap-2.5 shadow-md ${
                    done ? 'bg-emerald-50 border-emerald-400' : 'bg-white/95 border-amber-300'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[9px] font-black uppercase">
                      {m.missionType}
                    </span>
                    <h3 className="font-display font-black text-slate-900 text-sm mt-0.5 truncate">
                      {m.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                      {m.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] font-black">
                      <span className="text-amber-700">+{m.rewardCoins} Koin</span>
                      <span className="text-sky-700">+{m.rewardXp} XP</span>
                    </div>
                  </div>
                  <div
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase shrink-0 ${
                      done ? 'bg-emerald-600 text-white' : 'bg-amber-200 text-amber-950'
                    }`}
                  >
                    {done ? 'Selesai' : 'Aktif'}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <MobileBottomNav />
    </MobilePortraitShell>
  );
};
