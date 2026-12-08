import React from 'react';
import { HOME_BUTTON_ASSETS } from '../../../utils/assets';

interface MainActionCardsProps {
  onStartAdventure: () => void;
  onSelectChapter: () => void;
}

export const MainActionCards: React.FC<MainActionCardsProps> = ({
  onStartAdventure,
  onSelectChapter,
}) => {
  return (
    <div className="grid grid-cols-2 gap-2.5 md:gap-3.5 w-full max-w-[390px] mx-auto select-none items-center justify-center">
      {/* 3D Button: Mulai Petualangan */}
      <button
        onClick={onStartAdventure}
        title="Mulai Petualangan"
        className="w-full p-0 bg-transparent border-none outline-none cursor-pointer transition-transform duration-100 active:scale-95 hover:scale-[1.02] flex items-center justify-center"
      >
        <img
          src={HOME_BUTTON_ASSETS.startAdventure}
          alt="Mulai Petualangan"
          className="w-full h-auto max-h-[110px] object-contain filter drop-shadow-md pointer-events-none select-none"
        />
      </button>

      {/* 3D Button: Pilih Chapter */}
      <button
        onClick={onSelectChapter}
        title="Pilih Chapter"
        className="w-full p-0 bg-transparent border-none outline-none cursor-pointer transition-transform duration-100 active:scale-95 hover:scale-[1.02] flex items-center justify-center"
      >
        <img
          src={HOME_BUTTON_ASSETS.chooseChapter}
          alt="Pilih Chapter"
          className="w-full h-auto max-h-[110px] object-contain filter drop-shadow-md pointer-events-none select-none"
        />
      </button>
    </div>
  );
};
