import type {
  UserProfile,
  LevelInfo,
  ChapterInfo,
  LeaderboardUser,
  AchievementItem,
  DailyRewardItem,
  AppNotification,
  GameSettings,
} from '../types/adventure';
import {
  mockUser,
  mockLevels,
  mockChapters,
  mockQuestions,
  mockLeaderboard,
  mockAchievements,
  mockRewards,
  mockNotifications,
  mockSettings,
} from '../data/mock/adventureData';
import type { QuizQuestion } from '../types/adventure';

// ─── Storage Keys ──────────────────────────────────────────────────────────────
export const ADVENTURE_KEYS = {
  USER_PROFILE: 'adventure_user_profile',
  LEVELS: 'adventure_levels',
  CHAPTERS: 'adventure_chapters',
  QUESTIONS: 'adventure_questions',
  LEADERBOARD: 'adventure_leaderboard',
  ACHIEVEMENTS: 'adventure_achievements',
  DAILY_REWARDS: 'adventure_daily_rewards',
  NOTIFICATIONS: 'adventure_notifications',
  SETTINGS: 'adventure_settings',
  IS_LOGGED_IN: 'adventure_is_logged_in',
  LAST_REWARD_DATE: 'adventure_last_reward_date',
  ADMIN_AUTH: 'adventure_admin_auth',
} as const;

// ─── Init ──────────────────────────────────────────────────────────────────────
export function initAdventureStorage(): void {
  if (!localStorage.getItem(ADVENTURE_KEYS.USER_PROFILE)) {
    localStorage.setItem(ADVENTURE_KEYS.USER_PROFILE, JSON.stringify(mockUser));
  }
  if (!localStorage.getItem(ADVENTURE_KEYS.LEVELS)) {
    localStorage.setItem(ADVENTURE_KEYS.LEVELS, JSON.stringify(mockLevels));
  }
  if (!localStorage.getItem(ADVENTURE_KEYS.CHAPTERS)) {
    localStorage.setItem(ADVENTURE_KEYS.CHAPTERS, JSON.stringify(mockChapters));
  }
  if (!localStorage.getItem(ADVENTURE_KEYS.QUESTIONS)) {
    localStorage.setItem(ADVENTURE_KEYS.QUESTIONS, JSON.stringify(mockQuestions));
  }
  if (!localStorage.getItem(ADVENTURE_KEYS.LEADERBOARD)) {
    localStorage.setItem(ADVENTURE_KEYS.LEADERBOARD, JSON.stringify(mockLeaderboard));
  }
  if (!localStorage.getItem(ADVENTURE_KEYS.ACHIEVEMENTS)) {
    localStorage.setItem(ADVENTURE_KEYS.ACHIEVEMENTS, JSON.stringify(mockAchievements));
  }
  if (!localStorage.getItem(ADVENTURE_KEYS.DAILY_REWARDS)) {
    localStorage.setItem(ADVENTURE_KEYS.DAILY_REWARDS, JSON.stringify(mockRewards));
  }
  if (!localStorage.getItem(ADVENTURE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(ADVENTURE_KEYS.NOTIFICATIONS, JSON.stringify(mockNotifications));
  }
  if (!localStorage.getItem(ADVENTURE_KEYS.SETTINGS)) {
    localStorage.setItem(ADVENTURE_KEYS.SETTINGS, JSON.stringify(mockSettings));
  }
}

// ─── User Profile ──────────────────────────────────────────────────────────────
export function getUserProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.USER_PROFILE);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  localStorage.setItem(ADVENTURE_KEYS.USER_PROFILE, JSON.stringify(profile));
  localStorage.setItem(ADVENTURE_KEYS.IS_LOGGED_IN, 'true');
}

export function isLoggedIn(): boolean {
  return localStorage.getItem(ADVENTURE_KEYS.IS_LOGGED_IN) === 'true';
}

export function logout(): void {
  localStorage.removeItem(ADVENTURE_KEYS.IS_LOGGED_IN);
  localStorage.removeItem(ADVENTURE_KEYS.USER_PROFILE);
}

// ─── Levels ───────────────────────────────────────────────────────────────────
export function getLevels(): LevelInfo[] {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.LEVELS);
    return raw ? (JSON.parse(raw) as LevelInfo[]) : mockLevels;
  } catch {
    return mockLevels;
  }
}

