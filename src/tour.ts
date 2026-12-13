import * as T from 'three'
import { V, XYZ } from './craft'

export const stories: {
  title: string
  location: string
  text: string
  anchor: XYZ
  walk: XYZ
  look: XYZ
}[] = [
  {
    title: 'Christ Church',
    location: 'Dutch Square',
    text: 'Look up at the date above the three arches. The Dutch finished this church in 1753. Its walls were once white, long before the red façades became a symbol of Melaka.',
    anchor: [23.88, 11.58, -3.7],
    walk: [13.2, 1.72, 9.9],
    look: [18, 7.82, -6],
  },
  {
    title: 'Tan Beng Swee Clock Tower',
    location: 'Dutch Square',
    text: 'In 1886, Tan Jiak Kim fulfilled his late father’s wish for a public clock. This gift from a Peranakan family still keeps time in the middle of the old Dutch quarter.',
    anchor: [3.4, 12.59, 0.91],
    walk: [10.36, 1.72, 9.76],
    look: [5.22, 6.27, -0.6],
  },
  {
    title: 'Queen Victoria’s Fountain',
    location: 'Dutch Square',
    text: 'Listen for the water beneath the sound of beca bells. This fountain commemorates Queen Victoria’s Diamond Jubilee and marks the British chapter of the square’s history.',
    anchor: [15.43, 3.75, 6.5],
    walk: [17.68, 1.72, 10.65],
    look: [13, 2.33, 5],
  },
  {
    title: 'The Stadthuys',
    location: 'Dutch Square',
    text: 'Stadthuys means city hall in Dutch. Governors once lived and worked behind its thick walls. Today, the building houses the Museum of History and Ethnography.',
    anchor: [26.38, 8.4, 4.93],
    walk: [18, 1.72, 7.54],
    look: [28.7, 4.8, 8.6],
  },
  {
    title: 'Jonker Street',
    location: 'Jalan Hang Jebat',
    text: 'Cross the bridge to the lanterns of Jalan Hang Jebat. Behind these narrow shopfronts, Peranakan families combined homes and businesses. Look for the patterned tiles under the shutters.',
    anchor: [-15.25, 7.1, -4.6],
    walk: [-19, 1.72, -15.46],
    look: [-36, 2.3, -15.4],
  },
  {
    title: 'Sungai Melaka',
    location: 'Melaka River',
    text: 'The river once carried goods between the strait and the trading town. Aboard the river cruise, watch how the backs of old shophouses have become a gallery of riverside murals.',
    anchor: [-7.58, 1.7, -3.6],
    walk: [-3.25, 3.5, -13.98],
    look: [-8, 0.88, 10],
  },
]
export const modeNames = ['Diorama', 'Street Stroll', 'River Cruise']
const clamp = T.MathUtils.clamp
const keys = new Set<string>()
const walkingKeys = [
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'ArrowLeft',
  'ArrowUp',
  'ArrowRight',
  'ArrowDown',
  'ShiftLeft',
  'ShiftRight',
]
export type Tour = ReturnType<typeof makeTour>

