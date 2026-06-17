export class AxisGizmo {
  readonly root: HTMLElement
  private readonly xLine: SVGLineElement
  private readonly yLine: SVGLineElement
  private readonly zLine: SVGLineElement
  private readonly xLabel: SVGTextElement
  private readonly yLabel: SVGTextElement
  private readonly zLabel: SVGTextElement

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div')
    this.root.id = 'gizmo'

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '-50 -50 100 100')
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')

    this.xLine = this.makeLine('axis-x')
    svg.appendChild(this.xLine)
    this.yLine = this.makeLine('axis-y')
    svg.appendChild(this.yLine)
    this.zLine = this.makeLine('axis-z')
    svg.appendChild(this.zLine)

    this.xLabel = this.makeLabel('axis-label-x', 'X')
    svg.appendChild(this.xLabel)
    this.yLabel = this.makeLabel('axis-label-y', 'Y')
    svg.appendChild(this.yLabel)
    this.zLabel = this.makeLabel('axis-label-z', 'Z')
    svg.appendChild(this.zLabel)

    this.root.appendChild(svg)
    parent.appendChild(this.root)
  }

  update(theta: number, phi: number): void {
    const length = 36
    const sinPhi = Math.sin(phi)
    const cosPhi = Math.cos(phi)
    const sinT = Math.sin(theta)
    const cosT = Math.cos(theta)

    const xSx = cosT
    const xSy = -sinT * cosPhi
    const ySx = 0
    const ySy = sinPhi
    const zSx = -sinT
    const zSy = -cosT * cosPhi

    this.placeLine(this.xLine, xSx, xSy, length)
    this.placeLine(this.yLine, ySx, ySy, length)
    this.placeLine(this.zLine, zSx, zSy, length)
    this.placeLabel(this.xLabel, xSx, xSy, length)
    this.placeLabel(this.yLabel, ySx, ySy, length)
    this.placeLabel(this.zLabel, zSx, zSy, length)
  }

  dispose(): void {
    this.root.remove()
  }

  private makeLine(cls: string): SVGLineElement {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.setAttribute('class', `axis ${cls}`)
    line.setAttribute('x1', '0')
    line.setAttribute('y1', '0')
    line.setAttribute('x2', '0')
    line.setAttribute('y2', '0')
    return line
  }

  private makeLabel(cls: string, text: string): SVGTextElement {
    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    label.setAttribute('class', `axis-label ${cls}`)
    label.textContent = text
    return label
  }

  private placeLine(line: SVGLineElement, sx: number, sy: number, length: number): void {
    line.setAttribute('x2', (sx * length).toFixed(2))
    line.setAttribute('y2', (-sy * length).toFixed(2))
  }

  private placeLabel(label: SVGTextElement, sx: number, sy: number, length: number): void {
    const padding = 5
    label.setAttribute('x', (sx * (length + padding)).toFixed(2))
    label.setAttribute('y', (-sy * (length + padding) + 3).toFixed(2))
  }
}
