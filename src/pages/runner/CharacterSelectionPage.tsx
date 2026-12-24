import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Lock,
  Play,
  Sparkles,
  Zap,
  ArrowUpCircle,
} from 'lucide-react';
import { MobilePortraitShell } from '../../components/layout/MobilePortraitShell';
import { MobileBottomNav } from '../../components/layout/MobileBottomNav';
import { SpriteAnimationPreview } from '../../components/game/SpriteAnimationPreview';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';
import type { AnimationKey, RunnerCharacter } from '../../types/runner';

export const CharacterSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeCharacters, currentPlayer } = useRunnerStore();

  const [inspectedId, setInspectedId] = useState<string>(
    currentPlayer.selectedCharacterId || activeCharacters[0]?.id || ''
  );
  const [previewAnim, setPreviewAnim] = useState<AnimationKey>('run');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const inspected: RunnerCharacter | undefined =
    activeCharacters.find((c) => c.id === inspectedId) || activeCharacters[0];

  const isOwned = inspected ? currentPlayer.ownedCharacterIds.includes(inspected.id) : false;
  const isSelected = inspected ? currentPlayer.selectedCharacterId === inspected.id : false;

  const handleSelectOrUnlock = () => {
    if (!inspected) return;
    setFeedback(null);
    try {
      if (isOwned) {
        runnerService.selectPlayerCharacter(inspected.id);
        setFeedback({ type: 'ok', text: `${inspected.name} berhasil dipilih!` });
      } else {
        runnerService.unlockPlayerCharacter(inspected.id);
        setFeedback({ type: 'ok', text: `${inspected.name} berhasil dibuka & dipilih!` });
      }
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal memilih karakter.',
      });
    }
  };

  return (
    <MobilePortraitShell overlayMode="subpage" bgPosition="center 22%">
      {/* Header */}
      <header className="shrink-0 px-3 pt-3 pb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/75 text-white font-extrabold text-xs border-2 border-amber-400 shadow-md active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <h1 className="font-display font-black text-base text-white uppercase drop-shadow">
          Pilih Karakter
        </h1>

        <div className="flex items-center gap-1 bg-slate-950/80 border-2 border-amber-400 px-2.5 py-1 rounded-full shadow-md">
          <Coins className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-black text-amber-300 text-xs tabular-nums">
            {currentPlayer.coins.toLocaleString('id-ID')}
          </span>
        </div>
      </header>

      {/* Scrollable Portrait Content */}
      <main className="flex-1 overflow-y-auto px-3 pb-3 space-y-3">
        {/* Inspected Character Detail Card */}
        {inspected && (
          <section className="bg-white/95 backdrop-blur-md rounded-3xl border-[3px] border-amber-400 shadow-xl p-3.5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display font-black text-lg text-slate-900 leading-tight truncate">
                  {inspected.name}
                </h2>
                <p className="text-[11px] font-semibold text-slate-600 line-clamp-2 mt-0.5">
                  {inspected.description}
                </p>
              </div>
              {isSelected && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black shrink-0">
                  <CheckCircle2 className="w-3 h-3" /> Aktif
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 bg-slate-50 rounded-2xl p-2.5 border border-slate-200">
              <SpriteAnimationPreview
                config={inspected.animations[previewAnim] || inspected.animations.idle}
                canvasSize={110}
                showControls={true}
              />

              <div className="flex-1 flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-1.5">
                  {(['idle', 'run', 'jump', 'slide'] as AnimationKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPreviewAnim(key)}
                      className={`py-1.5 rounded-lg text-[10px] font-black uppercase border transition-colors ${
                        previewAnim === key
                          ? 'bg-red-600 text-white border-red-700'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1 text-center">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg py-1">
                    <Zap className="w-3 h-3 text-amber-600 mx-auto" />
                    <div className="text-[10px] font-black text-slate-900">
                      {Math.round(inspected.speedBonus * 100)}%
                    </div>
                  </div>
                  <div className="bg-sky-50 border border-sky-200 rounded-lg py-1">
                    <ArrowUpCircle className="w-3 h-3 text-sky-600 mx-auto" />
                    <div className="text-[10px] font-black text-slate-900">
                      {Math.round(inspected.jumpBonus * 100)}%
                    </div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg py-1">
                    <Sparkles className="w-3 h-3 text-emerald-600 mx-auto" />
                    <div className="text-[10px] font-black text-slate-900">
                      {inspected.coinMultiplier}x
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {feedback && (
              <div
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold text-center border ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-red-50 border-red-300 text-red-700'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSelectOrUnlock}
                disabled={isSelected}
                className={`flex-1 py-2.5 px-3 rounded-2xl font-display font-black text-xs uppercase tracking-wide shadow-md transition-all flex items-center justify-center gap-1.5 ${
                  isSelected
                    ? 'bg-emerald-600 text-white opacity-95 cursor-default'
                    : isOwned
                      ? 'bg-amber-400 hover:bg-amber-300 text-amber-950 active:scale-95'
                      : 'bg-red-600 hover:bg-red-500 text-white active:scale-95'
                }`}
              >
                {isSelected ? (
                  'Sedang Dipakai'
                ) : isOwned ? (
                  'Pilih Karakter Ini'
                ) : (
                  <>
                    <Coins className="w-3.5 h-3.5" /> Buka ({inspected.price} Koin)
                  </>
                )}
              </button>

              {isSelected && (
                <button
                  type="button"
                  onClick={() => navigate('/play/stage-hutan')}
                  className="px-4 py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-display font-black text-xs uppercase flex items-center gap-1 shadow-md active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 fill-white" /> Play
                </button>
              )}
            </div>
          </section>
        )}

        {/* Roster List */}
        <section className="space-y-2">
          {activeCharacters.map((char) => {
            const owned = currentPlayer.ownedCharacterIds.includes(char.id);
            const active = currentPlayer.selectedCharacterId === char.id;
            const focused = inspected?.id === char.id;

            return (
              <button
                key={char.id}
                type="button"
                onClick={() => {
                  setInspectedId(char.id);
                  setFeedback(null);
                }}
                className={`w-full text-left p-2.5 rounded-2xl border-[3px] transition-all flex items-center gap-3 shadow-md active:scale-[0.99] ${
                  focused
                    ? 'bg-amber-50 border-red-500'
                    : 'bg-white/95 border-amber-300'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-sky-100 border border-amber-300 overflow-hidden shrink-0 flex items-center justify-center">
                  <img
                    src={char.previewImageUrl}
                    alt={char.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="font-display font-black text-sm text-slate-900 truncate">
                      {char.name}
                    </h3>
                    {active ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-black shrink-0">
                        DIPILIH
                      </span>
                    ) : owned ? (
                      <span className="px-2 py-0.5 rounded-full bg-sky-600 text-white text-[9px] font-black shrink-0">
                        DIMILIKI
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 text-[9px] font-black shrink-0 flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" /> {char.price}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 truncate">
                    {char.skillName} — {char.skillDescription}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      </main>

      <MobileBottomNav />
    </MobilePortraitShell>
  );
};
