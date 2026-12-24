import Phaser from 'phaser';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  create() {
    const { width, height } = this.scale;
    // Semi-transparent dark backdrop inside Phaser while React Pause Modal renders crisp controls
    this.add.rectangle(width / 2, height / 2, width, height, 0x0f172a, 0.45);
  }
}
