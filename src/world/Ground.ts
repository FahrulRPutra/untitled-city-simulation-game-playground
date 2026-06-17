import { GridHelper, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three'

export const GROUND_SIZE = 1000
export const GRID_CELL = 5
const GRID_DIVISIONS = GROUND_SIZE / GRID_CELL

export class Ground {
  readonly mesh: Mesh
  readonly grid: GridHelper
  private readonly material: MeshStandardMaterial

  constructor() {
    const geometry = new PlaneGeometry(GROUND_SIZE, GROUND_SIZE, 1, 1)
    geometry.rotateX(-Math.PI / 2)

    this.material = new MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.92,
      metalness: 0.0,
    })

    this.mesh = new Mesh(geometry, this.material)
    this.mesh.receiveShadow = true
    this.mesh.name = 'Ground'

    this.grid = new GridHelper(GROUND_SIZE, GRID_DIVISIONS, 0x4b5563, 0x374151)
    this.grid.position.y = 0.01
    this.grid.name = 'GroundGrid'
  }

  dispose(): void {
    this.mesh.geometry.dispose()
    this.material.dispose()
    this.grid.geometry.dispose()
    const mat = this.grid.material as { dispose: () => void }
    mat.dispose()
  }
}
