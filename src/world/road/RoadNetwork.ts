import { GRID_CELL } from '../Ground'

export interface Vec2 {
  x: number
  z: number
}

export interface RoadNode {
  id: number
  position: Vec2
}

export interface RoadEdge {
  id: number
  from: number
  to: number
}

const SNAP_EPSILON_SQ = 0.01

const snap = (v: number): number => Math.round(v / GRID_CELL) * GRID_CELL

export const snapPoint = (x: number, z: number): Vec2 => ({
  x: snap(x),
  z: snap(z),
})

const samePoint = (a: Vec2, b: Vec2): boolean => {
  const dx = a.x - b.x
  const dz = a.z - b.z
  return dx * dx + dz * dz < SNAP_EPSILON_SQ
}

export class RoadNetwork {
  readonly nodes = new Map<number, RoadNode>()
  readonly edges = new Map<number, RoadEdge>()
  private readonly byPosition = new Map<string, number>()
  private nextId = 1
  pending: number | null = null

  stats(): { nodes: number; edges: number } {
    return { nodes: this.nodes.size, edges: this.edges.size }
  }

  private key(p: Vec2): string {
    return `${p.x.toFixed(4)}|${p.z.toFixed(4)}`
  }

  findNodeAt(p: Vec2): RoadNode | null {
    const id = this.byPosition.get(this.key(p))
    if (id === undefined) return null
    return this.nodes.get(id) ?? null
  }

  addNode(p: Vec2): { node: RoadNode; created: boolean } {
    const existing = this.findNodeAt(p)
    if (existing) return { node: existing, created: false }
    const id = this.nextId++
    const node: RoadNode = { id, position: { x: p.x, z: p.z } }
    this.nodes.set(id, node)
    this.byPosition.set(this.key(p), id)
    return { node, created: true }
  }

  addEdge(fromId: number, toId: number): RoadEdge | null {
    if (fromId === toId) return null
    for (const edge of this.edges.values()) {
      if (
        (edge.from === fromId && edge.to === toId) ||
        (edge.from === toId && edge.to === fromId)
      ) {
        return null
      }
    }
    const id = this.nextId++
    const edge: RoadEdge = { id, from: fromId, to: toId }
    this.edges.set(id, edge)
    return edge
  }

  click(p: Vec2): { node: RoadNode; edge: RoadEdge | null } {
    const { node, created } = this.addNode(p)
    let edge: RoadEdge | null = null
    if (
      this.pending !== null &&
      this.pending !== node.id &&
      created === false &&
      this.pendingExists()
    ) {
      edge = this.addEdge(this.pending, node.id)
    }
    if (edge || created) {
      this.pending = node.id
    }
    return { node, edge }
  }

  cancel(): void {
    this.pending = null
  }

  clear(): void {
    this.nodes.clear()
    this.edges.clear()
    this.byPosition.clear()
    this.pending = null
  }

  private pendingExists(): boolean {
    return this.pending !== null && this.nodes.has(this.pending)
  }
}

export const samePointUtil = samePoint
