import { RoadNetwork, Vec2 } from '../road/RoadNetwork'

const UPDATE_INTERVAL_MS = 100

export class RoadDebugPanel {
  private readonly root: HTMLElement
  private readonly header: HTMLElement
  private readonly edgesPre: HTMLPreElement
  private readonly nodesPre: HTMLPreElement
  private lastUpdate = 0

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div')
    this.root.id = 'road-debug'

    const title = document.createElement('div')
    title.className = 'rd-title'
    title.textContent = 'road graph'
    this.root.appendChild(title)

    this.header = document.createElement('div')
    this.header.className = 'rd-header'
    this.root.appendChild(this.header)

    const sections = document.createElement('div')
    sections.className = 'rd-sections'

    const edgesWrap = document.createElement('div')
    edgesWrap.className = 'rd-section'
    const edgesLabel = document.createElement('div')
    edgesLabel.className = 'rd-label'
    edgesLabel.textContent = 'edges'
    edgesWrap.appendChild(edgesLabel)
    this.edgesPre = document.createElement('pre')
    this.edgesPre.className = 'rd-pre'
    edgesWrap.appendChild(this.edgesPre)
    sections.appendChild(edgesWrap)

    const nodesWrap = document.createElement('div')
    nodesWrap.className = 'rd-section'
    const nodesLabel = document.createElement('div')
    nodesLabel.className = 'rd-label'
    nodesLabel.textContent = 'nodes'
    nodesWrap.appendChild(nodesLabel)
    this.nodesPre = document.createElement('pre')
    this.nodesPre.className = 'rd-pre'
    nodesWrap.appendChild(this.nodesPre)
    sections.appendChild(nodesWrap)

    this.root.appendChild(sections)
    parent.appendChild(this.root)
  }

  update(network: RoadNetwork, now: number): void {
    if (now - this.lastUpdate < UPDATE_INTERVAL_MS) return
    this.lastUpdate = now

    this.renderHeader(network)
    this.renderEdges(network)
    this.renderNodes(network)
  }

  dispose(): void {
    this.root.remove()
  }

  private renderHeader(network: RoadNetwork): void {
    const pending = network.pending
    const pendingStr = pending === null ? '–' : `#${pending}`
    this.header.innerHTML =
      `<span class="rd-pill">nodes ${pad(network.nodes.size, 3)}</span>` +
      `<span class="rd-pill">edges ${pad(network.edges.size, 3)}</span>` +
      `<span class="rd-pill rd-pending">pending ${pendingStr}</span>`
  }

  private renderEdges(network: RoadNetwork): void {
    if (network.edges.size === 0) {
      this.edgesPre.textContent = '(none)'
      return
    }
    const lines: string[] = []
    const sorted = [...network.edges.values()].sort((a, b) => a.id - b.id)
    const nodeById = network.nodes
    for (const edge of sorted) {
      const a = nodeById.get(edge.from)
      const b = nodeById.get(edge.to)
      const len = a && b ? distance(a.position, b.position) : 0
      lines.push(
        `#${pad(edge.id, 2)}  ${pad(edge.from, 3)} -> ${pad(edge.to, 3)}  len ${len.toFixed(1)}`,
      )
    }
    this.edgesPre.textContent = lines.join('\n')
  }

  private renderNodes(network: RoadNetwork): void {
    if (network.nodes.size === 0) {
      this.nodesPre.textContent = '(none)'
      return
    }
    const lines: string[] = []
    const sorted = [...network.nodes.values()].sort((a, b) => a.id - b.id)
    for (const node of sorted) {
      const marker = node.id === network.pending ? '*' : ' '
      lines.push(
        `${marker}#${pad(node.id, 3)}  (${padNum(node.position.x, 5)}, ${padNum(node.position.z, 5)})`,
      )
    }
    this.nodesPre.textContent = lines.join('\n')
  }
}

const pad = (n: number, width: number): string => String(n).padStart(width, ' ')
const padNum = (n: number, width: number): string => n.toFixed(1).padStart(width, ' ')

const distance = (a: Vec2, b: Vec2): number => {
  const dx = a.x - b.x
  const dz = a.z - b.z
  return Math.sqrt(dx * dx + dz * dz)
}
