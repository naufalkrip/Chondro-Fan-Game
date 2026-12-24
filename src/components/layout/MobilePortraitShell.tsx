import React from 'react';

export const OFFICIAL_BG_PATH = '/assets/background.png';
export const MENU_BG_PATH = '/assets/background_menu.png';

interface MobilePortraitShellProps {
  children: React.ReactNode;
  showOfficialBg?: boolean;
  /** Override background image path (defaults to OFFICIAL_BG_PATH / backgorund.png) */
  bgImage?: string;
  /** Subtle dark gradient at bottom so UI cards remain legible over the stone path */
  overlayMode?: 'none' | 'loading' | 'home' | 'subpage';
  bgPosition?: string;
  className?: string;
}

/**
 * Mobile Portrait Mode (9:16, reference 1080x1920) container.
 * - On smartphones: fills the entire dynamic viewport honoring notch/safe-area insets.
 * - On desktop/tablet: centered portrait smartphone frame with atmospheric forest backdrop.
 */
export const MobilePortraitShell: React.FC<MobilePortraitShellProps> = ({
  children,
  showOfficialBg = true,
  bgImage = OFFICIAL_BG_PATH,
  overlayMode = 'none',
  bgPosition = 'center 22%',
  className = '',
}) => {
  return (
    <div className="relative min-h-[100dvh] w-full flex items-center justify-center overflow-hidden bg-[#09180f]">
      {/* Desktop / Tablet Atmospheric Outer Backdrop */}
      <div
        className="pointer-events-none hidden sm:block absolute inset-0 bg-cover bg-center scale-110 blur-2xl opacity-45"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      <div className="pointer-events-none hidden sm:block absolute inset-0 bg-gradient-to-b from-[#07140c]/70 via-[#0d2415]/55 to-[#050f09]/85" />

      {/* Mobile Portrait 9:16 Frame */}
      <div
        className={`relative w-full h-[100dvh] sm:h-[min(100dvh,920px)] sm:w-auto sm:aspect-[9/16] sm:max-w-[518px] sm:rounded-[32px] sm:border-[3px] sm:border-amber-400/50 sm:shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col bg-[#0d2415] ${className}`}
        style={{
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)',
        }}
      >
        {/* Official Background Layer */}
        {showOfficialBg && (
          <img
            src={bgImage}
            alt="Background Chondro Adventure"
            draggable={false}
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover z-0"
            style={{ objectPosition: bgPosition }}
          />
        )}

        {/* Contextual Atmospheric Scrim (keeps the ancient gate & logo completely bright & uncovered) */}
        {overlayMode === 'loading' && (
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/20 via-transparent to-black/75" />
        )}
        {overlayMode === 'home' && (
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/35 via-transparent via-40% to-black/65" />
        )}
        {overlayMode === 'subpage' && (
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/55 via-slate-950/55 to-black/75 backdrop-blur-[2px]" />
        )}

        {/* Interactive UI Layer */}
        <div className="relative z-10 flex-1 w-full h-full flex flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};
