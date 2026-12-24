import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Coins,
  Pause,
  Play,
  RotateCcw,
  Home,
  Trophy,
  Sparkles,
  Shield,
  Magnet,
  Zap,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MobilePortraitShell } from '../../components/layout/MobilePortraitShell';
import { PhaserGameContainer } from '../../game/PhaserGameContainer';
import {
  BRIDGE_ACTIONS,
  GAME_EVENTS,
  type LiveHudSnapshot,
  type PhaserRuntimeConfig,
} from '../../game/config/gameBridge';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';
import type { GameRunSummary } from '../../types/runner';

export const PlayRunnerPage: React.FC = () => {
  const { stageId } = useParams<{ stageId: string }>();
  const navigate = useNavigate();
  const {
    activeCharacters,
    stages,
    backgrounds,
    obstacles,
    items,
    settings,
    assets,
    currentPlayer,
  } = useRunnerStore();

  const character =
    activeCharacters.find((c) => c.id === currentPlayer.selectedCharacterId) ||
    activeCharacters[0];
  const stage = stages.find((s) => s.id === stageId) || stages[0];

  const [hud, setHud] = useState<LiveHudSnapshot>({
    score: 0,
    distance: 0,
    coins: 0,
    speed: stage?.initialSpeed || 360,
    jumpsCount: 0,
    slidesCount: 0,
    activePowerUps: [],
    isPaused: false,
    isGameOver: false,
    currentAnim: 'run',
  });

  const [isPaused, setIsPaused] = useState(false);
  const [summary, setSummary] = useState<GameRunSummary | null>(null);
  const [runKey, setRunKey] = useState(0);

  const phaserConfig: PhaserRuntimeConfig | null = useMemo(() => {
    if (!character || !stage) return null;
    return {
      character,
      stage,
      backgrounds,
      obstacles,
      items,
      settings,
      assets,
      onHudUpdate: (snapshot) => setHud(snapshot),
      onPauseChanged: (paused) => setIsPaused(paused),
      onGameOver: async (result) => {
        const saved = await runnerService.recordGameRun({
          ...result,
          characterId: character.id,
          stageId: stage.id,
        });
        setSummary(saved);
      },
    };
  }, [character?.id, stage?.id, runKey]);

  const handleRestart = () => {
    setSummary(null);
    setIsPaused(false);
    setRunKey((k) => k + 1);
  };

  const toggleSound = () => {
    void runnerService.saveGameSettings({
      ...settings,
      soundEnabled: !settings.soundEnabled,
      musicEnabled: !settings.musicEnabled,
    });
  };

  if (!phaserConfig) {
    return (
      <MobilePortraitShell overlayMode="subpage">
        <div className="flex-1 flex flex-col items-center justify-center text-white p-6 text-center">
          <p className="font-bold text-base mb-4">Karakter atau Stage aktif belum tersedia.</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 rounded-full bg-amber-400 text-slate-900 font-black text-sm"
          >
            Kembali ke Menu Utama
          </button>
        </div>
      </MobilePortraitShell>
    );
  }

  return (
    <MobilePortraitShell showOfficialBg={false} overlayMode="none">
      <div className="relative w-full h-full overflow-hidden bg-sky-500 select-none">
        {/* Phaser 3 Engine Canvas (Portrait Viewport) */}
        <PhaserGameContainer key={`${character.id}_${stage.id}_${runKey}`} config={phaserConfig} />

        {/* Top Live HUD Overlay */}
        <div className="pointer-events-none absolute top-0 inset-x-0 z-20 p-2.5 flex items-start justify-between gap-2">
          {/* Left HUD: Score, Distance, Coins */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="bg-slate-950/75 backdrop-blur-md border-2 border-amber-400 px-2.5 py-1 rounded-2xl shadow-lg">
              <div className="text-[9px] font-bold text-amber-300 uppercase leading-none">Skor</div>
              <div className="font-display font-black text-white text-sm leading-tight tabular-nums">
                {hud.score.toLocaleString('id-ID')}
              </div>
            </div>

            <div className="bg-slate-950/75 backdrop-blur-md border-2 border-sky-400 px-2.5 py-1 rounded-2xl shadow-lg">
              <div className="text-[9px] font-bold text-sky-300 uppercase leading-none">Jarak</div>
              <div className="font-display font-black text-white text-sm leading-tight tabular-nums">
                {hud.distance} m
              </div>
            </div>

            <div className="bg-slate-950/75 backdrop-blur-md border-2 border-yellow-400 px-2.5 py-1 rounded-2xl shadow-lg flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span className="font-display font-black text-yellow-200 text-sm tabular-nums">
                {hud.coins}
              </span>
            </div>
          </div>

          {/* Right HUD: Sound + Pause */}
          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              className="w-9 h-9 rounded-full bg-slate-950/80 border-2 border-white/40 text-white flex items-center justify-center shadow-lg active:scale-90"
              aria-label="Toggle Suara"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 text-red-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => GAME_EVENTS.emit(BRIDGE_ACTIONS.PAUSE)}
              className="w-9 h-9 rounded-full bg-amber-400 hover:bg-amber-300 border-2 border-white text-slate-900 flex items-center justify-center shadow-lg active:scale-90"
              aria-label="Pause Game"
            >
              <Pause className="w-4 h-4 fill-slate-900" />
            </button>
          </div>
        </div>

        {/* Active Power-Up Timers Bar */}
        {hud.activePowerUps.length > 0 && (
          <div className="pointer-events-none absolute top-16 left-2.5 z-20 flex flex-col gap-1">
            {hud.activePowerUps.map((p) => {
              const pct = Math.min(100, Math.round((p.remainingSeconds / p.totalSeconds) * 100));
              return (
                <div
                  key={p.key}
                  className="bg-slate-950/80 backdrop-blur-md border border-amber-300 rounded-xl px-2 py-1 text-white text-[10px] font-black flex items-center gap-1.5 shadow-md min-w-[115px]"
                >
                  {p.key === 'shield' && <Shield className="w-3 h-3 text-sky-400" />}
                  {p.key === 'magnet' && <Magnet className="w-3 h-3 text-red-400" />}
                  {p.key === 'double_coin' && <Coins className="w-3 h-3 text-yellow-400" />}
                  {p.key === 'speed_boost' && <Zap className="w-3 h-3 text-purple-400" />}
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span>{p.label}</span>
                      <span>{p.remainingSeconds.toFixed(1)}s</span>
                    </div>
                    <div className="w-full h-1 bg-slate-700 rounded-full mt-0.5 overflow-hidden">
                      <div className="h-full bg-amber-400" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Portrait Virtual Touch Controls (Slide Left / Jump Right — always accessible in portrait frame) */}
        {!isPaused && !summary && (
          <div className="absolute bottom-4 inset-x-4 z-20 flex items-end justify-between pointer-events-none">
            <button
              type="button"
              onPointerDown={() => GAME_EVENTS.emit(BRIDGE_ACTIONS.SLIDE_START)}
              onPointerUp={() => GAME_EVENTS.emit(BRIDGE_ACTIONS.SLIDE_END)}
              onPointerCancel={() => GAME_EVENTS.emit(BRIDGE_ACTIONS.SLIDE_END)}
              className="pointer-events-auto w-[74px] h-[74px] rounded-full bg-sky-500/85 active:bg-sky-400 border-[3px] border-white shadow-xl flex flex-col items-center justify-center text-white active:scale-90 transition-transform"
              aria-label="Slide"
            >
              <ArrowDown className="w-6 h-6 stroke-[3]" />
              <span className="text-[9px] font-black uppercase">SLIDE</span>
            </button>

            <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-slate-950/55 text-white/90 text-[10px] font-bold border border-white/20 mb-2">
              Space/↑ Jump • ↓ Slide
            </span>

            <button
              type="button"
              onPointerDown={() => GAME_EVENTS.emit(BRIDGE_ACTIONS.JUMP)}
              className="pointer-events-auto w-[80px] h-[80px] rounded-full bg-amber-400/90 active:bg-amber-300 border-[3px] border-white shadow-xl flex flex-col items-center justify-center text-amber-950 active:scale-90 transition-transform"
              aria-label="Jump"
            >
              <ArrowUp className="w-7 h-7 stroke-[3]" />
              <span className="text-[10px] font-black uppercase">JUMP</span>
            </button>
          </div>
        )}

        {/* Pause Modal */}
        {isPaused && !summary && (
          <div className="absolute inset-0 z-30 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-[290px] bg-amber-50 rounded-3xl border-4 border-amber-400 shadow-2xl p-5 text-center flex flex-col gap-2.5">
              <h2 className="font-display font-black text-xl text-amber-950 uppercase">
                Permainan Dijeda
              </h2>
              <p className="text-xs font-bold text-slate-600">
                Skor: {hud.score.toLocaleString('id-ID')} • Jarak {hud.distance}m
              </p>

              <button
                type="button"
                onClick={() => GAME_EVENTS.emit(BRIDGE_ACTIONS.RESUME)}
                className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-black text-sm uppercase flex items-center justify-center gap-2 shadow-md active:scale-95"
              >
                <Play className="w-4 h-4 fill-white" /> Lanjutkan
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="w-full py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-black text-sm uppercase flex items-center justify-center gap-2 shadow-md active:scale-95"
              >
                <RotateCcw className="w-4 h-4" /> Ulangi Stage
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-display font-black text-sm uppercase flex items-center justify-center gap-2 active:scale-95"
              >
                <Home className="w-4 h-4" /> Menu Utama
              </button>
            </div>
          </div>
        )}

        {/* Game Over Summary Modal */}
        {summary && (
          <div className="absolute inset-0 z-40 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-[310px] bg-amber-50 rounded-3xl border-4 border-amber-400 shadow-2xl p-5 text-center flex flex-col gap-3">
              <div>
                {summary.isNewHighScore && (
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-black uppercase mb-1.5 animate-bounce">
                    <Sparkles className="w-3 h-3" /> Rekor Baru!
                  </span>
                )}
                <h2 className="font-display font-black text-xl text-amber-950 uppercase">
                  Petualangan Selesai!
                </h2>
                <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                  {summary.characterName} • {summary.stageName}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-2xl border-2 border-amber-200">
                <div>
                  <div className="text-[10px] font-bold text-slate-500">Total Skor</div>
                  <div className="font-display font-black text-lg text-slate-900">
                    {summary.score.toLocaleString('id-ID')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500">Jarak Tempuh</div>
                  <div className="font-display font-black text-lg text-sky-700">
                    {summary.distance} m
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500">Koin</div>
                  <div className="font-display font-black text-base text-amber-600">
                    +{summary.coinsCollected}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500">Total Reward</div>
                  <div className="font-display font-black text-base text-emerald-600">
                    +{summary.rewardCoins}
                  </div>
                </div>
              </div>

              {summary.newlyUnlockedAchievements.length > 0 && (
                <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-2 text-left">
                  <div className="text-[10px] font-black text-emerald-800 uppercase flex items-center gap-1 mb-0.5">
                    <Trophy className="w-3 h-3" /> Pencapaian Baru!
                  </div>
                  {summary.newlyUnlockedAchievements.map((a) => (
                    <div key={a.id} className="text-[11px] font-bold text-emerald-900">
                      • {a.title} (+{a.rewardCoins} koin)
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-500 to-red-600 hover:brightness-110 text-white font-display font-black text-sm uppercase flex items-center justify-center gap-2 shadow-lg border-2 border-amber-300 active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" /> Play Again
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="w-full py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-black text-xs uppercase flex items-center justify-center gap-2 shadow-md active:scale-95"
                >
                  <Home className="w-4 h-4" /> Back to Menu
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MobilePortraitShell>
  );
};
