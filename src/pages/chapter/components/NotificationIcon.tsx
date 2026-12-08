import React from 'react';
import { HOME_BUTTON_ASSETS } from '../../../utils/assets';

interface NotificationIconProps {
  hasUnread?: boolean;
  onClick: () => void;
}

export const NotificationIcon: React.FC<NotificationIconProps> = ({
  hasUnread = false,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      title="Notifikasi"
      className="w-10 h-10 md:w-11 md:h-11 p-0 bg-transparent border-none outline-none cursor-pointer transition-transform duration-100 active:scale-90 hover:scale-105 flex items-center justify-center shrink-0 relative select-none"
    >
      <img
        src={HOME_BUTTON_ASSETS.notifications}
        alt="Notifikasi"
        className="w-full h-full object-contain filter drop-shadow-md pointer-events-none"
      />
      {hasUnread && (
        <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white animate-pulse shadow-sm" />
      )}
    </button>
  );
};

