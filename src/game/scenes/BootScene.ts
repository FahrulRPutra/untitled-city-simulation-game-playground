import { Scene } from 'phaser'

export class BootScene extends Scene {
  constructor() {
    super('BootScene')
  }

  create(): void {
    const { width, height } = this.scale

    this.add
      .text(width / 2, height / 2, 'Untitled City Sim', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '48px',
        color: '#ffffff',
      })
      .setOrigin(0.5)

    this.add
      .text(width / 2, height / 2 + 48, 'playground ready', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '18px',
        color: '#9ca3af',
      })
      .setOrigin(0.5)
  }
}
