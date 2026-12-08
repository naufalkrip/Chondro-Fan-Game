import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { PlayerHeader } from './components/PlayerHeader';
import { MascotHero } from './components/MascotHero';
import { MainActionCards } from './components/MainActionCards';
import { FeatureMenu } from './components/FeatureMenu';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { UserProfile, LevelInfo } from '../../types/adventure';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hasUnreadNotification, setHasUnreadNotification] = useState(false);
  const [hasUnclaimedReward, setHasUnclaimedReward] = useState(false);
  const [lastPlayableLevel, setLastPlayableLevel] = useState<LevelInfo | null>(null);

  useEffect(() => {
    adventureService.init();

    // 1. Load user profile
    const profile = adventureService.getUserProfile();
    setUser(profile);

    // 2. Check unread notifications
    const notifications = adventureService.getNotifications();
    setHasUnreadNotification(notifications.some(n => !n.isRead));

    // 3. Check unclaimed daily rewards
    const rewards = adventureService.getDailyRewards();
    setHasUnclaimedReward(rewards.some(r => r.isToday && !r.claimed));

    // 4. Find the last playable level for "Mulai Petualangan"
    const levels = adventureService.getLevels();
    // Prefer the first currently unlocked level
    const currentUnlocked = levels.find(l => l.status === 'unlocked');
    if (currentUnlocked) {
      setLastPlayableLevel(currentUnlocked);
    } else {
      // Or the latest completed level
      const completedLevels = levels.filter(l => l.status === 'completed');
      if (completedLevels.length > 0) {
        setLastPlayableLevel(completedLevels[completedLevels.length - 1]);
      } else {
        setLastPlayableLevel(levels[0] || null);
      }
    }
  }, []);

  const handleStartAdventure = () => {
    if (lastPlayableLevel) {
      navigate(`/level/${lastPlayableLevel.id}`);
    } else {
      navigate('/chapters');
    }
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden select-none">
        {/* Full-bleed background visual asset */}
        <img
          src={SCREEN_ASSETS.home}
          alt="Chondro Adventure Home"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* 1. Header Profil Pemain (Top Section) */}
        <PlayerHeader
          user={user}
          hasUnreadNotification={hasUnreadNotification}
          onProfileClick={() => navigate('/profile')}
          onNotificationClick={() => navigate('/notifications')}
          onSettingsClick={() => navigate('/settings')}
        />

        {/* 2. Mascot & Logo Hero Area (Center Section) */}
        <MascotHero />

        {/* 3. Bottom Interactive Actions (Grassy Foreground Section) */}
        <div className="relative z-10 px-4 pb-6 md:pb-7 flex flex-col items-center gap-2.5 w-full">
          {/* Main Action Buttons (Mulai Petualangan & Pilih Chapter) */}
          <MainActionCards
            onStartAdventure={handleStartAdventure}
            onSelectChapter={() => navigate('/chapters')}
          />

          {/* 4 Feature Menu Cards (Peringkat, Pencapaian, Hadiah, Profil) */}
          <FeatureMenu
            onLeaderboardClick={() => navigate('/leaderboard')}
            onAchievementsClick={() => navigate('/achievements')}
            onRewardClick={() => navigate('/daily-reward')}
            onProfileClick={() => navigate('/profile')}
            hasUnclaimedReward={hasUnclaimedReward}
          />
        </div>
      </div>
    </GameMobileLayout>
  );
};

export default HomePage;
