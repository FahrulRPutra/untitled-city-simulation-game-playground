import { PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from 'three'

import { RoadNetwork, Vec2, snapPoint } from './RoadNetwork'
import { RoadRenderer } from './RoadRenderer'

const GROUND_PLANE = new Plane(new Vector3(0, 1, 0), 0)
const HALF_GROUND = 500

export class RoadController {
  readonly network = new RoadNetwork()
  readonly renderer = new RoadRenderer()
  private readonly raycaster = new Raycaster()
  private readonly ndc = new Vector2()
  private readonly hit = new Vector3()
  private handlers: {
    el: HTMLElement
    onClick: (e: MouseEvent) => void
    onMove: (e: PointerEvent) => void
    onLeave: () => void
    onKey: (e: KeyboardEvent) => void
  } | null = null
  private mouseOver = false
  private mouseGround: Vec2 | null = null
  private camera: PerspectiveCamera | null = null

  attach(canvas: HTMLElement, camera: PerspectiveCamera): void {
    this.detach()
    this.camera = camera
    const onClick = (e: MouseEvent): void => this.handleClick(canvas, e)
    const onMove = (e: PointerEvent): void => this.handleMove(canvas, e)
    const onLeave = (): void => {
      this.mouseOver = false
      this.mouseGround = null
    }
    const onKey = (e: KeyboardEvent): void => this.handleKey(e)
    canvas.addEventListener('click', onClick)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    window.addEventListener('keydown', onKey)
    this.handlers = { el: canvas, onClick, onMove, onLeave, onKey }
  }

  detach(): void {
    if (!this.handlers) return
    const { el, onClick, onMove, onLeave, onKey } = this.handlers
    el.removeEventListener('click', onClick)
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('keydown', onKey)
    this.handlers = null
    this.camera = null
  }

  update(): void {
    this.renderer.sync(this.network)
    const from = this.network.pending !== null ? this.network.nodes.get(this.network.pending) : null
    if (from && this.mouseGround && this.mouseOver) {
      this.renderer.setRubberBand(from.position, this.mouseGround)
    } else {
      this.renderer.setRubberBand(null, null)
    }
  }

  hasCursorOverCanvas(): boolean {
    return this.mouseOver
  }

  dispose(): void {
    this.detach()
    this.renderer.dispose()
  }

  private handleClick(canvas: HTMLElement, event: MouseEvent): void {
    const p = this.pickGround(canvas, event)
    if (!p) return
    this.network.click(p)
  }

  private handleMove(canvas: HTMLElement, event: PointerEvent): void {
    this.mouseOver = true
    this.mouseGround = this.pickGround(canvas, event)
  }

  private handleKey(event: KeyboardEvent): void {
    if (event.code === 'Escape') {
      this.network.cancel()
    }
  }

  private pickGround(canvas: HTMLElement, event: MouseEvent): Vec2 | null {
    if (!this.camera) return null
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    this.ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.ndc.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1)
    this.raycaster.setFromCamera(this.ndc, this.camera)
    const hit = this.raycaster.ray.intersectPlane(GROUND_PLANE, this.hit)
    if (!hit) return null
    if (Math.abs(hit.x) > HALF_GROUND || Math.abs(hit.z) > HALF_GROUND) return null
    return snapPoint(hit.x, hit.z)
  }
}
