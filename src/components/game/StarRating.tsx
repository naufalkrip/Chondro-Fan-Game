import React from 'react';
import { Star } from 'lucide-react';
import { clsx } from 'clsx';

interface StarRatingProps {
  stars: number; // 0 to 3
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animate?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({
  stars,
  maxStars = 3,
  size = 'md',
  className,
}) => {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-9 h-9',
    xl: 'w-12 h-12',
  };

  return (
    <div className={clsx('flex items-center justify-center gap-1.5', className)}>
      {Array.from({ length: maxStars }).map((_, index) => {
        const isFilled = index < stars;
        return (
          <div
            key={index}
            className={clsx(
              'transition-all duration-300 drop-shadow-md',
              index === 1 && size !== 'sm' ? '-translate-y-1 scale-110' : ''
            )}
          >
            <Star
              className={clsx(
                sizeMap[size],
                isFilled
                  ? 'fill-amber-400 text-amber-500 drop-shadow-[0_2px_4px_rgba(245,158,11,0.6)]'
                  : 'fill-slate-300 text-slate-400 opacity-60'
              )}
            />
          </div>
        );
      })}
    </div>
  );
};

