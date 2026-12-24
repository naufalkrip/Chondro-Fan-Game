import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Crosshair,
  Heart,
  Home,
  Pause,
  Play,
  RotateCcw,
  Skull,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MobilePortraitShell } from '../../components/layout/MobilePortraitShell';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';
import type { SnapRunSummary } from '../../types/runner';

interface ZombieEntity {
  id: number;
  lane: 0 | 1 | 2;
  /** 0 = far horizon, 100 = player defense line */
  progress: number;
  hp: number;
  maxHp: number;
  speed: number;
  variant: 'normal' | 'brute' | 'runner';
  hitFlashUntil: number;
  bobOffset: number;
}

interface HitFx {
  id: number;
  xPct: number;
  yPct: number;
  label: string;
  color: string;
}

function playSnapSfx(type: 'shoot' | 'hit' | 'reload' | 'hurt' | 'wave', enabled: boolean, vol: number) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;

    if (type === 'shoot') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(55, t + 0.09);
      gain.gain.setValueAtTime(0.14 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } else if (type === 'hit') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.08);
      gain.gain.setValueAtTime(0.12 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    } else if (type === 'reload') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(360, t);
      osc.frequency.setValueAtTime(540, t + 0.08);
      gain.gain.setValueAtTime(0.08 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    } else if (type === 'hurt') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.24);
      gain.gain.setValueAtTime(0.18 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.setValueAtTime(660, t + 0.1);
      gain.gain.setValueAtTime(0.12 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  } catch {
    // ignore audio init errors
  }
}

