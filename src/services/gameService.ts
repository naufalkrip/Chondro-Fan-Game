import { AdminSettings } from '../types/game';
import { getStoredItem, setStoredItem, STORAGE_KEYS } from './storageService';
import { initialSettings } from '../data/initialData';

export const gameService = {
  getSettings: async (): Promise<AdminSettings> => {
    return getStoredItem<AdminSettings>(STORAGE_KEYS.SETTINGS, initialSettings);
  },

  updateSettings: async (updates: Partial<AdminSettings>): Promise<AdminSettings> => {
    const current = await gameService.getSettings();
    const updated = { ...current, ...updates };
    setStoredItem(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  }
};
