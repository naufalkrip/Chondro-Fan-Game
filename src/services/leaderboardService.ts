import { GameResult } from '../types/game';
import { getStoredItem, setStoredItem, STORAGE_KEYS } from './storageService';
import { initialLeaderboard } from '../data/initialData';

export const leaderboardService = {
  getLeaderboard: async (): Promise<GameResult[]> => {
    const list = getStoredItem<GameResult[]>(STORAGE_KEYS.LEADERBOARD, initialLeaderboard);
    return list.sort((a, b) => b.score - a.score);
  },

  addGameResult: async (result: Omit<GameResult, 'id' | 'playedAt'>): Promise<GameResult> => {
    const list = await leaderboardService.getLeaderboard();
    const newRecord: GameResult = {
      ...result,
      id: `res_${Date.now()}`,
      playedAt: new Date().toISOString()
    };
    const updated = [newRecord, ...list].sort((a, b) => b.score - a.score);
    setStoredItem(STORAGE_KEYS.LEADERBOARD, updated);
    return newRecord;
  },

  deleteResult: async (id: string): Promise<boolean> => {
    const list = await leaderboardService.getLeaderboard();
    const filtered = list.filter(r => r.id !== id);
    setStoredItem(STORAGE_KEYS.LEADERBOARD, filtered);
    return true;
  },

  resetLeaderboard: async (): Promise<boolean> => {
    setStoredItem(STORAGE_KEYS.LEADERBOARD, []);
    return true;
  }
};
