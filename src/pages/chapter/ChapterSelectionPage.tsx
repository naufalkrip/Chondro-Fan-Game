import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { ChapterInfo, UserProfile, AppNotification } from '../../types/adventure';
import { PlayerStarCounter } from './components/PlayerStarCounter';
import { NotificationIcon } from './components/NotificationIcon';
import { ProfileIcon } from './components/ProfileIcon';
import { ChapterCard } from './components/ChapterCard';
import { AchievementButton } from './components/AchievementButton';

export const ChapterSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [chapters, setChapters] = useState<ChapterInfo[]>(() => {
    adventureService.init();
    return adventureService.getChapters();
  });
  const [user, setUser] = useState<UserProfile | null>(() => {
    adventureService.init();
    return adventureService.getUserProfile();
  });
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    adventureService.init();
    const loadedChapters = adventureService.getChapters();
    setChapters(loadedChapters);

    const userProfile = adventureService.getUserProfile();
    setUser(userProfile);

    const notifications: AppNotification[] = adventureService.getNotifications();
    setHasUnread(notifications.some((n) => !n.read));
  }, []);

  const handleSelectChapter = (chapterId: string, locked: boolean) => {
    if (!locked) {
      navigate(`/map/${chapterId}`);
    }
  };

  // Chapter details specification as requested
  const chapterDetails: Record<
    number,
    { title: string; subtitle: string; defaultRequiredStars: number }
  > = {
    1: {
      title: 'TEBAK PEMAIN',
      subtitle: 'Kenali anggota dan profil MB Chondro.',
      defaultRequiredStars: 0,
    },
    2: {
      title: 'TEBAK LAGU',
      subtitle: 'Uji pengetahuan nada dan lagu marching band.',
      defaultRequiredStars: 15,
    },
    3: {
      title: 'TEBAK FORMASI',
      subtitle: 'Kenali formasi lapangan dan manuver display.',
      defaultRequiredStars: 25,
    },
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden select-none">
        {/* Background Artwork */}
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${SCREEN_ASSETS.chapterSelectionNew})` }}
        />

        {/* Subtle top vignette for readable header */}
        <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-black/40 via-black/10 to-transparent pointer-events-none" />

        {/* 1. TOP HEADER */}
        <header className="relative z-20 px-4 pt-3.5 pb-2 flex items-center justify-between w-full">
          {/* Left: Star counter */}
          <PlayerStarCounter stars={user?.stars || 0} />

          {/* Right: Notifications & Profile */}
          <div className="flex items-center gap-2">
            <NotificationIcon
              hasUnread={hasUnread}
              onClick={() => navigate('/notifications')}
            />
            <ProfileIcon onClick={() => navigate('/profile')} />
          </div>
        </header>

        {/* Spacer for Logo baked into background artwork */}
        <div className="flex-1 max-h-[22dvh] min-h-[50px] pointer-events-none" />

        {/* 2. CENTER: 3 CHAPTER CARDS */}
        <main className="relative z-10 w-full max-w-sm px-4 mx-auto flex flex-col gap-2.5 sm:gap-3">
          {chapters.slice(0, 3).map((ch, idx) => {
            const num = (idx + 1) as 1 | 2 | 3;
            const details = chapterDetails[num] || {
              title: ch.title,
              subtitle: ch.subtitle || '',
            };

            return (
              <ChapterCard
                key={ch.id}
                chapterNumber={num}
                title={details.title}
                subtitle={details.subtitle}
                completedLevels={ch.completedLevels}
                totalLevels={ch.totalLevels}
                totalStarsEarned={ch.totalStarsEarned}
                locked={ch.locked}
                requiredStars={ch.requiredStars || details.defaultRequiredStars}
                onClick={() => handleSelectChapter(ch.id, ch.locked)}
              />
            );
          })}
        </main>

        {/* 3. BOTTOM: SECONDARY ACTION (ACHIEVEMENTS BUTTON) */}
        <footer className="relative z-20 px-4 pt-3 pb-5 flex flex-col items-center justify-center">
          <AchievementButton onClick={() => navigate('/achievements')} />
        </footer>
      </div>
    </GameMobileLayout>
  );
};
export default ChapterSelectionPage;
