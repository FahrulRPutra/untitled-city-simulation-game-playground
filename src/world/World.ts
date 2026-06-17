import { Color, PerspectiveCamera, Scene, WebGLRenderer } from 'three'

import { AxisGizmo } from './AxisGizmo'
import { Ground } from './Ground'
import { HybridCamera } from './HybridCamera'
import { Lighting } from './Lighting'
import { Telemetry } from './Telemetry'
import { KeyboardState } from './input/KeyboardState'

export interface World {
  start: () => void
  dispose: () => void
}

export const createWorld = (container: HTMLElement): World => {
  const scene = new Scene()
  scene.background = new Color(0x0a0a0a)

  const camera = new PerspectiveCamera(50, 1, 0.1, 5000)
  const hybrid = new HybridCamera(camera)

  const renderer = new WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  container.appendChild(renderer.domElement)

  const ground = new Ground()
  scene.add(ground.mesh)
  scene.add(ground.grid)

  const lighting = new Lighting()
  scene.add(lighting.group)

  const gizmo = new AxisGizmo()
  scene.add(gizmo.group)

  const telemetry = new Telemetry(container)

  const keyboard = new KeyboardState()
  hybrid.bindKeyboard(keyboard)

  const resize = (): void => {
    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    gizmo.setAnchorByPanel(telemetry.element, width, height)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(container)
  window.addEventListener('resize', resize)
  resize()

  let rafId = 0
  let lastTime = performance.now()
  const loop = (now: number): void => {
    const delta = Math.min((now - lastTime) / 1000, 0.1)
    lastTime = now

    hybrid.update(delta)
    gizmo.update(
      camera,
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    )

    const attitude = hybrid.getAttitude()
    telemetry.update(
      {
        position: camera.position,
        theta: attitude.theta,
        phi: attitude.phi,
        radius: attitude.radius,
      },
      hybrid.getTarget(),
    )

    renderer.render(scene, camera)

    rafId = requestAnimationFrame(loop)
  }

  return {
    start: () => {
      lastTime = performance.now()
      rafId = requestAnimationFrame(loop)
    },
    dispose: () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      window.removeEventListener('resize', resize)
      keyboard.dispose()
      hybrid.dispose()
      gizmo.dispose()
      ground.dispose()
      lighting.dispose()
      telemetry.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
