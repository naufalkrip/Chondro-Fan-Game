import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

interface AudioWaveViewerProps {
  isPlaying?: boolean;
}

export const AudioWaveViewer: React.FC<AudioWaveViewerProps> = ({ isPlaying = true }) => {
  const [active, setActive] = useState(isPlaying);

  useEffect(() => {
    setActive(isPlaying);
  }, [isPlaying]);

  return (
    <div className="w-full h-24 md:h-28 bg-gradient-to-r from-red-950 via-red-900 to-red-950 rounded-xl border-2 border-amber-400 p-3 relative flex items-center justify-between shadow-inner overflow-hidden">
      {/* Musical notes ornament left & right */}
      <div className="flex flex-col items-center text-amber-300">
        <Music className="w-6 h-6 animate-bounce" />
      </div>

      {/* Animated Waveform bars */}
      <div className="flex items-center justify-center gap-1.5 h-14 flex-1 px-4">
        {[20, 45, 75, 30, 90, 60, 100, 80, 50, 95, 40, 70, 30].map((h, i) => (
          <div
            key={i}
            className="w-1.5 md:w-2 bg-gradient-to-t from-yellow-400 via-amber-300 to-white rounded-full transition-all duration-300 shadow-[0_0_6px_rgba(253,224,71,0.6)]"
            style={{
              height: active ? `${Math.max(15, (h * ((i % 3) + 1)) % 100)}%` : '15%',
              animation: active ? `pulse ${(i % 4) * 0.2 + 0.4}s ease-in-out infinite alternate` : 'none',
            }}
          />
        ))}
      </div>

      {/* Sound toggle button */}
      <button
        onClick={() => setActive(!active)}
        className="w-8 h-8 rounded-full bg-amber-950/80 border border-amber-400 flex items-center justify-center text-amber-300 shadow hover:scale-105 active:scale-95 transition-transform"
      >
        {active ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-300" />}
      </button>
    </div>
  );
};

