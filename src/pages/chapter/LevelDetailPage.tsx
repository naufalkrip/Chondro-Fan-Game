import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Timer, Heart, Award } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { GameButton } from '../../components/common/GameButton';
import { StarRating } from '../../components/game/StarRating';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { LevelInfo } from '../../types/adventure';

export const LevelDetailPage: React.FC = () => {
  const { levelId = 'lv1' } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const [level, setLevel] = useState<LevelInfo | null>(null);

  useEffect(() => {
    adventureService.init();
    const all = adventureService.getLevels();
    const found = all.find(l => l.id === levelId) || all[0];
    setLevel(found);
  }, [levelId]);

  if (!level) return null;

  const getQuizTypeLabel = (type: string) => {
    switch (type) {
      case 'member':
        return 'Tebak Anggota MB Chondro';
      case 'song':
        return 'Tebak Lagu MB Chondro';
      case 'formation':
        return 'Tebak Formasi MB Chondro';
      default:
        return 'Tebak MB Chondro';
    }
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Visual Asset Background */}
        <img
          src={SCREEN_ASSETS.levelDetail}
          alt="Level Detail"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Top Header */}
        <div className="relative z-10 p-4">
          <button
            onClick={() => navigate(`/map/${level.chapterId}`)}
            className="w-10 h-10 rounded-full bg-amber-950/70 border-2 border-amber-400 flex items-center justify-center text-amber-200 hover:scale-110 active:scale-95 transition-transform shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Lower interactive section over the parchment panel */}
        <div className="relative z-10 px-6 pb-12 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-4 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col items-center gap-2.5">
            {/* Stars earned for this level */}
            <div className="py-1">
              <StarRating stars={level.stars} size="lg" />
            </div>

            {/* Level Title and Quiz Type */}
            <div className="text-center">
              <h3 className="font-display font-black text-amber-950 text-xl tracking-wide uppercase">
                {level.title}
              </h3>
              <p className="text-amber-800 text-xs font-extrabold mt-0.5">
                {getQuizTypeLabel(level.type)}
              </p>
            </div>

            {/* Level parameters (Timer, Lives, Points) */}
            <div className="w-full grid grid-cols-3 gap-2 bg-amber-100/80 p-2.5 rounded-xl border border-amber-300 text-center">
              <div className="flex flex-col items-center">
                <Timer className="w-4 h-4 text-blue-600 mb-0.5" />
                <span className="text-[10px] font-bold text-amber-950">30 Detik</span>
              </div>
              <div className="flex flex-col items-center">
                <Heart className="w-4 h-4 text-red-500 fill-red-500 mb-0.5" />
                <span className="text-[10px] font-bold text-amber-950">3 Nyawa</span>
              </div>
              <div className="flex flex-col items-center">
                <Award className="w-4 h-4 text-amber-600 mb-0.5" />
                <span className="text-[10px] font-bold text-amber-950">Skor: {level.highScore}</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-center text-xs font-semibold text-slate-700 leading-snug px-2">
              {level.description} Jawab 5 pertanyaan dengan benar untuk meraih 3 bintang!
            </p>

            {/* Play Button */}
            <GameButton
              variant="gold"
              size="lg"
              fullWidth
              onClick={() => navigate(`/gameplay/${level.id}`)}
              iconRight={<Play className="w-5 h-5 fill-amber-950" />}
              className="mt-1 font-black uppercase text-base tracking-wider"
            >
              MAINKAN SEKARANG
            </GameButton>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

