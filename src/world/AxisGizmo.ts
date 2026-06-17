import { ArrowHelper, Camera, Color, Group, Vector3 } from 'three'

const SCREEN_FRACTION = 0.18
const MIN_SCALE = 0.15
const MAX_SCALE = 8
const CAMERA_OFFSET_DISTANCE = 1
const POSITION_BIAS_X = 0.45
const POSITION_BIAS_Y = -0.4

export class AxisGizmo {
  readonly group: Group
  private readonly arrows: ArrowHelper[] = []
  private readonly tmpForward = new Vector3()
  private readonly tmpRight = new Vector3()
  private readonly tmpUp = new Vector3()
  private readonly tmpOrigin = new Vector3()

  constructor() {
    this.group = new Group()
    this.group.name = 'AxisGizmo'
    this.group.renderOrder = 999

    const length = 1
    const headLength = 0.25
    const headWidth = 0.15

    this.addAxis(new Vector3(1, 0, 0), new Color(0xef4444), length, headLength, headWidth)
    this.addAxis(new Vector3(0, 1, 0), new Color(0x22c55e), length, headLength, headWidth)
    this.addAxis(new Vector3(0, 0, 1), new Color(0x3b82f6), length, headLength, headWidth)
  }

  update(camera: Camera): void {
    if (!(camera instanceof Camera)) return
    const persp = camera as Camera & { fov: number; aspect: number }
    this.tmpForward.set(0, 0, -1).applyQuaternion(camera.quaternion)
    this.tmpRight.set(1, 0, 0).applyQuaternion(camera.quaternion)
    this.tmpUp.set(0, 1, 0).applyQuaternion(camera.quaternion)

    const halfH = Math.tan((persp.fov * Math.PI) / 360)
    const halfW = halfH * persp.aspect
    const offsetX = this.tmpRight.clone().multiplyScalar(halfW * POSITION_BIAS_X)
    const offsetY = this.tmpUp.clone().multiplyScalar(halfH * -POSITION_BIAS_Y)
    const offsetZ = this.tmpForward.clone().multiplyScalar(CAMERA_OFFSET_DISTANCE)
    this.group.position.copy(camera.position).add(offsetX).add(offsetY).add(offsetZ)

    const distance = this.group.position.distanceTo(camera.position)
    const worldHeight = 2 * distance * halfH
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, worldHeight * SCREEN_FRACTION))
    this.group.scale.setScalar(scale)
  }

  dispose(): void {
    for (const arrow of this.arrows) {
      arrow.dispose()
    }
    this.arrows.length = 0
  }

  private addAxis(
    direction: Vector3,
    color: Color,
    length: number,
    headLength: number,
    headWidth: number,
  ): void {
    this.tmpOrigin.set(0, 0, 0)
    const arrow = new ArrowHelper(
      direction,
      this.tmpOrigin,
      length,
      color.getHex(),
      headLength,
      headWidth,
    )
    const lineMaterial = Array.isArray(arrow.line.material)
      ? arrow.line.material[0]
      : arrow.line.material
    const coneMaterial = Array.isArray(arrow.cone.material)
      ? arrow.cone.material[0]
      : arrow.cone.material
    if (lineMaterial) lineMaterial.depthTest = false
    if (coneMaterial) coneMaterial.depthTest = false
    arrow.line.renderOrder = 999
    arrow.cone.renderOrder = 999
    this.arrows.push(arrow)
    this.group.add(arrow)
  }
}
