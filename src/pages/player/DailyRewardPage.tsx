import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Lock, Gift, Coins, Heart, Star, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { GameButton } from '../../components/common/GameButton';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { DailyRewardItem } from '../../types/adventure';

export const DailyRewardPage: React.FC = () => {
  const navigate = useNavigate();
  const [rewards, setRewards] = useState<DailyRewardItem[]>([]);
  const [claimedReward, setClaimedReward] = useState<DailyRewardItem | null>(null);

  useEffect(() => {
    adventureService.init();
    setRewards(adventureService.getDailyRewards());
  }, []);

  const handleClaim = (day: number) => {
    const res = adventureService.claimDailyReward(day);
    if (res) {
      setClaimedReward(res);
      setRewards(adventureService.getDailyRewards());
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  };

  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'coins':
        return <Coins className="w-5 h-5 text-amber-500 fill-amber-400" />;
      case 'lives':
        return <Heart className="w-5 h-5 text-red-500 fill-red-500" />;
      case 'stars':
        return <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-blue-500" />;
    }
  };

  const todayReward = rewards.find(r => r.isToday && !r.claimed);

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.dailyReward}
          alt="Daily Reward"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Top Header */}
        <div className="relative z-10 p-4">
          <button
            onClick={() => navigate('/chapters')}
            className="w-10 h-10 rounded-full bg-amber-950/70 border-2 border-amber-400 flex items-center justify-center text-amber-200 hover:scale-110 active:scale-95 transition-transform shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Lower interactive section over the 7 shields in screen_25 */}
        <div className="relative z-10 px-5 pb-8 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-3.5 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-2.5">
            <h3 className="font-display font-black text-amber-950 text-base uppercase text-center tracking-wide">
              Hadiah Masuk Harian
            </h3>

            {/* 7 Days Grid (4 cards top row, 3 cards bottom row) */}
            <div className="grid grid-cols-4 gap-1.5">
              {rewards.slice(0, 4).map(r => (
                <div
                  key={r.day}
                  className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                    r.isToday && !r.claimed
                      ? 'bg-gradient-to-b from-yellow-200 to-amber-300 border-amber-500 shadow-lg scale-105 animate-pulse'
                      : r.claimed
                      ? 'bg-amber-100/70 border-amber-300 opacity-60'
                      : 'bg-white/80 border-amber-300 opacity-80'
                  }`}
                >
                  <span className="text-[10px] font-black text-amber-950">{r.label}</span>
                  <div className="my-1">{getRewardIcon(r.rewardType)}</div>
                  <span className="text-[10px] font-extrabold text-amber-900">+{r.amount}</span>
                  {r.claimed && <Check className="w-3.5 h-3.5 text-green-600 mt-0.5" />}
                  {r.isLocked && <Lock className="w-3 h-3 text-stone-500 mt-0.5" />}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 px-3">
              {rewards.slice(4, 7).map(r => (
                <div
                  key={r.day}
                  className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                    r.isToday && !r.claimed
                      ? 'bg-gradient-to-b from-yellow-200 to-amber-300 border-amber-500 shadow-lg scale-105 animate-pulse'
                      : r.claimed
                      ? 'bg-amber-100/70 border-amber-300 opacity-60'
                      : 'bg-white/80 border-amber-300 opacity-80'
                  }`}
                >
                  <span className="text-[10px] font-black text-amber-950">{r.label}</span>
                  <div className="my-1">{getRewardIcon(r.rewardType)}</div>
                  <span className="text-[10px] font-extrabold text-amber-900">+{r.amount}</span>
                  {r.claimed && <Check className="w-3.5 h-3.5 text-green-600 mt-0.5" />}
                  {r.isLocked && <Lock className="w-3 h-3 text-stone-500 mt-0.5" />}
                </div>
              ))}
            </div>

            {/* Claim button */}
            {todayReward ? (
              <GameButton
                variant="gold"
                size="md"
                fullWidth
                onClick={() => handleClaim(todayReward.day)}
                iconLeft={<Gift className="w-4 h-4" />}
                className="mt-1 font-black uppercase text-xs tracking-wider"
              >
                KLAIM HADIAH HARI INI
              </GameButton>
            ) : (
              <div className="text-center py-1.5 text-xs font-bold text-amber-900 bg-amber-100/80 rounded-xl border border-amber-300">
                🎉 Hadiah hari ini sudah diambil! Kembali lagi besok!
              </div>
            )}
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

