import React from 'react';
import { motion } from 'framer-motion';

export const ParticlesBackground: React.FC = () => {
  const particles = Array.from({ length: 15 });

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Ambient Gradient Orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-chondro-red/20 rounded-full blur-[120px] animate-pulse-fast" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-[140px]" />
      <div className="absolute -bottom-40 left-1/3 w-[30rem] h-[30rem] bg-chondro-red-dark/30 rounded-full blur-[160px]" />

      {/* Floating Light Particles */}
      {particles.map((_, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full ${
            i % 3 === 0 ? 'bg-chondro-gold' : 'bg-chondro-red-hover'
          }`}
          style={{
            width: `${Math.floor(Math.random() * 4) + 2}px`,
            height: `${Math.floor(Math.random() * 4) + 2}px`,
            left: `${(i * 7 + 10) % 100}%`,
            top: `${(i * 13 + 5) % 100}%`,
            opacity: 0.3 + (i % 5) * 0.1,
          }}
          animate={{
            y: [-20, 20, -20],
            x: [-10, 10, -10],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: 4 + (i % 4) * 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Subtle Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }}
      />
    </div>
  );
};
