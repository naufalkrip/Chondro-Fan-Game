import React from 'react';

interface GameMobileLayoutProps {
  children: React.ReactNode;
  backgroundImage?: string;
}

export const GameMobileLayout: React.FC<GameMobileLayoutProps> = ({
  children,
  backgroundImage,
}) => {
  return (
    // Outer shell: responsive desktop backdrop with ambient marching band atmosphere
    <div
      className="min-h-[100dvh] w-full flex items-center justify-center overflow-x-hidden bg-[#0e2413]"
      style={{
        background: backgroundImage
          ? undefined
          : `
            radial-gradient(ellipse at 50% 0%, #22c55e 0%, #15803d 40%, #052e16 100%)
          `,
      }}
    >
      {/* Mobile Portrait Game Canvas (Target Reference: 432px x 768px portrait 9:16) */}
      <div
        className="relative w-full max-w-[432px] h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden shadow-2xl"
        style={{
          boxShadow: '0 0 60px rgba(0,0,0,0.6), 0 0 100px rgba(0,0,0,0.3)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        {/* Optional CSS background image for layout */}
        {backgroundImage && (
          <div
            className="absolute inset-0 w-full h-full"
            style={{
              backgroundImage: `url(${backgroundImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
        )}
        {children}
      </div>
    </div>
  );
};