export const ChondroSnapPage: React.FC = () => {
  const navigate = useNavigate();
  const { snapSettings, settings } = useRunnerStore();

  const [zombies, setZombies] = useState<ZombieEntity[]>([]);
  const [hitEffects, setHitEffects] = useState<HitFx[]>([]);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [wave, setWave] = useState(1);
  const [health, setHealth] = useState(snapSettings.playerHealth);
  const [ammo, setAmmo] = useState(snapSettings.maxAmmo);
  const [isReloading, setIsReloading] = useState(false);
  const [reloadProgress, setReloadProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [damageFlash, setDamageFlash] = useState(false);
  const [muzzleFlash, setMuzzleFlash] = useState<{ x: number; y: number } | null>(null);
  const [waveBanner, setWaveBanner] = useState<string | null>('WAVE 1');
  const [summary, setSummary] = useState<SnapRunSummary | null>(null);

  const nextIdRef = useRef(1);
  const shotsFiredRef = useRef(0);
  const shotsHitRef = useRef(0);
  const lastShotAtRef = useRef(0);
  const remainingToSpawnRef = useRef(snapSettings.zombiesPerWave);
  const spawnCooldownRef = useRef(400);
  const isGameOverRef = useRef(false);
  const scoreRef = useRef(0);
  const killsRef = useRef(0);
  const waveRef = useRef(1);

  const startWaveBanner = (waveNum: number) => {
    setWaveBanner(`WAVE ${waveNum}`);
    window.setTimeout(() => setWaveBanner(null), 1300);
  };

  const resetGame = useCallback(() => {
    isGameOverRef.current = false;
    shotsFiredRef.current = 0;
    shotsHitRef.current = 0;
    scoreRef.current = 0;
    killsRef.current = 0;
    waveRef.current = 1;
    remainingToSpawnRef.current = snapSettings.zombiesPerWave;
    spawnCooldownRef.current = 350;

    setZombies([]);
    setHitEffects([]);
    setScore(0);
    setKills(0);
    setWave(1);
    setHealth(snapSettings.playerHealth);
    setAmmo(snapSettings.maxAmmo);
    setIsReloading(false);
    setReloadProgress(0);
    setIsPaused(false);
    setDamageFlash(false);
    setSummary(null);
    startWaveBanner(1);
  }, [snapSettings]);

  const finishGame = useCallback(() => {
    if (isGameOverRef.current) return;
    isGameOverRef.current = true;
    const saved = runnerService.recordSnapRun({
      score: scoreRef.current,
      zombiesKilled: killsRef.current,
      shotsFired: shotsFiredRef.current,
      shotsHit: shotsHitRef.current,
      waveReached: waveRef.current,
    });
    setSummary(saved);
  }, []);

  const triggerReload = useCallback(() => {
    if (isReloading || isPaused || isGameOverRef.current || ammo >= snapSettings.maxAmmo) return;
    setIsReloading(true);
    setReloadProgress(0);
    playSnapSfx('reload', settings.soundEnabled, settings.masterVolume);

    const start = performance.now();
    const dur = Math.max(300, snapSettings.reloadTimeMs);

    const tick = () => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, (elapsed / dur) * 100);
      setReloadProgress(pct);
      if (elapsed < dur) {
        window.requestAnimationFrame(tick);
      } else {
        setAmmo(snapSettings.maxAmmo);
        setIsReloading(false);
        setReloadProgress(0);
      }
    };
    window.requestAnimationFrame(tick);
  }, [isReloading, isPaused, ammo, snapSettings, settings]);

  // Spawn & Move Loop
  useEffect(() => {
    if (isPaused || summary) return;
    startWaveBanner(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isPaused || summary) return;
    let lastTime = performance.now();
    let rafId = 0;

    const diffMult =
      snapSettings.difficulty === 'easy'
        ? 0.8
        : snapSettings.difficulty === 'hard'
          ? 1.25
          : snapSettings.difficulty === 'expert'
            ? 1.45
            : 1.0;

    const loop = (now: number) => {
      if (isGameOverRef.current) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Spawn zombies for current wave
      spawnCooldownRef.current -= dt * 1000;
      if (remainingToSpawnRef.current > 0 && spawnCooldownRef.current <= 0) {
        const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
        const roll = Math.random();
        const variant: ZombieEntity['variant'] =
          waveRef.current >= 2 && roll > 0.78
            ? 'brute'
            : roll < 0.25
              ? 'runner'
              : 'normal';
        const baseHp = snapSettings.zombieHealth + (waveRef.current - 1) * 12;
        const maxHp =
          variant === 'brute' ? Math.round(baseHp * 1.7) : variant === 'runner' ? Math.round(baseHp * 0.75) : baseHp;
        const baseSpd = 12 * snapSettings.zombieSpeed * diffMult * (1 + (waveRef.current - 1) * 0.12);
        const speed = variant === 'runner' ? baseSpd * 1.35 : variant === 'brute' ? baseSpd * 0.72 : baseSpd;

        const newZ: ZombieEntity = {
          id: nextIdRef.current++,
          lane,
          progress: 2,
          hp: maxHp,
          maxHp,
          speed,
          variant,
          hitFlashUntil: 0,
          bobOffset: Math.random() * Math.PI * 2,
        };
        setZombies((prev) => [...prev, newZ]);
        remainingToSpawnRef.current -= 1;
        spawnCooldownRef.current = Math.max(550, 1450 - (waveRef.current - 1) * 120);
      }

      // Advance zombies toward player barrier
      let damageTaken = 0;
      setZombies((prev) => {
        const next: ZombieEntity[] = [];
        for (const z of prev) {
          const moved = z.progress + z.speed * dt;
          if (moved >= 100) {
            damageTaken += z.variant === 'brute' ? 28 : 18;
          } else {
            next.push({ ...z, progress: moved });
          }
        }

        // Advance wave when arena cleared
        if (next.length === 0 && remainingToSpawnRef.current === 0 && !isGameOverRef.current) {
          waveRef.current += 1;
          const nextWave = waveRef.current;
          setWave(nextWave);
          scoreRef.current += 150;
          setScore(scoreRef.current);
          remainingToSpawnRef.current = snapSettings.zombiesPerWave + (nextWave - 1) * 2;
          spawnCooldownRef.current = 900;
          startWaveBanner(nextWave);
          playSnapSfx('wave', settings.soundEnabled, settings.masterVolume);
        }

        return next;
      });

      if (damageTaken > 0) {
        playSnapSfx('hurt', settings.soundEnabled, settings.masterVolume);
        setDamageFlash(true);
        window.setTimeout(() => setDamageFlash(false), 200);
        setHealth((hp) => {
          const nextHp = Math.max(0, hp - damageTaken);
          if (nextHp <= 0) {
            window.setTimeout(() => finishGame(), 120);
          }
          return nextHp;
        });
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPaused, summary, snapSettings, settings, finishGame]);

  const spawnHitText = (xPct: number, yPct: number, label: string, color: string) => {
    const id = nextIdRef.current++;
    setHitEffects((prev) => [...prev, { id, xPct, yPct, label, color }]);
    window.setTimeout(() => {
      setHitEffects((prev) => prev.filter((fx) => fx.id !== id));
    }, 520);
  };

  const canFire = (): boolean => {
    if (isPaused || isReloading || isGameOverRef.current) return false;
    if (ammo <= 0) {
      triggerReload();
      return false;
    }
    const now = performance.now();
    if (now - lastShotAtRef.current < snapSettings.fireRateMs) return false;
    lastShotAtRef.current = now;
    shotsFiredRef.current += 1;
    setAmmo((a) => Math.max(0, a - 1));
    playSnapSfx('shoot', settings.soundEnabled, settings.masterVolume);
    return true;
  };

  const handleArenaMiss = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    if (!canFire()) return;
    setMuzzleFlash({ x: xPct, y: yPct });
    window.setTimeout(() => setMuzzleFlash(null), 90);
  };

  const handleShootZombie = (
    e: React.PointerEvent<HTMLButtonElement>,
    zombie: ZombieEntity
  ) => {
    e.stopPropagation();
    if (!canFire()) return;

    shotsHitRef.current += 1;
    playSnapSfx('hit', settings.soundEnabled, settings.masterVolume);

    const laneX = zombie.lane === 0 ? 22 : zombie.lane === 1 ? 50 : 78;
    const posY = 22 + zombie.progress * 0.56;
    setMuzzleFlash({ x: laneX, y: posY });
    window.setTimeout(() => setMuzzleFlash(null), 90);

    const dmg = snapSettings.weaponDamage;
    let died = false;
    setZombies((prev) => {
      const out: ZombieEntity[] = [];
      for (const z of prev) {
        if (z.id === zombie.id) {
          const nextHp = z.hp - dmg;
          if (nextHp <= 0) {
            died = true;
          } else {
            out.push({ ...z, hp: nextHp, hitFlashUntil: performance.now() + 120 });
          }
        } else {
          out.push(z);
        }
      }
      return out;
    });

    if (died) {
      const pts = zombie.variant === 'brute' ? 140 : zombie.variant === 'runner' ? 110 : 85;
      scoreRef.current += pts;
      killsRef.current += 1;
      setScore(scoreRef.current);
      setKills(killsRef.current);
      spawnHitText(laneX, posY - 4, `+${pts}`, 'text-amber-300');
    } else {
      spawnHitText(laneX, posY - 4, `-${dmg}`, 'text-red-300');
    }
  };

  const toggleSound = () => {
    void runnerService.saveGameSettings({
      ...settings,
      soundEnabled: !settings.soundEnabled,
    });
  };

  const accuracyPct =
    shotsFiredRef.current > 0
      ? Math.min(100, Math.round((shotsHitRef.current / shotsFiredRef.current) * 100))
      : 0;

  return (
    <MobilePortraitShell showOfficialBg={false} overlayMode="none">
      <div
        onPointerDown={handleArenaMiss}
        className={`relative w-full h-full overflow-hidden select-none flex flex-col justify-between bg-gradient-to-b from-[#1a0b2e] via-[#2e1065] to-[#0f172a] ${
          damageFlash ? 'ring-8 ring-inset ring-red-500/80' : ''
        }`}
      >
        {/* Atmospheric Moon & Forest Silhouette Arena */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute top-12 right-8 w-20 h-20 rounded-full bg-amber-200/90 shadow-[0_0_50px_rgba(253,230,138,0.6)]" />
          <div className="absolute top-[24%] inset-x-0 h-[1px] bg-fuchsia-400/20" />
          {/* 3 Lane Perspective Road */}
          <div
            className="absolute bottom-0 inset-x-0 h-[76%] bg-gradient-to-b from-purple-950/60 via-slate-900/90 to-slate-950"
            style={{ clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)' }}
          />
          <div className="absolute bottom-0 left-[33.3%] w-[2px] h-[76%] bg-amber-300/15" />
          <div className="absolute bottom-0 left-[66.6%] w-[2px] h-[76%] bg-amber-300/15" />
          {/* Danger Defense Line */}
          <div className="absolute bottom-[19%] inset-x-0 h-1 bg-gradient-to-r from-transparent via-red-500/80 to-transparent shadow-[0_0_12px_rgba(239,68,68,0.8)]" />
        </div>

        {/* Top HUD */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="relative z-20 p-2.5 flex items-start justify-between gap-2"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="bg-slate-950/80 border-2 border-amber-400 px-2.5 py-1 rounded-2xl shadow-lg">
              <div className="text-[9px] font-bold text-amber-300 uppercase leading-none">Skor</div>
              <div className="font-display font-black text-white text-sm leading-tight tabular-nums">
                {score.toLocaleString('id-ID')}
              </div>
            </div>

            <div className="bg-slate-950/80 border-2 border-fuchsia-400 px-2.5 py-1 rounded-2xl shadow-lg">
              <div className="text-[9px] font-bold text-fuchsia-300 uppercase leading-none">Wave</div>
              <div className="font-display font-black text-white text-sm leading-tight tabular-nums">
                {wave}
              </div>
            </div>

            <div className="bg-slate-950/80 border-2 border-lime-400 px-2.5 py-1 rounded-2xl shadow-lg flex items-center gap-1">
              <Skull className="w-3.5 h-3.5 text-lime-300" />
              <span className="font-display font-black text-lime-200 text-sm tabular-nums">
                {kills}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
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
              onClick={() => setIsPaused(true)}
              className="w-9 h-9 rounded-full bg-amber-400 hover:bg-amber-300 border-2 border-white text-slate-950 flex items-center justify-center shadow-lg active:scale-90"
              aria-label="Pause"
            >
              <Pause className="w-4 h-4 fill-slate-950" />
            </button>
          </div>
        </div>

        {/* Health Bar */}
        <div className="pointer-events-none relative z-20 px-3">
          <div className="flex items-center gap-2 bg-slate-950/70 rounded-full px-2.5 py-1 border border-red-400/60">
            <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400 shrink-0" />
            <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-150"
                style={{ width: `${Math.max(0, (health / snapSettings.playerHealth) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] font-black text-white tabular-nums w-9 text-right">
              {health}
            </span>
          </div>
        </div>

        {/* Wave Banner */}
        {waveBanner && (
          <div className="pointer-events-none absolute top-28 inset-x-0 z-20 flex justify-center">
            <div className="px-5 py-1.5 rounded-full bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-700 border-2 border-amber-300 text-amber-200 font-display font-black text-lg tracking-widest uppercase shadow-2xl animate-bounce">
              {waveBanner}
            </div>
          </div>
        )}

        {/* Active Zombies Layer */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {zombies
            .slice()
            .sort((a, b) => a.progress - b.progress)
            .map((z) => {
              const scale = 0.58 + (z.progress / 100) * 0.85;
              const laneCenter = z.lane === 0 ? 22 : z.lane === 1 ? 50 : 78;
              const yPct = 22 + z.progress * 0.56;
              const isFlashing = performance.now() < z.hitFlashUntil;
              const bodyColor =
                z.variant === 'brute'
                  ? 'from-emerald-700 to-lime-900 border-red-400'
                  : z.variant === 'runner'
                    ? 'from-cyan-500 to-emerald-700 border-yellow-300'
                    : 'from-lime-500 to-emerald-700 border-lime-200';

              return (
                <button
                  key={z.id}
                  type="button"
                  onPointerDown={(e) => handleShootZombie(e, z)}
                  style={{
                    left: `${laneCenter}%`,
                    top: `${yPct}%`,
                    transform: `translate(-50%, -50%) scale(${scale})`,
                  }}
                  className="pointer-events-auto absolute flex flex-col items-center cursor-crosshair focus:outline-none active:scale-95"
                  aria-label="Tembak Zombie"
                >
                  {/* Individual HP Bar */}
                  <div className="w-12 h-1.5 bg-slate-950/90 rounded-full overflow-hidden border border-white/40 mb-1">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 to-lime-400"
                      style={{ width: `${Math.max(0, (z.hp / z.maxHp) * 100)}%` }}
                    />
                  </div>
                  {/* Cartoon Zombie Body */}
                  <div
                    className={`w-14 h-16 rounded-2xl border-[3px] bg-gradient-to-b ${bodyColor} shadow-[0_8px_18px_rgba(0,0,0,0.65)] flex flex-col items-center justify-center relative ${
                      isFlashing ? 'brightness-150 ring-4 ring-white' : ''
                    }`}
                  >
                    <Skull className="w-8 h-8 text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.8)]" />
                    <span className="text-[8px] font-black uppercase text-amber-200 tracking-wider">
                      {z.variant === 'brute' ? 'BRUTE' : z.variant === 'runner' ? 'FAST' : 'ZOMBIE'}
                    </span>
                    <Crosshair className="w-4 h-4 text-amber-300/80 absolute -top-1 -right-1" />
                  </div>
                </button>
              );
            })}

          {/* Muzzle / Impact Crosshair Flash */}
          {muzzleFlash && (
            <div
              style={{ left: `${muzzleFlash.x}%`, top: `${muzzleFlash.y}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-amber-300/70 ring-4 ring-white flex items-center justify-center"
            >
              <Crosshair className="w-7 h-7 text-red-600" />
            </div>
          )}

          {/* Floating Damage / Score Popups */}
          {hitEffects.map((fx) => (
            <div
              key={fx.id}
              style={{ left: `${fx.xPct}%`, top: `${fx.yPct}%` }}
              className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 font-display font-black text-base ${fx.color} drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] animate-bounce`}
            >
              {fx.label}
            </div>
          ))}
        </div>

        {/* Bottom Weapon / Ammo / Reload Bar */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="relative z-20 p-3 bg-slate-950/85 backdrop-blur-md border-t-2 border-purple-400/50 flex items-center justify-between gap-3"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-[11px] font-black text-amber-300 mb-1">
              <span>{isReloading ? 'RELOADING...' : `AMUNISI: ${ammo}/${snapSettings.maxAmmo}`}</span>
              <span className="text-slate-300">Akurasi {accuracyPct}%</span>
            </div>
            {isReloading ? (
              <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden border border-amber-300/60">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-yellow-300"
                  style={{ width: `${reloadProgress}%` }}
                />
              </div>
            ) : (
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: Math.min(16, snapSettings.maxAmmo) }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-2.5 h-3.5 rounded-sm border ${
                      i < ammo
                        ? 'bg-amber-400 border-yellow-200 shadow-[0_0_4px_rgba(251,191,36,0.7)]'
                        : 'bg-slate-800 border-slate-700'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={triggerReload}
            disabled={isReloading || ammo >= snapSettings.maxAmmo}
            className={`px-4 py-2.5 rounded-2xl font-display font-black text-xs uppercase border-2 shadow-lg transition-all flex items-center gap-1.5 shrink-0 ${
              isReloading || ammo >= snapSettings.maxAmmo
                ? 'bg-slate-700 border-slate-600 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-b from-amber-400 to-orange-500 border-white text-amber-950 active:scale-95'
            }`}
          >
            <RotateCcw className={`w-4 h-4 ${isReloading ? 'animate-spin' : ''}`} />
            Reload
          </button>
        </div>

        {/* Pause Modal */}
        {isPaused && !summary && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-0 z-30 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-[290px] bg-purple-950 rounded-3xl border-4 border-amber-400 shadow-2xl p-5 text-center flex flex-col gap-2.5">
              <h2 className="font-display font-black text-xl text-white uppercase">
                Chondro Snap Dijeda
              </h2>
              <p className="text-xs font-bold text-purple-200">
                Skor: {score} • Wave {wave} • {kills} Zombie
              </p>

              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-black text-sm uppercase flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" /> Lanjutkan
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="w-full py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-black text-sm uppercase flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Restart
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-display font-black text-sm uppercase flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" /> Menu Utama
              </button>
            </div>
          </div>
        )}

        {/* Game Over Modal */}
        {summary && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="w-full max-w-[310px] bg-purple-950 rounded-3xl border-4 border-amber-400 shadow-2xl p-5 text-center flex flex-col gap-3">
              <div>
                {summary.isNewHighScore && (
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[11px] font-black uppercase mb-1.5">
                    <Sparkles className="w-3 h-3" /> Rekor Baru!
                  </span>
                )}
                <h2 className="font-display font-black text-xl text-white uppercase">
                  Game Over
                </h2>
                <p className="text-[11px] font-bold text-purple-200">
                  CHONDRO SNAP • Wave {summary.waveReached}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-slate-900/80 p-3 rounded-2xl border border-purple-400/50 text-white">
                <div>
                  <div className="text-[10px] font-bold text-purple-300">Skor</div>
                  <div className="font-display font-black text-lg">
                    {summary.score.toLocaleString('id-ID')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-lime-300">Zombie Kalah</div>
                  <div className="font-display font-black text-lg text-lime-300">
                    {summary.zombiesKilled}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-sky-300">Akurasi</div>
                  <div className="font-display font-black text-base text-sky-300">
                    {summary.accuracy}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-amber-300">Reward</div>
                  <div className="font-display font-black text-base text-amber-300">
                    +{summary.rewardCoins} Koin
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={resetGame}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white font-display font-black text-sm uppercase flex items-center justify-center gap-2 border-2 border-amber-300 active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" /> Main Lagi
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="w-full py-2.5 rounded-2xl bg-amber-400 text-amber-950 font-display font-black text-xs uppercase flex items-center justify-center gap-2 active:scale-95"
                >
                  <Home className="w-4 h-4" /> Menu Utama
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MobilePortraitShell>
  );
};
