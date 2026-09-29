import { Question, GameMode } from '../types/game';
import { getStoredItem, setStoredItem, STORAGE_KEYS } from './storageService';
import { initialQuestions } from '../data/initialData';

export const questionService = {
  getQuestions: async (): Promise<Question[]> => {
    return getStoredItem<Question[]>(STORAGE_KEYS.QUESTIONS, initialQuestions);
  },

  getQuestionsByMode: async (mode: GameMode): Promise<Question[]> => {
    const all = await questionService.getQuestions();
    const active = all.filter(q => q.active);
    if (mode === 'all') return active;
    return active.filter(q => q.type === mode);
  },

  addQuestion: async (question: Omit<Question, 'id'>): Promise<Question> => {
    const all = await questionService.getQuestions();
    const newId = `q_${Date.now()}`;
    const newQuestion: Question = { ...question, id: newId };
    const updated = [newQuestion, ...all];
    setStoredItem(STORAGE_KEYS.QUESTIONS, updated);
    return newQuestion;
  },

  updateQuestion: async (id: string, updates: Partial<Question>): Promise<Question | null> => {
    const all = await questionService.getQuestions();
    const index = all.findIndex(q => q.id === id);
    if (index === -1) return null;

    const updatedQuestion = { ...all[index], ...updates };
    all[index] = updatedQuestion;
    setStoredItem(STORAGE_KEYS.QUESTIONS, all);
    return updatedQuestion;
  },

  deleteQuestion: async (id: string): Promise<boolean> => {
    const all = await questionService.getQuestions();
    const filtered = all.filter(q => q.id !== id);
    setStoredItem(STORAGE_KEYS.QUESTIONS, filtered);
    return true;
  }
};
