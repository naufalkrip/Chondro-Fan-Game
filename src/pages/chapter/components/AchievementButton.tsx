import React from 'react';
import { HOME_BUTTON_ASSETS } from '../../../utils/assets';

interface AchievementButtonProps {
  onClick: () => void;
}

export const AchievementButton: React.FC<AchievementButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      title="Pencapaian"
      className="group relative inline-flex items-center justify-center p-0 bg-transparent border-none outline-none cursor-pointer transition-all duration-150 active:scale-95 hover:brightness-105 select-none"
    >
      <img
        src={HOME_BUTTON_ASSETS.achievements}
        alt="Pencapaian"
        className="w-48 sm:w-56 h-auto max-h-16 object-contain filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] pointer-events-none transition-transform group-hover:scale-[1.02]"
      />
    </button>
  );
};

