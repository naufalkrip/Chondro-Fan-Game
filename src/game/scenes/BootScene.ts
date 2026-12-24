import Phaser from 'phaser';
import type { PhaserRuntimeConfig } from '../config/gameBridge';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  init(data: PhaserRuntimeConfig) {
    this.registry.set('runtimeConfig', data);
  }

  create() {
    this.scene.start('PreloadScene');
  }
}
