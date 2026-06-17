import { PerspectiveCamera, Vector3 } from 'three'

import { KeyboardState } from './input/KeyboardState'

const PI = Math.PI
const HALF_PI = PI / 2
const TAU = PI * 2

export interface HybridCameraConfig {
  initialRadius: number
  initialTheta: number
  initialPhi: number
  panSpeed: number
  rotateSpeed: number
  tiltSpeed: number
  zoomSpeed: number
  radiusMin: number
  radiusMax: number
  smoothing: number
}

const DEFAULT_CONFIG: HybridCameraConfig = {
  initialRadius: 850,
  initialTheta: 0,
  initialPhi: PI / 4,
  panSpeed: 400,
  rotateSpeed: 1.5,
  tiltSpeed: 1.0,
  zoomSpeed: 0.0015,
  radiusMin: 50,
  radiusMax: 3000,
  smoothing: 0.15,
}

export class HybridCamera {
  private readonly camera: PerspectiveCamera
  private readonly config: HybridCameraConfig
  private readonly target: Vector3
  private radius: number
  private theta: number
  private phi: number
  private targetRadius: number
  private targetTheta: number
  private targetPhi: number
  private wheelDelta = 0
  private keyboard: KeyboardState | null = null
  private readonly tmpForward = new Vector3()
  private readonly tmpRight = new Vector3()
  private readonly tmpOffset = new Vector3()

  constructor(camera: PerspectiveCamera, config: Partial<HybridCameraConfig> = {}) {
    this.camera = camera
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.target = new Vector3(0, 0, 0)
    this.radius = this.config.initialRadius
    this.theta = this.config.initialTheta
    this.phi = this.config.initialPhi
    this.targetRadius = this.radius
    this.targetTheta = this.theta
    this.targetPhi = this.phi
    this.applyImmediate()
  }

  bindKeyboard(keyboard: KeyboardState): void {
    if (this.keyboard) this.keyboard.removeWheelListener(this.onWheel)
    this.keyboard = keyboard
    keyboard.addWheelListener(this.onWheel)
  }

  update(delta: number): void {
    if (!this.keyboard) {
      this.applyToCamera()
      return
    }

    this.targetTheta += this.keyboard.rotateDelta() * this.config.rotateSpeed * delta
    this.targetPhi += this.keyboard.tiltDelta() * this.config.tiltSpeed * delta
    this.targetRadius *= Math.exp(-this.wheelDelta * this.config.zoomSpeed)
    this.targetRadius = Math.min(
      this.config.radiusMax,
      Math.max(this.config.radiusMin, this.targetRadius),
    )
    this.wheelDelta = 0

    this.radius += (this.targetRadius - this.radius) * this.config.smoothing
    this.theta += (this.targetTheta - this.theta) * this.config.smoothing
    this.phi += (this.targetPhi - this.phi) * this.config.smoothing

    if (this.keyboard.hasPanInput()) {
      this.computePanAxes()
      const speed = this.config.panSpeed * delta
      if (this.keyboard.forward) this.target.addScaledVector(this.tmpRight, speed)
      if (this.keyboard.backward) this.target.addScaledVector(this.tmpRight, -speed)
      if (this.keyboard.right) this.target.addScaledVector(this.tmpForward, speed)
      if (this.keyboard.left) this.target.addScaledVector(this.tmpForward, -speed)

      const half = 500
      this.target.x = Math.min(half, Math.max(-half, this.target.x))
      this.target.z = Math.min(half, Math.max(-half, this.target.z))
      this.target.y = 0
    }

    this.applyToCamera()
  }

  dispose(): void {
    if (this.keyboard) {
      this.keyboard.removeWheelListener(this.onWheel)
      this.keyboard = null
    }
  }

  getAttitude(): { theta: number; phi: number; radius: number } {
    return { theta: this.theta, phi: this.phi, radius: this.radius }
  }

  getTarget(): Vector3 {
    return this.target
  }

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault()
    this.wheelDelta += event.deltaY
  }

  private computePanAxes(): void {
    this.tmpForward.set(Math.sin(this.theta), 0, Math.cos(this.theta))
    this.tmpRight.set(Math.cos(this.theta), 0, -Math.sin(this.theta))
  }

  private applyImmediate(): void {
    this.applyToCamera()
  }

  private applyToCamera(): void {
    const clampedPhi = Math.min(HALF_PI - 0.05, Math.max(0.1, this.phi))
    const sinPhi = Math.sin(clampedPhi)
    this.tmpOffset.set(
      this.radius * sinPhi * Math.sin(this.theta),
      this.radius * Math.cos(clampedPhi),
      this.radius * sinPhi * Math.cos(this.theta),
    )
    this.camera.position.copy(this.target).add(this.tmpOffset)
    this.camera.lookAt(this.target)
    this.camera.updateMatrixWorld()

    const wrapped = ((this.theta % TAU) + TAU) % TAU
    if (wrapped !== this.theta) this.theta = wrapped
  }
}
