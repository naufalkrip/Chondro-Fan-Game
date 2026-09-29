import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../components/common/Button';
import { NameModal } from '../components/game/NameModal';
import { Trophy, Play, Music, Sparkles, User, LayoutGrid } from 'lucide-react';
import { Waveform } from '../components/common/Waveform';

interface HomePageProps {
  onStartGame: (playerName: string) => void;
  onNavigateLeaderboard: () => void;
  onNavigateAdmin: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onStartGame,
  onNavigateLeaderboard,
  onNavigateAdmin
}) => {
  const [isNameModalOpen, setIsNameModalOpen] = useState<boolean>(false);

  const handleNameSubmit = (name: string) => {
    setIsNameModalOpen(false);
    onStartGame(name);
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 md:p-8 text-center my-auto">
      {/* Hero Section Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl mx-auto space-y-8 relative z-10"
      >
        {/* Brand Logo Wrapper with Glowing Aura */}
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-chondro-red/30 rounded-full blur-2xl animate-glow" />
          <motion.img
            src="/logo.png"
            alt="MB Chondro Logo"
            className="w-28 h-28 md:w-36 md:h-36 object-contain mx-auto relative z-10 drop-shadow-[0_0_25px_rgba(230,25,60,0.6)]"
            whileHover={{ scale: 1.05, rotate: 3 }}
            transition={{ type: 'spring', stiffness: 300 }}
          />
        </div>

        {/* Main Headline & Subtitle */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-chondro-red/20 border border-chondro-red/40 rounded-full text-xs font-black text-chondro-red uppercase tracking-widest shadow-lg">
            <Sparkles size={14} className="animate-spin" /> OFFICIAL FAN GAME MB CHONDRO
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-none">
            CHONDRO <span className="text-gradient-red">FAN GAME</span>
          </h1>

          <p className="text-xl md:text-3xl font-extrabold text-gradient-gold">
            “Seberapa Kenal Kamu dengan MB Chondro?”
          </p>

          <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Uji pengetahuanmu tentang lagu, pemain, dan formasi MB Chondro Wonopringgo dalam game interaktif yang energik & seru!
          </p>
        </div>

        {/* Decorative Animated Equalizer Waveform */}
        <div className="py-2 max-w-md mx-auto">
          <Waveform isPlaying={true} barCount={20} />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Button
            variant="primary"
            size="xl"
            icon={<Play size={24} className="fill-white" />}
            onClick={() => setIsNameModalOpen(true)}
            className="w-full sm:w-auto shadow-2xl shadow-chondro-red/40 text-lg py-4 px-10"
          >
            ▶ MULAI BERMAIN
          </Button>

          <Button
            variant="gold"
            size="xl"
            icon={<Trophy size={24} />}
            onClick={onNavigateLeaderboard}
            className="w-full sm:w-auto shadow-2xl shadow-amber-500/20 text-lg py-4 px-8"
          >
            🏆 LEADERBOARD
          </Button>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 pt-8 border-t border-white/10 max-w-2xl mx-auto">
          <div className="p-3 bg-chondro-surface/60 border border-white/5 rounded-2xl flex flex-col items-center text-center space-y-1">
            <Music size={20} className="text-chondro-red" />
            <span className="text-xs font-bold text-white">Tebak Lagu</span>
            <span className="text-[10px] text-slate-400">Audio & Waveform</span>
          </div>

          <div className="p-3 bg-chondro-surface/60 border border-white/5 rounded-2xl flex flex-col items-center text-center space-y-1">
            <User size={20} className="text-amber-400" />
            <span className="text-xs font-bold text-white">Tebak Pemain</span>
            <span className="text-[10px] text-slate-400">Foto & Clue</span>
          </div>

          <div className="p-3 bg-chondro-surface/60 border border-white/5 rounded-2xl flex flex-col items-center text-center space-y-1">
            <LayoutGrid size={20} className="text-cyan-400" />
            <span className="text-xs font-bold text-white">Tebak Formasi</span>
            <span className="text-[10px] text-slate-400">Drag & Drop Board</span>
          </div>
        </div>

        {/* Admin Login Link */}
        <div className="pt-4">
          <button
            onClick={onNavigateAdmin}
            className="text-xs font-semibold text-slate-500 hover:text-slate-300 underline transition-colors"
          >
            Halaman Login Admin
          </button>
        </div>
      </motion.div>

      {/* Name Input Modal */}
      <NameModal
        isOpen={isNameModalOpen}
        onClose={() => setIsNameModalOpen(false)}
        onSubmit={handleNameSubmit}
      />
    </div>
  );
};
