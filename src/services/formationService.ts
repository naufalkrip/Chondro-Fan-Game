import { Formation } from '../types/game';
import { getStoredItem, setStoredItem, STORAGE_KEYS } from './storageService';
import { initialFormations } from '../data/initialData';

export const formationService = {
  getFormations: async (): Promise<Formation[]> => {
    return getStoredItem<Formation[]>(STORAGE_KEYS.FORMATIONS, initialFormations);
  },

  getActiveFormations: async (): Promise<Formation[]> => {
    const formations = await formationService.getFormations();
    return formations.filter(f => f.active);
  },

  getFormationById: async (id: string): Promise<Formation | undefined> => {
    const formations = await formationService.getFormations();
    return formations.find(f => f.id === id);
  },

  addFormation: async (formation: Omit<Formation, 'id'>): Promise<Formation> => {
    const all = await formationService.getFormations();
    const newId = `f_${Date.now()}`;
    const newFormation: Formation = { ...formation, id: newId };
    const updated = [newFormation, ...all];
    setStoredItem(STORAGE_KEYS.FORMATIONS, updated);
    return newFormation;
  },

  updateFormation: async (id: string, updates: Partial<Formation>): Promise<Formation | null> => {
    const all = await formationService.getFormations();
    const index = all.findIndex(f => f.id === id);
    if (index === -1) return null;

    const updatedFormation = { ...all[index], ...updates };
    all[index] = updatedFormation;
    setStoredItem(STORAGE_KEYS.FORMATIONS, all);
    return updatedFormation;
  },

  deleteFormation: async (id: string): Promise<boolean> => {
    const all = await formationService.getFormations();
    const filtered = all.filter(f => f.id !== id);
    setStoredItem(STORAGE_KEYS.FORMATIONS, filtered);
    return true;
  }
};
