import React from 'react';
import { motion } from 'framer-motion';
import { GameResult as GameResultType } from '../../types/game';
import { Button } from '../common/Button';
import { Trophy, RotateCcw, Music, User, LayoutGrid, Award, Flame, CheckCircle, XCircle } from 'lucide-react';

interface GameResultProps {
  result: GameResultType;
  onPlayAgain: () => void;
  onViewLeaderboard: () => void;
}

export const GameResult: React.FC<GameResultProps> = ({
  result,
  onPlayAgain,
  onViewLeaderboard
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="w-full max-w-xl mx-auto glass-panel-glow border-chondro-red/50 rounded-3xl p-6 md:p-10 space-y-6 text-center shadow-2xl shadow-chondro-red/20"
    >
      {/* Title */}
      <div className="space-y-2">
        <span className="px-3 py-1 bg-chondro-gold/20 border border-chondro-gold/40 text-chondro-gold text-xs font-black rounded-full uppercase tracking-widest inline-flex items-center gap-1.5">
          <Award size={14} /> HASIL PERMAINAN
        </span>
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
          GAME COMPLETE! 🎉
        </h1>
        <p className="text-base font-bold text-slate-300">
          Luar biasa, <span className="text-chondro-red font-extrabold">{result.playerName}</span>!
        </p>
      </div>

      {/* Main Score Box */}
      <div className="p-6 bg-gradient-to-br from-chondro-surface via-chondro-card to-chondro-dark border-2 border-chondro-gold/50 rounded-3xl shadow-xl space-y-1">
        <span className="text-xs uppercase font-black tracking-widest text-slate-400 block">TOTAL SCORE</span>
        <div className="text-4xl md:text-6xl font-black text-gradient-gold tracking-tight">
          {result.score.toLocaleString()}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 bg-chondro-surface/80 border border-white/10 rounded-2xl text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-chondro-red font-bold text-xs">
            <Music size={14} />
            <span>LAGU</span>
          </div>
          <span className="text-lg md:text-xl font-black text-white block">
            {result.songScore.toLocaleString()}
          </span>
        </div>

        <div className="p-3.5 bg-chondro-surface/80 border border-white/10 rounded-2xl text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-amber-400 font-bold text-xs">
            <User size={14} />
            <span>PEMAIN</span>
          </div>
          <span className="text-lg md:text-xl font-black text-white block">
            {result.playerScore.toLocaleString()}
          </span>
        </div>

        <div className="p-3.5 bg-chondro-surface/80 border border-white/10 rounded-2xl text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-cyan-400 font-bold text-xs">
            <LayoutGrid size={14} />
            <span>FORMASI</span>
          </div>
          <span className="text-lg md:text-xl font-black text-white block">
            {result.formationScore.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Additional Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
        <div className="p-3 bg-chondro-card/50 border border-white/5 rounded-xl text-center">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">AKURASI</span>
          <span className="text-base font-extrabold text-emerald-400">{result.accuracy}%</span>
        </div>

        <div className="p-3 bg-chondro-card/50 border border-white/5 rounded-xl text-center">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">BENAR</span>
          <span className="text-base font-extrabold text-emerald-400 flex items-center justify-center gap-1">
            <CheckCircle size={14} /> {result.correctAnswers}
          </span>
        </div>

        <div className="p-3 bg-chondro-card/50 border border-white/5 rounded-xl text-center">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">SALAH</span>
          <span className="text-base font-extrabold text-red-400 flex items-center justify-center gap-1">
            <XCircle size={14} /> {result.wrongAnswers}
          </span>
        </div>

        <div className="p-3 bg-chondro-card/50 border border-white/5 rounded-xl text-center">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">MAX COMBO</span>
          <span className="text-base font-extrabold text-amber-300 flex items-center justify-center gap-1">
            <Flame size={14} className="text-orange-500 fill-orange-500" /> x{result.maxCombo}
          </span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <Button
          variant="secondary"
          size="lg"
          icon={<RotateCcw size={18} />}
          onClick={onPlayAgain}
          className="flex-1"
        >
          🔄 MAIN LAGI
        </Button>
        <Button
          variant="gold"
          size="lg"
          icon={<Trophy size={18} />}
          onClick={onViewLeaderboard}
          className="flex-1"
        >
          🏆 LIHAT LEADERBOARD
        </Button>
      </div>
    </motion.div>
  );
};
