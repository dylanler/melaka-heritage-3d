import { air } from './air'
import * as T from 'three'
import { life } from './life'
import { riverfront, surrounds } from './river'
import { garden } from './garden'
import { weather } from './weather'
import { clock, assetsReady } from './craft'
import { square } from './square'
import { Soundscape } from './sound'
import { makeTour } from './tour'
import { tourUI } from './interface'

const canvas = document.querySelector('canvas')!
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(49, innerWidth / innerHeight, 0.08, 245)
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(innerWidth, innerHeight)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize', resize)
const render = weather(scene, renderer, camera)
scene.add(square(), garden(), riverfront(), surrounds())
const town = life(scene)
scene.add(air())
const tour = makeTour(camera, town.boat, canvas)
const sound = new Soundscape()
const overlay = tourUI(tour, camera, sound)
let last = performance.now()
function tick(t: number) {
  const dt = T.MathUtils.clamp((t - last) / 1000, 0, 0.33)
  last = t
  if (!tour.modal) {
    clock.value += Math.min(dt, 0.11)
    town.move(clock.value, tour.paused ? 0 : Math.min(dt, 0.11), tour.mode === 2, camera)
    overlay(tour.update(dt))
    render(tour.mood, dt)
    sound.update(camera.position.x)
  }
  requestAnimationFrame(tick)
}
assetsReady().then(() => requestAnimationFrame(tick))
