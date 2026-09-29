import React from 'react';
import { motion } from 'framer-motion';

interface WaveformProps {
  isPlaying: boolean;
  barCount?: number;
}

export const Waveform: React.FC<WaveformProps> = ({ isPlaying, barCount = 18 }) => {
  return (
    <div className="flex items-center justify-center gap-1.5 h-16 px-6 py-2 bg-chondro-card/80 border border-chondro-red/30 rounded-2xl shadow-inner">
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1.5 bg-gradient-to-t from-chondro-red to-chondro-gold rounded-full"
          animate={
            isPlaying
              ? {
                  height: ['15%', `${Math.floor(Math.random() * 85) + 15}%`, '20%'],
                }
              : { height: '15%' }
          }
          transition={{
            duration: 0.4 + (i % 5) * 0.1,
            repeat: isPlaying ? Infinity : 0,
            repeatType: 'reverse',
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};
