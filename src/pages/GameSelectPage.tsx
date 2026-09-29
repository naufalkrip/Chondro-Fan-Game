import React from 'react';
import { motion } from 'framer-motion';
import { GameMode } from '../types/game';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Music, User, LayoutGrid, Zap, Play } from 'lucide-react';

interface GameSelectPageProps {
  playerName: string;
  onSelectMode: (mode: GameMode) => void;
  onBack: () => void;
}

export const GameSelectPage: React.FC<GameSelectPageProps> = ({
  playerName,
  onSelectMode,
  onBack
}) => {
  const modes = [
    {
      id: 'song' as GameMode,
      title: 'MODE 1 — TEBAK LAGU 🎵',
      subtitle: 'Audio & Music Visualizer',
      description: 'Dengarkan potongan lagu mars & cadence khas MB Chondro dan tebak judulnya dengan tepat.',
      icon: <Music size={32} className="text-chondro-red" />,
      color: 'from-red-600/20 via-chondro-card to-chondro-surface',
      borderColor: 'hover:border-chondro-red/60',
      badge: 'AUDIO PLAYER + WAVEFORM'
    },
    {
      id: 'player' as GameMode,
      title: 'MODE 2 — TEBAK PEMAIN 👤',
      subtitle: 'Photo & Clue Challenge',
      description: 'Seberapa kenal kamu dengan para pemain MB Chondro? Tebak foto dan divisi mereka!',
      icon: <User size={32} className="text-amber-400" />,
      color: 'from-amber-500/20 via-chondro-card to-chondro-surface',
      borderColor: 'hover:border-amber-400/60',
      badge: 'FOTO + CLUE SYSTEM'
    },
    {
      id: 'formation' as GameMode,
      title: 'MODE 3 — TEBAK FORMASI 🥁',
      subtitle: 'Interactive Formation Board',
      description: 'Susun para pemain ke posisi formasi marching band yang presisi di atas lapangan.',
      icon: <LayoutGrid size={32} className="text-cyan-400" />,
      color: 'from-cyan-500/20 via-chondro-card to-chondro-surface',
      borderColor: 'hover:border-cyan-400/60',
      badge: 'DRAG & DROP BOARD'
    }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-8 space-y-8 my-auto">
      {/* Title */}
      <div className="text-center space-y-2">
        <span className="text-xs uppercase font-black text-chondro-red tracking-widest block">
          HALO {playerName.toUpperCase()}!
        </span>
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
          PILIH MODE PERMAINAN
        </h1>
        <p className="text-sm md:text-base text-slate-300">
          Pilih kategori tantangan game yang ingin kamu mainkan sekarang.
        </p>
      </div>

      {/* 3 Main Mode Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {modes.map((mode, i) => (
          <motion.div
            key={mode.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card
              variant="glass"
              hoverable
              onClick={() => onSelectMode(mode.id)}
              className={`h-full flex flex-col justify-between bg-gradient-to-b ${mode.color} ${mode.borderColor} p-6 space-y-6 group border-white/10`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-black/40 rounded-2xl border border-white/10 group-hover:scale-110 transition-transform">
                    {mode.icon}
                  </div>
                  <span className="px-2.5 py-1 bg-white/10 border border-white/10 text-[10px] font-extrabold text-slate-300 rounded-lg">
                    {mode.badge}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-black text-white group-hover:text-chondro-gold transition-colors">
                    {mode.title}
                  </h3>
                  <span className="text-xs font-bold text-chondro-red block">{mode.subtitle}</span>
                  <p className="text-xs text-slate-300 leading-relaxed pt-1">
                    {mode.description}
                  </p>
                </div>
              </div>

              <Button
                variant="glass"
                size="md"
                icon={<Play size={16} />}
                className="w-full group-hover:bg-chondro-red group-hover:border-chondro-red group-hover:text-white transition-all"
              >
                MAINKAN MODE INI
              </Button>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Ultimate All Modes Button */}
      <div className="glass-panel p-6 rounded-3xl border-chondro-gold/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="space-y-1">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-chondro-gold font-black text-sm">
            <Zap size={18} />
            <span>TANTANGAN MARATHON</span>
          </div>
          <h4 className="text-xl font-black text-white">MAIN SEMUA MODE BERURUTAN</h4>
          <p className="text-xs text-slate-300">
            Mainkan Tebak Lagu + Tebak Pemain + Tebak Formasi sekaligus untuk skor tertinggi!
          </p>
        </div>

        <Button
          variant="gold"
          size="lg"
          icon={<Play size={20} />}
          onClick={() => onSelectMode('all')}
          className="w-full sm:w-auto shadow-xl"
        >
          ▶ MAIN SEMUA MODE
        </Button>
      </div>

      {/* Back button */}
      <div className="text-center">
        <button
          onClick={onBack}
          className="text-xs font-bold text-slate-400 hover:text-white underline transition-colors"
        >
          ← Kembali ke Halaman Utama
        </button>
      </div>
    </div>
  );
};
