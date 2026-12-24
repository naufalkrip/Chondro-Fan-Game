import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';
import { PauseScene } from './scenes/PauseScene';
import { GameOverScene } from './scenes/GameOverScene';
import type { PhaserRuntimeConfig } from './config/gameBridge';

interface PhaserGameContainerProps {
  config: PhaserRuntimeConfig;
}

export const PhaserGameContainer: React.FC<PhaserGameContainerProps> = ({ config }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = Math.max(320, host.clientWidth || window.innerWidth);
    const height = Math.max(420, host.clientHeight || window.innerHeight);

    const phaserConfig: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: host,
      width,
      height,
      transparent: false,
      backgroundColor: '#38bdf8',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: config.settings.gravity || 1950 },
          debug: false,
        },
      },
      scene: [BootScene, PreloadScene, MenuScene, GameScene, PauseScene, GameOverScene],
    };

    const game = new Phaser.Game(phaserConfig);
    gameRef.current = game;
    game.scene.start('BootScene', config);

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
    // Re-create engine when stage or character ID changes
  }, [config.character.id, config.stage.id]);

  return (
    <div
      ref={hostRef}
      className="w-full h-full overflow-hidden touch-none select-none"
      aria-label="Chondro Adventure Phaser Canvas"
    />
  );
};
