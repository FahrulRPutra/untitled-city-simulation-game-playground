import { ArrowHelper, Color, Group, PerspectiveCamera, Vector3 } from 'three'

const GIZMO_DISTANCE = 1
const SCREEN_FRACTION = 0.07
const MIN_SCALE = 0.05
const MAX_SCALE = 8

export class AxisGizmo {
  readonly group: Group
  private readonly arrows: ArrowHelper[] = []
  private readonly tmpForward = new Vector3()
  private readonly tmpRight = new Vector3()
  private readonly tmpUp = new Vector3()
  private readonly tmpOrigin = new Vector3()
  private readonly tmpAnchor = new Vector3()
  private anchorXFrac = 0.92
  private anchorYFrac = 0.82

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

  setAnchorByPanel(
    panel: HTMLElement,
    viewportWidth: number,
    viewportHeight: number,
    gap = 20,
  ): void {
    const rect = panel.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const topY = rect.bottom + gap
    this.anchorXFrac = centerX / viewportWidth
    this.anchorYFrac = 1 - topY / viewportHeight
  }

  update(camera: PerspectiveCamera, viewportWidth: number, viewportHeight: number): void {
    if (!Number.isFinite(viewportWidth) || !Number.isFinite(viewportHeight)) return
    if (viewportWidth <= 0 || viewportHeight <= 0) return

    this.tmpForward.set(0, 0, -1).applyQuaternion(camera.quaternion)
    this.tmpRight.set(1, 0, 0).applyQuaternion(camera.quaternion)
    this.tmpUp.set(0, 1, 0).applyQuaternion(camera.quaternion)

    const vFov = (camera.fov * Math.PI) / 180
    const halfH = Math.tan(vFov / 2) * GIZMO_DISTANCE
    const halfW = halfH * camera.aspect
    const offsetX = (this.anchorXFrac * 2 - 1) * halfW
    const offsetY = (1 - this.anchorYFrac * 2) * halfH
    const offsetZ = -GIZMO_DISTANCE

    this.tmpAnchor
      .copy(camera.position)
      .addScaledVector(this.tmpRight, offsetX)
      .addScaledVector(this.tmpUp, offsetY)
      .addScaledVector(this.tmpForward, offsetZ)
    this.group.position.copy(this.tmpAnchor)

    const worldHeight = 2 * halfH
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
