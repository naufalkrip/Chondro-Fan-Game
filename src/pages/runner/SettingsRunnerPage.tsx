import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Music, Volume2, ShieldCheck } from 'lucide-react';
import { MobilePortraitShell } from '../../components/layout/MobilePortraitShell';
import { MobileBottomNav } from '../../components/layout/MobileBottomNav';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';
import type { DifficultyLevel } from '../../types/runner';

export const SettingsRunnerPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useRunnerStore();

  const update = (patch: Partial<typeof settings>) => {
    void runnerService.saveGameSettings({ ...settings, ...patch });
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
          Pengaturan
        </h1>

        <div className="w-16" />
      </header>

      <main className="flex-1 overflow-y-auto px-3 pb-3">
        <div className="bg-white/95 backdrop-blur-md rounded-3xl border-[3px] border-amber-400 shadow-2xl p-4 flex flex-col gap-4">
          {/* Volume Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-display font-black text-slate-900 text-xs flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-amber-600" /> Volume Master
              </span>
              <span className="font-black text-amber-700 text-xs">
                {Math.round(settings.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) => update({ masterVolume: Number(e.target.value) })}
              className="w-full accent-amber-500"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 border border-amber-200">
            <span className="font-bold text-slate-800 text-xs flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-red-600" /> Efek Suara (SFX)
            </span>
            <button
              type="button"
              onClick={() => update({ soundEnabled: !settings.soundEnabled })}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-black uppercase ${
                settings.soundEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-700'
              }`}
            >
              {settings.soundEnabled ? 'Aktif' : 'Mati'}
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 border border-amber-200">
            <span className="font-bold text-slate-800 text-xs flex items-center gap-2">
              <Music className="w-4 h-4 text-sky-600" /> Musik Latar (BGM)
            </span>
            <button
              type="button"
              onClick={() => update({ musicEnabled: !settings.musicEnabled })}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-black uppercase ${
                settings.musicEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-700'
              }`}
            >
              {settings.musicEnabled ? 'Aktif' : 'Mati'}
            </button>
          </div>

          <div>
            <label className="block font-display font-black text-slate-900 text-xs mb-2">
              Tingkat Kesulitan Default
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['easy', 'normal', 'hard', 'expert'] as DifficultyLevel[]).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => update({ difficulty: diff })}
                  className={`py-2 rounded-xl text-[10px] font-black uppercase border-2 ${
                    settings.difficulty === diff
                      ? 'bg-amber-400 border-amber-600 text-amber-950'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
            <span className="text-[11px] font-semibold text-slate-500">
              Akses Pengelola Game
            </span>
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-amber-300 text-xs font-black hover:bg-slate-800"
            >
              <ShieldCheck className="w-4 h-4" /> Admin
            </button>
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </MobilePortraitShell>
  );
};
