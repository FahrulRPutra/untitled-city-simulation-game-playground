import { BoxGeometry, CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three'

import { RoadNetwork, Vec2 } from './RoadNetwork'

const NODE_RADIUS = 8
const NODE_Y = 0.05
const EDGE_Y = 0.04
const EDGE_WIDTH = 1.5
const EDGE_THICKNESS = 0.1
const RUBBER_BAND_OPACITY = 0.55

const NODE_COLOR = new Color(0xffffff)
const EDGE_COLOR = new Color(0xffffff)
const RUBBER_BAND_COLOR = new Color(0xffffff)

const worldPos = (p: Vec2, y: number): Vector3 => new Vector3(p.x, y, p.z)

const midAndLength = (a: Vector3, b: Vector3, outMid: Vector3): number => {
  outMid.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)
  const dx = b.x - a.x
  const dz = b.z - a.z
  return Math.sqrt(dx * dx + dz * dz)
}

export class RoadRenderer {
  readonly group: Group
  private readonly nodeGeometry: CircleGeometry
  private readonly nodeMaterial: MeshBasicMaterial
  private readonly edgeMaterial: MeshBasicMaterial
  private readonly rubberBandMaterial: MeshBasicMaterial
  private readonly nodeMesh = new Map<number, Mesh>()
  private readonly edgeMesh = new Map<number, Mesh>()
  private readonly edgeGeometry = new Map<number, BoxGeometry>()
  private readonly rubberBand: Mesh
  private readonly tmpA = new Vector3()
  private readonly tmpB = new Vector3()
  private readonly tmpMid = new Vector3()
  private readonly tmpAxis = new Vector3(0, 1, 0)
  private readonly tmpDir = new Vector3()

  constructor() {
    this.group = new Group()
    this.group.name = 'RoadNetwork'

    this.nodeGeometry = new CircleGeometry(NODE_RADIUS, 24)
    this.nodeGeometry.rotateX(-Math.PI / 2)

    this.nodeMaterial = new MeshBasicMaterial({ color: NODE_COLOR, side: 2 })

    this.edgeMaterial = new MeshBasicMaterial({ color: EDGE_COLOR })
    this.rubberBandMaterial = new MeshBasicMaterial({
      color: RUBBER_BAND_COLOR,
      transparent: true,
      opacity: RUBBER_BAND_OPACITY,
    })

    this.rubberBand = this.createRubberBandMesh()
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
    const length = midAndLength(this.tmpA, this.tmpB, this.tmpMid)
    this.orientAndScale(this.rubberBand, this.tmpA, this.tmpB, this.tmpMid, length)
    this.rubberBand.visible = length > 0.01
  }

  dispose(): void {
    for (const mesh of this.nodeMesh.values()) {
      mesh.geometry.dispose()
    }
    for (const geom of this.edgeGeometry.values()) {
      geom.dispose()
    }
    this.nodeGeometry.dispose()
    this.nodeMaterial.dispose()
    this.edgeMaterial.dispose()
    this.rubberBandMaterial.dispose()
    this.rubberBand.geometry.dispose()
    this.nodeMesh.clear()
    this.edgeMesh.clear()
    this.edgeGeometry.clear()
  }

  private syncNodes(network: RoadNetwork): void {
    const seen = new Set<number>()
    for (const node of network.nodes.values()) {
      seen.add(node.id)
      let mesh = this.nodeMesh.get(node.id)
      if (!mesh) {
        mesh = new Mesh(this.nodeGeometry, this.nodeMaterial)
        mesh.name = `RoadNode#${node.id}`
        mesh.frustumCulled = false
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
      const a = network.nodes.get(edge.from)
      const b = network.nodes.get(edge.to)
      if (!a || !b) continue
      this.tmpA.copy(worldPos(a.position, EDGE_Y))
      this.tmpB.copy(worldPos(b.position, EDGE_Y))
      const length = midAndLength(this.tmpA, this.tmpB, this.tmpMid)
      let mesh = this.edgeMesh.get(edge.id)
      let geometry = this.edgeGeometry.get(edge.id)
      if (!mesh || !geometry || Math.abs(geometry.parameters.depth - length) > 0.01) {
        if (geometry) geometry.dispose()
        geometry = new BoxGeometry(EDGE_WIDTH, EDGE_THICKNESS, Math.max(length, 0.01))
        if (mesh) {
          mesh.geometry = geometry
        } else {
          mesh = new Mesh(geometry, this.edgeMaterial)
          mesh.name = `RoadEdge#${edge.id}`
          mesh.frustumCulled = false
          this.edgeMesh.set(edge.id, mesh)
          this.group.add(mesh)
        }
        this.edgeGeometry.set(edge.id, geometry)
      }
      this.orientAndScale(mesh, this.tmpA, this.tmpB, this.tmpMid, length)
    }
    for (const [id, mesh] of this.edgeMesh) {
      if (!seen.has(id)) {
        this.group.remove(mesh)
        const geom = this.edgeGeometry.get(id)
        if (geom) geom.dispose()
        this.edgeGeometry.delete(id)
        this.edgeMesh.delete(id)
      }
    }
  }

  private createRubberBandMesh(): Mesh {
    const geometry = new BoxGeometry(EDGE_WIDTH, EDGE_THICKNESS, 0.01)
    const mesh = new Mesh(geometry, this.rubberBandMaterial)
    mesh.name = 'RubberBand'
    mesh.visible = false
    return mesh
  }

  private orientAndScale(mesh: Mesh, a: Vector3, b: Vector3, mid: Vector3, length: number): void {
    mesh.position.copy(mid)
    mesh.scale.set(1, 1, 1)
    if (length < 0.01) {
      mesh.quaternion.identity()
      return
    }
    this.tmpDir.set(b.x - a.x, 0, b.z - a.z).normalize()
    const angle = Math.atan2(this.tmpDir.x, this.tmpDir.z)
    mesh.quaternion.setFromAxisAngle(this.tmpAxis, angle)
  }
}
