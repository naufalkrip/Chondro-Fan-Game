import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

interface TimerProps {
  timeRemaining: number;
  totalTime?: number;
}

export const Timer: React.FC<TimerProps> = ({ timeRemaining, totalTime = 20 }) => {
  const percentage = Math.max(0, Math.min(100, (timeRemaining / totalTime) * 100));
  const isUrgent = timeRemaining <= 5;

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between text-xs font-bold px-1">
        <div className="flex items-center gap-1.5 text-slate-300">
          <Clock size={14} className={isUrgent ? 'text-red-500 animate-spin' : 'text-chondro-red'} />
          <span className="uppercase tracking-wider">WAKTU</span>
        </div>

        <motion.span
          key={timeRemaining}
          animate={isUrgent ? { scale: [1, 1.25, 1], color: ['#ffffff', '#ef4444', '#ffffff'] } : {}}
          transition={{ duration: 0.3 }}
          className={`font-black text-sm md:text-base ${
            isUrgent ? 'text-red-500 font-black drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'text-white'
          }`}
        >
          {timeRemaining} Detik
        </motion.span>
      </div>

      {/* Progress Bar Container */}
      <div className="w-full h-3 bg-chondro-surface/90 rounded-full border border-white/10 p-0.5 overflow-hidden shadow-inner">
        <motion.div
          className={`h-full rounded-full transition-all duration-300 ${
            isUrgent
              ? 'bg-gradient-to-r from-red-600 to-rose-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]'
              : 'bg-gradient-to-r from-chondro-red to-chondro-gold shadow-[0_0_10px_rgba(230,25,60,0.5)]'
          }`}
          style={{ width: `${percentage}%` }}
          animate={isUrgent ? { opacity: [0.6, 1, 0.6] } : { opacity: 1 }}
          transition={isUrgent ? { repeat: Infinity, duration: 0.4 } : {}}
        />
      </div>
    </div>
  );
};
