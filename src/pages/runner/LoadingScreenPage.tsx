import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import {
  MENU_BG_PATH,
  MobilePortraitShell,
  OFFICIAL_BG_PATH,
} from '../../components/layout/MobilePortraitShell';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { hydrateLocalAssetUrls, runnerService } from '../../services/runnerService';
import { REQUIRED_ANIMATIONS } from '../../types/runner';

interface LoadingScreenPageProps {
  onComplete: () => void;
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!src) {
      resolve();
      return;
    }
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve()).catch(() => resolve());
      } else {
        resolve();
      }
    };
    img.onerror = () => reject(new Error(`Gagal memuat aset gambar: ${src}`));
    img.src = src;
  });
}

const MIN_LOADING_MS = 3500;
const MAX_PACING_MS = 5200;

export const LoadingScreenPage: React.FC<LoadingScreenPageProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Menyiapkan Petualangan...');
  const [error, setError] = useState<string | null>(null);
  const [fadingOut, setFadingOut] = useState(false);

  const runBootstrap = useCallback(async () => {
    setError(null);
    setFadingOut(false);
    setProgress(0);
    setStatusText('Menyiapkan Petualangan...');

    const startedAt = performance.now();
    // Smooth target duration between 3.5s and 5.2s (within 3–6s requirement)
    const targetDurationMs = Math.min(
      MAX_PACING_MS,
      Math.max(MIN_LOADING_MS, MIN_LOADING_MS + Math.round(Math.random() * 1400))
    );

    let realProgress = 5;
    let displayProgress = 0;
    let bootstrapFailed = false;
    let rafId = 0;

    const tickProgress = () => {
      if (bootstrapFailed) return;
      const elapsed = performance.now() - startedAt;
      const timeCap = Math.min(100, (elapsed / targetDurationMs) * 100);
      const allowedTarget = Math.min(realProgress, timeCap);
      if (displayProgress < allowedTarget) {
        displayProgress = Math.min(allowedTarget, displayProgress + Math.max(0.4, (allowedTarget - displayProgress) * 0.16));
        setProgress(Math.round(displayProgress));
      }
      if (displayProgress < 100 || elapsed < targetDurationMs) {
        rafId = window.requestAnimationFrame(tickProgress);
      }
    };
    rafId = window.requestAnimationFrame(tickProgress);

    try {
      // Step 1: Preload & cache official loading + menu background images
      await Promise.all([preloadImage(OFFICIAL_BG_PATH), preloadImage(MENU_BG_PATH)]);
      realProgress = 25;

      // Step 2: Initialize store & verify game settings
      setStatusText('Memeriksa konfigurasi game...');
      runnerService.init();
      const settings = runnerService.getGameSettings();
      if (!settings || settings.initialSpeed <= 0) {
        throw new Error('Konfigurasi permainan tidak valid.');
      }
      realProgress = 42;

      // Step 3: Hydrate local assets & sync Supabase if configured
      setStatusText(
        isSupabaseConfigured ? 'Menyinkronkan data Supabase...' : 'Memuat aset lokal...'
      );
      await hydrateLocalAssetUrls();
      if (isSupabaseConfigured) {
        await runnerService.syncFromSupabase();
      }
      const favicon = runnerService.getFaviconUrl();
      if (favicon) {
        const link = document.querySelector("link[rel='icon']") as HTMLLinkElement | null;
        if (link) link.href = favicon;
      }
      realProgress = 62;

      // Step 4: Load & preload active character sprite sheets
      setStatusText('Memuat karakter & sprite sheet...');
      const activeChars = runnerService.getActiveCharacters();
      const player = runnerService.getCurrentPlayer();
      const selectedChar =
        activeChars.find((c) => c.id === player.selectedCharacterId) || activeChars[0];

      if (!selectedChar) {
        throw new Error('Tidak ada karakter aktif yang tersedia.');
      }

      const urlsToLoad: string[] = [];
      if (selectedChar.previewImageUrl) urlsToLoad.push(selectedChar.previewImageUrl);
      for (const animKey of REQUIRED_ANIMATIONS) {
        const url = selectedChar.animations[animKey]?.fileUrl;
        if (url) urlsToLoad.push(url);
      }

      let loadedCount = 0;
      const totalAssets = Math.max(1, urlsToLoad.length);
      await Promise.all(
        urlsToLoad.map(async (url) => {
          await preloadImage(url);
          loadedCount += 1;
          realProgress = 62 + Math.round((loadedCount / totalAssets) * 24);
        })
      );

      // Step 5: Verify Phaser 3 engine readiness
      setStatusText('Menyiapkan engine Phaser 3...');
      const phaserMod = await import('phaser');
      if (!phaserMod.default && !phaserMod.Game) {
        throw new Error('Engine Phaser 3 gagal dimuat.');
      }
      realProgress = 100;

      // Ensure total loading time respects the 3–6s minimum pacing window
      const elapsedAfterLoad = performance.now() - startedAt;
      if (elapsedAfterLoad < targetDurationMs) {
        setStatusText('Menyiapkan Petualangan...');
        await new Promise((r) => setTimeout(r, targetDurationMs - elapsedAfterLoad));
      }

      window.cancelAnimationFrame(rafId);
      setProgress(100);
      setStatusText('Siap Bertualang!');

      // Brief smooth fade-out transition into Home Menu
      await new Promise((r) => setTimeout(r, 280));
      setFadingOut(true);
      await new Promise((r) => setTimeout(r, 300));
      onComplete();
    } catch (err) {
      bootstrapFailed = true;
      window.cancelAnimationFrame(rafId);
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menyiapkan aset game.'
      );
      setStatusText('Gagal memuat aset');
    }
  }, [onComplete]);

  useEffect(() => {
    void runBootstrap();
  }, [runBootstrap]);

  return (
    <MobilePortraitShell overlayMode="loading" bgPosition="center 22%">
      <div
        className={`flex-1 w-full h-full flex flex-col justify-between px-5 py-6 transition-opacity duration-300 ${
          fadingOut ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Top subtle title pill — positioned above the stone gate logo so nothing overlaps */}
        <div className="flex justify-center pt-1">
          <span className="px-4 py-1 rounded-full bg-slate-950/50 backdrop-blur-sm border border-amber-300/60 text-amber-200 font-display font-black text-[11px] tracking-[0.2em] uppercase shadow-lg">
            CHONDRO ADVENTURE
          </span>
        </div>

        {/* Open Center Area: Ancient Gate & Embedded Logo from background.png remain completely unobstructed */}
        <div className="flex-1" />

        {/* Bottom Loading Progress Panel (raised above mobile browser nav/back bar) */}
        <div className="w-full pb-[max(4.5rem,calc(env(safe-area-inset-bottom,0px)+3.5rem))] sm:pb-16 flex flex-col items-center gap-3">
          {error ? (
            <div className="w-full bg-slate-950/85 backdrop-blur-md border-2 border-red-400 rounded-3xl p-4 text-center shadow-2xl">
              <div className="flex items-center justify-center gap-2 text-red-300 font-display font-black text-sm uppercase">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Gagal Memuat Game
              </div>
              <p className="text-xs font-semibold text-red-100/90 mt-1.5 leading-relaxed">
                {error}
              </p>
              <button
                type="button"
                onClick={() => void runBootstrap()}
                className="mt-3 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 font-display font-black text-xs uppercase border-2 border-white shadow-lg active:scale-95 transition-transform"
              >
                <RotateCcw className="w-4 h-4" /> Coba Lagi
              </button>
            </div>
          ) : (
            <div className="w-full max-w-[340px] flex flex-col gap-2">
              <div className="flex items-center justify-between px-1 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                <span className="font-display font-extrabold text-xs sm:text-sm tracking-wide flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-amber-300 animate-ping" />
                  {statusText}
                </span>
                <span className="font-display font-black text-sm text-amber-300 tabular-nums">
                  {progress}%
                </span>
              </div>

              {/* Red & Yellow Chondro Loading Bar */}
              <div className="w-full h-5 rounded-full bg-slate-950/75 border-2 border-amber-300 p-0.5 shadow-[0_6px_18px_rgba(0,0,0,0.55)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-600 via-red-500 to-amber-400 transition-all duration-300 ease-out relative overflow-hidden"
                  style={{ width: `${Math.max(4, progress)}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent h-1/2" />
                  <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent_25%,rgba(255,255,255,0.35)_50%,transparent_75%)] bg-[length:200%_100%] animate-pulse" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MobilePortraitShell>
  );
};
