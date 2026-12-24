import { useEffect, useState } from 'react';
import { runnerService } from '../services/runnerService';

export function useRunnerStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    runnerService.init();
    const unsub = runnerService.subscribe(() => setTick((t) => t + 1));
    return unsub;
  }, []);

  return {
    characters: runnerService.getCharacters(),
    activeCharacters: runnerService.getActiveCharacters(),
    stages: runnerService.getStages(),
    backgrounds: runnerService.getBackgrounds(),
    obstacles: runnerService.getObstacles(),
    items: runnerService.getItems(),
    assets: runnerService.getGameAssets(),
    logoUrl: runnerService.getBrandingLogoUrl(),
    faviconUrl: runnerService.getFaviconUrl(),
    achievements: runnerService.getAchievements(),
    missions: runnerService.getMissions(),
    settings: runnerService.getGameSettings(),
    snapSettings: runnerService.getSnapSettings(),
    players: runnerService.getPlayers(),
    currentPlayer: runnerService.getCurrentPlayer(),
    isAuthenticated: runnerService.isPlayerAuthenticated(),
    leaderboard: runnerService.getLeaderboard(),
    snapLeaderboard: runnerService.getSnapLeaderboard(),
    gameScores: runnerService.getGameScores(),
    adminAccounts: runnerService.getAdminAccounts(),
  };
}
