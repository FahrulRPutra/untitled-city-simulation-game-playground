import { createWorld } from './world/World'

const container = document.getElementById('app')
if (!container) {
  throw new Error('Missing #app mount point in index.html')
}

const world = createWorld(container)
world.start()

window.addEventListener('beforeunload', () => {
  world.dispose()
})
