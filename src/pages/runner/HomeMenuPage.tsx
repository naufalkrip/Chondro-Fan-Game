import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Coins } from 'lucide-react';
import { MobilePortraitShell, MENU_BG_PATH } from '../../components/layout/MobilePortraitShell';
import { MobileBottomNav } from '../../components/layout/MobileBottomNav';
import { CustomImageButton } from '../../components/runner/CustomImageButton';
import { CustomProfileButton } from '../../components/runner/CustomProfileButton';
import { CUSTOM_BUTTON_ASSETS } from '../../config/customButtons';
import { useRunnerStore } from '../../hooks/useRunnerStore';

/**
 * Menu Utama Chondro Adventure — Custom PNG Button System (basis 432 × 768 px)
 * - Header: UNCHANGED (profile pill, coin badge, settings button)
 * - Center Play Area: Two vertical custom PNG buttons (224 × 72 px, gap 14 px)
 *   1. chondro_adventure.png -> Endless Runner
 *   2. chondro_snap.png -> Zombie Shooting
 * - Bottom Navigation: Four horizontal custom PNG buttons (84 × 48 px each)
 */
export const HomeMenuPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeCharacters, stages, currentPlayer } = useRunnerStore();

  const selectedCharacter =
    activeCharacters.find((c) => c.id === currentPlayer.selectedCharacterId) ||
    activeCharacters[0];

  const firstActiveStage =
    stages
      .filter((s) => s.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .find((s) => s.unlockDistance <= currentPlayer.bestDistance) ||
    stages[0];

  return (
    <MobilePortraitShell bgImage={MENU_BG_PATH} overlayMode="none" bgPosition="center center">
      <div className="flex-1 w-full h-full flex flex-col justify-between overflow-hidden">
        {/* 1. HEADER — Profile uses Custom PNG frame (coins & settings unchanged) */}
        <header className="shrink-0 w-full px-3 pt-3 pb-2 flex items-center justify-between gap-2">
          <CustomProfileButton
            avatarUrl={selectedCharacter?.previewImageUrl}
            displayName={currentPlayer.displayName}
            level={currentPlayer.level}
            bestDistance={currentPlayer.bestDistance}
            onClick={() => navigate('/profile')}
          />

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1 bg-slate-950/75 backdrop-blur-md border-2 border-amber-400/90 px-2.5 py-1.5 rounded-full shadow-lg">
              <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-display font-black text-amber-200 text-xs tabular-nums">
                {currentPlayer.coins.toLocaleString('id-ID')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/settings')}
              title="Pengaturan"
              aria-label="Pengaturan"
              className="w-9 h-9 rounded-full bg-white/95 hover:bg-white border-2 border-amber-400 shadow-lg flex items-center justify-center text-slate-800 transition-transform active:scale-90 shrink-0"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* 2. CENTER AREA: Two Vertical Custom Image Buttons */}
        <main className="flex-1 w-full flex flex-col items-center justify-center px-4 gap-[14px]">
          <CustomImageButton
            spec={CUSTOM_BUTTON_ASSETS.chondro_adventure}
            onClick={() => navigate(firstActiveStage ? `/play/${firstActiveStage.id}` : '/play')}
          />

          <CustomImageButton
            spec={CUSTOM_BUTTON_ASSETS.chondro_snap}
            onClick={() => navigate('/snap')}
          />
        </main>

        {/* 3. BOTTOM NAVIGATION: Four Horizontal Custom Image Buttons */}
        <MobileBottomNav />
      </div>
    </MobilePortraitShell>
  );
};
