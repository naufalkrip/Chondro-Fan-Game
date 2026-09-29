import { Player } from '../types/game';
import { getStoredItem, setStoredItem, STORAGE_KEYS } from './storageService';
import { initialPlayers } from '../data/initialData';

export const playerService = {
  getPlayers: async (): Promise<Player[]> => {
    return getStoredItem<Player[]>(STORAGE_KEYS.PLAYERS, initialPlayers);
  },

  getActivePlayers: async (): Promise<Player[]> => {
    const players = await playerService.getPlayers();
    return players.filter(p => p.active);
  },

  addPlayer: async (player: Omit<Player, 'id'>): Promise<Player> => {
    const all = await playerService.getPlayers();
    const newId = `p_${Date.now()}`;
    const newPlayer: Player = { ...player, id: newId };
    const updated = [newPlayer, ...all];
    setStoredItem(STORAGE_KEYS.PLAYERS, updated);
    return newPlayer;
  },

  updatePlayer: async (id: string, updates: Partial<Player>): Promise<Player | null> => {
    const all = await playerService.getPlayers();
    const index = all.findIndex(p => p.id === id);
    if (index === -1) return null;

    const updatedPlayer = { ...all[index], ...updates };
    all[index] = updatedPlayer;
    setStoredItem(STORAGE_KEYS.PLAYERS, all);
    return updatedPlayer;
  },

  deletePlayer: async (id: string): Promise<boolean> => {
    const all = await playerService.getPlayers();
    const filtered = all.filter(p => p.id !== id);
    setStoredItem(STORAGE_KEYS.PLAYERS, filtered);
    return true;
  }
};
