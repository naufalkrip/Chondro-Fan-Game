import React from 'react';
import { HOME_BUTTON_ASSETS } from '../../../utils/assets';

interface ProfileIconProps {
  onClick: () => void;
}

export const ProfileIcon: React.FC<ProfileIconProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      title="Profil Pemain"
      className="w-10 h-10 md:w-11 md:h-11 p-0 bg-transparent border-none outline-none cursor-pointer transition-transform duration-100 active:scale-90 hover:scale-105 flex items-center justify-center shrink-0 relative select-none"
    >
      <img
        src={HOME_BUTTON_ASSETS.profile}
        alt="Profil Pemain"
        className="w-full h-full object-contain filter drop-shadow-md pointer-events-none"
      />
    </button>
  );
};

