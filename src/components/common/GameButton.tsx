import React from 'react';
import { clsx } from 'clsx';

type ButtonVariant = 'gold' | 'red' | 'green' | 'blue' | 'wood' | 'white';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface GameButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
  rounded?: 'full' | 'xl';
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  gold: 'btn-game-gold',
  red: 'btn-game-red',
  green: 'btn-game-green',
  blue: 'btn-game-blue',
  wood: [
    'bg-gradient-to-b from-[#92400e] via-[#78350f] to-[#5c2a0a]',
    'border-2 border-[#3d1a04] border-b-[5px] border-b-[#1c0a00]',
    'text-[#fde68a]',
    '[text-shadow:0_2px_2px_rgba(0,0,0,0.6)]',
    '[box-shadow:0_4px_6px_rgba(0,0,0,0.3),inset_0_2px_2px_rgba(255,255,255,0.15)]',
    'active:[border-bottom-width:2px] active:[box-shadow:0_1px_2px_rgba(0,0,0,0.2)]',
  ].join(' '),
  white: [
    'bg-gradient-to-b from-white via-gray-50 to-gray-100',
    'border-2 border-gray-300 border-b-[5px] border-b-gray-400',
    'text-gray-700',
    '[text-shadow:0_1px_0_rgba(255,255,255,0.8)]',
    '[box-shadow:0_4px_6px_rgba(0,0,0,0.15),inset_0_2px_2px_rgba(255,255,255,0.9)]',
    'active:[border-bottom-width:2px] active:[box-shadow:0_1px_2px_rgba(0,0,0,0.1)]',
  ].join(' '),
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm font-bold',
  md: 'px-5 py-2.5 text-base font-bold',
  lg: 'px-6 py-3 text-lg font-extrabold',
  xl: 'px-8 py-4 text-xl font-extrabold',
};

export const GameButton: React.FC<GameButtonProps> = ({
  variant = 'gold',
  size = 'md',
  iconLeft,
  iconRight,
  fullWidth = false,
  rounded = 'xl',
  children,
  disabled,
  className,
  ...props
}) => {
  return (
    <button
      disabled={disabled}
      className={clsx(
        'btn-game-3d',
        'inline-flex items-center justify-center gap-2',
        'font-display select-none cursor-pointer',
        'focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-1',
        rounded === 'full' ? 'rounded-full' : 'rounded-xl',
        fullWidth ? 'w-full' : '',
        disabled
          ? [
              'bg-gradient-to-b from-gray-300 to-gray-400',
              'border-2 border-gray-500 border-b-[5px] border-b-gray-600',
              'text-gray-500 cursor-not-allowed opacity-70',
              '[box-shadow:0_2px_4px_rgba(0,0,0,0.15)]',
            ].join(' ')
          : variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {iconLeft && <span className="shrink-0">{iconLeft}</span>}
      <span>{children}</span>
      {iconRight && <span className="shrink-0">{iconRight}</span>}
    </button>
  );
};