export function saveLevel(updated: LevelInfo): void {
  const levels = getLevels();
  const idx = levels.findIndex(l => l.id === updated.id);
  if (idx !== -1) {
    levels[idx] = updated;
    localStorage.setItem(ADVENTURE_KEYS.LEVELS, JSON.stringify(levels));
  }
}

// ─── Chapters ─────────────────────────────────────────────────────────────────
export function getChapters(): ChapterInfo[] {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.CHAPTERS);
    return raw ? (JSON.parse(raw) as ChapterInfo[]) : mockChapters;
  } catch {
    return mockChapters;
  }
}

export function saveChapter(updated: ChapterInfo): void {
  const chapters = getChapters();
  const idx = chapters.findIndex(c => c.id === updated.id);
  if (idx !== -1) {
    chapters[idx] = updated;
    localStorage.setItem(ADVENTURE_KEYS.CHAPTERS, JSON.stringify(chapters));
  }
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────
export function getLeaderboard(): LeaderboardUser[] {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.LEADERBOARD);
    return raw ? (JSON.parse(raw) as LeaderboardUser[]) : mockLeaderboard;
  } catch {
    return mockLeaderboard;
  }
}

// ─── Achievements ─────────────────────────────────────────────────────────────
export function getAchievements(): AchievementItem[] {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.ACHIEVEMENTS);
    return raw ? (JSON.parse(raw) as AchievementItem[]) : mockAchievements;
  } catch {
    return mockAchievements;
  }
}

export function unlockAchievement(id: string): void {
  const items = getAchievements();
  const idx = items.findIndex(a => a.id === id);
  if (idx !== -1) {
    items[idx].unlocked = true;
    items[idx].progress = items[idx].maxProgress;
    items[idx].unlockedAt = new Date().toISOString().split('T')[0];
    localStorage.setItem(ADVENTURE_KEYS.ACHIEVEMENTS, JSON.stringify(items));
  }
}

// ─── Daily Rewards ────────────────────────────────────────────────────────────
export function getDailyRewards(): DailyRewardItem[] {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.DAILY_REWARDS);
    return raw ? (JSON.parse(raw) as DailyRewardItem[]) : mockRewards;
  } catch {
    return mockRewards;
  }
}

export function claimDailyReward(day: number): DailyRewardItem | null {
  const rewards = getDailyRewards();
  const idx = rewards.findIndex(r => r.day === day);
  if (idx !== -1 && rewards[idx].isToday && !rewards[idx].claimed) {
    rewards[idx].claimed = true;
    localStorage.setItem(ADVENTURE_KEYS.DAILY_REWARDS, JSON.stringify(rewards));
    localStorage.setItem(ADVENTURE_KEYS.LAST_REWARD_DATE, new Date().toDateString());
    return rewards[idx];
  }
  return null;
}

// ─── Notifications ────────────────────────────────────────────────────────────
export function getNotifications(): AppNotification[] {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.NOTIFICATIONS);
    return raw ? (JSON.parse(raw) as AppNotification[]) : mockNotifications;
  } catch {
    return mockNotifications;
  }
}

export function markNotificationRead(id: string): void {
  const items = getNotifications();
  const idx = items.findIndex(n => n.id === id);
  if (idx !== -1) {
    items[idx].isRead = true;
    localStorage.setItem(ADVENTURE_KEYS.NOTIFICATIONS, JSON.stringify(items));
  }
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export function getSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.SETTINGS);
    return raw ? (JSON.parse(raw) as GameSettings) : mockSettings;
  } catch {
    return mockSettings;
  }
}

export function saveSettings(settings: GameSettings): void {
  localStorage.setItem(ADVENTURE_KEYS.SETTINGS, JSON.stringify(settings));
}

// ─── Demo Login ───────────────────────────────────────────────────────────────
export function loginWithDemo(email: string, password: string): UserProfile | null {
  if (email === 'demo@chondro.id' && password === 'chondro123') {
    saveUserProfile(mockUser);
    return mockUser;
  }
  return null;
}

export function registerUser(displayName: string, email: string): UserProfile {
  const newUser: UserProfile = {
    ...mockUser,
    id: `user_${Date.now()}`,
    username: displayName.toLowerCase().replace(/\s+/g, '_'),
    email,
    displayName,
    avatar: `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(displayName)}`,
    level: 1,
    xp: 0,
    maxXp: 100,
    stars: 0,
    coins: 0,
    lives: 5,
    chaptersCompleted: 0,
    trophies: 0,
    role: 'player',
  };
  saveUserProfile(newUser);
  return newUser;
}

