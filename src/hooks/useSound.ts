import { audioEngine } from '../services/audioService';

export const useSound = () => {
  return {
    playClick: () => audioEngine.playClick(),
    playCorrect: () => audioEngine.playCorrect(),
    playWrong: () => audioEngine.playWrong(),
    playTick: () => audioEngine.playTick(),
    playTimeWarning: () => audioEngine.playTimeWarning(),
    playCombo: (combo: number) => audioEngine.playCombo(combo),
    playGameComplete: () => audioEngine.playGameComplete(),
    playSongAudio: (url: string, start?: number, duration?: number, onEnded?: () => void) => 
      audioEngine.playSongAudio(url, start, duration, onEnded),
    stopSongAudio: () => audioEngine.stopSongAudio(),
    setSoundEnabled: (enabled: boolean) => audioEngine.setSoundEnabled(enabled),
    isSoundEnabled: () => audioEngine.isSoundEnabled(),
  };
};
