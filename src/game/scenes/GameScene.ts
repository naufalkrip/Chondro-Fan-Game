import Phaser from 'phaser';
import { CharacterAnimationSystem } from '../animations/CharacterAnimationSystem';
import {
  BRIDGE_ACTIONS,
  GAME_EVENTS,
  type ActivePowerUpHud,
  type PhaserRuntimeConfig,
} from '../config/gameBridge';
import { runnerSoundManager } from '../managers/SoundManager';
import type {
  AnimationKey,
  GameItemConfig,
  ObstacleEntityConfig,
  StageTheme,
} from '../../types/runner';

interface CustomBgTile {
  sprite: Phaser.GameObjects.TileSprite;
  parallaxSpeed: number;
}

interface SceneryProp {
  shape: Phaser.GameObjects.Graphics | Phaser.GameObjects.Ellipse;
  speedFactor: number;
}

export class GameScene extends Phaser.Scene {
  private cfg!: PhaserRuntimeConfig;
  private player!: Phaser.Physics.Arcade.Sprite;
  private groundBody!: Phaser.GameObjects.Rectangle;
  private groundY = 400;
  private playerX = 120;

  private obstaclesGroup!: Phaser.Physics.Arcade.Group;
  private collectiblesGroup!: Phaser.Physics.Arcade.Group;

  private customBgTiles: CustomBgTile[] = [];
  private clouds: Phaser.GameObjects.Container[] = [];
  private midScenery: SceneryProp[] = [];
  private groundStrip!: Phaser.GameObjects.TileSprite;

  // Physics & progression
  private currentSpeed = 360;
  private maxSpeed = 840;
  private speedIncrement = 0.35;
  private distanceMeters = 0;
  private score = 0;
  private coinsCollected = 0;
  private elapsedSeconds = 0;
  private jumpsCount = 0;
  private slidesCount = 0;

  // Player states
  private isSliding = false;
  private slideEndAt = 0;
  private isDead = false;
  private isInvulnerable = false;
  private coyoteUntil = 0;
  private jumpBufferedUntil = 0;
  private currentAnim: AnimationKey = 'run';

  // Power-ups remaining (seconds)
  private magnetRemaining = 0;
  private magnetTotal = 8;
  private shieldRemaining = 0;
  private shieldTotal = 12;
  private doubleCoinRemaining = 0;
  private doubleCoinTotal = 10;
  private speedBoostRemaining = 0;
  private speedBoostTotal = 5;

  private shieldAura!: Phaser.GameObjects.Arc;
  private magnetAura!: Phaser.GameObjects.Arc;
  private coinEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private dustTimer = 0;

  private obstacleTimer = 0;
  private coinTimer = 0;
  private hudSyncTimer = 0;

  // Input keys
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private pauseKey!: Phaser.Input.Keyboard.Key;
  private escKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this.cfg = this.registry.get('runtimeConfig') as PhaserRuntimeConfig;
    this.resetState();

    const { width, height } = this.scale;
    this.groundY = Math.round(height * 0.78);
    this.playerX = Math.max(76, Math.min(165, Math.round(width * 0.22)));

    // 1. Physics world
    const effectiveGravity = this.cfg.settings.gravity || 1950;
    this.physics.world.gravity.y = effectiveGravity;

    // 2. Sky + Theme Scenery + Admin Custom Parallax Backgrounds
    this.createSkyAndParallax(width, height);

    // 3. Ground Surface + Physics Collider
    this.createGround(width, height);

    // 4. Groups
    this.obstaclesGroup = this.physics.add.group({ allowGravity: false });
    this.collectiblesGroup = this.physics.add.group({ allowGravity: false });

    // 5. Player Character with Dynamic Sprite Sheet Animations
    this.createPlayer();

    // 6. Particle Emitters
    this.coinEmitter = this.add.particles(0, 0, 'fx_sparkle', {
      speed: { min: 60, max: 190 },
      scale: { start: 0.9, end: 0 },
      lifespan: 380,
      emitting: false,
    });
    this.coinEmitter.setDepth(25);

