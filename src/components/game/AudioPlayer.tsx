import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Disc } from 'lucide-react';
import { Waveform } from '../common/Waveform';
import { Button } from '../common/Button';
import { audioEngine } from '../../services/audioService';

interface AudioPlayerProps {
  audioUrl?: string;
  artist?: string;
  startTime?: number;
  duration?: number;
  onAutoPlayed?: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audioUrl,
  artist = 'MB Chondro Ensemble',
  startTime = 0,
  duration = 15
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const togglePlay = () => {
    if (!audioUrl) return;

    if (isPlaying) {
      audioEngine.stopSongAudio();
      setIsPlaying(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    } else {
      setIsPlaying(true);
      setProgress(0);

      audioEngine.playSongAudio(audioUrl, startTime, duration, () => {
        setIsPlaying(false);
        setProgress(100);
        if (intervalRef.current) clearInterval(intervalRef.current);
      });

      const startTimeStamp = Date.now();
      intervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeStamp) / 1000;
        const pct = Math.min(100, (elapsed / duration) * 100);
        setProgress(pct);
        if (pct >= 100 && intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      }, 100);
    }
  };

  useEffect(() => {
    return () => {
      audioEngine.stopSongAudio();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="w-full glass-panel-glow border-chondro-red/40 rounded-3xl p-6 space-y-5 text-center relative overflow-hidden">
      {/* Disc & Track info */}
      <div className="flex flex-col items-center justify-center space-y-2">
        <div className={`w-16 h-16 rounded-full bg-gradient-to-tr from-chondro-red to-chondro-gold p-0.5 shadow-xl shadow-chondro-red/30 ${isPlaying ? 'animate-spin' : ''}`}>
          <div className="w-full h-full rounded-full bg-chondro-dark flex items-center justify-center border border-white/20">
            <Disc size={28} className={isPlaying ? 'text-chondro-gold' : 'text-slate-400'} />
          </div>
        </div>

        <div>
          <span className="text-xs uppercase font-extrabold text-chondro-red tracking-widest block">AUDIO AUDIO STREAM</span>
          <h4 className="text-base font-extrabold text-white">{artist}</h4>
        </div>
      </div>

      {/* Waveform Equalizer Visualizer */}
      <Waveform isPlaying={isPlaying} barCount={24} />

      {/* Progress Track */}
      <div className="w-full bg-chondro-surface rounded-full h-2 overflow-hidden border border-white/10">
        <div
          className="bg-gradient-to-r from-chondro-red to-chondro-gold h-full transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex justify-center pt-1">
        <Button
          variant="gold"
          size="lg"
          icon={isPlaying ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
          onClick={togglePlay}
          className="shadow-xl"
        >
          {isPlaying ? 'PAUSE MUSIC' : '▶ PUTAR MUSIK'}
        </Button>
      </div>
    </div>
  );
};
