import React from 'react';
import { CUSTOM_BUTTON_ASSETS } from '../../config/customButtons';

interface CustomProfileButtonProps {
  avatarUrl?: string;
  displayName: string;
  level: number;
  bestDistance: number;
  onClick: () => void;
}

/**
 * Compact Glossy Cartoon Player Profile (top-left inside mobile container):
 * 1. Circular Avatar Button (40 × 40 px) — uses custom `profile_avatar.png`
 *    (falls back to active character image until uploaded).
 * 2. Info Panel (~125 × 42 px) — dark brown glossy rounded rectangle with gold border,
 *    dynamic HTML/CSS player name, level, and best record from database/store.
 * Gap between components: 5 px. Inside mobile portrait container.
 */
export const CustomProfileButton: React.FC<CustomProfileButtonProps> = ({
  displayName,
  level,
  bestDistance,
  onClick,
}) => {
  const spec = CUSTOM_BUTTON_ASSETS.profile;

  return (
    <div className="flex items-center gap-[5px] shrink-0">
      {/* 1. Custom PNG Avatar Button (40 × 40 px, object-fit: contain, no old CSS frame/border) */}
      <button
        type="button"
        onClick={onClick}
        aria-label={`Avatar Pemain ${displayName}`}
        style={{ width: `${spec.displayWidth}px`, height: `${spec.displayHeight}px` }}
        className="relative p-0 bg-transparent border-0 outline-none shrink-0 flex items-center justify-center cursor-pointer select-none transition-transform duration-100 active:scale-[0.94] hover:scale-[1.03] max-w-[40px]"
      >
        <img
          src={spec.src}
          alt={displayName}
          draggable={false}
          className="w-full h-full object-contain pointer-events-none select-none"
        />
      </button>

      {/* 2. Compact Dark-to-Golden Brown Glossy Info Panel (120 × 38 px) */}
      <button
        type="button"
        onClick={onClick}
        aria-label={`Info Profil ${displayName}`}
        className="relative shrink-0 w-[120px] h-[38px] rounded-[9px] p-[1.5px] bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-700 shadow-[0_2px_0_rgba(32,12,2,0.75),0_3px_6px_rgba(0,0,0,0.35)] min-w-0 cursor-pointer select-none text-left transition-transform duration-100 active:translate-y-[1px] active:scale-[0.96] hover:brightness-105 overflow-hidden max-w-[120px]"
      >
        <div
          className="relative w-full h-full rounded-[7.5px] border border-[#2b1404] bg-gradient-to-b from-[#3d1e08] via-[#5c320e] to-[#94611b] px-1.5 flex flex-col justify-center overflow-hidden"
        >
          <span
            className="pointer-events-none absolute inset-x-1 top-0.5 h-[40%] rounded-t-[6px] bg-gradient-to-b from-white/30 via-white/10 to-transparent"
          />

          <div
            className="relative z-10 font-display font-black text-yellow-300 text-[10px] leading-tight truncate tracking-wide"
            style={{
              textShadow: '0 1.5px 2px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)',
            }}
          >
            {displayName}
          </div>
          <div
            className="relative z-10 text-[8px] font-extrabold text-amber-300 leading-tight truncate mt-[0.5px]"
            style={{
              textShadow: '0 1px 2px rgba(0,0,0,0.95), 0 0 1px rgba(0,0,0,0.85)',
            }}
          >
            Lv.{level} • Rekor {bestDistance}m
          </div>
        </div>
      </button>
    </div>
  );
};
