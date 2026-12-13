import * as T from 'three'
import { Craft, canvas, decal, pick, plain, rand, roof, stone, stucco, tau, windows } from './craft'
import { palm, tree, tanglung, festoon, lamp } from './garden'
import { arch, shutters, lettering, pitched, brass, cream, ink, red } from './square'

const tiles = decal(
  canvas(256, 256, (g) => {
    g.fillStyle = '#ffeacf'
    g.fillRect(0, 0, 256, 256)
    g.lineWidth = 8
    g.strokeStyle = '#24435a'
    g.strokeRect(0, 0, 256, 256)
    g.translate(128, 128)
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4)
      g.fillStyle = '#167478'
      g.beginPath()
      g.ellipse(0, 94, 24, 78, 0, 0, tau)
      g.fill()
      g.fillStyle = '#f8b660'
      g.beginPath()
      g.ellipse(0, 82, 17, 31, 0, 0, tau)
      g.fill()
      g.fillStyle = '#c64b33'
      g.beginPath()
      g.ellipse(0, 29, 17, 31, 0.2, 0, tau)
      g.fill()
    }
    g.fillStyle = '#452e3a'
    g.beginPath()
    g.arc(0, 0, 19, 0, tau)
    g.fill()
  }),
)
tiles.map!.wrapS = tiles.map!.wrapT = T.RepeatWrapping
const mural = decal(
  canvas(1024, 768, (g) => {
    g.fillStyle = '#197982'
    g.fillRect(0, 0, 1024, 768)
    for (let j = 0; j < 53; j++) {
      g.save()
      g.translate(rand(-48, 1040), rand(0, 760))
      g.rotate(rand(0, tau))
      g.fillStyle = pick(['#83ae43', '#036061', '#228b74', '#ecd776', '#ed812d'])
      g.beginPath()
      g.ellipse(0, 0, 64, 162, 0.7, 0, tau)
      g.fill()
      for (let k = 0; k < 5; k++) {
        g.rotate(tau / 5)
        g.fillStyle = j % 2 ? '#ef4040' : '#fda64d'
        g.beginPath()
        g.ellipse(0, 34, 27, 46, 0.21, 0, tau)
        g.fill()
      }
      g.fillStyle = '#fdeb8a'
      g.beginPath()
      g.arc(0, 0, 17, 0, tau)
      g.fill()
      g.restore()
    }
    g.fillStyle = '#2c1f2d'
    g.beginPath()
    g.arc(526, 369, 215, 0, tau)
    g.fill()
    g.lineWidth = 9
    g.strokeStyle = '#ffb642'
    g.stroke()
    g.font = 'italic bold 96px Georgia'
    g.textAlign = 'center'
    g.fillStyle = '#ffede0'
    g.fillText('Melaka', 520, 389)
    g.font = 'bold 16px sans-serif'
    g.fillText('B A N D A R   B E R S E J A R A H', 520, 449)
  }),
)
const palette = ['#f5b449', '#80c2ba', '#f59986', '#e7dbab', '#97aecc', '#ffc282', '#92ab8d', '#db878b']
const names = [
  'KEDAI KOPI  •  88',
  'NYONYA KUIH',
  'JONKER  GALLERY',
  'KOPI  MELAKA',
  'KEDAI  ANTIK',
  'WARUNG  SURI',
  'BABA  HOUSE',
  'CENDOL  SENJA',
  'KAYA & ROTI',
]
const shopSigns = names.map((n, i) => lettering(n, '#ffe1a0', i % 2 ? '#661d1b' : '#192427'))
function shop(b: Craft, i: number, detail: boolean) {
  const w = 5.83,
    h = pick([7.1, 7.86, 8.4, 7.43]),
    col = palette[(i + 16) % 8],
    paint = pick(['#125053', '#6d2b21', '#376a71', '#574444', '#467254'])
  b.box(0, h / 2, -4.2, w, h, 8.45, col, stucco, undefined, 0.39)
  pitched(b, h, -4.16, w + 0.1, 9, 2.13, pick(['#c08059', '#e7a776', '#a2765e', '#f3aa6d']))
  b.box(0, h + 0.08, 0.23, w, 0.58, 0.28, col, stucco)
  for (const y of [0.42, 3.78, h - 0.21, h + 0.34]) b.box(0, y, 0.21, w, 0.19, 0.42, cream)
  b.panel(0, 4.12, 0.093, w, 0.43, 'white', tiles, undefined, [12, 1])
  for (const side of [-1, 1]) {
    b.box(side * 2.69, h * 0.5, 0.21, 0.32, h, 0.38, cream, stucco)
    for (const y of [3.62, 4.22, h - 0.41]) b.box(side * 2.69, y, 0.28, 0.48, 0.19, 0.52, cream)
    b.ball(side * 2.68, h + 0.62, 0.235, 0.125, 0.21, 0.125, cream, plain, 1)
    b.panel(side * 2.02, 1.06, 0.063, 0.91, 1.84, 'white', tiles, undefined, [2, 4])
  }
  for (const x of [-1.58, 0, 1.58]) {
    b.at(x, 4.56, 0.13, 0, () => {
      const wh = h - 5.67
      b.shape(arch(1.27, wh + 0.65), 0, 0, 0, 0.09, cream)
      b.shape(arch(1.08, wh + 0.54), 0, 0, 0.095, 0, pick(['#ffb148', '#b37642', '#ffca7b']), windows)
      b.box(0, -0.02, 0.16, 1.38, 0.15, 0.51, cream)
      b.box(0, 0.03, 0.03, 1.46, 0.1, 0.44, paint)
      b.at(0, 0.09, 0.156, 0, () => shutters(b, 1.09, wh, paint, detail))
      for (let i = -1; i <= 1; i++)
        b.rod([0, wh, 0.164], [0.48 * Math.sin(i), wh + 0.5 * Math.cos(i), 0.164], 0.022, paint)
    })
  }
  b.box(0, 1.62, 0.14, 3.32, 3.24, 0.19, ink)
  b.box(0, 1.76, 0.25, 2.89, 2.65, 0.07, pick(['#ffc572', '#df8846', '#ee9842']), windows)
  for (let i = -2; i <= 2; i++) b.box(i * 0.68, 1.67, 0.36, 0.085, 2.93, 0.14, paint)
  for (const y of [1.12, 2.35]) b.box(0, y, 0.36, 3, 0.09, 0.14, paint)
  b.box(0, 0.51, 0.48, 3.04, 0.98, 0.51, paint)
  b.box(0, 0.99, 0.5, 3.25, 0.12, 0.63, '#643d2b')
  b.box(0, 3.3, 0.47, 4.34, 0.74, 0.21, brass)
  b.panel(0, 3.3, 0.583, 4.22, 0.617, 'white', shopSigns[(i + 18) % 9])
  b.panel(0, 3.01, 1.15, 4.91, 1.32, '#f2b989', roof, [-1.21, 0, 0], [1.41, 0.36])
  b.box(0, 2.754, 1.75, 4.93, 0.17, 0.11, paint)
  if (detail)
    for (const x of [-2.19, 2.19]) {
      b.box(x, 1.4, 1.59, 0.14, 2.78, 0.14, paint)
      tanglung(b, x, 2.75, 1.89, 0.78)
    }
  b.glow(0, 1.99, 0.99, 4.11, '#ffab54', 0.66)
  b.shadow(0, 0.25, 8, 3.5)
  b.light(0, 1.37, 5, 5)
}
function rail(b: Craft, side: number) {
  b.at(side === 1 ? 0 : -13, 0, 0, side === 1 ? 0 : Math.PI, () => {
    b.box(0.29, -0.87, 0, 0.6, 1.71, 176, '#8f8278', stone)
    b.box(0.33, -0.084, 0, 0.83, 0.18, 176, cream, stucco)
    for (let i = -27; i < 27; i++) {
      const z = 0.5 + i * 2.55
      if (Math.abs(z * side + 15.4) < 4.2) continue
      b.box(0.12, 0.54, z, 0.19, 1.07, 0.22, cream)
      b.box(0.12, 1.06, z, 0.3, 0.11, 0.3, ink)
      b.ball(0.12, 1.185, z, 0.075, 0.101, 0.075, brass, plain, 0)
      b.box(0.12, 0.949, z + 1.275, 0.1, 0.081, 2.58, ink)
      b.box(0.12, 0.202, z + 1.275, 0.068, 0.045, 2.58, ink)
      for (let k = 1; k < 7; k++) b.box(0.12, 0.56, z + k * 0.365, 0.032, 0.74, 0.036, ink)
      if (i % 3 === 1) lamp(b, 0.57, z)
    }
  })
}
function bridge(b: Craft, z: number) {
  const p = (x: number) => 0.08 + 2.58 * (1 - ((x + 6.5) / 7.6) ** 2)
  const body = new T.Shape()
  body.moveTo(-14, -1.42)
  body.lineTo(-13.25, -1.42)
  body.quadraticCurveTo(-6.5, 6.28, 0.25, -1.42)
  body.lineTo(1, -1.42)
  for (let j = 0; j <= 20; j++) body.lineTo(1 - j * 0.75, p(1 - j * 0.75))
  body.closePath()
  b.shape(body, 0, 0, z - 2.32, 4.64, '#b98062', stucco)
  for (let j = 0; j < 16; j++) {
    const x = -14 + (j * 15) / 16,
      x2 = x + 15 / 16
    const y = p(x),
      y2 = p(x2),
      angle = Math.atan2(y2 - y, 15 / 16)
    b.box(x + 0.469, (y + y2) / 2, z, 0.98, 0.11, 4.78, '#cdb195', stucco, [0, 0, angle])
    for (const k of [-1, 1]) {
      const dz = z + 2.31 * k
      if (j % 2 === 0) {
        b.box(x, y + 0.63, dz, 0.23, 1.26, 0.26, cream)
        b.box(x, y + 1.28, dz, 0.31, 0.1, 0.32, red)
      }
      for (const dy of [0.2, 1.05]) b.rod([x, y + dy, dz], [x2, y2 + dy, dz], 0.075, '#692621')
      for (let i = 0; i < 4; i++)
        b.box(x + i * 0.232, p(x + i * 0.232) + 0.67, dz, 0.052, 0.85, 0.061, ink)
    }
  }
  for (const x of [-13.4, -0.1]) for (const dz of [-2.27, 2.27]) lamp(b, x, z + dz, p(x))
}
function market(b: Craft, x: number, z: number, side: number, i: number) {
  const color = pick(['#c32422', '#269582', '#d59b29', '#f16b38'])
  b.at(x, 0, z, side > 0 ? 0 : Math.PI, () => {
    b.shadow(0, 0, 4.14, 2.3)
    for (let j = 0; j < 9; j++) {
      b.box(-1.29 + j * 0.322, 2.39, 0, 0.33, 0.073, 2.21, j % 2 ? cream : color, plain, [0.25, 0, 0])
      b.box(-1.29 + j * 0.322, 2.01, 1.04, 0.33, 0.27, 0.082, j % 2 ? cream : color)
    }
    for (const k of [-1, 1]) {
      b.cylinder(k * 1.33, 1.21, 0, 0.047, 2.41, ink)
      tanglung(b, k * 1.08, 2.06, 0.15, 0.49)
    }
    b.box(0, 0.49, 0, 2.66, 0.92, 0.95, color)
    b.box(0, 1, 0, 2.81, 0.12, 1.09, cream)
    b.panel(0, 0.573, 0.493, 2, 0.43, 'white', shopSigns[i % 9])
    for (let j = 0; j < 16; j++)
      b.ball(
        rand(-1.18, 1.17),
        1.14,
        rand(-0.39, 0.37),
        0.115,
        0.13,
        0.1,
        pick(['#d23f1a', '#f59318', '#89be22', '#f3e084']),
        plain,
        0,
      )
    b.glow(0, 1.82, 0, 4.1, '#ff9648', 1.3)
    b.light(0, 0, 4.67, 5.2)
  })
}
export function riverfront() {
  const b = new Craft()
  rail(b, 1)
  rail(b, -1)
  bridge(b, -15.4)
  bridge(b, -47)
  bridge(b, 37)
  // Shop backs along the far ends of the cruise loop.
  for (const z of [-42.2, -36.36, 41.5, 47.34]) {
    b.at(3.95, 0, z, -Math.PI / 2, () => {
      shop(b, Math.round(z) + 72, false)
      b.panel(0, 1.32, 0.69, 4.83, 2.64, 'white', mural)
    })
  }
  for (let i = -6; i <= 7; i++) {
    const z = -15.4 + Math.sign(i || 1) * (Math.abs(i) * 5.84 + 2.76)
    if (!i) continue
    b.at(-17, 0, z, Math.PI / 2, () => {
      shop(b, i, Math.abs(i) < 5)
      if (Math.abs(i) === 1)
        b.at(0, 0, -4, (Math.sign(i) * Math.PI) / 2, () =>
          b.panel(0, 3.4, 2.928, 8.21, 6.66, 'white', mural),
        )
    })
    if (Math.abs(i) < 6) festoon(b, [-15, 5.3, z - 2.91], [-15, 5.3, z + 2.91], 0.86, 3, 1.14)
  }
  for (const k of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = -28.23 - j * 5.84
      b.at(x, 0, -15.4 + k * 5.66, k === 1 ? Math.PI : 0, () => shop(b, j + 8 * k, true))
      if (j < 4) market(b, x, -15.4 + k * 2.56, -k, j + (k + 1) * 2)
    }
  }
  for (let j = 0; j < 10; j++)
    festoon(b, [-19 - j * 4.24, 6.63, -21.2], [-19 - j * 4.24, 6.63, -9.68], 1.65, 6, 0.87)
  festoon(b, [-15.1, 6.5, -11.85], [1.24, 6.6, -11.85], 1.24, 8, 1.04)
  festoon(b, [-15.1, 6.72, -24.7], [1.24, 6.21, -24.7], 1.62, 10, 0.74)
  for (const z of [-11.85, -24.7]) b.cylinder(1.24, 3.29, z, 0.055, 6.58, ink)
  for (const k of [0, 1, 2]) {
    const z = 2 + k * 7
    b.cylinder(2.3, 2.34, z, 0.064, 4.68, ink)
    if (k < 2) festoon(b, [2.3, 4.68, z], [2.3, 4.68, z + 7], 0.68, 3, 1.14)
  }
  for (const z of [-3, 5, 13, 21]) lamp(b, 24.92, z)
  for (const x of [9.6, 24.6]) lamp(b, x, -2.92)
  festoon(b, [25.4, 5.2, 0.7], [25.4, 5.28, 10], 1, 5, 0.99)
  festoon(b, [25.4, 5.28, 10], [25.4, 5.28, 19], 0.79, 5, 0.99)
  for (let j = 0; j < 3; j++) market(b, 23.76 - j * 3.7, 16, -1, j)
  return b.finish()
}

