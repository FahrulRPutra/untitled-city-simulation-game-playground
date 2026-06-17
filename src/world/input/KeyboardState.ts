export type WheelListener = (event: WheelEvent) => void

export class KeyboardState {
  private readonly keys = new Set<string>()
  private readonly wheelListeners = new Set<WheelListener>()
  private readonly onKeyDown = (e: KeyboardEvent): void => {
    this.keys.add(e.code)
  }
  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code)
  }
  private readonly onBlur = (): void => {
    this.keys.clear()
  }
  private readonly onWheel = (e: WheelEvent): void => {
    for (const listener of this.wheelListeners) listener(e)
  }

  constructor() {
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('blur', this.onBlur)
    window.addEventListener('wheel', this.onWheel, { passive: false })
  }

  get forward(): boolean {
    return this.keys.has('KeyW')
  }

  get backward(): boolean {
    return this.keys.has('KeyS')
  }

  get left(): boolean {
    return this.keys.has('KeyA')
  }

  get right(): boolean {
    return this.keys.has('KeyD')
  }

  get rotateLeft(): boolean {
    return this.keys.has('KeyQ')
  }

  get rotateRight(): boolean {
    return this.keys.has('KeyE')
  }

  get tiltRaise(): boolean {
    return this.keys.has('KeyR')
  }

  get tiltLower(): boolean {
    return this.keys.has('KeyF')
  }

  hasPanInput(): boolean {
    return this.forward || this.backward || this.left || this.right
  }

  rotateDelta(): number {
    let delta = 0
    if (this.rotateLeft) delta -= 1
    if (this.rotateRight) delta += 1
    return delta
  }

  tiltDelta(): number {
    let delta = 0
    if (this.tiltRaise) delta += 1
    if (this.tiltLower) delta -= 1
    return delta
  }

  addWheelListener(listener: WheelListener): void {
    this.wheelListeners.add(listener)
  }

  removeWheelListener(listener: WheelListener): void {
    this.wheelListeners.delete(listener)
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('blur', this.onBlur)
    window.removeEventListener('wheel', this.onWheel)
    this.wheelListeners.clear()
  }
}
