import Phaser from 'phaser';
import type {
  AnimationKey,
  BackgroundLayer,
  GameAssetConfig,
  GameItemConfig,
  ObstacleEntityConfig,
  RunnerCharacter,
  RunnerGameSettings,
  StageConfig,
} from '../../types/runner';

export interface ActivePowerUpHud {
  key: 'magnet' | 'shield' | 'double_coin' | 'speed_boost';
  label: string;
  remainingSeconds: number;
  totalSeconds: number;
}

export interface LiveHudSnapshot {
  score: number;
  distance: number;
  coins: number;
  speed: number;
  jumpsCount: number;
  slidesCount: number;
  activePowerUps: ActivePowerUpHud[];
  isPaused: boolean;
  isGameOver: boolean;
  currentAnim: AnimationKey;
}

export interface PhaserRuntimeConfig {
  character: RunnerCharacter;
  stage: StageConfig;
  backgrounds: BackgroundLayer[];
  obstacles: ObstacleEntityConfig[];
  items: GameItemConfig[];
  settings: RunnerGameSettings;
  assets: GameAssetConfig[];
  onHudUpdate: (snapshot: LiveHudSnapshot) => void;
  onPauseChanged: (paused: boolean) => void;
  onGameOver: (result: {
    score: number;
    distance: number;
    coinsCollected: number;
    durationSeconds: number;
    jumpsCount: number;
    slidesCount: number;
  }) => void;
}

export const GAME_EVENTS = new Phaser.Events.EventEmitter();

export const BRIDGE_ACTIONS = {
  JUMP: 'bridge:jump',
  SLIDE_START: 'bridge:slide-start',
  SLIDE_END: 'bridge:slide-end',
  PAUSE: 'bridge:pause',
  RESUME: 'bridge:resume',
  RESTART: 'bridge:restart',
} as const;
