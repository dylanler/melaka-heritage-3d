import * as T from 'three'
import { Craft, XYZ, bronze, breeze, canvas, decal, lit, pick, plain, rand, tau } from './craft'
import { brass, ink } from './square'

const leaf = decal(
  canvas(256, 512, (g) => {
    g.fillStyle = '#f9eb93'
    g.beginPath()
    g.moveTo(124, 512)
    g.lineTo(128, 2)
    g.lineTo(132, 512)
    g.fill()
    for (let k = 0; k < 59; k++)
      for (const sign of [-1, 1]) {
        const y = 475 - k * 7.66
        const len = (32 + 79 * Math.sin(k * 0.051) ** 0.55) * rand(0.76, 1.13)
        g.save()
        g.translate(128, y)
        g.scale(sign, 1)
        const t = rand(0.4, 1)
        g.fillStyle = 'rgb(' + t * 226 + ',' + (100 + t * 155) + ',' + t * 108 + ')'
        const drop = rand(0.08, 0.48) + (0.51 * k) / 59
        g.beginPath()
        g.moveTo(-1, 0)
        g.quadraticCurveTo(len * 0.43, -26, len, -len * drop)
        g.quadraticCurveTo(len * 0.43, -15, -2, 10)
        g.fill()
        g.restore()
      }
  }),
)
leaf.alphaTest = 0.28
breeze(leaf, 'frond')
const fronds = Array.from({ length: 6 }, (_, i) => {
  const f = new T.PlaneGeometry(1.32, 1, 4, 11),
    p = f.attributes.position
  for (let j = 0; j < p.count; j++) {
    const t = p.getY(j) + 0.5,
      x = p.getX(j)
    p.setXYZ(
      j,
      x,
      (2.4 + i * 0.44) * t - (4.28 - i * 0.17) * t * t - Math.abs(x) * 0.58 + Math.sin(t*5.5+i)*x*.35,
      -t * (3.85 - i * 0.28),
    )
  }
  f.computeVertexNormals()
  return f
})
export function palm(b: Craft, x: number, z: number, h: number, lean = 1.46) {
  const bend = rand(-1, 1)
  const trunk = (t: number): XYZ => [x + lean * t * t, h * t, z + bend * t * t]
  b.shadow(x, z, 4, 3)
  for (let j = 0; j < 13; j++) {
    const r = 0.136 + 0.17 * (1 - j / 13) ** 2
    b.rod(
      trunk(j / 13),
      trunk((j + 1) / 13),
      r,
      pick(['#90654b', '#654036', '#855740']),
      r * 0.9,
      plain,
      8,
    )
  }
  b.at(
    ...trunk(1),
    h,
    () => {
      for (let j = 0; j < 20; j++) {
        const variant = Math.floor(j * 0.298),
          s = rand(0.84, 1.25)
        b.add(
          fronds[variant],
          0,
          0,
          0,
          s,
          s,
          s,
          pick(['#71954e', '#456136', '#728841', '#5f8e54', '#adc144']),
          leaf,
          [0, 2.39 * j, 0.11],
        )
      }
      for (let j = 0; j < 6; j++)
        b.ball(0.21 * Math.sin(j), -0.14, 0.23 * Math.cos(j), 0.16, 0.24, 0.19, '#738439', plain, 0)
    },
    Math.min(h * 0.123, 1.4),
  )
}
const foliage = decal(
  canvas(384, 384, (g) => {
    for (let i = 0; i < 2700; i++) {
      const a = rand(0, tau),
        r = rand(0, 173),
        x = Math.cos(a) * r + 192,
        y = Math.sin(a) * r + 192
      const l = rand(0.27, 1) * (1 - y / 630)
      g.fillStyle = 'rgb(' + l * 224 + ',' + l * 250 + ',' + l * 124 + ')'
      g.beginPath()
      g.ellipse(x, y, rand(3, 13), rand(2, 5), rand(0, tau), 0, tau)
      g.fill()
    }
  }),
)
const greens = ['#4f7f38', '#87ae52', '#748433', '#65974f', '#2b6749']
export function tree(b: Craft, x: number, z: number, h: number) {
  b.shadow(x, z, h, h)
  b.rod([x, 0, z], [x + 0.25, h * 0.7, z], 0.18 + h * 0.024, '#593833', 0.12)
  for (let j = 0; j < 10; j++) {
    const t = (tau * j) / 10,
      r = rand(0.17, 0.48) * h,
      dx = Math.cos(t) * r,
      dz = Math.sin(t) * r
    const p: XYZ = [x + dx, h * (1 - (r / h) * 0.44), z + dz]
    const q: XYZ = [x + dx * 0.63, p[1] - 0.26 * h, z + dz * 0.65]
    b.rod([x, h * 0.33, z], q, 0.102, '#543630', 0.066)
    b.rod(q, p, 0.075, '#543731', 0.022)
    for (let k = 0; k < 4; k++)
      b.panel(p[0], p[1] + rand(-0.6, 0.72), p[2], h * 0.71, h * 0.48, pick(greens), foliage, [
        rand(-1, 0.4),
        rand(0, tau),
        rand(-0.38, 0.38),
      ])
  }
}
// Stacked hibiscus petals and a pollen-tipped staminal column.
const hibiscus = decal(canvas(192,192,g=>{
  g.translate(96,96)
  for(let i=0;i<5;i++){
    g.rotate(tau/5)
    const fade=g.createRadialGradient(0,0,5,0,0,89)
    fade.addColorStop(0,'#451932')
    fade.addColorStop(.54,'#fff0ec')
    fade.addColorStop(1,'#dcc4e3')
    g.fillStyle=fade
    g.beginPath()
    g.moveTo(0,0)
    g.bezierCurveTo(-27,-20,-54,-66,-19,-85)
    g.bezierCurveTo(-8,-94,0,-82,14,-89)
    g.bezierCurveTo(61,-61,29,-23,0,0)
    g.fill()
    g.strokeStyle='#5d184151'
    for(let j=-4;j<=4;j++){
      g.beginPath()
      g.moveTo(0,-3)
      g.quadraticCurveTo(j*2,-26,j*6,-62)
      g.stroke()
    }
  }
}))
export function flowerBed(
  b: Craft,
  x: number,
  z: number,
  w: number,
  d: number,
  num: number,
  col?: string,
) {
  b.shadow(x, z, w + 1.6, d + 1.3)
  b.bevel(x,.145,z,w,.29,d,.064,'#b89276')
  b.bevel(x,.265,z,w+.066,.086,d+.066,.032,'#f8d4aa')
  b.box(x, 0.28, z, w - 0.21, 0.13, d - 0.21, '#2b481c')
  for (let j = 0; j < num; j++) {
    const dx = x + rand(-0.41, 0.41) * w,
      dz = z + rand(-0.41, 0.41) * d,
      y = rand(0.44, 0.78)
    const green=pick(greens)
    b.ball(dx,y-.18,dz,.328,.27,.3,green,plain,1)
    for(let q=0;q<3;q++)
      b.panel(dx,y-.036,dz,.921,.86,green,foliage,[-.63,q*2.09,0])
    const petal = col || pick(['#d41852', '#fff096', '#f83a2e', '#e89635'])
    for (let k = 0; k < 3; k++) {
      const fx=dx+rand(-.25,.25), fy=y+rand(.05,.26), fz=dz+rand(-.25,.25)
      const yaw=(fx+dz+k*2.4)%tau
      b.panel(fx,fy,fz,.265,.265,petal,hibiscus,[-.969,yaw,k*2.1])
      b.ball(fx+.017*Math.sin(yaw),fy+.024,fz+.017*Math.cos(yaw),.025,.033,.022,'#ffcc4b',plain,0)
    }
  }
}
export function garden() {
  const b = new Craft()
  for (const [x, z, h, lean] of [
    [1.43, -8.2, 9.4, -1],
    [12.8, -12, 13.5, -2],
    [26.65, 0.1, 13.4, 1.6],
    [26.63, 16, 10, 0.85],
    [22.6, 21.2, 11.93, 1],
    [-14.2, -11.6, 10.9, -0.2],
    [-14, 9, 12.5, 1],
    [-16, 20, 11.2, 1],
    [-15, -30, 10.55, 1.4],
  ])
    palm(b, x, z, h, lean)
  for (const [x, z, h] of [
    [25.64, 8, 3.56],
    [1.8, -4.3, 4.62],
    [10.5, -8.4, 6.8],
    [31, 0, 9],
    [20.75, 19, 4.12],
    [25.31, 17.7, 5.77],
    [-15, 9, 5],
    [-14.6, -24, 6.5],
  ])
    tree(b, x, z, h)
  for (let i = 0; i < 12; i++) {
    const x = i % 2 ? rand(1, 8) : rand(-16, -14)
    if (i % 2) palm(b, x, rand(-72, -26), rand(7, 13))
    else tree(b, x, rand(-84, -30), rand(5, 10))
  }
  for (const [x, z, w, d, n] of [
    [5.22, 1.7, 5, 1.23, 46],
    [5.22, -3.21, 5, 1.58, 45],
    [2.97, -0.66, 1.11, 4.1, 31],
    [7.43, -0.66, 1.16, 4.1, 31],
    [1.1, 9, 1.14, 7, 36],
    [1.3, -6.7, 1.6, 6, 42],
    [25.55, 8, 1.73, 5.5, 40],
    [13.4, -6.84, 4, 1.05, 20],
    [22.4, -2.1, 3.5, 0.9, 20],
    [18.1, 18.3, 6.9, 2.1, 60],
  ])
    flowerBed(b, x, z, w, d, n)
  for (let j = 0; j < 5; j++) {
    const theta = j * 1.256
    b.at(13, 0, 5, theta, () => flowerBed(b, 0, 3.28, 2.54, 0.82, 15, '#ef287e'))
  }
  return b.finish()
}

