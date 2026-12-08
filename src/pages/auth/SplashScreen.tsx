import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';

export const SplashScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    adventureService.init();
    const timer = setTimeout(() => {
      if (adventureService.isLoggedIn()) {
        navigate('/chapters', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }, 2200);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col items-center justify-between overflow-hidden">
        {/* Full visual background image from assets */}
        <img
          src={SCREEN_ASSETS.splash}
          alt="Chondro Adventure Splash"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Top spacer */}
        <div className="relative z-10 pt-8" />

        {/* Bottom loading indicator in grass area */}
        <div className="relative z-10 pb-16 flex flex-col items-center gap-3">
          <div className="bg-amber-950/80 backdrop-blur-sm px-6 py-2.5 rounded-full border-2 border-amber-400 shadow-2xl flex items-center gap-3">
            <div className="w-4 h-4 rounded-full border-2 border-yellow-300 border-t-transparent animate-spin" />
            <span className="text-yellow-100 font-extrabold text-sm tracking-wide">
              Memuat Petualangan...
            </span>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

