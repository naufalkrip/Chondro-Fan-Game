import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Music, User, Info, RotateCcw } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { GameButton } from '../../components/common/GameButton';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { GameSettings } from '../../types/adventure';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<GameSettings>(adventureService.getSettings());
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    adventureService.init();
    setSettings(adventureService.getSettings());
  }, []);

  const handleToggleSound = () => {
    const updated = { ...settings, soundEnabled: !settings.soundEnabled };
    setSettings(updated);
    adventureService.saveSettings(updated);
    showNotice();
  };

  const handleToggleMusic = () => {
    const updated = { ...settings, musicEnabled: !settings.musicEnabled };
    setSettings(updated);
    adventureService.saveSettings(updated);
    showNotice();
  };

  const showNotice = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1500);
  };

  const handleResetData = () => {
    if (window.confirm('Apakah kamu yakin ingin mereset seluruh progres petualangan?')) {
      localStorage.clear();
      adventureService.init();
      alert('Data game berhasil direset ke awal!');
      navigate('/chapters');
    }
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.settings}
          alt="Pengaturan"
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

        {/* Lower interactive section aligned with screen_26 parchment board */}
        <div className="relative z-10 px-5 pb-8 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-4 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-2.5">
            <h3 className="font-display font-black text-amber-950 text-base uppercase text-center tracking-wide">
              Pengaturan Permainan
            </h3>

            {savedNotice && (
              <div className="text-center text-[11px] font-bold text-green-700 bg-green-100 py-1 rounded-lg">
                Pengaturan tersimpan!
              </div>
            )}

            {/* Row 1: Efek Suara */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-amber-100/90 border border-amber-300">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-400 flex items-center justify-center text-amber-950">
                  {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </div>
                <span className="text-xs font-bold text-amber-950">Efek Suara</span>
              </div>
              <button
                onClick={handleToggleSound}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 border ${
                  settings.soundEnabled ? 'bg-green-600 border-green-700' : 'bg-stone-300 border-stone-400'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Row 2: Musik Latar */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-amber-100/90 border border-amber-300">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-400 flex items-center justify-center text-amber-950">
                  <Music className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-amber-950">Musik Latar</span>
              </div>
              <button
                onClick={handleToggleMusic}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 border ${
                  settings.musicEnabled ? 'bg-green-600 border-green-700' : 'bg-stone-300 border-stone-400'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    settings.musicEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Row 3: Profil Pemain */}
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center justify-between p-2 rounded-xl bg-amber-100/90 border border-amber-300 hover:bg-amber-200 transition-colors text-left"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-400 flex items-center justify-center text-amber-950">
                  <User className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-amber-950">Profil Akun</span>
              </div>
              <span className="text-xs font-bold text-amber-700">Lihat →</span>
            </button>

            {/* Row 4: Tentang Game */}
            <button
              onClick={() => navigate('/about')}
              className="flex items-center justify-between p-2 rounded-xl bg-amber-100/90 border border-amber-300 hover:bg-amber-200 transition-colors text-left"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-400 flex items-center justify-center text-amber-950">
                  <Info className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-amber-950">Tentang Game</span>
              </div>
              <span className="text-xs font-bold text-amber-700">Buka →</span>
            </button>

            {/* Reset data */}
            <GameButton
              variant="white"
              size="sm"
              fullWidth
              onClick={handleResetData}
              iconLeft={<RotateCcw className="w-3.5 h-3.5" />}
              className="mt-1 font-bold text-[11px]"
            >
              RESET DATA PROGRES GAME
            </GameButton>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