// ─── Questions ────────────────────────────────────────────────────────────────
export function getQuestions(): QuizQuestion[] {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.QUESTIONS);
    return raw ? (JSON.parse(raw) as QuizQuestion[]) : mockQuestions;
  } catch {
    return mockQuestions;
  }
}

export function saveQuestions(questions: QuizQuestion[]): void {
  localStorage.setItem(ADVENTURE_KEYS.QUESTIONS, JSON.stringify(questions));
}

export function getQuestionsForLevel(levelId: string): QuizQuestion[] {
  const levels = getLevels();
  const lvl = levels.find(l => l.id === levelId);
  const all = getQuestions();
  if (lvl) {
    const matched = all.filter(q => q.type === lvl.type);
    if (matched.length > 0) {
      return [...matched].sort(() => Math.random() - 0.5).slice(0, 5);
    }
  }
  return [...all].sort(() => Math.random() - 0.5).slice(0, 5);
}

export function completeLevel(levelId: string, starsEarned: number, score: number): void {
  const levels = getLevels();
  const idx = levels.findIndex(l => l.id === levelId);
  if (idx !== -1) {
    const curr = levels[idx];
    curr.status = 'completed';
    if (starsEarned > curr.stars) {
      curr.stars = starsEarned;
    }
    if (score > curr.highScore) {
      curr.highScore = score;
    }

    if (idx + 1 < levels.length && levels[idx + 1].status === 'locked') {
      levels[idx + 1].status = 'unlocked';
    }
    localStorage.setItem(ADVENTURE_KEYS.LEVELS, JSON.stringify(levels));

    const user = getUserProfile() || mockUser;
    const allStars = levels.reduce((acc, l) => acc + l.stars, 0);
    user.stars = allStars;
    user.coins += 50 * starsEarned;
    user.xp += 30 * starsEarned;
    if (user.xp >= user.maxXp) {
      user.level += 1;
      user.xp -= user.maxXp;
      user.maxXp = Math.floor(user.maxXp * 1.3);
    }
    saveUserProfile(user);

    const chapters = getChapters();
    chapters.forEach(ch => {
      const chLevels = levels.filter(l => l.chapterId === ch.id);
      ch.completedLevels = chLevels.filter(l => l.status === 'completed').length;
      ch.totalStarsEarned = chLevels.reduce((acc, l) => acc + l.stars, 0);
      if (ch.requiredStars > 0 && user.stars >= ch.requiredStars) {
        ch.locked = false;
      }
    });
    localStorage.setItem(ADVENTURE_KEYS.CHAPTERS, JSON.stringify(chapters));
  }
}

// ─── Admin Auth ───────────────────────────────────────────────────────────────
export function adminLogin(password: string): boolean {
  if (['chondro2026', 'admin123', 'admin'].includes(password.trim())) {
    localStorage.setItem(ADVENTURE_KEYS.ADMIN_AUTH, JSON.stringify({ token: `token_${Date.now()}`, at: new Date().toISOString() }));
    return true;
  }
  return false;
}

export function isAdminLoggedIn(): boolean {
  try {
    const raw = localStorage.getItem(ADVENTURE_KEYS.ADMIN_AUTH);
    return !!raw && !!JSON.parse(raw).token;
  } catch {
    return false;
  }
}

export function adminLogout(): void {
  localStorage.removeItem(ADVENTURE_KEYS.ADMIN_AUTH);
}

export const adventureService = {
  init: initAdventureStorage,
  getUserProfile,
  saveUserProfile,
  isLoggedIn,
  logout,
  loginWithDemo,
  registerUser,
  getLevels,
  saveLevel,
  getChapters,
  saveChapter,
  getQuestions,
  getQuestionsForLevel,
  saveQuestions,
  completeLevel,
  getLeaderboard,
  getAchievements,
  unlockAchievement,
  getDailyRewards,
  claimDailyReward,
  getNotifications,
  markNotificationRead,
  getSettings,
  saveSettings,
  adminLogin,
  isAdminLoggedIn,
  adminLogout,
};

