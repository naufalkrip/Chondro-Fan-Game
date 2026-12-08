import React from 'react';
import { Star } from 'lucide-react';

interface PlayerStarCounterProps {
  stars: number;
}

export const PlayerStarCounter: React.FC<PlayerStarCounterProps> = ({ stars }) => {
  return (
    <div
      title="Total Bintang Pemain"
      className="bg-slate-950/50 backdrop-blur-md border-2 border-amber-400/70 px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-2 select-none"
    >
      <div className="w-5 h-5 flex items-center justify-center shrink-0">
        <Star className="w-4 h-4 fill-amber-400 text-amber-500 drop-shadow-[0_2px_4px_rgba(245,158,11,0.6)] animate-pulse" />
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-white font-black text-xs md:text-sm tracking-wide drop-shadow-sm">
          {stars}
        </span>
        <span className="text-amber-300 font-bold text-[10px] uppercase tracking-wider">
          Bintang
        </span>
      </div>
    </div>
  );
};

