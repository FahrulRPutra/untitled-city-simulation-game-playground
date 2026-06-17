import { AUTO, Game, Scale, Types } from 'phaser'

import { BootScene } from './scenes/BootScene'

const config: Types.Core.GameConfig = {
  type: AUTO,
  width: 1024,
  height: 768,
  parent: 'game-container',
  backgroundColor: '#0f172a',
  scale: {
    mode: Scale.FIT,
    autoCenter: Scale.CENTER_BOTH,
  },
  scene: [BootScene],
}

export const startGame = (parent: string): Game => new Game({ ...config, parent })
