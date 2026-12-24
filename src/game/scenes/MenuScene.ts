import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    // React handles the full Home/Menu UI; MenuScene acts as clean transition entry if triggered inside Phaser
    this.scene.start('GameScene');
  }
}
