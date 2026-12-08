import React from 'react';
import { Lock, Star } from 'lucide-react';
import { clsx } from 'clsx';
import type { LevelInfo } from '../../types/adventure';

interface LevelNodeProps {
  level: LevelInfo;
  onClick: (level: LevelInfo) => void;
}

export const LevelNode: React.FC<LevelNodeProps> = ({ level, onClick }) => {
  const isLocked = level.status === 'locked';
  const isCompleted = level.status === 'completed';
  const isUnlocked = level.status === 'unlocked';

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
      style={{
        left: `${level.mapCoord.x}%`,
        top: `${level.mapCoord.y}%`,
      }}
      onClick={() => {
        if (!isLocked) {
          onClick(level);
        }
      }}
    >
      <div className="relative group flex flex-col items-center">
        {/* Disc button */}
        <button
          disabled={isLocked}
          className={clsx(
            'level-disc w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center relative font-display font-black text-xl transition-transform',
            isCompleted && 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 border-2 border-amber-200 border-b-4 border-b-amber-800 text-amber-950 shadow-lg',
            isUnlocked && 'bg-gradient-to-b from-yellow-200 via-amber-400 to-yellow-500 border-2 border-yellow-100 border-b-4 border-b-amber-700 text-amber-950 animate-bounce shadow-xl',
            isLocked && 'bg-gradient-to-b from-stone-400 via-stone-500 to-stone-700 border-2 border-stone-300 border-b-4 border-b-stone-800 text-stone-300 opacity-80 cursor-not-allowed'
          )}
        >
          {isLocked ? (
            <Lock className="w-6 h-6 text-stone-300 drop-shadow" />
          ) : (
            <span className="drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]">
              {level.levelNumber}
            </span>
          )}
        </button>

        {/* Stars beneath if completed */}
        {isCompleted && (
          <div className="flex gap-0.5 mt-1 bg-amber-950/70 px-1.5 py-0.5 rounded-full border border-amber-400/40 shadow">
            {Array.from({ length: 3 }).map((_, i) => (
              <Star
                key={i}
                className={clsx(
                  'w-3 h-3',
                  i < level.stars
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-stone-600 text-stone-600'
                )}
              />
            ))}
          </div>
        )}

        {/* Unlocked banner */}
        {isUnlocked && (
          <span className="mt-1 px-2 py-0.5 bg-red-600 text-white text-[10px] font-extrabold uppercase rounded-full shadow-md animate-pulse">
            Buka!
          </span>
        )}
      </div>
    </div>
  );
};

