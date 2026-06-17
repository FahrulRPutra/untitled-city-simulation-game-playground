import { Vector3 } from 'three'

export interface Attitude {
  position: Vector3
  theta: number
  phi: number
  radius: number
  roadNodes: number
  roadEdges: number
}

export class Telemetry {
  private readonly root: HTMLElement
  private readonly posLine: HTMLElement
  private readonly attLine: HTMLElement
  private readonly tgtLine: HTMLElement
  private readonly roadLine: HTMLElement

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div')
    this.root.id = 'telemetry'

    this.posLine = document.createElement('div')
    this.posLine.className = 'tel-row'
    this.root.appendChild(this.posLine)

    this.tgtLine = document.createElement('div')
    this.tgtLine.className = 'tel-row'
    this.root.appendChild(this.tgtLine)

    this.attLine = document.createElement('div')
    this.attLine.className = 'tel-row'
    this.root.appendChild(this.attLine)

    this.roadLine = document.createElement('div')
    this.roadLine.className = 'tel-row'
    this.root.appendChild(this.roadLine)

    parent.appendChild(this.root)
  }

  get element(): HTMLElement {
    return this.root
  }

  update(attitude: Attitude, target: Vector3): void {
    const fmt = (v: number): string => v.toFixed(1).padStart(7)
    this.posLine.innerHTML =
      `<span class="tel-label">cam</span>` +
      `<span class="tel-axis x">X</span>${fmt(attitude.position.x)}` +
      `<span class="tel-axis y">Y</span>${fmt(attitude.position.y)}` +
      `<span class="tel-axis z">Z</span>${fmt(attitude.position.z)}`

    this.tgtLine.innerHTML =
      `<span class="tel-label">tgt</span>` +
      `<span class="tel-axis x">X</span>${fmt(target.x)}` +
      `<span class="tel-axis y">Y</span>${fmt(target.y)}` +
      `<span class="tel-axis z">Z</span>${fmt(target.z)}`

    const yawDeg = ((attitude.theta * 180) / Math.PI) % 360
    const pitchDeg = (attitude.phi * 180) / Math.PI
    const radius = attitude.radius
    this.attLine.innerHTML =
      `<span class="tel-label">att</span>` +
      `yaw ${fmt(yawDeg)}° ` +
      `pitch ${fmt(pitchDeg)}° ` +
      `r ${fmt(radius)}`

    this.roadLine.innerHTML =
      `<span class="tel-label">road</span>` +
      `nodes ${String(attitude.roadNodes).padStart(3)} ` +
      `edges ${String(attitude.roadEdges).padStart(3)} ` +
      `<span class="tel-hint">click to place · esc to cancel</span>`
  }

  dispose(): void {
    this.root.remove()
  }
}
