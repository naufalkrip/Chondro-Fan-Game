import React from 'react';
import { HOME_BUTTON_ASSETS } from '../../../utils/assets';

interface FeatureMenuProps {
  onLeaderboardClick: () => void;
  onAchievementsClick: () => void;
  onRewardClick: () => void;
  onProfileClick: () => void;
  hasUnclaimedReward?: boolean;
}

export const FeatureMenu: React.FC<FeatureMenuProps> = ({
  onLeaderboardClick,
  onAchievementsClick,
  onRewardClick,
  onProfileClick,
  hasUnclaimedReward = false,
}) => {
  const items = [
    {
      id: 'leaderboard',
      name: 'Peringkat',
      src: HOME_BUTTON_ASSETS.leaderboard,
      onClick: onLeaderboardClick,
    },
    {
      id: 'achievements',
      name: 'Pencapaian',
      src: HOME_BUTTON_ASSETS.achievements,
      onClick: onAchievementsClick,
    },
    {
      id: 'reward',
      name: 'Hadiah',
      src: HOME_BUTTON_ASSETS.dailyReward,
      onClick: onRewardClick,
    },
    {
      id: 'profile',
      name: 'Profil',
      src: HOME_BUTTON_ASSETS.profile,
      onClick: onProfileClick,
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 md:gap-2.5 w-full max-w-[390px] mx-auto select-none items-center justify-center">
      {items.map(item => (
        <button
          key={item.id}
          onClick={item.onClick}
          title={item.name}
          className="w-full p-0 bg-transparent border-none outline-none cursor-pointer transition-transform duration-100 active:scale-95 hover:scale-105 flex items-center justify-center"
        >
          <img
            src={item.src}
            alt={item.name}
            className="w-full h-auto max-h-[78px] object-contain filter drop-shadow-md pointer-events-none select-none"
          />
        </button>
      ))}
    </div>
  );
};
