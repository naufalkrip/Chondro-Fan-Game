import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Shield, Music, Sparkles } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { SCREEN_ASSETS } from '../../utils/assets';

export const AboutPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.aboutGame}
          alt="Tentang Game"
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

        {/* Lower interactive section over screen_29 parchment board */}
        <div className="relative z-10 px-5 pb-8 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-4 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-2.5 max-h-[380px] overflow-hidden">
            <h3 className="font-display font-black text-amber-950 text-base uppercase text-center tracking-wide">
              Tentang MB Chondro
            </h3>

            {/* Scrollable text story */}
            <div className="flex flex-col gap-2.5 overflow-y-auto pr-1 text-xs text-slate-800 leading-relaxed font-medium">
              <div className="p-2.5 rounded-xl bg-amber-100/90 border border-amber-300">
                <div className="flex items-center gap-1.5 font-black text-amber-950 mb-1">
                  <Shield className="w-4 h-4 text-red-600" />
                  <span>MB Chondro Wonopringgo</span>
                </div>
                <p className="text-[11px] text-slate-700">
                  Marching Band kebanggaan Wonopringgo yang menjunjung tinggi kedisiplinan, harmoni musik, dan semangat persaudaraan tanpa henti.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-100/90 border border-amber-300">
                <div className="flex items-center gap-1.5 font-black text-amber-950 mb-1">
                  <Music className="w-4 h-4 text-amber-600" />
                  <span>Tujuan Game Edukasi</span>
                </div>
                <p className="text-[11px] text-slate-700">
                  Chondro Adventure dirancang khusus untuk menguji dan memperdalam wawasan penggemar mengenai para anggota, lagu mars spektakuler, serta formasi display yang memukau.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-100/90 border border-amber-300">
                <div className="flex items-center gap-1.5 font-black text-amber-950 mb-1">
                  <Sparkles className="w-4 h-4 text-yellow-600" />
                  <span>Versi & Tim Pengembang</span>
                </div>
                <p className="text-[11px] text-slate-700">
                  Versi 2.0.0 — Rebuild 3D Cartoon Adventure. Dipersembahkan dengan penuh cinta untuk seluruh keluarga besar MB Chondro Wonopringgo.
                </p>
              </div>

              <div className="text-center pt-1 text-[10px] font-extrabold text-amber-900 flex items-center justify-center gap-1">
                <span>Dibuat dengan</span>
                <Heart className="w-3 h-3 text-red-600 fill-red-600" />
                <span>untuk Fans MB Chondro</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

