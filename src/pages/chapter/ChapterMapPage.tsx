import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Heart, Coins } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { LevelNode } from '../../components/game/LevelNode';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { LevelInfo, ChapterInfo, UserProfile } from '../../types/adventure';

export const ChapterMapPage: React.FC = () => {
  const { chapterId = 'ch1' } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();

  const [levels, setLevels] = useState<LevelInfo[]>([]);
  const [chapter, setChapter] = useState<ChapterInfo | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    adventureService.init();
    const allChapters = adventureService.getChapters();
    const foundChapter = allChapters.find(c => c.id === chapterId) || allChapters[0];
    setChapter(foundChapter);

    const allLevels = adventureService.getLevels();
    const chapterLevels = allLevels.filter(l => l.chapterId === foundChapter.id);
    setLevels(chapterLevels);

    setUser(adventureService.getUserProfile());
  }, [chapterId]);

  const getMapImage = () => {
    if (chapterId === 'ch2') return SCREEN_ASSETS.mapChapter2;
    if (chapterId === 'ch3') return SCREEN_ASSETS.mapChapter3;
    return SCREEN_ASSETS.mapChapter1;
  };

  const handleNodeClick = (level: LevelInfo) => {
    navigate(`/level/${level.id}`);
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] overflow-hidden select-none">
        {/* Full-screen 3D Winding Map Artwork */}
        <img
          src={getMapImage()}
          alt={`Peta ${chapter?.title || 'Chapter'}`}
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Top Floating Game Header */}
        <div className="relative z-20 px-3 pt-3 flex items-center justify-between">
          <button
            onClick={() => navigate('/chapters')}
            className="w-10 h-10 rounded-full bg-amber-950/80 border-2 border-amber-400 flex items-center justify-center text-amber-200 hover:scale-110 active:scale-95 transition-transform shadow-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Player Mini Stats (Lives, Stars, Coins) */}
          <div className="flex items-center gap-2">
            <div className="bg-amber-950/80 backdrop-blur-sm border-2 border-amber-400 px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
              <Heart className="w-4 h-4 fill-red-500 text-red-500" />
              <span className="text-white font-black text-xs">{user?.lives || 5}</span>
            </div>

            <div className="bg-amber-950/80 backdrop-blur-sm border-2 border-amber-400 px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-white font-black text-xs">{user?.stars || 0}</span>
            </div>

            <div className="bg-amber-950/80 backdrop-blur-sm border-2 border-amber-400 px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
              <Coins className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-white font-black text-xs">{user?.coins || 0}</span>
            </div>
          </div>
        </div>

        {/* Interactive Level Nodes overlaid onto the map discs */}
        <div className="absolute inset-0 z-10 pointer-events-auto">
          {levels.map(level => (
            <LevelNode
              key={level.id}
              level={level}
              onClick={handleNodeClick}
            />
          ))}
        </div>
      </div>
    </GameMobileLayout>
  );
};

