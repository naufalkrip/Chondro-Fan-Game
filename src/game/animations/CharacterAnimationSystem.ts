import Phaser from 'phaser';
import {
  ALL_ANIMATIONS,
  type AnimationKey,
  type RunnerCharacter,
  type SpriteAnimationConfig,
} from '../../types/runner';

export class CharacterAnimationSystem {
  public static getTextureKey(characterId: string, animKey: AnimationKey): string {
    return `char_tex_${characterId}_${animKey}`;
  }

  public static getAnimKey(characterId: string, animKey: AnimationKey): string {
    return `char_anim_${characterId}_${animKey}`;
  }

  /**
   * Queues all configured sprite sheets for a character inside PreloadScene.
   */
  public static preloadCharacter(scene: Phaser.Scene, character: RunnerCharacter): void {
    for (const key of ALL_ANIMATIONS) {
      const cfg = character.animations[key];
      if (!cfg || !cfg.fileUrl) continue;

      const texKey = this.getTextureKey(character.id, key);
      if (scene.textures.exists(texKey)) {
        scene.textures.remove(texKey);
      }

      scene.load.spritesheet(texKey, cfg.fileUrl, {
        frameWidth: Math.max(8, cfg.frameWidth),
        frameHeight: Math.max(8, cfg.frameHeight),
      });
    }
  }

  /**
   * Registers Phaser animations dynamically from database sprite metadata.
   */
  public static registerCharacterAnimations(
    scene: Phaser.Scene,
    character: RunnerCharacter
  ): void {
    for (const key of ALL_ANIMATIONS) {
      const cfg = character.animations[key];
      if (!cfg) continue;

      const texKey = this.getTextureKey(character.id, key);
      const animKey = this.getAnimKey(character.id, key);

      if (!scene.textures.exists(texKey)) continue;

      if (scene.anims.exists(animKey)) {
        scene.anims.remove(animKey);
      }

      const tex = scene.textures.get(texKey);
      const maxFrameIndex = Math.max(0, tex.frameTotal - 2); // exclude __BASE
      const start = Math.min(Math.max(0, cfg.startFrame), maxFrameIndex);
      const end = Math.min(Math.max(start, cfg.endFrame), maxFrameIndex);

      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(texKey, { start, end }),
        frameRate: Math.max(1, cfg.fps),
        repeat: cfg.loop ? -1 : 0,
      });
    }
  }

  /**
   * Switches active sprite texture & animation according to character state
   * while honoring per-animation scale and X/Y offsets.
   */
  public static playState(
    sprite: Phaser.Physics.Arcade.Sprite,
    character: RunnerCharacter,
    state: AnimationKey,
    baseScale = 1
  ): SpriteAnimationConfig | undefined {
    let targetState: AnimationKey = state;
    let cfg = character.animations[targetState];

    // Graceful fallback for optional hurt/death animations
    if (!cfg && (state === 'hurt' || state === 'death')) {
      targetState = 'idle';
      cfg = character.animations.idle || character.animations.run;
    }

    if (!cfg) return undefined;

    const animKey = this.getAnimKey(character.id, targetState);
    const texKey = this.getTextureKey(character.id, targetState);

    if (sprite.scene.anims.exists(animKey)) {
      if (sprite.texture.key !== texKey) {
        sprite.setTexture(texKey);
      }
      if (sprite.anims.currentAnim?.key !== animKey || !sprite.anims.isPlaying) {
        sprite.play(animKey, true);
      }
      const scale = (cfg.scale || 1) * baseScale;
      sprite.setScale(scale);
    }

    return cfg;
  }
}