function allowed(x: number, z: number) {
  if (x < 0.5 && x > -13.5) return Math.abs(z + 15.4) < 1.95
  if (x <= -13.5) {
    if (x >= -16.04) return z > -39 && z < 21
    if (x < -57) return false
    return Math.abs(z + 15.4) < (x < -25 ? 1.73 : 4.69)
  }
  if (x > 25.98 || z > 20 || z < -18.65) return false
  if (Math.hypot(x - 5.22, z + 0.64) < 3.37 || Math.hypot(x - 13, z - 5) < 4.06) return false
  const localX = 0.936 * (x - 18.4) + 0.352 * (z + 6.7)
  const localZ = -0.352 * (x - 18.4) + 0.936 * (z + 6.7)
  if (Math.abs(localX) < 8.56 && localZ < 3.92) return false
  if (x < 2.37 && z < -3.51 && z > -9.84) return false
  if (x > 14.5 && Math.abs(z - 16) < 1.02) return false
  if ((x > 18 && z > 17.4) || (x < 2.14 && z > 5.02 && z < 13.4)) return false
  return true
}
export function makeTour(camera: T.PerspectiveCamera, boat: T.Group, canvas: HTMLCanvasElement) {
  const walk = V(),
    ideal = V(),
    aim = V(),
    rotation = new T.Quaternion()
  const focus = V(6.04, 6.88, 0.5),
    orbit = new T.Spherical()
  const joystick = new T.Vector2()
  const velocity = V(), error = V(), change = V(), viewMatrix = new T.Matrix4()
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let lensVelocity = 0
  const state = {
    mode: 0,
    mood: 1,
    pins: true,
    story: -1,
    paused: false,
    modal: false,
    notify: () => {},
    setMode,
    reset,
    zoom,
    update,
    overhead,
    joystick,
    stride: 0,
  }
  let yaw = 0,
    pitch = 0,
    zoomFactor = 1,
    bob = 0,
    instant = true,
    transition = 0,
    travel = 0
  const points = new Map<number, T.Vector2>()
  function setMode(index: number, destination = -1) {
    joystick.set(0, 0)
    state.mode = index
    state.story = -1
    state.paused = false
    transition = 0.68
    velocity.set(0,0,0)
    lensVelocity = 0
    yaw = 0
    pitch = 0
    zoomFactor = 1
    keys.clear()
    if (index === 0) orbit.set(35.65, Math.PI / 2 - 0.19, -0.055)
    if (index === 1) {
      const place = stories[destination]
      if (place) {
        walk.set(...place.walk)
        const d = V(...place.look).sub(walk)
        yaw = Math.atan2(-d.x, -d.z)
        pitch = Math.atan2(d.y, Math.hypot(d.x, d.z))
      } else {
        walk.set(8.27, 1.73, 11.63)
        yaw = -0.282
        pitch = 0.31
      }
    }
    if (index === 2) pitch = 0.042
    state.notify()
  }
  function overhead() {
    const above = orbit.phi < 0.83
    setMode(0)
    if (!above) orbit.set(51, 0.54, -0.33)
  }
  function reset() {
    setMode(state.mode)
  }
  function zoom(scale: number) {
    if (state.mode === 0) orbit.radius = clamp(orbit.radius * scale, 20.5, 75)
    else zoomFactor = clamp(zoomFactor * scale, 0.54, 1.17)
  }
  function turn(dx: number, dy: number) {
    if (!state.mode) {
      orbit.theta -= dx * 0.0043
      orbit.phi = clamp(orbit.phi - dy * 0.004, 0.125, 1.51)
    } else {
      yaw -= dx * 0.004
      pitch = clamp(pitch - dy * 0.004, -1.35, 1.38)
    }
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
    canvas.classList.add('dragging')
    if (state.story >= 0) {
      state.story = -1
      state.notify()
    }
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  })
  canvas.addEventListener('pointermove', (e) => {
    const p = points.get(e.pointerId)
    if (!p) return
    const next = new T.Vector2(e.clientX, e.clientY)
    if (points.size === 2) {
      const other = Array.from(points.values()).find((v) => v !== p)!
      zoom(p.distanceTo(other) / Math.max(1, next.distanceTo(other)))
    } else turn(next.x - p.x, next.y - p.y)
    p.copy(next)
  })
  canvas.addEventListener('lostpointercapture', (e) => {
    points.delete(e.pointerId)
    if (!points.size) canvas.classList.remove('dragging')
  })
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      zoom(Math.exp(clamp(e.deltaY, -125, 125) * 0.00162))
    },
    { passive: false },
  )
  window.addEventListener('keydown', (e) => {
    if (state.modal || e.metaKey || e.ctrlKey || e.altKey) return
    if (walkingKeys.includes(e.code)) {
      keys.add(e.code)
      e.preventDefault()
    } else if (e.key === '+' || e.key === '=') zoom(0.81)
    else if (e.key === '-') zoom(1.22)
    else if (e.key.toLowerCase() === 'r') reset()
    else if (['1', '2', '3'].includes(e.key)) setMode(Number(e.key) - 1)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', () => {
    keys.clear()
    joystick.set(0, 0)
  })
  setMode(0)
  const forward = V(),
    side = V(),
    delta = V()
  function update(dt: number) {
    const x = +keys.has('KeyD') - +keys.has('KeyA') + joystick.x
    const y = +keys.has('KeyW') - +keys.has('KeyS') - joystick.y
    const ax = +keys.has('ArrowRight') - +keys.has('ArrowLeft')
    const ay = +keys.has('ArrowDown') - +keys.has('ArrowUp')
    let fov = 49
    if (!state.mode) {
      turn((x + ax) * dt * 266, (ay - y) * dt * 187)
      const portrait = clamp((1.48 - camera.aspect) / 0.95, 0, 1)
      fov = 51 + portrait * 10
      const radius = orbit.radius * (1 + 0.245 * portrait)
      // Keep the orbit clear of the taller roofs when circling behind the church.
      const altitude = 11.3 + 9.8 * clamp((0.97 - Math.cos(orbit.theta)) * 1.75, 0, 1)
      const maxPhi = Math.acos(clamp((altitude - focus.y) / radius, 0, 0.96))
      ideal.setFromSphericalCoords(radius, Math.min(orbit.phi, maxPhi), orbit.theta).add(focus)
      ideal.x += portrait * 4.51
      aim.copy(focus)
      aim.x += portrait * 4.51
      aim.y -= portrait * 1.1
      rotation.setFromRotationMatrix(viewMatrix.lookAt(ideal, aim, camera.up))
    } else {
      turn(ax * dt * 338, ay * dt * 311)
      if (state.mode === 1) {
        forward.set(-Math.sin(yaw), 0, -Math.cos(yaw))
        side.set(Math.cos(yaw), 0, -Math.sin(yaw))
        delta.copy(forward).multiplyScalar(y).addScaledVector(side, x).clampLength(0, 1)
        const steps = Math.ceil(dt * 22) + 1
        delta.multiplyScalar(
          (Math.min(dt, 0.15) * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 6 : 3.39)) / steps,
        )
        const lastX=walk.x, lastZ=walk.z
        for (let i = 0; i < steps; i++) {
          if (allowed(walk.x + delta.x, walk.z)) walk.x += delta.x
          if (allowed(walk.x, walk.z + delta.z)) walk.z += delta.z
        }
        const distance = Math.hypot(walk.x-lastX,walk.z-lastZ)
        travel += distance
        state.stride = Math.floor(travel / .83)
        bob = T.MathUtils.damp(bob, distance > 0 && !still.matches ? 0.028 : 0, 10, dt)
        const deck =
          Math.abs(walk.z + 15.4) < 2.32
            ? Math.max(0, 0.13 + 2.58 * (1 - ((walk.x + 6.5) / 7.6) ** 2))
            : 0
        walk.y = 1.71 + deck + Math.sin(travel * 7.57) * bob
        ideal.copy(walk)
        fov = 68
      } else {
        turn(x * dt * 300, -y * dt * 225)
        ideal.set(0, 2.17, -2.49).applyQuaternion(boat.quaternion).add(boat.position)
        fov = 76
      }
      rotation.setFromEuler(
        new T.Euler(pitch, yaw + (state.mode === 2 ? boat.rotation.y : 0), 0, 'YXZ'),
      )
      fov *= zoomFactor
    }
    // Closed-form critically damped spring. Keep the velocity between input
    // samples, and use a shorter response time when the player is steering.
    const omega = transition > 0 ? 11.5 : state.mode === 0 ? 25 : 36
    const decay = instant || still.matches ? 0 : Math.exp(-omega*dt)
    error.copy(camera.position).sub(ideal)
    change.copy(velocity).addScaledVector(error,omega)
    camera.position.copy(ideal).addScaledVector(error,decay).addScaledVector(change,dt*decay)
    velocity.addScaledVector(change,-omega*dt).multiplyScalar(decay)
    const lensError=camera.fov-fov, lensChange=lensVelocity+omega*lensError
    camera.fov=fov+(lensError+dt*lensChange)*decay
    lensVelocity=(lensVelocity-omega*dt*lensChange)*decay
    camera.quaternion.slerp(rotation, 1-Math.pow(decay,.72))
    instant = false
    transition = Math.max(0, transition - dt)
    if (camera.position.distanceToSquared(ideal) < 1e-6) {
      camera.position.copy(ideal)
      velocity.setScalar(0)
    }
    if (camera.quaternion.angleTo(rotation) < 0.00002) camera.quaternion.copy(rotation)
    if (Math.abs(fov - camera.fov) < 0.001) {
      camera.fov = fov
      lensVelocity = 0
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return -Math.atan2(camera.getWorldDirection(aim).x, -aim.z)
  }
  return state
}
