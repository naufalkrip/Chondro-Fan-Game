export type QuizType = 'member' | 'song' | 'formation';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatar: string;
  level: number;
  xp: number;
  maxXp: number;
  stars: number;
  coins: number;
  lives: number;
  maxLives: number;
  chaptersCompleted: number;
  trophies: number;
  role: 'player' | 'admin';
}

export interface ChapterInfo {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  description: string;
  mapImage: string;
  locked: boolean;
  requiredStars: number;
  totalLevels: number;
  completedLevels: number;
  totalStarsEarned: number;
}

export interface LevelInfo {
  id: string;
  chapterId: string;
  levelNumber: number; // 1 to 10
  title: string;
  type: QuizType;
  status: 'locked' | 'unlocked' | 'completed';
  stars: number; // 0 to 3
  highScore: number;
  description: string;
  previewImage?: string;
  // Visual coordinate % on map (x: 0-100, y: 0-100)
  mapCoord: { x: number; y: number };
}

export interface QuizQuestion {
  id: string;
  type: QuizType;
  levelId: string;
  prompt: string;
  subtitle?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  clue?: string;
  points: number;
  xp: number;
  // Specific media
  image?: string;
  audioUrl?: string;
  silhouette?: boolean;
  formationData?: {
    name: string;
    shape: 'V' | 'Box' | 'Line' | 'Circle' | 'Diamond';
    rowCount: number;
    colCount: number;
    dots: { row: number; col: number; label?: string }[];
  };
}

export interface DailyRewardItem {
  day: number;
  label: string;
  rewardType: 'coins' | 'lives' | 'stars' | 'hint';
  amount: number;
  claimed: boolean;
  isToday: boolean;
  isLocked: boolean;
}

export interface LeaderboardUser {
  rank: number;
  id: string;
  name: string;
  avatar: string;
  division?: string;
  score: number;
  stars: number;
  chapter: number;
  badge?: 'gold' | 'silver' | 'bronze' | 'normal';
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  iconType: 'trophy' | 'book' | 'mountain' | 'star';
  progress: number;
  maxProgress: number;
  rewardCoins: number;
  rewardXp: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  isRead: boolean;
  type: 'announcement' | 'reward' | 'achievement' | 'tip';
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
  vibration: boolean;
  autoAdvance: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
}

