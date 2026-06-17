import {
  BufferGeometry,
  CircleGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  Vector3,
} from 'three'

import { RoadNetwork, RoadNode, Vec2 } from './RoadNetwork'

const NODE_RADIUS = 0.6
const NODE_Y = 0.05
const EDGE_Y = 0.04
const RUBBER_BAND_COLOR = new Color(0x9ca3af)
const NODE_COLOR = new Color(0xffffff)
const EDGE_COLOR = new Color(0xffffff)

const worldPos = (p: Vec2, y: number): Vector3 => new Vector3(p.x, y, p.z)

export class RoadRenderer {
  readonly group: Group
  private readonly nodeGeometry: CircleGeometry
  private readonly nodeMaterial: MeshBasicMaterial
  private readonly edgeMaterial: LineBasicMaterial
  private readonly rubberBandMaterial: LineBasicMaterial
  private readonly nodeMesh = new Map<number, Mesh>()
  private readonly edgeLine = new Map<number, Line>()
  private readonly rubberBand: Line
  private readonly tmpA = new Vector3()
  private readonly tmpB = new Vector3()

  constructor() {
    this.group = new Group()
    this.group.name = 'RoadNetwork'

    this.nodeGeometry = new CircleGeometry(NODE_RADIUS, 20)
    this.nodeGeometry.rotateX(-Math.PI / 2)

    this.nodeMaterial = new MeshBasicMaterial({ color: NODE_COLOR })

    this.edgeMaterial = new LineBasicMaterial({ color: EDGE_COLOR })
    this.rubberBandMaterial = new LineBasicMaterial({ color: RUBBER_BAND_COLOR })

    this.rubberBand = this.createRubberBandLine()
    this.group.add(this.rubberBand)
  }

  sync(network: RoadNetwork): void {
    this.syncNodes(network)
    this.syncEdges(network)
  }

  setRubberBand(from: Vec2 | null, to: Vec2 | null): void {
    if (!from || !to) {
      this.rubberBand.visible = false
      return
    }
    this.tmpA.copy(worldPos(from, EDGE_Y))
    this.tmpB.copy(worldPos(to, EDGE_Y))
    const positions = this.rubberBand.geometry.getAttribute('position') as Float32BufferAttribute
    positions.setXYZ(0, this.tmpA.x, this.tmpA.y, this.tmpA.z)
    positions.setXYZ(1, this.tmpB.x, this.tmpB.y, this.tmpB.z)
    positions.needsUpdate = true
    this.rubberBand.geometry.computeBoundingSphere()
    this.rubberBand.visible = true
  }

  dispose(): void {
    for (const mesh of this.nodeMesh.values()) {
      mesh.geometry.dispose()
    }
    this.nodeGeometry.dispose()
    this.nodeMaterial.dispose()
    this.edgeMaterial.dispose()
    this.rubberBandMaterial.dispose()
    for (const line of this.edgeLine.values()) {
      line.geometry.dispose()
    }
    this.rubberBand.geometry.dispose()
    this.nodeMesh.clear()
    this.edgeLine.clear()
  }

  private syncNodes(network: RoadNetwork): void {
    const seen = new Set<number>()
    for (const node of network.nodes.values()) {
      seen.add(node.id)
      let mesh = this.nodeMesh.get(node.id)
      if (!mesh) {
        mesh = new Mesh(this.nodeGeometry, this.nodeMaterial)
        mesh.name = `RoadNode#${node.id}`
        this.nodeMesh.set(node.id, mesh)
        this.group.add(mesh)
      }
      mesh.position.copy(worldPos(node.position, NODE_Y))
    }
    for (const [id, mesh] of this.nodeMesh) {
      if (!seen.has(id)) {
        this.group.remove(mesh)
        this.nodeMesh.delete(id)
      }
    }
  }

  private syncEdges(network: RoadNetwork): void {
    const seen = new Set<number>()
    for (const edge of network.edges.values()) {
      seen.add(edge.id)
      let line = this.edgeLine.get(edge.id)
      const a = network.nodes.get(edge.from)
      const b = network.nodes.get(edge.to)
      if (!a || !b) continue
      if (!line) {
        line = this.createEdgeLine()
        this.edgeLine.set(edge.id, line)
        this.group.add(line)
      }
      this.writeEdgeLine(line, a, b)
    }
    for (const [id, line] of this.edgeLine) {
      if (!seen.has(id)) {
        this.group.remove(line)
        line.geometry.dispose()
        this.edgeLine.delete(id)
      }
    }
  }

  private createEdgeLine(): Line {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3))
    const line = new Line(geometry, this.edgeMaterial)
    line.name = 'RoadEdge'
    return line
  }

  private createRubberBandLine(): Line {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3))
    const line = new Line(geometry, this.rubberBandMaterial)
    line.name = 'RubberBand'
    line.visible = false
    return line
  }

  private writeEdgeLine(line: Line, a: RoadNode, b: RoadNode): void {
    this.tmpA.copy(worldPos(a.position, EDGE_Y))
    this.tmpB.copy(worldPos(b.position, EDGE_Y))
    const positions = line.geometry.getAttribute('position') as Float32BufferAttribute
    positions.setXYZ(0, this.tmpA.x, this.tmpA.y, this.tmpA.z)
    positions.setXYZ(1, this.tmpB.x, this.tmpB.y, this.tmpB.z)
    positions.needsUpdate = true
    line.geometry.computeBoundingSphere()
  }
}
