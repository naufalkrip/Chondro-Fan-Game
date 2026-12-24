import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomImageButton } from '../runner/CustomImageButton';
import { CUSTOM_BUTTON_ASSETS } from '../../config/customButtons';

const NAV_BUTTONS = [
  { spec: CUSTOM_BUTTON_ASSETS.character, path: '/characters' },
  { spec: CUSTOM_BUTTON_ASSETS.achievement, path: '/achievements' },
  { spec: CUSTOM_BUTTON_ASSETS.leaderboard, path: '/leaderboard' },
  { spec: CUSTOM_BUTTON_ASSETS.admin, path: '/admin/login' },
];

/**
 * Bottom Navigation using custom PNG buttons (84 × 48 px each on 432 × 768 ref).
 * Retains the -40px upward shift so buttons stay comfortably above mobile browser chrome.
 */
export const MobileBottomNav: React.FC = () => {
  const navigate = useNavigate();

  return (
    <nav
      aria-label="Navigasi Utama"
      className="shrink-0 w-full px-2 pb-[max(10px,env(safe-area-inset-bottom,0px))] pt-1.5 -translate-y-[40px]"
    >
      <div className="w-full flex items-center justify-center gap-[7px]">
        {NAV_BUTTONS.map((item) => (
          <CustomImageButton
            key={item.path}
            spec={item.spec}
            onClick={() => navigate(item.path)}
          />
        ))}
      </div>
    </nav>
  );
};
