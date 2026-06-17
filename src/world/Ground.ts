import { GridHelper, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three'

export class Ground {
  readonly mesh: Mesh
  readonly grid: GridHelper
  private readonly material: MeshStandardMaterial

  constructor() {
    const size = 1000
    const geometry = new PlaneGeometry(size, size, 1, 1)
    geometry.rotateX(-Math.PI / 2)

    this.material = new MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.92,
      metalness: 0.0,
    })

    this.mesh = new Mesh(geometry, this.material)
    this.mesh.receiveShadow = true
    this.mesh.name = 'Ground'

    this.grid = new GridHelper(size, 50, 0x4b5563, 0x374151)
    this.grid.position.y = 0.01
    this.grid.name = 'GroundGrid'
  }

  dispose(): void {
    this.mesh.geometry.dispose()
    this.material.dispose()
    this.grid.geometry.dispose()
    ;(this.grid.material as { dispose: () => void }).dispose()
  }
}
