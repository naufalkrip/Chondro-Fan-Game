import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Coins, Trophy, Compass, User, LogOut } from 'lucide-react';
import { MobilePortraitShell } from '../../components/layout/MobilePortraitShell';
import { MobileBottomNav } from '../../components/layout/MobileBottomNav';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';

export const ProfileRunnerPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentPlayer } = useRunnerStore();
  const [displayName, setDisplayName] = useState(currentPlayer.displayName);
  const [message, setMessage] = useState<string | null>(null);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    runnerService.updatePlayerProfile({
      ...currentPlayer,
      displayName: displayName.trim(),
    });
    setMessage('Nama tampilan profil diperbarui!');
  };

  const handleLogout = async () => {
    await runnerService.logoutPlayer();
    navigate('/login', { replace: true });
  };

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
          Profil Pemain
        </h1>

        <div className="w-16" />
      </header>

      <main className="flex-1 overflow-y-auto px-3 pb-3 space-y-3">
        <section className="bg-white/95 rounded-3xl border-[3px] border-amber-400 shadow-xl p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-400 overflow-hidden shrink-0 flex items-center justify-center">
              {currentPlayer.avatarUrl ? (
                <img
                  src={currentPlayer.avatarUrl}
                  alt={currentPlayer.displayName}
                  className="w-full h-full object-contain"
                />
              ) : (
                <User className="w-7 h-7 text-amber-700" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display font-black text-lg text-slate-900 truncate">
                {currentPlayer.displayName}
              </h2>
              <p className="text-[11px] font-bold text-slate-600 truncate">
                @{currentPlayer.username} • Level {currentPlayer.level}
              </p>
              <p className="text-[10px] font-semibold text-slate-400 truncate">
                {currentPlayer.email} • ID: {currentPlayer.id.slice(0, 12)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-2xl bg-amber-50 border border-amber-200">
              <Coins className="w-4 h-4 text-amber-600 mx-auto" />
              <div className="font-black text-slate-900 text-xs mt-0.5">{currentPlayer.coins}</div>
              <div className="text-[9px] font-bold text-slate-500">Koin</div>
            </div>
            <div className="p-2 rounded-2xl bg-sky-50 border border-sky-200">
              <Compass className="w-4 h-4 text-sky-600 mx-auto" />
              <div className="font-black text-slate-900 text-xs mt-0.5">
                {currentPlayer.bestDistance}m
              </div>
              <div className="text-[9px] font-bold text-slate-500">Terbaik</div>
            </div>
            <div className="p-2 rounded-2xl bg-emerald-50 border border-emerald-200">
              <Trophy className="w-4 h-4 text-emerald-600 mx-auto" />
              <div className="font-black text-slate-900 text-xs mt-0.5">
                {currentPlayer.bestScore}
              </div>
              <div className="text-[9px] font-bold text-slate-500">Skor Top</div>
            </div>
          </div>

          {/* Separate Chondro Snap Stats */}
          <div className="bg-purple-50 border border-purple-200 rounded-2xl p-2.5">
            <div className="text-[10px] font-black text-purple-800 uppercase mb-1.5">
              Statistik Chondro Snap
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
              <div>
                <div className="font-black text-purple-950">{currentPlayer.snapBestScore ?? 0}</div>
                <div className="text-[9px] font-bold text-purple-700">Skor Top</div>
              </div>
              <div>
                <div className="font-black text-purple-950">{currentPlayer.snapTotalKills ?? 0}</div>
                <div className="text-[9px] font-bold text-purple-700">Zombie Kalah</div>
              </div>
              <div>
                <div className="font-black text-purple-950">{currentPlayer.snapBestAccuracy ?? 0}%</div>
                <div className="text-[9px] font-bold text-purple-700">Akurasi</div>
              </div>
            </div>
          </div>

          {message && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-bold text-center">
              {message}
            </div>
          )}

          <form onSubmit={handleSaveName} className="flex gap-2 pt-2 border-t border-slate-200">
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ubah nama tampilan..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs"
            >
              Simpan
            </button>
          </form>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-display font-black text-xs uppercase flex items-center justify-center gap-2 shadow-md active:scale-95"
          >
            <LogOut className="w-4 h-4" /> Keluar dari Akun
          </button>
        </section>
      </main>

      <MobileBottomNav />
    </MobilePortraitShell>
  );
};
