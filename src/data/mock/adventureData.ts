import type {
  UserProfile, ChapterInfo, LevelInfo, QuizQuestion, QuizType,
  LeaderboardUser, AchievementItem, DailyRewardItem, AppNotification, GameSettings
} from '../../types/adventure';

// ─── USER ───────────────────────────────────────────────
export const mockUser: UserProfile = {
  id: 'u1',
  username: 'pemain_chondro',
  email: 'demo@chondro.id',
  displayName: 'Pemain Chondro',
  avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=chondro',
  level: 5,
  xp: 320,
  maxXp: 500,
  stars: 12,
  coins: 850,
  lives: 5,
  maxLives: 5,
  chaptersCompleted: 0,
  trophies: 3,
  role: 'player',
};

// ─── CHAPTERS ───────────────────────────────────────────
export const mockChapters: ChapterInfo[] = [
  {
    id: 'ch1', chapterNumber: 1, title: 'Chapter 1',
    subtitle: 'Dunia MB Chondro',
    description: 'Kenali dunia marching band MB Chondro Wonopringgo!',
    mapImage: '/assets/screen-mockups/screen_07_map_chapter_01.png',
    locked: false, requiredStars: 0, totalLevels: 10, completedLevels: 3, totalStarsEarned: 7,
  },
  {
    id: 'ch2', chapterNumber: 2, title: 'Chapter 2',
    subtitle: 'Petualangan di Hutan',
    description: 'Jelajahi hutan pengetahuan dengan tantangan lebih sulit!',
    mapImage: '/assets/screen-mockups/screen_08_map_chapter_02.png',
    locked: true, requiredStars: 15, totalLevels: 10, completedLevels: 0, totalStarsEarned: 0,
  },
  {
    id: 'ch3', chapterNumber: 3, title: 'Chapter 3',
    subtitle: 'Misi Panggung Pertunjukan',
    description: 'Panggung pertunjukan akbar menanti!',
    mapImage: '/assets/screen-mockups/screen_09_map_chapter_03.png',
    locked: true, requiredStars: 25, totalLevels: 10, completedLevels: 0, totalStarsEarned: 0,
  },
];

// ─── LEVEL COORDINATES ──────────────────────────────────
const ch1Coords = [
  { x: 22, y: 85 }, { x: 50, y: 78 }, { x: 25, y: 70 }, { x: 55, y: 62 }, { x: 30, y: 55 },
  { x: 58, y: 48 }, { x: 28, y: 42 }, { x: 55, y: 35 }, { x: 60, y: 27 }, { x: 35, y: 20 },
];
const ch2Coords = [
  { x: 22, y: 87 }, { x: 50, y: 80 }, { x: 28, y: 73 }, { x: 56, y: 66 }, { x: 30, y: 59 },
  { x: 55, y: 52 }, { x: 25, y: 45 }, { x: 52, y: 38 }, { x: 65, y: 30 }, { x: 45, y: 22 },
];
const ch3Coords = [
  { x: 25, y: 88 }, { x: 52, y: 82 }, { x: 28, y: 74 }, { x: 56, y: 66 }, { x: 32, y: 59 },
  { x: 58, y: 52 }, { x: 28, y: 46 }, { x: 55, y: 40 }, { x: 62, y: 32 }, { x: 42, y: 24 },
];

const quizTypeCycle: QuizType[] = ['member', 'song', 'formation'];

function buildLevels(chapterId: string, chapterNum: number, coords: { x: number; y: number }[]): LevelInfo[] {
  return coords.map((c, i) => {
    const globalNum = (chapterNum - 1) * 10 + i + 1;
    const localNum = i + 1;
    let status: LevelInfo['status'] = 'locked';
    let stars = 0;
    let highScore = 0;
    if (chapterNum === 1) {
      if (localNum <= 3) { status = 'completed'; stars = localNum <= 2 ? 3 : 2; highScore = stars * 300; }
      else if (localNum === 4) { status = 'unlocked'; }
    }
    return {
      id: `lv${globalNum}`, chapterId, levelNumber: localNum,
      title: `Level ${chapterNum}-${localNum}`,
      type: quizTypeCycle[i % 3], status, stars, highScore,
      description: `Tantangan level ${localNum} chapter ${chapterNum}.`,
      mapCoord: c,
    };
  });
}

export const mockLevels: LevelInfo[] = [
  ...buildLevels('ch1', 1, ch1Coords),
  ...buildLevels('ch2', 2, ch2Coords),
  ...buildLevels('ch3', 3, ch3Coords),
];