    // 7. Collisions & Overlaps
    this.physics.add.collider(this.player, this.groundBody);
    this.physics.add.overlap(
      this.player,
      this.obstaclesGroup,
      this.handleObstacleHit as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );
    this.physics.add.overlap(
      this.player,
      this.collectiblesGroup,
      this.handleCollectiblePickup as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // 8. Sound Setup
    runnerSoundManager.configure({
      volume: this.cfg.settings.masterVolume,
      soundEnabled: this.cfg.settings.soundEnabled,
      musicEnabled: this.cfg.settings.musicEnabled,
      assets: this.cfg.assets,
    });
    runnerSoundManager.startBgm();

    // 9. Controls (Keyboard + React Bridge)
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.pauseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
      this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    }

    this.bindBridgeListeners();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unbindBridgeListeners();
      runnerSoundManager.stopBgm();
    });

    this.emitHudSnapshot(false);
  }

  private resetState() {
    this.isDead = false;
    this.isSliding = false;
    this.isInvulnerable = false;
    this.distanceMeters = 0;
    this.score = 0;
    this.coinsCollected = 0;
    this.elapsedSeconds = 0;
    this.jumpsCount = 0;
    this.slidesCount = 0;
    this.magnetRemaining = 0;
    this.shieldRemaining = 0;
    this.doubleCoinRemaining = 0;
    this.speedBoostRemaining = 0;
    this.obstacleTimer = 600;
    this.coinTimer = 300;
    this.hudSyncTimer = 0;
    this.customBgTiles = [];
    this.clouds = [];
    this.midScenery = [];

    const charSpeedBonus = this.cfg.character.speedBonus || 1;
    const baseInitial = this.cfg.stage.initialSpeed || this.cfg.settings.initialSpeed || 360;
    const baseMax = this.cfg.stage.maxSpeed || this.cfg.settings.maxSpeed || 840;
    this.currentSpeed = baseInitial * charSpeedBonus;
    this.maxSpeed = baseMax * charSpeedBonus;
    this.speedIncrement = this.cfg.stage.speedIncrement || 0.35;
  }

  private bindBridgeListeners() {
    GAME_EVENTS.on(BRIDGE_ACTIONS.JUMP, this.onBridgeJump, this);
    GAME_EVENTS.on(BRIDGE_ACTIONS.SLIDE_START, this.onBridgeSlideStart, this);
    GAME_EVENTS.on(BRIDGE_ACTIONS.SLIDE_END, this.onBridgeSlideEnd, this);
    GAME_EVENTS.on(BRIDGE_ACTIONS.PAUSE, this.triggerPause, this);
    GAME_EVENTS.on(BRIDGE_ACTIONS.RESUME, this.onBridgeResume, this);
    GAME_EVENTS.on(BRIDGE_ACTIONS.RESTART, this.onBridgeRestart, this);
  }

  private unbindBridgeListeners() {
    GAME_EVENTS.off(BRIDGE_ACTIONS.JUMP, this.onBridgeJump, this);
    GAME_EVENTS.off(BRIDGE_ACTIONS.SLIDE_START, this.onBridgeSlideStart, this);
    GAME_EVENTS.off(BRIDGE_ACTIONS.SLIDE_END, this.onBridgeSlideEnd, this);
    GAME_EVENTS.off(BRIDGE_ACTIONS.PAUSE, this.triggerPause, this);
    GAME_EVENTS.off(BRIDGE_ACTIONS.RESUME, this.onBridgeResume, this);
    GAME_EVENTS.off(BRIDGE_ACTIONS.RESTART, this.onBridgeRestart, this);
  }

  private onBridgeJump = () => {
    this.jumpBufferedUntil = this.time.now + 140;
  };

  private onBridgeSlideStart = () => {
    this.startSlide();
  };

  private onBridgeSlideEnd = () => {
    this.stopSlide();
  };

  private onBridgeResume = () => {
    if (this.scene.isPaused('GameScene')) {
      this.scene.stop('PauseScene');
      this.scene.resume('GameScene');
      runnerSoundManager.startBgm();
      this.cfg.onPauseChanged(false);
      this.emitHudSnapshot(false);
    }
  };

  private onBridgeRestart = () => {
    this.scene.stop('PauseScene');
    this.scene.stop('GameOverScene');
    this.scene.restart();
  };

  private triggerPause = () => {
    if (this.isDead || this.scene.isPaused('GameScene')) return;
    runnerSoundManager.stopBgm();
    this.scene.pause('GameScene');
    this.scene.launch('PauseScene');
    this.cfg.onPauseChanged(true);
    this.emitHudSnapshot(true);
  };

  private createSkyAndParallax(width: number, height: number) {
    // Vibrant sky gradient
    const skyTop = Phaser.Display.Color.HexStringToColor(this.cfg.stage.skyTopColor || '#38bdf8');
    const skyBot = Phaser.Display.Color.HexStringToColor(this.cfg.stage.skyBottomColor || '#bae6fd');
    const skyG = this.add.graphics().setDepth(0);
    const steps = 14;
    const bandH = Math.ceil(height / steps);
    for (let i = 0; i < steps; i++) {
      const col = Phaser.Display.Color.Interpolate.ColorWithColor(skyTop, skyBot, steps, i);
      const hex = Phaser.Display.Color.GetColor(col.r, col.g, col.b);
      skyG.fillStyle(hex, 1);
      skyG.fillRect(0, i * bandH, width, bandH + 2);
    }

    // Glowing cartoon sun/moon
    const sunColor = this.cfg.stage.theme === 'fantasi' ? 0xfef08a : 0xfde047;
    this.add.circle(width * 0.84, height * 0.16, 38, sunColor, 0.3).setDepth(1);
    this.add.circle(width * 0.84, height * 0.16, 26, sunColor, 0.95).setDepth(1);

    // Floating cartoon clouds
    for (let i = 0; i < 5; i++) {
      const cx = (width / 4) * i + Phaser.Math.Between(10, 60);
      const cy = Phaser.Math.Between(Math.round(height * 0.1), Math.round(height * 0.38));
      const cloud = this.add.container(cx, cy).setDepth(2);
      const c1 = this.add.ellipse(0, 0, 64, 28, 0xffffff, 0.92);
      const c2 = this.add.ellipse(-18, -8, 36, 28, 0xffffff, 0.95);
      const c3 = this.add.ellipse(16, -10, 42, 32, 0xffffff, 0.95);
      cloud.add([c1, c2, c3]);
      this.clouds.push(cloud);
    }

    // Custom admin-uploaded parallax backgrounds for this stage
    const stageBgs = this.cfg.backgrounds
      .filter((b) => b.isActive && b.fileUrl && (!b.stageId || b.stageId === this.cfg.stage.id))
      .sort((a, b) => a.layerOrder - b.layerOrder);

    for (const bg of stageBgs) {
      const key = `bg_layer_${bg.id}`;
      if (!this.textures.exists(key)) continue;
      const tile = this.add
        .tileSprite(width / 2, this.groundY / 2 + bg.posY, width, height, key)
        .setDepth(2 + bg.layerOrder);
      tile.setTileScale(bg.scale || 1, bg.scale || 1);
      this.customBgTiles.push({ sprite: tile, parallaxSpeed: bg.parallaxSpeed });
    }

    // Procedural cartoon mid-ground scenery per theme (keeps environment rich even if no custom PNG uploaded)
    this.buildThemeScenery(width, this.cfg.stage.theme);
  }

  private buildThemeScenery(width: number, theme: StageTheme) {
    const count = Math.max(6, Math.ceil(width / 130) + 2);
    for (let i = 0; i < count; i++) {
      const x = i * 145 + Phaser.Math.Between(-20, 20);
      const g = this.add.graphics().setDepth(4);
      g.x = x;
      g.y = this.groundY;

      if (theme === 'hutan' || theme === 'pedesaan') {
        // Cartoon rolling bush + tree
        g.fillStyle(0x78350f, 1);
        g.fillRoundedRect(-9, -68, 18, 68, 5);
        g.fillStyle(theme === 'hutan' ? 0x16a34a : 0x65a30d, 1);
        g.fillCircle(0, -84, 34);
        g.fillStyle(0x4ade80, 0.7);
        g.fillCircle(-10, -94, 16);
      } else if (theme === 'pegunungan') {
        // Alpine triangle peaks
        g.fillStyle(0x475569, 0.85);
        g.fillTriangle(-65, 0, 0, -135, 65, 0);
        g.fillStyle(0xf8fafc, 0.95);
        g.fillTriangle(-24, -85, 0, -135, 24, -85);
      } else if (theme === 'kota') {
        // Colorful parade city buildings
        const bh = Phaser.Math.Between(90, 155);
        const bw = 68;
        g.fillStyle(i % 2 === 0 ? 0x3b82f6 : 0x1e293b, 0.82);
        g.fillRoundedRect(-bw / 2, -bh, bw, bh, 6);
        g.fillStyle(0xfef08a, 0.9);
        for (let wy = -bh + 14; wy < -18; wy += 22) {
          g.fillRect(-20, wy, 12, 12);
          g.fillRect(8, wy, 12, 12);
        }
      } else {
        // Fantasi music crystal towers
        g.fillStyle(i % 2 === 0 ? 0xc084fc : 0xf472b6, 0.85);
        g.fillTriangle(-32, 0, 0, -120, 32, 0);
        g.fillStyle(0xfef08a, 1);
        g.fillCircle(0, -132, 9);
      }

      this.midScenery.push({ shape: g, speedFactor: 0.36 });
    }
  }

  private createGround(width: number, height: number) {
    const groundColor = Phaser.Display.Color.HexStringToColor(
      this.cfg.stage.groundColor || '#22c55e'
    ).color;
    const groundHeight = Math.max(80, height - this.groundY);

    // Generate repeating cartoon ground tile texture
    const tileTexKey = `ground_tile_${this.cfg.stage.id}`;
    if (this.textures.exists(tileTexKey)) this.textures.remove(tileTexKey);
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x92400e, 1); // warm earth
    g.fillRect(0, 18, 96, 96);
    g.fillStyle(0x78350f, 1);
    g.fillCircle(24, 52, 8);
    g.fillCircle(72, 74, 10);
    // Top colorful grass/road strip
    g.fillStyle(groundColor, 1);
    g.fillRect(0, 0, 96, 22);
    g.fillStyle(0xffffff, 0.25);
    g.fillRect(0, 0, 96, 5);
    g.fillStyle(0xfacc15, 0.35);
    g.fillRect(10, 8, 28, 5);
    g.fillRect(58, 8, 24, 5);
    g.generateTexture(tileTexKey, 96, 114);
    g.destroy();

    this.groundStrip = this.add
      .tileSprite(width / 2, this.groundY + groundHeight / 2, width, groundHeight, tileTexKey)
      .setDepth(8);
    this.groundStrip.setTileScale(1, Math.max(1, groundHeight / 114));

    // Invisible static physics floor
    this.groundBody = this.add.rectangle(
      width / 2,
      this.groundY + groundHeight / 2,
      width + 200,
      groundHeight
    );
    this.physics.add.existing(this.groundBody, true);
  }

  private createPlayer() {
    const startTex =
      CharacterAnimationSystem.getTextureKey(this.cfg.character.id, 'run') ||
      CharacterAnimationSystem.getTextureKey(this.cfg.character.id, 'idle');

    this.player = this.physics.add.sprite(this.playerX, this.groundY - 56, startTex);
    this.player.setDepth(15);
    this.player.setCollideWorldBounds(false);

    const animCfg = CharacterAnimationSystem.playState(this.player, this.cfg.character, 'run', 1);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const fw = animCfg?.frameWidth || 96;
    const fh = animCfg?.frameHeight || 96;
    body.setSize(fw * 0.44, fh * 0.74);
    body.setOffset(fw * 0.28, fh * 0.2);

    // Visual power-up auras
    this.shieldAura = this.add.circle(this.playerX, this.groundY - 48, 48, 0x38bdf8, 0.18).setDepth(14);
    this.shieldAura.setStrokeStyle(3, 0xe0f2fe, 0.9);
    this.shieldAura.setVisible(false);

    this.magnetAura = this.add.circle(this.playerX, this.groundY - 48, 56, 0xef4444, 0.12).setDepth(13);
    this.magnetAura.setStrokeStyle(2, 0xfef08a, 0.75);
    this.magnetAura.setVisible(false);
  }

  private startSlide() {
    if (this.isDead) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    // Fast-fall if pressed while airborne
    if (!body.blocked.down) {
      body.setVelocityY(Math.max(body.velocity.y, 700));
    }

    if (!this.isSliding) {
      this.isSliding = true;
      this.slidesCount++;
      const slideDuration = this.cfg.settings.slideDurationMs || 620;
      this.slideEndAt = this.time.now + slideDuration;

      const animCfg = CharacterAnimationSystem.playState(
        this.player,
        this.cfg.character,
        'slide',
        1
      );
      const fw = animCfg?.frameWidth || 96;
      const fh = animCfg?.frameHeight || 96;
      // Shrink vertical hitbox for sliding under high/flying obstacles
      body.setSize(fw * 0.56, fh * 0.38);
      body.setOffset(fw * 0.22, fh * 0.56);
      runnerSoundManager.playSlide();
    }
  }

  private stopSlide() {
    if (!this.isSliding || this.isDead) return;
    this.isSliding = false;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const animCfg = this.cfg.character.animations.run;
    const fw = animCfg?.frameWidth || 96;
    const fh = animCfg?.frameHeight || 96;
    body.setSize(fw * 0.44, fh * 0.74);
    body.setOffset(fw * 0.28, fh * 0.2);
  }

  private performJump() {
    if (this.isDead) return;
    if (this.isSliding) this.stopSlide();

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const jumpBonus = this.cfg.character.jumpBonus || 1;
    const force = (this.cfg.settings.jumpForce || 760) * jumpBonus;
    body.setVelocityY(-force);
    this.coyoteUntil = 0;
    this.jumpBufferedUntil = 0;
    this.jumpsCount++;
    runnerSoundManager.playJump();
    this.coinEmitter.emitParticleAt(this.player.x, this.groundY - 6, 6);
  }

  update(_time: number, deltaMs: number) {
    if (this.isDead) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    const { width } = this.scale;

    // Pause shortcut
    if (
      (this.pauseKey && Phaser.Input.Keyboard.JustDown(this.pauseKey)) ||
      (this.escKey && Phaser.Input.Keyboard.JustDown(this.escKey))
    ) {
      this.triggerPause();
      return;
    }

    // Keyboard Jump / Slide
    if (
      (this.cursors && Phaser.Input.Keyboard.JustDown(this.cursors.up)) ||
      (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey))
    ) {
      this.jumpBufferedUntil = this.time.now + 140;
    }
    if (this.cursors && Phaser.Input.Keyboard.JustDown(this.cursors.down)) {
      this.startSlide();
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (body.blocked.down) {
      this.coyoteUntil = this.time.now + 110;
    }

    // Execute buffered jump if grounded or within coyote window
    if (this.jumpBufferedUntil > this.time.now && this.coyoteUntil > this.time.now) {
      this.performJump();
    }

    // End slide when timer expires (unless user still holds Down arrow)
    const holdingDown = Boolean(this.cursors?.down.isDown);
    if (this.isSliding && this.time.now > this.slideEndAt && !holdingDown) {
      this.stopSlide();
    }

    // Animation state machine
    let nextAnim: AnimationKey = 'run';
    if (!body.blocked.down) nextAnim = 'jump';
    else if (this.isSliding) nextAnim = 'slide';

    if (nextAnim !== this.currentAnim) {
      this.currentAnim = nextAnim;
      CharacterAnimationSystem.playState(this.player, this.cfg.character, nextAnim, 1);
    }

    // Keep player pinned horizontally
    this.player.x = this.playerX;

    // Speed progression & Speed Boost powerup
    const boostMult = this.speedBoostRemaining > 0 ? 1.55 : 1.0;
    this.currentSpeed = Math.min(this.maxSpeed, this.currentSpeed + this.speedIncrement * dt * 20);
    const activeWorldSpeed = this.currentSpeed * boostMult;

    // Distance & Score accumulation
    this.elapsedSeconds += dt;
    const distGain = (activeWorldSpeed * dt) / 36;
    this.distanceMeters += distGain;
    this.score += distGain * 5;

    // Power-up countdowns
    this.magnetRemaining = Math.max(0, this.magnetRemaining - dt);
    this.shieldRemaining = Math.max(0, this.shieldRemaining - dt);
    this.doubleCoinRemaining = Math.max(0, this.doubleCoinRemaining - dt);
    this.speedBoostRemaining = Math.max(0, this.speedBoostRemaining - dt);

    // Update aura visuals
    this.shieldAura.setPosition(this.player.x, this.player.y);
    this.shieldAura.setVisible(this.shieldRemaining > 0 || this.speedBoostRemaining > 0);
    this.magnetAura.setPosition(this.player.x, this.player.y);
    this.magnetAura.setVisible(this.magnetRemaining > 0);

    // Running dust particles
    if (body.blocked.down) {
      this.dustTimer -= deltaMs;
      if (this.dustTimer <= 0) {
        this.dustTimer = this.speedBoostRemaining > 0 ? 90 : 210;
        const puff = this.add.image(this.player.x - 16, this.groundY - 4, 'fx_dust').setDepth(9);
        this.tweens.add({
          targets: puff,
          x: puff.x - 40,
          alpha: 0,
          scale: 0.2,
          duration: 320,
          onComplete: () => puff.destroy(),
        });
      }
    }

    // Parallax scrolling
    this.groundStrip.tilePositionX += activeWorldSpeed * dt;
    for (const tile of this.customBgTiles) {
      tile.sprite.tilePositionX += activeWorldSpeed * tile.parallaxSpeed * dt;
    }
    for (const cloud of this.clouds) {
      cloud.x -= activeWorldSpeed * 0.08 * dt;
      if (cloud.x < -80) cloud.x = width + 80;
    }
    for (const prop of this.midScenery) {
      prop.shape.x -= activeWorldSpeed * prop.speedFactor * dt;
      if (prop.shape.x < -90) prop.shape.x = width + 110;
    }

    // Spawn obstacles
    this.obstacleTimer -= deltaMs;
    if (this.obstacleTimer <= 0) {
      this.spawnObstacle(width);
      const baseInterval =
        this.cfg.stage.obstacleSpawnIntervalMs || this.cfg.settings.spawnIntervalMs || 1400;
      const speedFactor = Math.max(0.55, 380 / activeWorldSpeed);
      this.obstacleTimer = Phaser.Math.Between(
        Math.round(baseInterval * speedFactor * 0.78),
        Math.round(baseInterval * speedFactor * 1.2)
      );
    }

    // Spawn coins & powerups
    this.coinTimer -= deltaMs;
    if (this.coinTimer <= 0) {
      this.spawnCollectibleRow(width);
      const cInt = this.cfg.stage.coinSpawnIntervalMs || 850;
      this.coinTimer = Phaser.Math.Between(Math.round(cInt * 0.75), Math.round(cInt * 1.25));
    }

    // Move & cleanup obstacles
    this.obstaclesGroup.getChildren().forEach((obj) => {
      const spr = obj as Phaser.Physics.Arcade.Sprite;
      const mult = (spr.getData('speedMult') as number) || 1;
      spr.x -= activeWorldSpeed * mult * dt;
      if (spr.x < -140) spr.destroy();
    });

    // Move, magnet-pull, & cleanup collectibles
    this.collectiblesGroup.getChildren().forEach((obj) => {
      const spr = obj as Phaser.Physics.Arcade.Sprite;
      const isCoin = spr.getData('itemKey') === 'coin';

      if (isCoin && this.magnetRemaining > 0) {
        const dist = Phaser.Math.Distance.Between(spr.x, spr.y, this.player.x, this.player.y);
        if (dist < 280) {
          const angle = Phaser.Math.Angle.Between(spr.x, spr.y, this.player.x, this.player.y);
          spr.x += Math.cos(angle) * 620 * dt;
          spr.y += Math.sin(angle) * 620 * dt;
        } else {
          spr.x -= activeWorldSpeed * dt;
        }
      } else {
        spr.x -= activeWorldSpeed * dt;
      }

      if (spr.x < -100) spr.destroy();
    });

    // Sync HUD at ~15fps so React stays buttery smooth
    this.hudSyncTimer += deltaMs;
    if (this.hudSyncTimer >= 65) {
      this.hudSyncTimer = 0;
      this.emitHudSnapshot(false);
    }
  }

  private pickWeighted<T extends { spawnProbability: number }>(pool: T[]): T | null {
    if (pool.length === 0) return null;
    const total = pool.reduce((sum, item) => sum + Math.max(0.05, item.spawnProbability), 0);
    let r = Math.random() * total;
    for (const item of pool) {
      r -= Math.max(0.05, item.spawnProbability);
      if (r <= 0) return item;
    }
    return pool[0];
  }

  private spawnObstacle(viewWidth: number) {
    const activeObs = this.cfg.obstacles.filter((o) => o.isActive);
    const chosen = this.pickWeighted<ObstacleEntityConfig>(activeObs);
    if (!chosen) return;

    const customKey = `obs_img_${chosen.id}`;
    const texKey =
      chosen.fileUrl && this.textures.exists(customKey)
        ? customKey
        : `def_obs_${chosen.obstacleType}`;

    const spawnX = viewWidth + 90;
    const yPos = this.groundY - chosen.height / 2 + chosen.spawnYOffset;

    const obs = this.obstaclesGroup.create(spawnX, yPos, texKey) as Phaser.Physics.Arcade.Sprite;
    obs.setDepth(12);
    obs.setDisplaySize(chosen.width, chosen.height);
    obs.setData('speedMult', chosen.speedMultiplier || 1);
    obs.setData('obsConfig', chosen);

    const body = obs.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.setSize(chosen.hitboxWidth, chosen.hitboxHeight);
    body.setOffset(
      (obs.width - chosen.hitboxWidth) / 2 + chosen.hitboxOffsetX,
      (obs.height - chosen.hitboxHeight) / 2 + chosen.hitboxOffsetY
    );
  }

  private spawnCollectibleRow(viewWidth: number) {
    const activeItems = this.cfg.items.filter((i) => i.isActive);
    const coinCfg = activeItems.find((i) => i.itemKey === 'coin');
    const powerupPool = activeItems.filter((i) => i.itemKey !== 'coin');

    const powerupChance = this.cfg.stage.powerupSpawnChance ?? 0.14;
    if (powerupPool.length > 0 && Math.random() < powerupChance) {
      const p = this.pickWeighted<GameItemConfig>(powerupPool);
      if (p) {
        this.spawnSingleCollectible(viewWidth + 70, this.groundY - Phaser.Math.Between(65, 130), p);
        return;
      }
    }

    if (!coinCfg) return;
    const count = Phaser.Math.Between(3, 5);
    const arcHeight = Math.random() > 0.5 ? 115 : 40;
    for (let i = 0; i < count; i++) {
      const yOffset =
        arcHeight > 60
          ? 40 + Math.sin((i / (count - 1)) * Math.PI) * 85
          : 40;
      this.spawnSingleCollectible(viewWidth + 70 + i * 44, this.groundY - yOffset, coinCfg);
    }
  }

  private spawnSingleCollectible(x: number, y: number, item: GameItemConfig) {
    const customKey = `item_img_${item.id}`;
    const texKey =
      item.fileUrl && this.textures.exists(customKey)
        ? customKey
        : `def_item_${item.itemKey}`;

    const spr = this.collectiblesGroup.create(x, y, texKey) as Phaser.Physics.Arcade.Sprite;
    spr.setDepth(11);
    const size = item.itemKey === 'coin' ? 32 : 40;
    spr.setDisplaySize(size, size);
    spr.setData('itemKey', item.itemKey);
    spr.setData('itemCfg', item);
    const body = spr.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
  }

  private handleCollectiblePickup(
    _playerObj: Phaser.GameObjects.GameObject,
    itemObj: Phaser.GameObjects.GameObject
  ) {
    const spr = itemObj as Phaser.Physics.Arcade.Sprite;
    const cfg = spr.getData('itemCfg') as GameItemConfig | undefined;
    if (!cfg) {
      spr.destroy();
      return;
    }

    this.coinEmitter.emitParticleAt(spr.x, spr.y, cfg.itemKey === 'coin' ? 6 : 12);

    if (cfg.itemKey === 'coin') {
      const baseVal = this.cfg.settings.coinValue || cfg.value || 1;
      const charMult = this.cfg.character.coinMultiplier || 1;
      const doubleMult = this.doubleCoinRemaining > 0 ? 2 : 1;
      const gained = Math.max(1, Math.round(baseVal * charMult * doubleMult));
      this.coinsCollected += gained;
      this.score += gained * 15;
      runnerSoundManager.playCoin();
    } else {
      runnerSoundManager.playPowerUp();
      const dur = cfg.durationSeconds || 8;
      if (cfg.itemKey === 'magnet') {
        const bonus = this.cfg.character.magnetDurationBonus || 0;
        this.magnetTotal = dur + bonus;
        this.magnetRemaining = this.magnetTotal;
      } else if (cfg.itemKey === 'shield') {
        this.shieldTotal = dur;
        this.shieldRemaining = dur;
      } else if (cfg.itemKey === 'double_coin') {
        this.doubleCoinTotal = dur;
        this.doubleCoinRemaining = dur;
      } else if (cfg.itemKey === 'speed_boost') {
        this.speedBoostTotal = dur;
        this.speedBoostRemaining = dur;
      }
      this.score += 50;
    }

    spr.destroy();
  }

  private handleObstacleHit(
    _playerObj: Phaser.GameObjects.GameObject,
    obsObj: Phaser.GameObjects.GameObject
  ) {
    if (this.isDead || this.isInvulnerable) return;
    const obsSpr = obsObj as Phaser.Physics.Arcade.Sprite;

    // Speed boost smashes right through obstacles!
    if (this.speedBoostRemaining > 0) {
      this.coinEmitter.emitParticleAt(obsSpr.x, obsSpr.y, 12);
      obsSpr.destroy();
      this.score += 40;
      return;
    }

    // Shield absorbs 1 collision
    if (this.shieldRemaining > 0) {
      this.shieldRemaining = 0;
      this.isInvulnerable = true;
      this.cameras.main.shake(160, 0.01);
      runnerSoundManager.playHit();
      obsSpr.destroy();
      CharacterAnimationSystem.playState(this.player, this.cfg.character, 'hurt', 1);
      this.tweens.add({
        targets: this.player,
        alpha: 0.4,
        yoyo: true,
        repeat: 4,
        duration: 90,
        onComplete: () => {
          this.player.setAlpha(1);
          this.isInvulnerable = false;
        },
      });
      return;
    }

    // Fatal hit -> trigger Game Over sequence
    this.isDead = true;
    this.cameras.main.shake(260, 0.018);
    runnerSoundManager.stopBgm();
    runnerSoundManager.playHit();

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, -240);

    const deathAnim = this.cfg.character.animations.death
      ? 'death'
      : this.cfg.character.animations.hurt
        ? 'hurt'
        : 'idle';
    this.currentAnim = deathAnim;
    CharacterAnimationSystem.playState(this.player, this.cfg.character, deathAnim, 1);

    this.emitHudSnapshot(false);

    this.time.delayedCall(650, () => {
      this.scene.launch('GameOverScene', {
        score: Math.round(this.score),
        distance: Math.round(this.distanceMeters),
        coinsCollected: this.coinsCollected,
        durationSeconds: Math.round(this.elapsedSeconds),
        jumpsCount: this.jumpsCount,
        slidesCount: this.slidesCount,
      });
    });
  }

  private emitHudSnapshot(isPaused: boolean) {
    const activePowerUps: ActivePowerUpHud[] = [];
    if (this.magnetRemaining > 0) {
      activePowerUps.push({
        key: 'magnet',
        label: 'Magnet',
        remainingSeconds: this.magnetRemaining,
        totalSeconds: this.magnetTotal,
      });
    }
    if (this.shieldRemaining > 0) {
      activePowerUps.push({
        key: 'shield',
        label: 'Perisai',
        remainingSeconds: this.shieldRemaining,
        totalSeconds: this.shieldTotal,
      });
    }
    if (this.doubleCoinRemaining > 0) {
      activePowerUps.push({
        key: 'double_coin',
        label: 'Koin 2x',
        remainingSeconds: this.doubleCoinRemaining,
        totalSeconds: this.doubleCoinTotal,
      });
    }
    if (this.speedBoostRemaining > 0) {
      activePowerUps.push({
        key: 'speed_boost',
        label: 'Turbo',
        remainingSeconds: this.speedBoostRemaining,
        totalSeconds: this.speedBoostTotal,
      });
    }

    this.cfg.onHudUpdate({
      score: Math.round(this.score),
      distance: Math.round(this.distanceMeters),
      coins: this.coinsCollected,
      speed: Math.round(this.currentSpeed),
      jumpsCount: this.jumpsCount,
      slidesCount: this.slidesCount,
      activePowerUps,
      isPaused,
      isGameOver: this.isDead,
      currentAnim: this.currentAnim,
    });
  }
}
