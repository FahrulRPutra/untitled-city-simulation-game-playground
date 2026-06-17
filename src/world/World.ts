import { Color, PerspectiveCamera, Scene, WebGLRenderer } from 'three'

import { AxisGizmo } from './AxisGizmo'
import { RoadDebugPanel } from './debug/RoadDebugPanel'
import { Ground } from './Ground'
import { HybridCamera } from './HybridCamera'
import { Lighting } from './Lighting'
import { Telemetry } from './Telemetry'
import { KeyboardState } from './input/KeyboardState'
import { RoadController } from './road/RoadController'

export interface World {
  roadController: RoadController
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

  const roadController = new RoadController()
  scene.add(roadController.renderer.group)
  roadController.attach(renderer.domElement, camera)

  const telemetry = new Telemetry(container)
  const gizmo = new AxisGizmo(container)
  const debugPanel = new RoadDebugPanel(container)

  const keyboard = new KeyboardState()
  hybrid.bindKeyboard(keyboard)

  const resize = (): void => {
    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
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
    roadController.update()

    const attitude = hybrid.getAttitude()
    const roadStats = roadController.network.stats()
    debugPanel.update(roadController.network, now)
    gizmo.update(attitude.theta, attitude.phi)
    telemetry.update(
      {
        position: camera.position,
        theta: attitude.theta,
        phi: attitude.phi,
        radius: attitude.radius,
        roadNodes: roadStats.nodes,
        roadEdges: roadStats.edges,
      },
      hybrid.getTarget(),
    )

    renderer.render(scene, camera)

    rafId = requestAnimationFrame(loop)
  }

  return {
    roadController,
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
      roadController.dispose()
      gizmo.dispose()
      debugPanel.dispose()
      ground.dispose()
      lighting.dispose()
      telemetry.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
