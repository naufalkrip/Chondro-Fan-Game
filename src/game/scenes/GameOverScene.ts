import Phaser from 'phaser';
import type { PhaserRuntimeConfig } from '../config/gameBridge';

interface GameOverPayload {
  score: number;
  distance: number;
  coinsCollected: number;
  durationSeconds: number;
  jumpsCount: number;
  slidesCount: number;
}

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  create(payload: GameOverPayload) {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0f172a, 0.55);

    const cfg = this.registry.get('runtimeConfig') as PhaserRuntimeConfig | undefined;
    if (cfg) {
      cfg.onGameOver(payload);
    }
  }
}
