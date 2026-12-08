import React from 'react';
import { Lock, Star, ChevronRight } from 'lucide-react';
import { CHAPTER_BUTTON_ASSETS } from '../../../utils/assets';

export interface ChapterCardProps {
  chapterNumber: 1 | 2 | 3;
  title: string;
  subtitle?: string;
  completedLevels: number;
  totalLevels: number;
  totalStarsEarned: number;
  locked: boolean;
  requiredStars?: number;
  onClick: () => void;
}

export const ChapterCard: React.FC<ChapterCardProps> = ({
  chapterNumber,
  title,
  completedLevels,
  totalLevels,
  totalStarsEarned,
  locked,
  requiredStars = 0,
  onClick,
}) => {
  // Mapping aset kontainer dan ikon
  const containerImage = {
    1: CHAPTER_BUTTON_ASSETS.containers.chapter1,
    2: CHAPTER_BUTTON_ASSETS.containers.chapter2,
    3: CHAPTER_BUTTON_ASSETS.containers.chapter3,
  }[chapterNumber];

  const iconImage = {
    1: CHAPTER_BUTTON_ASSETS.icons.chapter1,
    2: CHAPTER_BUTTON_ASSETS.icons.chapter2,
    3: CHAPTER_BUTTON_ASSETS.icons.chapter3,
  }[chapterNumber];

  // Styling tema tombol panah & efek hover
  const themeStyles = {
    1: {
      arrowBg: 'bg-gradient-to-b from-amber-400 to-yellow-500 text-amber-950 border-white',
      glow: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.5)]',
    },
    2: {
      arrowBg: 'bg-gradient-to-b from-emerald-400 to-teal-500 text-white border-white',
      glow: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]',
    },
    3: {
      arrowBg: 'bg-gradient-to-b from-purple-400 to-indigo-500 text-white border-white',
      glow: 'hover:shadow-[0_0_20px_rgba(147,51,234,0.5)]',
    },
  }[chapterNumber];

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!locked) {
      onClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={locked ? -1 : 0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (!locked && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={`Chapter ${chapterNumber}: ${title}`}
      className={`
        group relative w-full aspect-[2172/724] min-h-[105px] max-h-[125px] p-0 border-none outline-none select-none
        transition-all duration-150 flex items-center overflow-hidden
        ${
          locked
            ? 'cursor-not-allowed'
            : `cursor-pointer active:scale-[0.97] hover:brightness-105 ${themeStyles.glow}`
        }
      `}
    >
      {/* 1. Kontainer Background Image */}
      <div
        className={`
          absolute inset-0 w-full h-full pointer-events-none transition-all duration-200
          ${
            locked
              ? 'filter brightness-[0.8] contrast-95 drop-shadow-[0_4px_10px_rgba(0,0,0,0.25)]'
              : 'filter drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]'
          }
        `}
        style={{
          backgroundImage: `url(${containerImage})`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
        }}
      />

      {/* Lapisan redup halus khusus chapter terkunci pada background saja */}
      {locked && (
        <div className="absolute inset-0 bg-black/20 rounded-2xl sm:rounded-3xl pointer-events-none" />
      )}

      {/* 2. Isi Konten (Kiri, Tengah, Kanan) */}
      <div className="relative z-10 w-full h-full flex items-center px-3 sm:px-4 py-2">
        {/* BAGIAN KIRI: Ikon Ilustrasi Chapter (Besar, Jelas, Menonjol, Digeser Sedikit ke Kanan) */}
        <div className="w-[74px] h-[74px] sm:w-[86px] sm:h-[86px] md:w-[92px] md:h-[92px] shrink-0 flex items-center justify-center ml-2.5 sm:ml-3.5 mr-2 sm:mr-2.5">
          <img
            src={iconImage}
            alt={`Ikon ${title}`}
            className={`
              w-full h-full object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)] pointer-events-none transition-transform duration-200
              ${!locked ? 'group-hover:scale-105' : 'filter brightness-90'}
            `}
          />
        </div>

        {/* BAGIAN TENGAH: Judul Tepat di Tengah (Horizontal & Vertikal) & Informasi Bintang/Progres */}
        <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 py-1 px-1">
          {/* Judul Chapter: Warna PUTIH untuk semua chapter, single line, tanpa tanda '...', tepat di tengah */}
          <h3
            className="w-full text-center font-display font-black text-white text-[15px] sm:text-[17px] leading-tight uppercase tracking-wider whitespace-nowrap select-none"
            style={{
              whiteSpace: 'nowrap',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.9)',
            }}
          >
            {title}
          </h3>

          {/* Tepat di Bawah Judul: Bintang & Progres Level ATAU Kebutuhan Bintang (Seluruh Teks Warna PUTIH) */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 leading-none">
            {locked ? (
              <div className="flex items-center gap-1.5 bg-black/60 border border-white/35 px-3 py-1 rounded-full text-white text-[11px] sm:text-xs font-black shadow-xs whitespace-nowrap">
                <Lock className="w-3.5 h-3.5 text-amber-300 drop-shadow" />
                <span
                  className="text-white font-black"
                  style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
                >
                  Butuh {requiredStars} ⭐
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1 bg-black/60 border border-white/35 px-2.5 py-1 rounded-full text-white text-[11px] sm:text-xs font-black shadow-xs whitespace-nowrap">
                  <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300 drop-shadow" />
                  <span
                    className="text-white font-black"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
                  >
                    ⭐ {totalStarsEarned}
                  </span>
                </div>
                <div className="bg-black/60 border border-white/35 px-2.5 py-1 rounded-full text-white text-[11px] sm:text-xs font-black shadow-xs whitespace-nowrap">
                  <span
                    className="text-white font-black"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
                  >
                    Level {completedLevels}/{totalLevels}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* BAGIAN KANAN: Ikon Panah (Terbuka) atau Ikon Gembok (Terkunci) Tengah Vertikal */}
        <div className="shrink-0 flex items-center justify-center pl-1.5 sm:pl-2.5">
          <div
            className={`
              w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center shadow-md transition-transform
              ${
                locked
                  ? 'bg-slate-900/80 border-slate-600/80 text-amber-300 shadow-inner'
                  : `${themeStyles.arrowBg} group-hover:scale-110 active:scale-95`
              }
            `}
          >
            {locked ? (
              <Lock className="w-4 h-4 text-amber-300 drop-shadow" />
            ) : (
              <ChevronRight className="w-5 h-5 stroke-[3] drop-shadow-xs" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ChapterCard;
