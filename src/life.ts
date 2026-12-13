import * as T from 'three'
import { Craft, breeze, timber, V, tau, pick, rand, canvas, decal, lit, plain, pool } from './craft'
import { ink, cream, brass, lettering } from './square'
import { festoon } from './garden'

import { passenger, pedestrians } from './people'

const flag = decal(
  canvas(280, 140, (g) => {
    for (let j = 0; j < 14; j++) {
      g.fillStyle = j % 2 ? '#fff' : '#cc1629'
      g.fillRect(0, j * 10, 280, 10)
    }
    g.fillStyle = '#162866'
    g.fillRect(0, 0, 140, 80)
    for (let j = 0; j < 2; j++) {
      g.fillStyle = j ? '#162866' : '#ffce3c'
      g.beginPath()
      g.arc(51 + j * 9, 40, 29 - j * 4, 0, tau)
      g.fill()
    }
    g.translate(90, 40)
    g.fillStyle = '#ffce3c'
    g.beginPath()
    for (let j = 0; j < 28; j++) {
      const t = (tau * j) / 28,
        r = j % 2 ? 9 : 24
      g.lineTo(Math.cos(t) * r, Math.sin(t) * r)
    }
    g.fill()
  }),
)
breeze(flag,'flag')
const flagMesh = new T.PlaneGeometry(1,1,16,6)
function boatModel() {
  const b = new Craft()
  const hull = new T.Shape()
  hull.moveTo(-1.46, -3.63)
  hull.lineTo(1.46, -3.63)
  hull.lineTo(1.54, 2.52)
  hull.quadraticCurveTo(1.5, 4.2, 0, 4.91)
  hull.quadraticCurveTo(-1.5, 4.2, -1.54, 2.52)
  hull.closePath()
  for (const [y, s, depth, col] of [
    [-0.31, 1, 0.74, '#183543'],
    [0.21, 1.01, 0.11, '#fe4532'],
    [0.34, 1.03, 0.34, cream],
    [0.69, 1.055, 0.08, '#663827'],
  ] as const) {
    b.add(new T.ExtrudeGeometry(hull, { bevelEnabled: false, depth }), 0, y, 0, s, s, 1, col, plain, [
      -Math.PI / 2,
      0,
      0,
    ])
  }
  b.box(0, 0.75, 0.61, 2.79, 0.139, 5.92, '#175454')
  for (let j = 0; j < 4; j++) {
    b.box(0, 0.977, j * 1.18 - 1.29, 2.21, 0.34, 0.54, '#ae4a2c')
    for (const x of [-0.71, 0.04, 0.72]) {
      if (rand() > 0.24) passenger(b.group,x,.735,j*1.18-1.28)
    }
  }
  b.box(0, 0.84, -2.31, 2.9, 0.62, 0.38, '#206462')
  b.box(0.53, 1.02, -2.41, 0.53, 0.59, 0.5, '#dd9855')
  const name = lettering('MELAKA  RIVER  CRUISE', '#fff8cc', '#164442')
  for (const k of [-1, 1]) {
    b.box(k * 1.48, 1.13, 0.47, 0.1, 0.77, 6.31, '#f7e2bd')
    b.panel(k * 1.543, 1.17, 0.37, 4.03, 0.43, 'white', name, [0, (k * Math.PI) / 2, 0])
    b.box(k * 0.821, 2.73, 0.43, 1.74, 0.12, 6.82, k > 0 ? '#fc9c1c' : '#f9bd3e', plain, [
      0,
      0,
      -k * 0.129,
    ])
    b.box(k * 1.62, 2.53, 0.43, 0.12, 0.24, 6.82, '#225b58')
    for (let j = 0; j < 6; j++) {
      b.cylinder(k * 1.42, 1.95, -2.61 + j * 1.21, 0.045, 1.42, brass, 0.051, 6)
      b.ball(k * 1.39, 2.43, -2.57 + j * 1.21, 0.088, 0.077, 0.088, '#ffcc65', lit, 0)
      b.glow(k * 1.39, 2.43, -2.57 + j * 1.21, 1.83, '#ffb34b', 1)
    }
    for (let j = 0; j < 9; j++)
      b.box(k * 0.81, 2.832, -2.95 + j * 0.84, 1.68, 0.052, 0.045, '#fff7d2', plain, [0, 0, -k * 0.129])
    b.rod([k * 1.51, 0.79, -2.54], [k * 0.11, 0.78, -4.81], 0.036, ink)
    b.ring(k * 1.55, 1.11, 3.09, 0.243, 0.067, '#fb3917', false, plain, tau, 14)
  }
  b.cylinder(0, 1.54, 3.55, 0.03, 2.72, ink)
  b.add(flagMesh,.5,2.58,3.56,1,.51,1,'white',flag)
  b.cylinder(0, .981, -4.42, .023, .69, brass)
  b.ball(0,1.35,-4.42,.055,.076,.055,'#ffe58a',lit)
  b.cylinder(0,1.453,-4.42,.078,.062,brass,.011,12)
  for (let j = 0; j < 215; j++) {
    const x = j % 2 ? 1 : -1,
      z = rand(-3.2, 8)
    b.panel(
      x * (1.61 + rand(-0.21, 0.21) + Math.max(z * 0.24, 0)),
      0.033,
      z,
      rand(0.04, 0.18),
      rand(0.16, 0.69),
      '#7abebf',
      pool,
      [-Math.PI / 2, x * 0.36, 0],
    )
  }
  return b.finish()
}

