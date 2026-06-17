import { PerspectiveCamera, Vector3 } from 'three'

import { KeyboardState } from './input/KeyboardState'

const PI = Math.PI
const HALF_PI = PI / 2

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
  phiMin: number
  phiMax: number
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
  phiMin: 0.1,
  phiMax: HALF_PI - 0.05,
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
    this.applyToCamera()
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
    this.targetPhi = Math.min(this.config.phiMax, Math.max(this.config.phiMin, this.targetPhi))

    this.targetRadius *= Math.exp(-this.wheelDelta * this.config.zoomSpeed)
    this.targetRadius = Math.min(
      this.config.radiusMax,
      Math.max(this.config.radiusMin, this.targetRadius),
    )
    this.wheelDelta = 0

    this.radius += (this.targetRadius - this.radius) * this.config.smoothing
    this.theta += (this.targetTheta - this.theta) * this.config.smoothing
    this.phi += (this.targetPhi - this.phi) * this.config.smoothing
    this.phi = Math.min(this.config.phiMax, Math.max(this.config.phiMin, this.phi))

    if (this.keyboard.hasPanInput()) {
      this.computePanAxes()
      const speed = this.config.panSpeed * delta
      if (this.keyboard.forward) this.target.addScaledVector(this.tmpForward, speed)
      if (this.keyboard.backward) this.target.addScaledVector(this.tmpForward, -speed)
      if (this.keyboard.right) this.target.addScaledVector(this.tmpRight, speed)
      if (this.keyboard.left) this.target.addScaledVector(this.tmpRight, -speed)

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
    const sinPhi = Math.sin(this.phi)
    const offsetX = -this.radius * sinPhi * Math.sin(this.theta)
    const offsetZ = -this.radius * sinPhi * Math.cos(this.theta)
    const lenSq = offsetX * offsetX + offsetZ * offsetZ
    if (lenSq < 1e-6) {
      this.tmpForward.set(0, 0, -1)
      this.tmpRight.set(1, 0, 0)
      return
    }
    const inv = 1 / Math.sqrt(lenSq)
    this.tmpForward.set(offsetX * inv, 0, offsetZ * inv)
    this.tmpRight.set(-this.tmpForward.z, 0, this.tmpForward.x)
  }

  private applyToCamera(): void {
    const sinPhi = Math.sin(this.phi)
    this.camera.position.set(
      this.target.x + this.radius * sinPhi * Math.sin(this.theta),
      this.target.y + this.radius * Math.cos(this.phi),
      this.target.z + this.radius * sinPhi * Math.cos(this.theta),
    )
    this.camera.lookAt(this.target)
    this.camera.updateMatrixWorld()
  }
}
