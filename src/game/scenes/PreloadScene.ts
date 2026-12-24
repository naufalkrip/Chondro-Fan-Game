import Phaser from 'phaser';
import { CharacterAnimationSystem } from '../animations/CharacterAnimationSystem';
import type { PhaserRuntimeConfig } from '../config/gameBridge';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload() {
    const cfg = this.registry.get('runtimeConfig') as PhaserRuntimeConfig;
    if (!cfg) return;

    const { width, height } = this.scale;
    const barW = Math.min(280, width * 0.7);
    const barBg = this.add.rectangle(width / 2, height / 2, barW, 18, 0x1e293b, 0.9);
    barBg.setStrokeStyle(2, 0xfbbf24);
    const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2, 0, 14, 0xfacc15);
    barFill.setOrigin(0, 0.5);

    this.add
      .text(width / 2, height / 2 - 28, 'Memuat Petualangan...', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fef08a',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = (barW - 4) * val;
    });

    // 1. Dynamically queue selected character sprite sheets
    CharacterAnimationSystem.preloadCharacter(this, cfg.character);

    // 2. Dynamically queue active stage custom background images
    const stageBgs = cfg.backgrounds.filter(
      (b) => b.isActive && b.fileUrl && (!b.stageId || b.stageId === cfg.stage.id)
    );
    for (const bg of stageBgs) {
      const key = `bg_layer_${bg.id}`;
      if (this.textures.exists(key)) this.textures.remove(key);
      this.load.image(key, bg.fileUrl);
    }

    // 3. Dynamically queue active custom obstacle images
    for (const obs of cfg.obstacles.filter((o) => o.isActive && o.fileUrl)) {
      const key = `obs_img_${obs.id}`;
      if (this.textures.exists(key)) this.textures.remove(key);
      this.load.image(key, obs.fileUrl!);
    }

    // 4. Dynamically queue active custom item images
    for (const item of cfg.items.filter((i) => i.isActive && i.fileUrl)) {
      const key = `item_img_${item.id}`;
      if (this.textures.exists(key)) this.textures.remove(key);
      this.load.image(key, item.fileUrl!);
    }
  }

  create() {
    const cfg = this.registry.get('runtimeConfig') as PhaserRuntimeConfig;
    if (cfg) {
      CharacterAnimationSystem.registerCharacterAnimations(this, cfg.character);
    }
    this.generateCartoonFallbackTextures();
    this.scene.start('GameScene');
  }

  /**
   * Generates crisp 2D cartoon textures for particles, items, and obstacles
   * whenever custom uploaded PNGs are not provided by admin.
   */
  private generateCartoonFallbackTextures() {
    // Particle sparkle
    if (!this.textures.exists('fx_sparkle')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(8, 8, 7);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(6, 6, 3);
      g.generateTexture('fx_sparkle', 16, 16);
      g.destroy();
    }

    // Dust puff
    if (!this.textures.exists('fx_dust')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xfef3c7, 0.85);
      g.fillCircle(10, 10, 9);
      g.generateTexture('fx_dust', 20, 20);
      g.destroy();
    }

    // Default Coin
    if (!this.textures.exists('def_item_coin')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xb45309, 1);
      g.fillCircle(18, 18, 16);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(18, 18, 13.5);
      g.lineStyle(2.5, 0xfef08a, 1);
      g.strokeCircle(18, 18, 10);
      g.fillStyle(0xfef9c3, 1);
      g.fillRect(15.5, 11, 5, 14);
      g.generateTexture('def_item_coin', 36, 36);
      g.destroy();
    }

    // Powerups: Magnet, Shield, Double Coin, Speed Boost
    const powerupColors: Record<string, { bg: number; border: number; inner: number }> = {
      def_item_magnet: { bg: 0xef4444, border: 0xfef08a, inner: 0x93c5fd },
      def_item_shield: { bg: 0x0ea5e9, border: 0xe0f2fe, inner: 0xfacc15 },
      def_item_double_coin: { bg: 0xf59e0b, border: 0xfef3c7, inner: 0xffffff },
      def_item_speed_boost: { bg: 0xa855f7, border: 0xf5d0fe, inner: 0xfef08a },
    };

    Object.entries(powerupColors).forEach(([key, pal]) => {
      if (this.textures.exists(key)) return;
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x0f172a, 0.35);
      g.fillRoundedRect(2, 4, 40, 40, 12);
      g.fillStyle(pal.bg, 1);
      g.fillRoundedRect(2, 2, 40, 40, 12);
      g.lineStyle(3, pal.border, 1);
      g.strokeRoundedRect(2, 2, 40, 40, 12);
      g.fillStyle(pal.inner, 1);
      g.fillCircle(22, 22, 10);
      g.generateTexture(key, 44, 46);
      g.destroy();
    });

    // Obstacle fallbacks per obstacleType
    this.makeRockTexture();
    this.makeWoodTexture();
    this.makeBoxTexture();
    this.makeHoleTexture();
    this.makeEnemyTexture();
    this.makeFlyingTexture();
    this.makeLowGateTexture();
  }

  private makeRockTexture() {
    if (this.textures.exists('def_obs_batu')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x334155, 1);
    g.fillRoundedRect(4, 10, 54, 42, 16);
    g.fillStyle(0x64748b, 1);
    g.fillRoundedRect(8, 6, 46, 36, 14);
    g.fillStyle(0x94a3b8, 1);
    g.fillEllipse(24, 16, 18, 8);
    g.lineStyle(3, 0x0f172a, 1);
    g.strokeRoundedRect(4, 6, 54, 44, 15);
    g.generateTexture('def_obs_batu', 62, 54);
    g.destroy();
  }

  private makeWoodTexture() {
    if (this.textures.exists('def_obs_kayu')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x78350f, 1);
    g.fillRoundedRect(2, 6, 66, 36, 12);
    g.fillStyle(0xb45309, 1);
    g.fillRoundedRect(6, 8, 50, 28, 10);
    g.fillStyle(0xfde68a, 1);
    g.fillCircle(56, 22, 10);
    g.lineStyle(3, 0x451a03, 1);
    g.strokeRoundedRect(2, 6, 66, 36, 12);
    g.generateTexture('def_obs_kayu', 70, 46);
    g.destroy();
  }

  private makeBoxTexture() {
    if (this.textures.exists('def_obs_kotak')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xdc2626, 1);
    g.fillRoundedRect(3, 3, 54, 54, 8);
    g.lineStyle(4, 0xfacc15, 1);
    g.strokeRoundedRect(3, 3, 54, 54, 8);
    g.lineStyle(4, 0xfef08a, 1);
    g.lineBetween(10, 10, 50, 50);
    g.lineBetween(50, 10, 10, 50);
    g.generateTexture('def_obs_kotak', 60, 60);
    g.destroy();
  }

  private makeHoleTexture() {
    if (this.textures.exists('def_obs_lubang')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x090d16, 1);
    g.fillEllipse(41, 13, 78, 22);
    g.lineStyle(3, 0x78350f, 1);
    g.strokeEllipse(41, 13, 78, 22);
    g.generateTexture('def_obs_lubang', 82, 26);
    g.destroy();
  }

  private makeEnemyTexture() {
    if (this.textures.exists('def_obs_musuh')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x7c3aed, 1);
    g.fillRoundedRect(8, 12, 48, 50, 14);
    g.lineStyle(3, 0x1e1b4b, 1);
    g.strokeRoundedRect(8, 12, 48, 50, 14);
    // Angry eyes
    g.fillStyle(0xfef08a, 1);
    g.fillCircle(23, 32, 6);
    g.fillCircle(41, 32, 6);
    g.fillStyle(0xdc2626, 1);
    g.fillCircle(22, 32, 3);
    g.fillCircle(40, 32, 3);
    // Antenna
    g.fillStyle(0xfacc15, 1);
    g.fillCircle(32, 7, 5);
    g.generateTexture('def_obs_musuh', 64, 68);
    g.destroy();
  }

  private makeFlyingTexture() {
    if (this.textures.exists('def_obs_terbang')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    // Drone / Flying Bird enemy
    g.fillStyle(0xef4444, 1);
    g.fillEllipse(36, 24, 48, 24);
    g.lineStyle(3, 0x18181b, 1);
    g.strokeEllipse(36, 24, 48, 24);
    g.fillStyle(0x38bdf8, 1);
    g.fillEllipse(24, 10, 22, 8);
    g.fillEllipse(48, 10, 22, 8);
    g.fillStyle(0xfef08a, 1);
    g.fillCircle(22, 23, 4);
    g.generateTexture('def_obs_terbang', 72, 44);
    g.destroy();
  }

  private makeLowGateTexture() {
    if (this.textures.exists('def_obs_rendah')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    // Warning banner barrier overhead (requires slide!)
    g.fillStyle(0xb91c1c, 1);
    g.fillRoundedRect(2, 4, 72, 44, 8);
    g.fillStyle(0xfacc15, 1);
    g.fillRect(10, 12, 14, 28);
    g.fillRect(34, 12, 14, 28);
    g.fillRect(56, 12, 10, 28);
    g.lineStyle(3, 0x450a0a, 1);
    g.strokeRoundedRect(2, 4, 72, 44, 8);
    g.generateTexture('def_obs_rendah', 76, 52);
    g.destroy();
  }
}
