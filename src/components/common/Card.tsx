import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLMotionProps<'div'> {
  variant?: 'glass' | 'glow' | 'solid' | 'gold';
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  variant = 'glass',
  children,
  className = '',
  hoverable = false,
  ...props
}) => {
  const variantStyles = {
    glass: "glass-panel rounded-2xl p-6",
    glow: "glass-panel-glow rounded-2xl p-6",
    solid: "bg-chondro-card border border-chondro-border rounded-2xl p-6 shadow-xl",
    gold: "bg-gradient-to-br from-amber-950/40 via-chondro-card to-chondro-surface border border-amber-500/30 rounded-2xl p-6 shadow-xl"
  };

  return (
    <motion.div
      whileHover={hoverable ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={`${variantStyles[variant]} ${hoverable ? 'cursor-pointer transition-all duration-300 hover:border-chondro-red/40' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};
