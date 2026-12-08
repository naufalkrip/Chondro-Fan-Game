import React from 'react';
import type { QuizQuestion } from '../../types/adventure';

interface FormationViewerProps {
  formationData?: QuizQuestion['formationData'];
}

export const FormationViewer: React.FC<FormationViewerProps> = ({ formationData }) => {
  const rows = formationData?.rowCount || 5;
  const cols = formationData?.colCount || 5;
  const dots = formationData?.dots || [
    { row: 0, col: 2 },
    { row: 1, col: 1 },
    { row: 1, col: 3 },
    { row: 2, col: 0 },
    { row: 2, col: 4 },
  ];

  return (
    <div className="w-full h-32 md:h-36 bg-gradient-to-b from-stone-800 to-stone-900 rounded-xl border-2 border-amber-400 p-2 relative flex flex-col items-center justify-center shadow-inner overflow-hidden">
      {/* Field Grid lines */}
      <div className="absolute inset-0 grid grid-cols-5 grid-rows-5 opacity-20 pointer-events-none">
        {Array.from({ length: 25 }).map((_, i) => (
          <div key={i} className="border border-white/20" />
        ))}
      </div>

      {/* Marching field yard lines */}
      <div className="absolute inset-x-0 top-1/2 h-0.5 bg-yellow-400/30 -translate-y-1/2" />
      <div className="absolute inset-y-0 left-1/2 w-0.5 bg-yellow-400/30 -translate-x-1/2" />

      {/* Grid of Dots */}
      <div
        className="grid gap-1.5 z-10"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((_, c) => {
            const hasDot = dots.some(d => d.row === r && d.col === c);
            return (
              <div
                key={`${r}-${c}`}
                className="w-5 h-5 flex items-center justify-center"
              >
                {hasDot ? (
                  <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 border border-white shadow-[0_0_8px_rgba(253,224,71,0.8)] animate-pulse" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Marching front label */}
      <div className="absolute bottom-1 right-2 text-[9px] font-black uppercase tracking-wider text-amber-300/80">
        FRONT ENSEMBLE ▲
      </div>
    </div>
  );
};

