import React from 'react';
import { motion } from 'framer-motion';
import { Player } from '../../types/game';
import { UserCheck } from 'lucide-react';

interface PlayerTokenProps {
  player: Player;
  isSelected?: boolean;
  isPlaced?: boolean;
  onClick?: () => void;
}

export const PlayerToken: React.FC<PlayerTokenProps> = ({
  player,
  isSelected = false,
  isPlaced = false,
  onClick
}) => {
  return (
    <motion.button
      whileHover={{ scale: isPlaced ? 1 : 1.05 }}
      whileTap={{ scale: isPlaced ? 1 : 0.95 }}
      onClick={onClick}
      disabled={isPlaced}
      className={`relative flex items-center gap-2.5 px-3 py-2 rounded-2xl border transition-all duration-200 text-left select-none ${
        isPlaced
          ? 'bg-slate-900/60 border-white/5 opacity-40 cursor-not-allowed'
          : isSelected
          ? 'bg-gradient-to-r from-chondro-red-dark to-chondro-red border-chondro-gold shadow-lg shadow-chondro-red/40 ring-2 ring-chondro-gold text-white'
          : 'bg-chondro-surface hover:bg-chondro-card border-white/10 hover:border-chondro-red/40 text-white cursor-pointer'
      }`}
    >
      <div className="w-8 h-8 rounded-xl overflow-hidden border border-white/20 flex-shrink-0 bg-chondro-dark">
        <img src={player.photo} alt={player.name} className="w-full h-full object-cover" />
      </div>

      <div className="overflow-hidden pr-1">
        <span className="text-xs font-black block truncate">{player.name}</span>
        <span className="text-[10px] text-slate-300 font-semibold block truncate">{player.section}</span>
      </div>

      {isPlaced && <UserCheck size={14} className="text-emerald-400 ml-auto flex-shrink-0" />}
    </motion.button>
  );
};
