import { Group, HemisphereLight, DirectionalLight } from 'three'

export class Lighting {
  readonly group: Group
  private readonly sun: DirectionalLight

  constructor() {
    this.group = new Group()
    this.group.name = 'Lighting'

    const hemi = new HemisphereLight(0xbfd4ff, 0x1a1a1a, 0.6)
    hemi.name = 'Hemi'
    this.group.add(hemi)

    this.sun = new DirectionalLight(0xffffff, 1.1)
    this.sun.name = 'Sun'
    this.sun.position.set(400, 600, 300)
    this.sun.target.position.set(0, 0, 0)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.camera.near = 1
    this.sun.shadow.camera.far = 2000
    this.sun.shadow.camera.left = -700
    this.sun.shadow.camera.right = 700
    this.sun.shadow.camera.top = 700
    this.sun.shadow.camera.bottom = -700
    this.sun.shadow.bias = -0.0005
    this.group.add(this.sun)
    this.group.add(this.sun.target)
  }

  dispose(): void {
    this.sun.shadow.dispose()
  }
}