export function lamp(b: Craft, x: number, z: number, y = 0) {
  b.at(x, y, z, 0, () => {
    b.cylinder(0, 0.16, 0, 0.22, 0.32, ink, 0.16)
    b.cylinder(0, 0.71, 0, 0.115, 0.94, ink, 0.089)
    b.cylinder(0, 2, 0, 0.075, 2.21, ink, 0.046)
    for (const y of [0.35, 1.2, 2.76, 3.13]) b.cylinder(0, y, 0, 0.11, 0.075, brass)
    b.cylinder(0, 3.25, 0, 0.18, 0.12, ink, 0.28, 6)
    b.cylinder(0, 3.59, 0, 0.17, 0.59, '#ffcf77', 0.278, 6, lit)
    b.cylinder(0, 3.97, 0, 0.37, 0.21, ink, 0.048, 6)
    b.ball(0, 4.13, 0, 0.06, 0.09, 0.065, brass, plain, 1)
    for (let j = 0; j < 6; j++)
      b.at(0, 0, 0, (j * tau) / 6, () => b.rod([0, 3.3, 0.18], [0, 3.92, 0.287], 0.023, ink))
    b.glow(0, 3.6, 0, 4.2, '#ff9338', 1.4)
    b.light(0, 0, 5.6, 6.1)
    b.shadow(0, 0, 0.96, 1)
  })
}
// Ribbed silk with a woven gold petal band and a warm, translucent centre.
const silk = breeze(lit.clone(), 'silk')
const knot = breeze(bronze.clone(), 'tassel')
const thread = breeze(lit.clone(), 'tassel')
silk.map = canvas(512, 256, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 256)
  for (const [stop, color] of [
    [0,'#741532'],[.14,'#760310'],[.38,'#f10a08'],[.53,'#ff4414'],
    [.72,'#fb0c05'],[.9,'#700519'],[1,'#6b1018'],
  ] as const) grad.addColorStop(stop,color)
  g.fillStyle = grad
  g.fillRect(0,0,512,256)
  for(let i=0;i<24;i++) {
    g.fillStyle = '#36051160'
    g.fillRect(0,i*256/24,512,1.8)
    g.fillStyle = '#ffb45752'
    g.fillRect(0,i*256/24+2,512,1.1)
  }
  for(let i=0;i<16;i++) {
    g.save()
    g.translate(i*32,0)
    g.strokeStyle = '#470d1540'
    g.lineWidth=1.4
    g.strokeRect(0,0,32,256)
    for(let j=0;j<2;j++) {
      g.strokeStyle='#ffae36'
      g.lineWidth=2.4
      g.beginPath()
      g.moveTo(0,41)
      g.quadraticCurveTo(0,59,16,66)
      g.quadraticCurveTo(32,59,32,41)
      g.closePath()
      g.stroke()
      g.fillStyle='#ffc055'
      g.fillRect(0,31,32,4)
      g.beginPath()
      g.ellipse(16,50,3,6,0,0,tau)
      g.fill()
      g.translate(0,256)
      g.scale(1,-1)
    }
    g.restore()
  }
})
silk.color.setScalar(1)
const globe = new T.SphereGeometry(1, 18, 12)
export function tanglung(b: Craft, x: number, y: number, z: number, s = 1) {
  b.at(x,y,z,0,() => {
    b.add(globe,0,-.414,0,.398,.412,.398,'white',silk)
    for (const k of [-1,1]) {
      b.cylinder(0,-.414+k*.393,0,.151,.086,brass,.151,12,knot)
      b.cylinder(0,-.414+k*.353,0,.212,.023,'#ed8d27',.212,14,thread)
      b.cylinder(0,-.414+k*.422,0,.156,.018,'#ffb333',.156,12,thread)
    }
    b.cylinder(0,-.895,0,.014,.139,brass,.014,6,knot)
    b.ball(0,-.913,0,.052,.054,.052,'#ffab27',thread,1)
    b.cylinder(0,-1.08,0,.059,.25,'#c82017',.032,9,thread)
    b.cylinder(0,-.985,0,.043,.025,'#f7ae32',.043,9,thread)
    b.glow(0,-.41,0,3.4,'#ff2206',.76)
    b.glow(0,-.42,0,1.26,'#ff7115',.31)
  },s)
}
export function festoon(b: Craft, a: XYZ, end: XYZ, sag: number, n: number, s = 1, lantern = true) {
  const point = (t: number): XYZ => [
    a[0] + (end[0] - a[0]) * t,
    a[1] + (end[1] - a[1]) * t - 4 * sag * t * (1 - t),
    a[2] + (end[2] - a[2]) * t,
  ]
  for (let j = 1; j <= n * 4; j++) {
    const p = point(j / (4 * n))
    b.rod(point((j - 1) / (4 * n)), p, 0.018 * s, ink, undefined, plain, 4)
    if (j % 4 === 2 && lantern) tanglung(b, ...p, s)
    else {
      b.ball(p[0], p[1] - 0.046, p[2], 0.04 * s, 0.055 * s, 0.04 * s, '#ffda78', lit, 0)
      b.glow(...p, 1.07 * s, '#ffae42', .62)
    }
  }
}
