import React from 'react';
import { ArrowLeft, Volume2, VolumeX, User, Flame } from 'lucide-react';
import { useSound } from '../../hooks/useSound';

interface GameHeaderProps {
  playerName: string;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  combo: number;
  onExit: () => void;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  playerName,
  questionIndex,
  totalQuestions,
  score,
  combo,
  onExit
}) => {
  const { isSoundEnabled, setSoundEnabled, playClick } = useSound();
  const soundActive = isSoundEnabled();

  const toggleSound = () => {
    playClick();
    setSoundEnabled(!soundActive);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-xl">
      {/* Left: Exit button & Player Badge */}
      <div className="flex items-center gap-3">
        <button
          onClick={onExit}
          className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition-colors flex items-center gap-1.5 text-xs font-bold"
        >
          <ArrowLeft size={18} />
          <span className="hidden sm:inline">KELUAR</span>
        </button>

        <div className="h-5 w-px bg-white/10 hidden sm:block" />

        <div className="flex items-center gap-2 px-3 py-1.5 bg-chondro-surface rounded-xl border border-white/10 text-xs font-semibold">
          <User size={14} className="text-chondro-red" />
          <span className="text-white max-w-[120px] truncate">{playerName || 'Pemain'}</span>
        </div>
      </div>

      {/* Center: Question Counter */}
      <div className="text-center">
        <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold block">SOAL</span>
        <span className="text-sm md:text-base font-black text-white">
          <span className="text-chondro-red">{questionIndex + 1}</span> / {totalQuestions}
        </span>
      </div>

      {/* Right: Score, Combo & Sound Control */}
      <div className="flex items-center gap-3">
        {combo >= 2 && (
          <div className="hidden xs:flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 rounded-xl text-xs font-extrabold text-amber-300 animate-pulse">
            <Flame size={14} className="text-orange-500 fill-orange-500" />
            <span>x{combo}</span>
          </div>
        )}

        <div className="px-3 py-1.5 bg-chondro-surface rounded-xl border border-white/10 flex items-center gap-1 text-xs md:text-sm font-black text-chondro-gold">
          <span>{score.toLocaleString()}</span>
          <span className="text-[10px] font-bold text-slate-400">PTS</span>
        </div>

        <button
          onClick={toggleSound}
          className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
          title={soundActive ? 'Matikan Suara' : 'Nyalakan Suara'}
        >
          {soundActive ? <Volume2 size={18} className="text-emerald-400" /> : <VolumeX size={18} className="text-slate-500" />}
        </button>
      </div>
    </header>
  );
};