const garland = decal(
  canvas(144, 144, (g) => {
    g.translate(72, 72)
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 8; i++) {
        const l = g.createLinearGradient(0, 0, 0, -69)
        l.addColorStop(0, '#732642')
        l.addColorStop(0.76, '#ffe5d9')
        l.addColorStop(1, '#ffffff')
        g.fillStyle = l
        g.beginPath()
        g.ellipse(0, -35, 21, 33, 0.09, 0, tau)
        g.fill()
        g.rotate(tau / 8)
      }
      g.scale(0.68, 0.68)
      g.rotate(tau / 16)
    }
  }),
)
function beca(color: string) {
  const b = new Craft()
  b.shadow(0, 0, 2.8, 3.12)
  for (const [x, z] of [
    [0.61, -0.84],
    [0.61, 0.91],
    [-0.74, 0.51],
  ]) {
    b.at(x, 0.36, z, Math.PI / 2, () => {
      b.ring(0, 0, 0, 0.34, 0.056, ink, false, plain, tau, 18)
      b.ring(0, 0, 0, 0.297, 0.021, cream, false, plain, tau, 16)
      for (let i = 0; i < 8; i++)
        b.rod(
          [0, 0, 0],
          [0.297 * Math.cos((tau * i) / 8), 0.297 * Math.sin((tau * i) / 8), 0],
          0.012,
          brass,
          0.01,
          plain,
          4,
        )
    })
  }
  b.bevel(-.16,.56,.39,1.14,.24,1.37,.075,color)
  b.bevel(-.16,.82,.18,1.09,.22,.52,.089,'#902738')
  b.box(-0.16, 1.1, -0.05, 1.14, 0.59, 0.13, '#6b212e')
  b.rod([0.61, 0.35, -0.86], [0.61, 1.03, -0.28], 0.048, brass)
  b.rod([0.61, 1.03, -0.28], [0.61, 0.31, 0.9], 0.048, brass)
  b.rod([0.61, 0.32, 0.9], [0.61, 1.38, 0.45], 0.046, brass)
  b.box(0.61, 1.38, 0.45, 0.49, 0.055, 0.06, ink)
  passenger(b.group,.697,.527,-.295,true)
  for (let j = 0; j < 3; j++)
    b.ring(-0.15, 1.54, j * 0.36, 0.75, 0.06, brass, false, plain, Math.PI, 16)
  const fabric = new T.CylinderGeometry(0.76, 0.76, 0.85, 18, 1, true, -Math.PI / 2, Math.PI)
  b.add(fabric, -0.15, 1.54, 0.34, 1, 1, 1, color, plain, [-Math.PI / 2, 0, 0])
  for (const k of [-1, 1])
    b.rod([-0.16 + k * 0.7, 0.36, 0.33], [-0.16 + k * 0.7, 1.58, 0.49], 0.045, brass)
  for (let j = 0; j < 58; j++) {
    const a = (j * Math.PI) / 34,
      x = j < 35 ? -0.15 + 0.81 * Math.cos(a) : rand(-0.77, 0.52),
      y = j < 35 ? 1.56 + 0.81 * Math.sin(a) : rand(0.68, 0.91)
    const z = j < 35 ? 0.79 : 1.09
    const bloom = pick(['#f72878', color, '#ffdd27', '#ff3a17', cream])
    b.ball(x, y, z, 0.111, 0.121, 0.08, bloom, plain, 0)
    b.panel(x, y, z + 0.088, 0.28, 0.28, bloom, garland, [0, 0, a])
    b.ball(x, y, z + 0.103, 0.032, 0.032, 0.033, '#ffa323', plain, 0)
    if (j % 3 === 0) {
      const bulb = pick(['#ff26bd', '#48ffed', '#ffd923'])
      b.ball(x, y - 0.091, z + 0.103, 0.032, 0.031, 0.034, bulb, lit, 1)
      b.glow(x, y - .091, z + .16, .59, bulb, .49)
    }
  }
  b.light(0, 0, 3.2, 3.4, color)
  return b.finish()
}
export function life(scene: T.Scene) {
  const b = new Craft()
  b.cylinder(22.5, 3.26, 0.4, 0.035, 6.51, ink)
  b.add(flagMesh,23.32,5.96,.78,1.81,.905,1,'white',flag, [0.04, -0.44, 0.07])
  festoon(b, [13.2, 6.3, 20.54], [25, 6.5, 15], 1.22, 5, 1.31)
  b.cylinder(13.2, 3.15, 20.54, 0.06, 6.3, ink)
  const boat = boatModel(),
    trikes = ['#fa3e97', '#ff9814', '#08b8b7'].map(beca)
  // The directional shadow map is baked once. Moving props use soft contact shadows.
  for (const movable of [boat, ...trikes])
    movable.traverse((child) => {
      child.castShadow = false
      child.userData.moving = true
    })
  scene.add(b.finish(), boat, ...trikes)
  const people=pedestrians(scene)
  let lastTime=0
  const lane = new T.CatmullRomCurve3(
    [
      [5, 10],
      [12, 10.3],
      [20, 8.7],
      [22, 3.31],
      [19, 1.3],
      [17, 6],
      [12, 12.5],
      [6, 13.1],
      [3.67, 8],
    ].map(([x, z]) => V(x, 0, z)),
    true,
  )
  // A narrow passage through the bridge opens onto a turning basin at each end.
  const route = new T.CatmullRomCurve3(
    [
      [-6.5, 7.2],
      [-6.5, -10],
      [-6.5, -21],
      [-8.8, -30],
      [-6.5, -34],
      [-3.5, -30],
      [-6.5, -22],
      [-6.5, -19],
      [-6.5, -12],
      [-6.5, -9],
      [-3.52, -4],
      [-4.45, 20],
      [-6.45, 24],
      [-8.64, 20],
    ].map(([x, z]) => V(x, -1.1, z)),
    true,
  )
  let distance = 0,
    boatTime = 0
  return {
    boat,
    move(t: number, dt: number, cruise: boolean, camera: T.Camera) {
      people(t-lastTime,camera.position)
      lastTime=t
      boatTime += dt
      distance += dt * (cruise ? 0.013 : 0.004)
      const u = distance % 1
      boat.position.copy(route.getPointAt(u))
      boat.position.y += Math.sin(boatTime * 2.2) * 0.043
      const tangent = route.getTangentAt(u)
      boat.rotation.y = Math.atan2(-tangent.x, -tangent.z)
      boat.rotation.z = 0.014 * Math.sin(boatTime * 1.6)
      trikes.forEach((trike, i) => {
        const sample = (i * 0.331 + t * 0.018 + 0.028) % 1
        trike.position.copy(lane.getPointAt(sample))
        const gap = Math.hypot(
          camera.position.x - trike.position.x,
          camera.position.z - trike.position.z,
        )
        trike.visible = camera.position.y > 4 || gap > 3.36
        const dir = lane.getTangentAt(sample)
        trike.rotation.y = Math.atan2(dir.x, dir.z)
      })
    },
  }
}