// ─── QUESTIONS ──────────────────────────────────────────
const memberNames = ['Adit Prasetyo', 'Bagus Setiawan', 'Fajar Nugroho', 'Rizky Ramadhan', 'Dimas Saputra', 'Siti Nurhaliza', 'Anisa Putri', 'Budi Santoso', 'Citra Dewi', 'Eka Pratama'];
const divisions = ['Brass', 'Percussion', 'Color Guard', 'Pit Instrument', 'Field Commander'];
const sections = ['Trumpet', 'Snare', 'Tuba', 'Flag', 'Conductor', 'Mellophone', 'Bass Drum', 'Cymbal', 'Marimba', 'Rifle'];
const songs = ['Mars Chondro', 'Gema Nusantara', 'Anthem Kemenangan', 'Cadence Energi', 'Battle Percussion', 'Melodi Pagi', 'Seruan Juara', 'Harmoni Indah', 'Irama Langkah', 'Fanfare Emas'];
const formationNames = ['Formasi V', 'Formasi Kotak', 'Formasi Garis', 'Formasi Lingkaran', 'Formasi Berlian', 'Formasi Bintang', 'Formasi Panah', 'Formasi Spiral', 'Formasi Piramida', 'Formasi Kipas'];
const fShapes: Array<'V' | 'Box' | 'Line' | 'Circle' | 'Diamond'> = ['V', 'Box', 'Line', 'Circle', 'Diamond'];

function shuffle<T>(a: T[]): T[] { return [...a].sort(() => Math.random() - 0.5); }
function pick3<T>(arr: T[], exclude: T): T[] { return shuffle(arr.filter(x => x !== exclude)).slice(0, 3); }

function buildDots(s: string) {
  switch (s) {
    case 'V': return [{ row: 0, col: 2 }, { row: 1, col: 1 }, { row: 1, col: 3 }, { row: 2, col: 0 }, { row: 2, col: 4 }];
    case 'Box': return [{ row: 0, col: 0 }, { row: 0, col: 4 }, { row: 2, col: 0 }, { row: 2, col: 4 }, { row: 1, col: 0 }, { row: 1, col: 4 }];
    case 'Line': return [{ row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 }, { row: 2, col: 3 }, { row: 2, col: 4 }];
    case 'Circle': return [{ row: 0, col: 2 }, { row: 1, col: 0 }, { row: 1, col: 4 }, { row: 3, col: 0 }, { row: 3, col: 4 }, { row: 4, col: 2 }];
    default: return [{ row: 0, col: 2 }, { row: 1, col: 1 }, { row: 1, col: 3 }, { row: 2, col: 0 }, { row: 2, col: 4 }, { row: 3, col: 1 }, { row: 3, col: 3 }, { row: 4, col: 2 }];
  }
}

export const mockQuestions: QuizQuestion[] = [
  ...Array.from({ length: 10 }, (_, i) => {
    const c = memberNames[i]; return {
      id: `qm${i + 1}`, type: 'member' as const, levelId: `lv${(i % 10) + 1}`,
      prompt: 'Siapakah anggota MB Chondro berikut ini?',
      subtitle: `Divisi: ${divisions[i % 5]} — Seksi: ${sections[i % 10]}`,
      options: shuffle([c, ...pick3(memberNames, c)]), correctAnswer: c,
      explanation: `${c} adalah anggota divisi ${divisions[i % 5]}.`,
      points: 100, xp: 20, silhouette: true,
    };
  }),
  ...Array.from({ length: 10 }, (_, i) => {
    const c = songs[i]; return {
      id: `qs${i + 1}`, type: 'song' as const, levelId: `lv${(i % 10) + 1}`,
      prompt: 'Tebak judul lagu MB Chondro berikut!',
      subtitle: 'Dengarkan potongan lagu, lalu pilih judul yang tepat.',
      options: shuffle([c, ...pick3(songs, c)]), correctAnswer: c,
      explanation: `Lagu ini berjudul "${c}".`, points: 100, xp: 25,
    };
  }),
  ...Array.from({ length: 10 }, (_, i) => {
    const c = formationNames[i]; const sh = fShapes[i % 5]; return {
      id: `qf${i + 1}`, type: 'formation' as const, levelId: `lv${(i % 10) + 1}`,
      prompt: 'Tebak nama formasi barisan berikut!',
      subtitle: 'Perhatikan pola formasi di bawah ini.',
      options: shuffle([c, ...pick3(formationNames, c)]), correctAnswer: c,
      explanation: `Formasi ini disebut "${c}".`, points: 100, xp: 25,
      formationData: { name: c, shape: sh, rowCount: 5, colCount: 5, dots: buildDots(sh) },
    };
  }),
];

