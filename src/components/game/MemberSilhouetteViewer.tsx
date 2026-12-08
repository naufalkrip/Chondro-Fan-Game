import React from 'react';
import { User, HelpCircle } from 'lucide-react';

interface MemberSilhouetteViewerProps {
  subtitle?: string;
}

export const MemberSilhouetteViewer: React.FC<MemberSilhouetteViewerProps> = ({ subtitle }) => {
  return (
    <div className="w-full h-32 md:h-36 bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 rounded-xl border-2 border-amber-200 p-2 relative flex flex-col items-center justify-center shadow-lg overflow-hidden">
      {/* Sunburst background rays */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-yellow-100 via-transparent to-transparent pointer-events-none" />

      {/* Silhouette character frame */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-16 h-16 md:w-18 md:h-18 rounded-full bg-stone-900 border-2 border-stone-800 flex items-center justify-center text-amber-300 shadow-2xl relative">
          <User className="w-10 h-10 text-stone-700" />
          <HelpCircle className="w-8 h-8 text-yellow-300 absolute -top-1 -right-1 drop-shadow" />
        </div>

        {subtitle && (
          <span className="mt-2 px-3 py-0.5 bg-amber-950/80 text-yellow-200 text-[10px] font-black rounded-full border border-amber-300/40 shadow">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

