import React from 'react';
import { clsx } from 'clsx';

interface GamePanelProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  hasRibbon?: boolean;
  ribbonTitle?: string;
}

export const GamePanel: React.FC<GamePanelProps> = ({
  children,
  className,
  innerClassName,
  hasRibbon,
  ribbonTitle,
}) => {
  return (
    <div className={clsx('parchment-panel p-4 md:p-6 relative', className)}>
      {hasRibbon && ribbonTitle && (
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap">
          <div className="game-ribbon px-6 py-1.5 rounded-full text-white font-extrabold text-base md:text-lg tracking-wide uppercase shadow-lg">
            {ribbonTitle}
          </div>
        </div>
      )}
      <div className={clsx('parchment-inner p-4', innerClassName)}>
        {children}
      </div>
    </div>
  );
};

