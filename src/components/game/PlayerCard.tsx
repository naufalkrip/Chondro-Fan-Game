import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';

interface PlayerCardProps {
  photoUrl?: string;
  isAnswered?: boolean;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  photoUrl,
  isAnswered = false
}) => {
  const [blurRevealed, setBlurRevealed] = useState<boolean>(false);

  const fallbackPhoto = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80";
  const displayUrl = photoUrl || fallbackPhoto;

  return (
    <div className="w-full glass-panel-glow border-amber-500/30 rounded-3xl p-6 flex flex-col items-center justify-center space-y-4 relative overflow-hidden">
      <div className="relative w-44 h-44 md:w-52 md:h-52 rounded-2xl overflow-hidden border-2 border-chondro-gold/40 shadow-2xl shadow-amber-500/20 group">
        <motion.img
          src={displayUrl}
          alt="Foto Pemain MB Chondro"
          className={`w-full h-full object-cover transition-all duration-700 ${
            isAnswered || blurRevealed ? 'filter-none scale-100' : 'filter blur-md scale-110 brightness-90'
          }`}
          initial={{ scale: 1.2 }}
          animate={{ scale: isAnswered || blurRevealed ? 1 : 1.1 }}
        />

        {/* Overlay Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

        {!isAnswered && (
          <button
            onClick={() => setBlurRevealed(!blurRevealed)}
            className="absolute bottom-3 right-3 p-2.5 bg-black/70 hover:bg-black/90 border border-white/20 rounded-xl text-amber-300 transition-colors backdrop-blur-md flex items-center gap-1.5 text-xs font-bold"
          >
            {blurRevealed ? <EyeOff size={16} /> : <Eye size={16} />}
            <span>{blurRevealed ? 'Sembunyikan' : 'Fokuskan'}</span>
          </button>
        )}
      </div>

      <div className="text-center">
        <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400 block">
          {isAnswered ? 'IDENTITAS TERUNGKAP' : 'SIAPA PEMAIN INI?'}
        </span>
        <p className="text-xs text-slate-400 mt-1">Perhatikan baik-baik ciri khas & divisi pemain</p>
      </div>
    </div>
  );
};
