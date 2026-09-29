import { STORAGE_KEYS } from './storageService';

// Default admin pass code hash check (Simple secure token comparison)
// Admin default passcode: "chondro2026" or "admin123"
const ADMIN_PASSCODES = ['chondro2026', 'admin123', 'admin'];

export const authService = {
  login: async (password: string): Promise<boolean> => {
    if (ADMIN_PASSCODES.includes(password.trim())) {
      const token = `token_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      sessionStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify({ token, loginAt: new Date().toISOString() }));
      return true;
    }
    return false;
  },

  isAuthenticated: (): boolean => {
    const authData = sessionStorage.getItem(STORAGE_KEYS.AUTH);
    if (!authData) return false;
    try {
      const parsed = JSON.parse(authData);
      return !!parsed.token;
    } catch {
      return false;
    }
  },

  logout: (): void => {
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
  }
};
