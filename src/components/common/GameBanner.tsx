import React from 'react';
import { clsx } from 'clsx';

interface GameBannerProps {
  title: string;
  subtitle?: string;
  className?: string;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const GameBanner: React.FC<GameBannerProps> = ({
  title,
  subtitle,
  className,
  iconLeft,
  iconRight,
}) => {
  return (
    <div className={clsx('relative flex flex-col items-center justify-center my-2', className)}>
      <div className="game-ribbon px-8 py-2 rounded-2xl flex items-center gap-3 relative z-10">
        {iconLeft && <span className="text-yellow-200 drop-shadow">{iconLeft}</span>}
        <div className="text-center">
          <h2 className="text-white font-extrabold text-lg md:text-xl tracking-wide uppercase">
            {title}
          </h2>
          {subtitle && (
            <p className="text-yellow-200 text-xs font-semibold tracking-normal mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {iconRight && <span className="text-yellow-200 drop-shadow">{iconRight}</span>}
      </div>
    </div>
  );
};

