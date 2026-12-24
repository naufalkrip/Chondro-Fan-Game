// ============================================================================
// CHONDRO ADVENTURE — Core Domain Types (2D Cartoon Endless Runner + Admin CMS)
// ============================================================================

export type UserRole = 'player' | 'admin';

export type AnimationKey = 'idle' | 'run' | 'jump' | 'slide' | 'hurt' | 'death';

export const REQUIRED_ANIMATIONS: AnimationKey[] = ['idle', 'run', 'jump', 'slide'];
export const OPTIONAL_ANIMATIONS: AnimationKey[] = ['hurt', 'death'];
export const ALL_ANIMATIONS: AnimationKey[] = ['idle', 'run', 'jump', 'slide', 'hurt', 'death'];

export type StageTheme = 'hutan' | 'pedesaan' | 'pegunungan' | 'kota' | 'fantasi';
export type DifficultyLevel = 'easy' | 'normal' | 'hard' | 'expert';
export type ObstacleType = 'batu' | 'kayu' | 'lubang' | 'kotak' | 'musuh' | 'terbang' | 'rendah';
export type ItemKey = 'coin' | 'magnet' | 'shield' | 'double_coin' | 'speed_boost';

export interface SpriteAnimationConfig {
  id: string;
  characterId: string;
  animationKey: AnimationKey;
  isRequired: boolean;
  filePath: string;
  fileUrl: string;
  imageWidth: number;
  imageHeight: number;
  frameWidth: number;
  frameHeight: number;
  totalFrames: number;
  rows: number;
  columns: number;
  startFrame: number;
  endFrame: number;
  fps: number;
  loop: boolean;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface RunnerCharacter {
  id: string;
  slug: string;
  name: string;
  description: string;
  previewImagePath?: string;
  previewImageUrl: string;
  speedBonus: number;
  jumpBonus: number;
  coinMultiplier: number;
  magnetDurationBonus: number;
  skillName: string;
  skillDescription: string;
  price: number;
  unlockRequirement: 'free' | 'coins' | 'distance' | 'achievement';
  unlockValue: number;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
  animations: Partial<Record<AnimationKey, SpriteAnimationConfig>>;
  createdAt: string;
  updatedAt: string;
}

export interface BackgroundLayer {
  id: string;
  stageId: string;
  name: string;
  layerOrder: number;
  filePath: string;
  fileUrl: string;
  parallaxSpeed: number;
  scale: number;
  posY: number;
  isActive: boolean;
}

export interface StageConfig {
  id: string;
  slug: string;
  name: string;
  theme: StageTheme;
  description: string;
  difficulty: DifficultyLevel;
  bgmAssetId?: string;
  unlockDistance: number;
  rewardCoins: number;
  rewardXp: number;
  isActive: boolean;
  sortOrder: number;
  // StageConfiguration fields
  initialSpeed: number;
  maxSpeed: number;
  speedIncrement: number;
  targetDurationSeconds: number;
  obstacleSpawnIntervalMs: number;
  coinSpawnIntervalMs: number;
  powerupSpawnChance: number;
  skyTopColor: string;
  skyBottomColor: string;
  groundColor: string;
}

export interface ObstacleEntityConfig {
  id: string;
  name: string;
  obstacleType: ObstacleType;
  filePath?: string;
  fileUrl?: string;
  width: number;
  height: number;
  hitboxWidth: number;
  hitboxHeight: number;
  hitboxOffsetX: number;
  hitboxOffsetY: number;
  speedMultiplier: number;
  difficulty: DifficultyLevel;
  spawnProbability: number;
  spawnYOffset: number;
  requiresSlide: boolean;
  isActive: boolean;
}

export interface GameItemConfig {
  id: string;
  itemKey: ItemKey;
  name: string;
  description: string;
  filePath?: string;
  fileUrl?: string;
  effectType: string;
  durationSeconds: number;
  value: number;
  spawnProbability: number;
  isActive: boolean;
}

export interface GameAssetConfig {
  id: string;
  assetKey: string;
  category: 'logo' | 'favicon' | 'branding' | 'bgm' | 'sfx' | 'ui';
  name: string;
  filePath: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  volume: number;
  loop: boolean;
  isActive: boolean;
  metadata?: Record<string, unknown>;
}

export interface RunnerAchievement {
  id: string;
  code: string;
  title: string;
  description: string;
  iconName: string;
  conditionType: 'distance' | 'score' | 'coins' | 'runs' | 'characters';
  targetValue: number;
  rewardCoins: number;
  isActive: boolean;
}

export interface RunnerMission {
  id: string;
  title: string;
  description: string;
  missionType: 'daily' | 'career';
  metric: 'distance' | 'coins' | 'score' | 'jumps' | 'slides' | 'runs';
  targetValue: number;
  rewardCoins: number;
  rewardXp: number;
  isActive: boolean;
}

export interface RunnerGameSettings {
  id: string;
  settingKey: string;
  initialSpeed: number;
  maxSpeed: number;
  gravity: number;
  jumpForce: number;
  slideDurationMs: number;
  spawnIntervalMs: number;
  coinValue: number;
  defaultBackgroundId?: string;
  defaultCharacterId?: string;
  masterVolume: number;
  difficulty: DifficultyLevel;
  soundEnabled: boolean;
  musicEnabled: boolean;
}

export interface SnapGameSettings {
  id: string;
  weaponDamage: number;
  fireRateMs: number;
  maxAmmo: number;
  reloadTimeMs: number;
  playerHealth: number;
  zombieHealth: number;
  zombieSpeed: number;
  zombiesPerWave: number;
  difficulty: DifficultyLevel;
}

export interface SnapLeaderboardEntry {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  score: number;
  zombiesKilled: number;
  waveReached: number;
  accuracy: number;
  achievedAt: string;
}

export interface SnapRunSummary {
  score: number;
  zombiesKilled: number;
  shotsFired: number;
  shotsHit: number;
  accuracy: number;
  waveReached: number;
  rewardCoins: number;
  isNewHighScore: boolean;
}

export interface GameScoreRecord {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  gameType: 'chondro_adventure' | 'chondro_snap';
  score: number;
  distance: number;
  coinsCollected: number;
  zombiesKilled: number;
  accuracy: number;
  waveReached: number;
  durationSeconds: number;
  achievedAt: string;
}

export interface PlayerProfile {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  role: UserRole;
  coins: number;
  gems: number;
  xp: number;
  level: number;
  // Chondro Adventure stats
  bestScore: number;
  bestDistance: number;
  totalRuns: number;
  // Chondro Snap stats (kept strictly separate)
  snapBestScore?: number;
  snapTotalKills?: number;
  snapBestAccuracy?: number;
  snapTotalRuns?: number;
  selectedCharacterId: string;
  ownedCharacterIds: string[];
  unlockedAchievementIds: string[];
  completedMissionIds: string[];
  isBanned: boolean;
  createdAt: string;
}

export interface LeaderboardEntry {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  characterId: string;
  characterName: string;
  stageId: string;
  stageName: string;
  score: number;
  distance: number;
  coinsCollected: number;
  achievedAt: string;
}

export interface GameRunSummary {
  score: number;
  distance: number;
  coinsCollected: number;
  durationSeconds: number;
  jumpsCount: number;
  slidesCount: number;
  rewardCoins: number;
  isNewHighScore: boolean;
  characterId: string;
  characterName: string;
  stageId: string;
  stageName: string;
  newlyUnlockedAchievements: RunnerAchievement[];
}

export interface AdminAccountRecord {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  adminLevel: 'super_admin' | 'editor' | 'moderator';
  isActive: boolean;
  lastLoginAt?: string;
}
