import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScoreDisplayProps {
  score: number;
  pointGained?: number | null;
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ score, pointGained }) => {
  return (
    <div className="relative inline-flex items-center">
      <div className="px-4 py-2 bg-gradient-to-r from-chondro-surface to-chondro-card border border-chondro-gold/40 rounded-2xl shadow-xl flex items-center gap-2">
        <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">SCORE</span>
        <span className="text-xl md:text-2xl font-black text-gradient-gold">{score.toLocaleString()}</span>
      </div>

      <AnimatePresence>
        {pointGained !== null && pointGained !== undefined && pointGained > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.5 }}
            animate={{ opacity: 1, y: -28, scale: 1.2 }}
            exit={{ opacity: 0, y: -40, scale: 0.8 }}
            className="absolute right-0 text-emerald-400 font-black text-lg drop-shadow-[0_0_10px_rgba(52,211,153,0.8)] pointer-events-none"
          >
            +{pointGained} PTS!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
