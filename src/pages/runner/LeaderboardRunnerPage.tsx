import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Medal, Footprints, Crosshair, Crown } from 'lucide-react';
import { MobilePortraitShell } from '../../components/layout/MobilePortraitShell';
import { MobileBottomNav } from '../../components/layout/MobileBottomNav';
import { useRunnerStore } from '../../hooks/useRunnerStore';

interface PodiumItem {
  id: string;
  displayName: string;
  avatarUrl: string;
  score: number;
  subText: string;
}

const TopThreePodium: React.FC<{ items: PodiumItem[]; accent: 'amber' | 'purple' }> = ({
  items,
  accent,
}) => {
  if (items.length === 0) return null;
  const first = items[0];
  const second = items[1];
  const third = items[2];

  const renderSlot = (
    entry: PodiumItem | undefined,
    rank: 1 | 2 | 3,
    heightClass: string,
    pedestalBg: string
  ) => {
    if (!entry) return <div className="flex-1" />;
    return (
      <div className="flex-1 flex flex-col items-center min-w-0">
        {rank === 1 && <Crown className="w-5 h-5 text-yellow-300 fill-yellow-300 mb-0.5 drop-shadow" />}
        <div
          className={`w-12 h-12 rounded-full overflow-hidden border-[3px] shadow-lg bg-white flex items-center justify-center ${
            rank === 1
              ? 'border-yellow-300 ring-2 ring-amber-400'
              : rank === 2
                ? 'border-slate-200'
                : 'border-orange-300'
          }`}
        >
          <img src={entry.avatarUrl} alt={entry.displayName} className="w-full h-full object-contain" />
        </div>
        <div className="text-[10px] font-black text-white truncate max-w-full mt-1 px-1 drop-shadow">
          {entry.displayName}
        </div>
        <div
          className={`text-[10px] font-black tabular-nums ${
            accent === 'purple' ? 'text-purple-200' : 'text-amber-200'
          }`}
        >
          {entry.score.toLocaleString('id-ID')}
        </div>
        <div
          className={`w-full ${heightClass} mt-1 rounded-t-xl ${pedestalBg} border-t-2 border-white/40 flex flex-col items-center justify-center text-white shadow-inner px-1`}
        >
          <span className="font-display font-black text-base leading-none">#{rank}</span>
          <span className="text-[8px] font-bold opacity-90 truncate max-w-full">{entry.subText}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-slate-950/65 backdrop-blur-md rounded-3xl border-2 border-amber-400/80 px-3 pt-3 pb-0 flex items-end gap-2 shadow-xl">
      {renderSlot(second, 2, 'h-14', 'bg-gradient-to-b from-slate-400 to-slate-600')}
      {renderSlot(first, 1, 'h-20', 'bg-gradient-to-b from-amber-400 to-amber-600')}
      {renderSlot(third, 3, 'h-11', 'bg-gradient-to-b from-orange-400 to-orange-700')}
    </div>
  );
};

export const LeaderboardRunnerPage: React.FC = () => {
  const navigate = useNavigate();
  const { leaderboard, snapLeaderboard, currentPlayer } = useRunnerStore();
  const [tab, setTab] = useState<'adventure' | 'snap'>('adventure');

  const adventurePodium: PodiumItem[] = leaderboard.slice(0, 3).map((e) => ({
    id: e.id,
    displayName: e.displayName,
    avatarUrl: e.avatarUrl,
    score: e.score,
    subText: `${e.distance}m`,
  }));

  const snapPodium: PodiumItem[] = snapLeaderboard.slice(0, 3).map((e) => ({
    id: e.id,
    displayName: e.displayName,
    avatarUrl: e.avatarUrl,
    score: e.score,
    subText: `${e.zombiesKilled} kill`,
  }));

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

        <h1 className="font-display font-black text-base text-white uppercase flex items-center gap-1.5 drop-shadow">
          <Trophy className="w-4 h-4 text-amber-300" /> Leaderboard
        </h1>

        <div className="w-16" />
      </header>

      <main className="flex-1 overflow-y-auto px-3 pb-3 flex flex-col gap-2.5">
        {/* Game Tabs */}
        <div className="flex gap-1.5 bg-white/90 p-1 rounded-2xl border-2 border-amber-400 shadow shrink-0">
          <button
            type="button"
            onClick={() => setTab('adventure')}
            className={`flex-1 py-2 rounded-xl text-[11px] font-black uppercase flex items-center justify-center gap-1 transition-colors ${
              tab === 'adventure'
                ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-sm'
                : 'text-slate-600'
            }`}
          >
            <Footprints className="w-3.5 h-3.5" /> Adventure
          </button>
          <button
            type="button"
            onClick={() => setTab('snap')}
            className={`flex-1 py-2 rounded-xl text-[11px] font-black uppercase flex items-center justify-center gap-1 transition-colors ${
              tab === 'snap'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm'
                : 'text-slate-600'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" /> Chondro Snap
          </button>
        </div>

        {/* Top 3 Podium */}
        <TopThreePodium
          items={tab === 'adventure' ? adventurePodium : snapPodium}
          accent={tab === 'adventure' ? 'amber' : 'purple'}
        />

        {/* Ranked List */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl border-[3px] border-amber-400 shadow-2xl overflow-hidden divide-y divide-amber-100">
          {tab === 'adventure'
            ? leaderboard.map((entry, idx) => {
                const isMe = entry.userId === currentPlayer.id;
                return (
                  <div
                    key={entry.id}
                    className={`p-3 flex items-center gap-2.5 ${
                      isMe ? 'bg-amber-100/90' : 'hover:bg-amber-50/50'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-black text-xs shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-200'
                          : idx === 1
                            ? 'bg-slate-300 text-slate-800'
                            : idx === 2
                              ? 'bg-orange-300 text-orange-950'
                              : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {idx < 3 ? <Medal className="w-4 h-4" /> : idx + 1}
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-sky-100 border border-amber-300 overflow-hidden shrink-0">
                      <img
                        src={entry.avatarUrl}
                        alt={entry.displayName}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-display font-black text-slate-900 text-xs truncate">
                        {entry.displayName}{' '}
                        {isMe && <span className="text-[10px] text-red-600">(Kamu)</span>}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 truncate">
                        {entry.characterName} • Jarak {entry.distance}m
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display font-black text-sm text-amber-700 tabular-nums">
                        {entry.score.toLocaleString('id-ID')}
                      </div>
                      <div className="text-[9px] font-bold text-slate-500">
                        +{entry.coinsCollected} koin
                      </div>
                    </div>
                  </div>
                );
              })
            : snapLeaderboard.map((entry, idx) => {
                const isMe = entry.userId === currentPlayer.id;
                return (
                  <div
                    key={entry.id}
                    className={`p-3 flex items-center gap-2.5 ${
                      isMe ? 'bg-purple-100/90' : 'hover:bg-purple-50/50'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-black text-xs shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-200'
                          : idx === 1
                            ? 'bg-slate-300 text-slate-800'
                            : idx === 2
                              ? 'bg-orange-300 text-orange-950'
                              : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {idx < 3 ? <Medal className="w-4 h-4" /> : idx + 1}
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-purple-100 border border-purple-300 overflow-hidden shrink-0">
                      <img
                        src={entry.avatarUrl}
                        alt={entry.displayName}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-display font-black text-slate-900 text-xs truncate">
                        {entry.displayName}{' '}
                        {isMe && <span className="text-[10px] text-purple-700">(Kamu)</span>}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 truncate">
                        {entry.zombiesKilled} Zombie • Akurasi {entry.accuracy}%
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display font-black text-sm text-purple-700 tabular-nums">
                        {entry.score.toLocaleString('id-ID')}
                      </div>
                      <div className="text-[9px] font-bold text-slate-500">
                        Wave {entry.waveReached}
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      </main>

      <MobileBottomNav />
    </MobilePortraitShell>
  );
};
