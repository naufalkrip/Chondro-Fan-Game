import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame } from 'lucide-react';

interface ComboDisplayProps {
  combo: number;
}

export const ComboDisplay: React.FC<ComboDisplayProps> = ({ combo }) => {
  if (combo < 2) return null;

  const flames = Array.from({ length: Math.min(combo - 1, 4) });

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={combo}
        initial={{ scale: 0.5, rotate: -5, opacity: 0 }}
        animate={{ scale: [1.2, 1], rotate: 0, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600/30 via-orange-500/30 to-amber-500/30 border border-orange-500/50 rounded-2xl shadow-lg shadow-orange-500/20 backdrop-blur-md"
      >
        <div className="flex items-center gap-0.5">
          {flames.map((_, i) => (
            <Flame key={i} size={18} className="text-orange-500 fill-orange-500 animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
        <span className="text-base font-black text-amber-300 tracking-wider">
          COMBO x{combo}
        </span>
      </motion.div>
    </AnimatePresence>
  );
};
