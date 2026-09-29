import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { audioEngine } from '../../services/audioService';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'gold' | 'danger' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  onClick,
  className = '',
  disabled,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      audioEngine.playClick();
      if (onClick) onClick(e);
    }
  };

  const baseStyles = "relative inline-flex items-center justify-center font-bold transition-all duration-200 rounded-xl select-none focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
  
  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-5 py-2.5 text-sm gap-2",
    lg: "px-6 py-3.5 text-base gap-2.5",
    xl: "px-8 py-4 text-lg font-extrabold gap-3 shadow-lg"
  };

  const variantStyles = {
    primary: "bg-gradient-to-r from-chondro-red-dark via-chondro-red to-chondro-red-hover text-white shadow-lg shadow-chondro-red/30 hover:shadow-chondro-red/50 hover:brightness-110 active:scale-95 border border-red-500/30",
    secondary: "bg-chondro-surface hover:bg-chondro-border text-white border border-white/10 active:scale-95",
    gold: "bg-gradient-to-r from-amber-500 via-chondro-gold to-yellow-400 text-slate-950 font-black shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 hover:brightness-110 active:scale-95 border border-amber-300/40",
    danger: "bg-red-900/40 hover:bg-red-700/60 text-red-200 border border-red-500/40 active:scale-95",
    ghost: "bg-transparent hover:bg-white/10 text-slate-300 hover:text-white active:scale-95",
    glass: "glass-panel hover:border-chondro-red/50 text-white active:scale-95"
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.03 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      onClick={handleClick}
      disabled={disabled}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
    </motion.button>
  );
};