// ─── LEADERBOARD ────────────────────────────────────────
export const mockLeaderboard: LeaderboardUser[] = [
  { rank: 1, id: 'lb1', name: 'Adit Prasetyo', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=adit', score: 4800, stars: 28, chapter: 3, badge: 'gold' },
  { rank: 2, id: 'lb2', name: 'Siti Nurhaliza', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=siti', score: 4200, stars: 25, chapter: 3, badge: 'silver' },
  { rank: 3, id: 'lb3', name: 'Bagus Setiawan', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=bagus', score: 3900, stars: 22, chapter: 2, badge: 'bronze' },
  { rank: 4, id: 'lb4', name: 'Fajar Nugroho', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=fajar', score: 3500, stars: 20, chapter: 2 },
  { rank: 5, id: 'lb5', name: 'Rizky Ramadhan', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=rizky', score: 3100, stars: 18, chapter: 2 },
  { rank: 6, id: 'lb6', name: 'Dimas Saputra', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=dimas', score: 2800, stars: 15, chapter: 1 },
  { rank: 7, id: 'lb7', name: 'Anisa Putri', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=anisa', score: 2400, stars: 12, chapter: 1 },
  { rank: 8, id: 'lb8', name: 'Budi Santoso', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=budi', score: 2000, stars: 10, chapter: 1 },
  { rank: 9, id: 'lb9', name: 'Citra Dewi', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=citra', score: 1600, stars: 8, chapter: 1 },
  { rank: 10, id: 'lb10', name: 'Eka Pratama', avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=eka', score: 1200, stars: 5, chapter: 1 },
];

// ─── ACHIEVEMENTS ───────────────────────────────────────
export const mockAchievements: AchievementItem[] = [
  { id: 'ach1', title: 'Langkah Pertama', description: 'Selesaikan level pertama', iconType: 'trophy', progress: 1, maxProgress: 1, rewardCoins: 50, rewardXp: 30, unlocked: true, unlockedAt: '2026-11-01' },
  { id: 'ach2', title: 'Pengumpul Bintang', description: 'Kumpulkan 10 bintang', iconType: 'star', progress: 7, maxProgress: 10, rewardCoins: 100, rewardXp: 50, unlocked: false },
  { id: 'ach3', title: 'Petualang Sejati', description: 'Selesaikan Chapter 1', iconType: 'mountain', progress: 3, maxProgress: 10, rewardCoins: 200, rewardXp: 100, unlocked: false },
  { id: 'ach4', title: 'Ensiklopedia Chondro', description: 'Jawab 50 soal dengan benar', iconType: 'book', progress: 18, maxProgress: 50, rewardCoins: 300, rewardXp: 150, unlocked: false },
  { id: 'ach5', title: 'Bintang Sempurna', description: 'Dapatkan 3 bintang di 5 level', iconType: 'star', progress: 2, maxProgress: 5, rewardCoins: 150, rewardXp: 80, unlocked: false },
  { id: 'ach6', title: 'Sang Juara', description: 'Masuk 3 besar leaderboard', iconType: 'trophy', progress: 0, maxProgress: 1, rewardCoins: 500, rewardXp: 250, unlocked: false },
];

// ─── DAILY REWARDS ──────────────────────────────────────
export const mockRewards: DailyRewardItem[] = [
  { day: 1, label: 'Hari 1', rewardType: 'coins', amount: 50, claimed: true, isToday: false, isLocked: false },
  { day: 2, label: 'Hari 2', rewardType: 'lives', amount: 1, claimed: true, isToday: false, isLocked: false },
  { day: 3, label: 'Hari 3', rewardType: 'coins', amount: 100, claimed: false, isToday: true, isLocked: false },
  { day: 4, label: 'Hari 4', rewardType: 'stars', amount: 1, claimed: false, isToday: false, isLocked: true },
  { day: 5, label: 'Hari 5', rewardType: 'coins', amount: 150, claimed: false, isToday: false, isLocked: true },
  { day: 6, label: 'Hari 6', rewardType: 'hint', amount: 2, claimed: false, isToday: false, isLocked: true },
  { day: 7, label: 'Hari 7', rewardType: 'coins', amount: 300, claimed: false, isToday: false, isLocked: true },
];

// ─── NOTIFICATIONS ──────────────────────────────────────
export const mockNotifications: AppNotification[] = [
  { id: 'n1', title: 'Selamat Datang!', message: 'Selamat datang di Chondro Adventure!', timeAgo: '2 jam lalu', isRead: true, type: 'announcement' },
  { id: 'n2', title: 'Daily Reward Tersedia', message: 'Hadiah harian Hari 3 bisa diklaim!', timeAgo: '1 jam lalu', isRead: false, type: 'reward' },
  { id: 'n3', title: 'Pencapaian Baru!', message: 'Kamu mendapat "Langkah Pertama"!', timeAgo: '5 jam lalu', isRead: false, type: 'achievement' },
  { id: 'n4', title: 'Tips Bermain', message: 'Jawab cepat untuk bonus poin ekstra!', timeAgo: '1 hari lalu', isRead: true, type: 'tip' },
];

// ─── SETTINGS ───────────────────────────────────────────
export const mockSettings: GameSettings = {
  soundEnabled: true, musicEnabled: true, soundVolume: 80, musicVolume: 60,
  vibration: true, autoAdvance: false, difficulty: 'medium',
};