export function surrounds() {
  const b = new Craft()
  // A ragged canopy softens the silhouette of the hills beyond the roofs.
  for (let k = 0; k < 2; k++) {
    const outline = new T.Shape()
    outline.moveTo(-100, -2)
    for (let i = -700; i <= 700; i++) {
      const x = i / 7
      const y =
        13.74 +
        2.5 * k +
        1.85 * Math.sin(x * 0.16 + 1.6 * k) +
        1.3 * Math.sin(x * 0.55) +
        0.28 * Math.sin(x * 2.6) +
        rand(-0.18, 0.4)
      outline.lineTo(x, y)
    }
    outline.lineTo(100, -2)
    outline.closePath()
    b.shape(outline, 0, 0, -78 - 19 * k, 0, '#314538')
  }
  for (let j = 0; j < 140; j++) {
    const a = (tau * j) / 140,
      r = rand(89, 114),
      x = r * Math.sin(a),
      z = r * Math.cos(a)
    const h = rand(5, 13)
    b.box(x, h / 2, z, 9, h, 9, pick(palette))
    b.cylinder(x, h + 1, z, 7.1, 3, '#934a2f', 2, 4)
    if (j % 6 === 0) b.ball(x, 1.5, z, rand(17, 22), rand(7, 14), 15, '#425b48', plain, 1)
  }
  for (let i = 0; i < 4; i++) {
    for (let j = -8; j <= 8; j++) {
      const h = rand(5, 11),
        z = (i < 2 ? -1 : 1) * (31 + (i % 2) * 15)
      if (j === -1 || j === 0 || (i === 2 && Math.abs(j) < 6) || (j === 1 && (i === 1 || i === 3)))
        continue
      const x = j * 6.37 + (j < 0 ? -5 : 0)
      b.at(x, 0, z, 0, () => {
        b.box(0, h * 0.5, 0, 6.38, h, 10, pick(palette), stucco)
        pitched(b, h, 0, 6.7, 10.46, 2.4)
        for (const dx of [-2, 0, 2])
          for (const y of [2, h - 2])
            b.box(
              dx,
              y,
              -5 * Math.sign(z),
              1.07,
              1.77,
              0.28,
              pick(['#4b3329', '#653e24', '#fcb454']),
              j % 2 ? plain : windows,
            )
      })
    }
  }
  for (const x of [36, -42])
    for (let j = -3; j < 4; j++) {
      const z = j * 8 + 4
      if (x < 0 && z < -5) continue
      b.box(x, 4.35, z, 8, 8.7, 8, pick(palette), stucco)
      b.at(x, 0, z, 0, () => pitched(b, 8.7, 0, 8.5, 8.22, 2.92))
    }
  for (const x of [-26, -13, 26, 39])
    for (const z of [26, 37, 52]) {
      tree(b, x, z, rand(7, 11))
    }
  for (let j = 0; j < 25; j++) {
    const x = rand(2, 45)
    if (j % 3) palm(b, x, -25, rand(11, 16))
    else tree(b, x, -26, rand(11, 15))
  }
  return b.finish()
}
