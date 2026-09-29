import { Question, Player, Formation, GameResult, AdminSettings } from '../types/game';
import { initialQuestions, initialPlayers, initialFormations, initialLeaderboard, initialSettings } from '../data/initialData';

const STORAGE_KEYS = {
  QUESTIONS: 'chondro_game_questions',
  PLAYERS: 'chondro_game_players',
  FORMATIONS: 'chondro_game_formations',
  LEADERBOARD: 'chondro_game_leaderboard',
  SETTINGS: 'chondro_game_settings',
  AUTH: 'chondro_game_admin_auth'
};

// Seed initial data if local storage is empty
export const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.QUESTIONS)) {
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(initialQuestions));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PLAYERS)) {
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(initialPlayers));
  }
  if (!localStorage.getItem(STORAGE_KEYS.FORMATIONS)) {
    localStorage.setItem(STORAGE_KEYS.FORMATIONS, JSON.stringify(initialFormations));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LEADERBOARD)) {
    localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(initialLeaderboard));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(initialSettings));
  }
};

export const resetStorageToDefaults = () => {
  localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(initialQuestions));
  localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(initialPlayers));
  localStorage.setItem(STORAGE_KEYS.FORMATIONS, JSON.stringify(initialFormations));
  localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(initialLeaderboard));
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(initialSettings));
};

export const getStoredItem = <T>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return fallback;
  }
};

export const setStoredItem = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to storage:`, e);
  }
};

export { STORAGE_KEYS };
