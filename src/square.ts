import * as T from 'three'
import {
  Craft,
  XYZ,
  c,
  canvas,
  decal,
  lit,
  plain,
  pool,
  bronze,
  timber,
  clock,
  roof,
  stucco,
  tau,
  windows,
} from './craft'

export const red = '#b3362c',
  trim = '#c64938',
  shadowRed = '#87241e',
  cream = '#ffe6bc',
  chalk = '#fff9e8',
  ink = '#23191f',
  brass = '#b8803a'
const white = lit.clone()
white.color.setScalar(1.68)
export function arch(w: number, h: number) {
  const s = new T.Shape(),
    r = w / 2
  s.moveTo(-r, 0)
  s.lineTo(r, 0)
  s.lineTo(r, h - r)
  s.absarc(0, h - r, r, 0, Math.PI, false)
  s.closePath()
  return s
}
export function lettering(words: string, col = '#fff5d8', bg?: string, font = 'bold 86px Georgia') {
  return decal(
    canvas(1024, 128, (g) => {
      if (bg) {
        g.fillStyle = bg
        g.fillRect(0, 0, 1024, 128)
      }
      g.fillStyle = col
      g.font = font
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      g.translate(512, 68)
      g.scale(975 / g.measureText(words).width, 1)
      g.fillText(words, 0, 0)
    }),
    true,
  )
}
export function pitched(
  b: Craft,
  y: number,
  z: number,
  w: number,
  d: number,
  rise: number,
  col = '#d79578',
) {
  const span = Math.hypot(rise, d * 0.5)
  b.box(0, y - 0.08, z, w, 0.18, d, ink)
  for (const side of [-1, 1]) {
    const a = Math.atan2(rise, d * 0.5)
    b.at(0, 0, z, side === -1 ? Math.PI : 0, () => {
      b.panel(0, y + rise / 2, d * 0.25, w, span, col, roof, [a - Math.PI / 2, 0, 0], [w / 4, span / 4])
      b.box(0, y - 0.01, d * 0.5, w, 0.19, 0.15, '#64372b')
      for (const sign of [-1, 1]) {
        b.rod([sign * w * 0.497, y, d * 0.5], [sign * w * 0.497, y + rise, 0], 0.09, '#9b4e30')
      }
    })
  }
  const gable = new T.Shape()
  gable.moveTo(-d * 0.49, 0)
  gable.lineTo(d * 0.49, 0)
  gable.lineTo(0, rise)
  gable.closePath()
  b.at(0, y, z, Math.PI / 2, () => b.shape(gable, 0, 0, -w * 0.47, w * 0.94, '#8a4434', stucco))
  b.rod([-w / 2, y + rise, z], [w / 2, y + rise, z], 0.13, '#9c5435')
}
function hip(b: Craft, y: number, r: number, h: number) {
  const s = new T.Shape()
  s.moveTo(-r, 0)
  s.lineTo(r, 0)
  s.lineTo(0, Math.hypot(r, h))
  s.closePath()
  const g = new T.ShapeGeometry(s)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3)
  for (let i = 0; i < 4; i++)
    b.at(0, y, 0, (i * Math.PI) / 2, () => {
      b.add(g, 0, 0, r, 1, 1, 1, '#a49a94', roof, [-Math.atan2(r, h), 0, 0])
      b.rod([0, h, 0], [r, 0, r], 0.096, '#925137')
      b.box(0, -0.07, r, r * 2 + 0.1, 0.15, 0.14, '#633629')
      for (let j = -10; j <= 10; j++)
        b.cylinder((j * r) / 10.6, -0.108, r, 0.092, 0.18, '#44201e', 0.092, 6, plain, [
          Math.PI / 2,
          0,
          0,
        ])
    })
}
export function shutters(b: Craft, w: number, h: number, col: string, detail = true) {
  b.box(0, h / 2, 0, w, h, 0.1, '#341f22')
  for (const k of [-1, 1]) {
    const cx = k * w * 0.244
    b.box(cx, h / 2, 0.047, w * 0.47, h - 0.08, 0.08, c(col).multiplyScalar(0.52))
    for (let j = -1; j <= 1; j += 2) b.box(cx + j * w * 0.203, h / 2, 0.091, w * 0.055, h, 0.074, col)
    for (let i = 0; i < 3; i++)
      b.box(cx, 0.049 + (i * (h - 0.09)) / 2, 0.09, w * 0.47, 0.095, 0.08, col)
    if (detail)
      for (let i = 0.16; i < h - 0.08; i += 0.116)
        b.box(cx, i, 0.088, w * 0.37, 0.075, 0.043, col, timber, [-0.5, 0, 0])
  }
}
function archedWindow(b: Craft, x: number, y: number, w: number, h: number, z: number) {
  b.shape(arch(w + 0.28, h + 0.14), x, y, z, 0.12, shadowRed)
  b.shape(arch(w, h), x, y, z + 0.14, 0, ink)
  b.ring(x, y + h - w * 0.5, z + 0.16, w * 0.5 + 0.077, 0.105, trim, false, plain, Math.PI)
  b.at(x, y, z + 0.16, 0, () => shutters(b, w - 0.08, h - w * 0.5, cream))
  b.box(x, y - 0.028, z + 0.13, w + 0.45, 0.13, 0.39, trim)
  for (let i = 0.05; i < w * 0.45; i += 0.11)
    b.box(x, y + h - w * 0.5 + i, z + 0.18, Math.sqrt(w * w - 4 * i * i), 0.068, 0.04, cream)
}
function church(b: Craft) {
  const w = 15.6
  b.shadow(0, -6, w * 1.65, 25)
  b.box(0, 4.62, -9.6, w, 9.24, 18.9, red, stucco, undefined, 0.36)
  pitched(b, 9.16, -9.75, 16.45, 19.1, 4.5, '#ba9b88')
  for (const side of [-1, 1])
    b.at(side * 7.8, 0, -9.6, (side * Math.PI) / 2, () => {
      b.box(0, 0.46, 0.039, 18.9, 0.92, 0.2, shadowRed)
      for (let i = -2; i < 3; i++) {
        archedWindow(b, i * 3.76, 2, 1.65, 4.76, 0.03)
        b.box(i * 3.76, 7.5, 0.14, 2.18, 0.25, 0.42, trim)
      }
    })
  b.box(0, 5.05, -0.18, w + 0.25, 10.1, 0.62, red, stucco)
  const crest = arch(12.66, 6.4)
  b.shape(crest, 0, 10.03, -0.62, 0.82, red, stucco)
  b.ring(0, 10.08, 0.178, 6.22, 0.19, trim, false, stucco, Math.PI, 64)
  b.ring(0, 10.08, 0.19, 6.016, 0.057, shadowRed, false, plain, Math.PI, 64)
  for (const [y, h, d, col] of [
    [7.29, 0.2, 0.47, shadowRed],
    [7.5, 0.19, 0.65, trim],
    [7.7, 0.24, 0.79, trim],
    [10.04, 0.15, 0.59, trim],
    [10.2, 0.11, 0.69, trim],
  ] as const)
    b.bevel(0, y, 0.15, w + 0.48, h, d, .032, col, stucco)
  for (const k of [-1, 1]) {
    for (const x of [2.14, 7.45]) {
      b.box(k * x, 5.04, 0.17, 0.43, 10.08, 0.3, red, stucco)
      b.box(k * x, 10.28, 0.17, 0.68, 0.23, 0.53, trim)
    }
    b.box(k * 2.14, 12.34, 0.25, 0.44, 4.33, 0.28, red, stucco)
    b.box(k * 2.14, 14.62, 0.28, 0.66, 0.22, 0.5, trim)
    b.ball(k * 2.1, 14.85, 0.31, 0.22, 0.28, 0.23, trim)
    b.cylinder(k * 4.65, 5.88, 0.17, 0.53, 0.08, ink, 0.53, 20, plain, [Math.PI / 2, 0, 0])
    b.ring(k * 4.65, 5.88, 0.19, 0.53, 0.108, trim)
    for (let i = -1; i <= 1; i++) b.box(k * 4.65 + i * 0.19, 5.88, 0.25, 0.047, 0.91, 0.035, brass)
  }
  b.box(0, 12.72, 0.32, 0.45, 3.64, 0.34, chalk, white)
  b.box(0, 13.36, 0.32, 2.52, 0.42, 0.34, chalk, white)
  b.box(0, 12.72, 0.21, 0.59, 3.79, 0.05, shadowRed)
  b.box(0, 13.36, 0.21, 2.65, 0.56, 0.05, shadowRed)
  b.panel(0, 8.93, 0.346, 13.45, 1.16, chalk, lettering('CHRIST     CHURCH     MELAKA'))
  b.panel(0, 8.22, 0.35, 1.72, 0.58, chalk, lettering('1 7 5 3'))
  // Freestanding belfry and its bronze bell
  const open = arch(2.76, 2.95)
  open.holes.push(arch(1.3, 2.13))
  b.box(0, 15.6, -0.13, 3.13, 0.29, 0.96, trim)
  b.shape(open, 0, 15.68, -0.49, 0.76, red, stucco)
  for (const k of [-1, 1]) b.box(k, 17.13, -0.1, 0.97, 0.15, 0.93, trim)
  b.at(0,17.07,-.12,0,()=>b.lathe([[.39,0],[.43,.05],[.31,.12],[.24,.3],[.21,.42],[.16,.5],[.05,.51]],brass,bronze))
  b.ball(0,17.01,-.12,.087,.124,.087,brass,bronze)
  b.cylinder(0, 17.65, -0.12, 0.084, 0.54, ink)
  b.ring(0, 17.09, -0.12, 0.39, 0.06, '#e8a43e', true)
  b.cylinder(0, 18.62, -0.12, 1.21, 0.42, red, 1.08, 4, stucco, [0, Math.PI / 4, 0])
  for (let i = 0; i < 3; i++)
    b.box(0, 18.53 + i * 0.32, -0.12, 2.1 - i * 0.48, 0.14, 0.87 - i * 0.15, trim)
  b.ball(0, 19.44, -0.12, 0.245, 0.29, 0.25, brass)
  b.cylinder(0, 20, -0.12, 0.046, 1.05, ink, 0.016)
  b.box(0, 20.16, -0.12, 0.44, 0.04, 0.046, ink)
  // Projecting three-bay arcade
  b.box(0, 4.19, 1.4, 13.2, 0.74, 2.87, red, stucco)
  for (const x of [-5.89, -1.98, 1.98, 5.89]) {
    b.box(x, 1.98, 2.57, 1.06, 3.96, 0.8, red, stucco)
    b.bevel(x, 0.32, 2.57, 1.32, 0.62, 0.89,.047, shadowRed,stucco)
    b.bevel(x,.65,2.57,1.34,.117,.964,.034,trim,stucco)
    b.bevel(x,2.21,2.57,1.165,.122,.903,.022,shadowRed,stucco)
    b.box(x, 2.38, 2.57, 1.29, 0.2, 0.97, trim)
    b.box(x, 2.81, 3, 0.26, 3.39, 0.2, red, stucco)
  }
  for (const x of [-3.94, 0, 3.94]) {
    b.shape(arch(3, 3.83), x, 0.02, 0.4, 0, '#22171b')
    const spandrel = new T.Shape()
    spandrel.moveTo(-1.52, 0)
    spandrel.lineTo(-1.52, 1.67)
    spandrel.lineTo(1.52, 1.67)
    spandrel.lineTo(1.52, 0)
    spandrel.absarc(0, 0, 1.44, 0, Math.PI, false)
    b.shape(spandrel, x, 2.37, 2.14, 0.84, red, stucco)
    b.ring(x, 2.35, 3.01, 1.49, 0.105, trim, false, stucco, Math.PI)
    for (let i = -7; i <= 7; i++) b.box(x + i * 0.181, 0.86, 2.37, 0.031, 1.42, 0.036, brass)
    for (let i = 0; i < 2; i++) b.box(x, 0.32 + i * 1.1, 2.39, 2.99, 0.058, 0.05, brass)
    // Wrought-iron gates, keystones and pendant hexagonal lamps.
    b.bevel(x,3.87,3.1,.235,.46,.18,.029,trim,stucco)
    for (const side of [-1,1]) {
      b.box(x+side*.064,.91,2.41,.048,1.61,.05,ink)
      b.ring(x+side*.66,1.13,2.405,.24,.018,brass,false,bronze,tau,14)
      b.ring(x+side*1.11,1.13,2.405,.19,.018,brass,false,bronze,tau,14)
    }
    for(let j=-6;j<=6;j++) b.cylinder(x+j*.181,1.66,2.37,.044,.173,brass,.002,5)
    b.cylinder(x,3.38,1.74,.023,.98,ink)
    b.cylinder(x,2.75,1.74,.124,.388,'#ffce74',.154,6,lit)
    b.cylinder(x,3,1.74,.213,.142,brass,.041,6)
    b.cylinder(x,2.51,1.74,.044,.123,ink,.17,6)
    b.glow(x,2.74,1.83,1.15,'#ffd472',.5)
    b.glow(x, 2.8, 1.97, 2.7, '#ff7e2b', 0.83)
    b.light(x, 3, 3.2, 4)
  }
  for (let j = 0; j < 3; j++)
    b.box(
      0,
      4.44 + j * 0.135,
      1.54,
      13.19 + j * 0.22,
      0.15,
      2.93 + j * 0.18,
      j === 1 ? shadowRed : trim,
      stucco,
    )
  for (let j = 0; j < 2; j++)
    b.box(0, 0.077 + j * 0.12, 2.22, 13.82 - j * 0.35, 0.18, 3.55 - j * 0.61, '#a3755e', stucco)
  b.shadow(0, 2.9, 17, 2.6)
  for (const x of [-6.82, 6.82, -2.5, 2.5]) {
    b.panel(x, 4.38, 0.51, 4, 8, '#ff7425', pool)
    b.light(x, 0.78, 4, 3)
  }
}
function clockTower(b: Craft) {
  const face = decal(
    canvas(512, 512, (g) => {
      g.translate(256, 256)
      g.fillStyle = '#fff2c7'
      g.beginPath()
      g.arc(0, 0, 255, 0, tau)
      g.fill()
      g.strokeStyle = g.fillStyle = '#231e1a'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = 'bold 52px Georgia'
      const numerals = 'XII I II III IV V VI VII VIII IX X XI'.split(' ')
      for (let i = 0; i < 60; i++) {
        g.fillRect(-3, -245, i % 5 === 0 ? 9 : 5, i % 5 === 0 ? 26 : 13)
        if (i % 5 === 0) g.fillText(numerals[i / 5], 0, -180)
        g.rotate(tau / 60)
      }
      for (const [a, l] of [
        [-1.08, 131],
        [1.04, 188],
      ]) {
        g.save()
        g.rotate(a)
        g.fillRect(-9, -l, 18, l + 44)
        g.restore()
      }
      g.beginPath()
      g.arc(0, 0, 19, 0, tau)
      g.fill()
    }),
    true,
  )
  b.shadow(0, 0, 8.5, 8.5)
  b.box(0, 6.4, 0, 3.47, 12.8, 3.47, red, stucco, undefined, 0.32)
  for (const [y, w, h] of [
    [0.26, 3.95, 0.52],
    [0.71, 3.72, 0.2],
    [3.52, 3.7, 0.19],
    [3.7, 3.9, 0.21],
    [7.94, 3.68, 0.15],
    [8.1, 3.9, 0.22],
    [11.85, 3.71, 0.16],
    [12.03, 3.88, 0.18],
    [12.76, 4.22, 0.22],
  ]) {
    b.box(0, y - 0.1, 0, w - 0.07, h, w - 0.07, shadowRed)
    b.bevel(0, y, 0, w, h, w, .038, trim, stucco)
  }
  for (let i = 0; i < 4; i++)
    b.at(0, 0, 0, (tau * i) / 4, () => {
      archedWindow(b, 0, 0.59, 1.31, 2.49, 1.74)
      archedWindow(b, 0, 4.39, 1.45, 3.02, 1.74)
      b.box(0, 9, 1.88, 2, 0.13, 0.44, trim)
      b.box(0, 9.13, 1.93, 2.19, 0.13, 0.5, trim)
      for (const k of [-1, 1]) {
        b.box(k * 0.77, 8.83, 1.87, 0.2, 0.28, 0.36, shadowRed)
        b.box(k * 1.49, 6, 1.75, 0.17, 3.92, 0.14, trim, stucco)
        b.box(k * 1.49, 9.96, 1.75, 0.17, 3.52, 0.14, trim, stucco)
        b.rod([k * 1.28, 12.05, 1.72], [k * 1.28, 12.78, 2.6], 0.12, ink)
      }
      b.panel(0, 10.34, 1.82, 1.91, 1.91, chalk, face)
      b.ring(0, 10.34, 1.82, 0.984, 0.089, ink)
      b.ring(0, 10.34, 1.82, 1.076, 0.049, brass)
      b.ring(0,10.34,1.79,1.184,.063,trim,false,stucco)
      for(const sign of [-1,1]) {
        b.bevel(sign*1.49,8.34,1.78,.275,.223,.19,.025,trim,stucco)
        b.bevel(sign*1.49,11.64,1.78,.281,.15,.2,.018,trim,stucco)
      }
      b.glow(0, 10.34, 1.88, 3.6, '#ffcf80', 0.22)
      for (let j = -1; j <= 1; j++) b.box(j * 0.86, 12.46, 1.76, 0.34, 0.29, 0.12, ink)
      b.panel(0, 6.48, 2.01, 4.67, 10.45, '#ff7829', pool)
    })
  b.box(0, 12.81, 0, 5.15, 0.18, 5.15, ink)
  hip(b, 13, 2.62, 1.69)
  b.cylinder(0, 15.15, 0, 0.046, 1.55, ink, 0.024)
  b.ball(0, 14.72, 0, 0.12, 0.18, 0.12, brass)
  b.box(0, 15.49, 0, 1.13, 0.049, 0.06, ink)
  b.cylinder(-0.55, 15.49, 0, 0.14, 0.32, ink, 0.002, 5, plain, [0, 0, Math.PI / 2])
}
function hall(b: Craft, count: number) {
  const w = count * 3.14
  b.shadow(0, -3, w * 1.34, 15)
  b.box(0, 4.37, -5, w, 8.74, 10, red, stucco, undefined, 0.35)
  pitched(b, 8.76, -5, w + 1.2, 11.55, 3.26, '#cf977b')
  for (const y of [0.66, 4.38, 8.43]) b.box(0, y, 0.054, w, 0.23, 0.27, trim, stucco)
  for (let i = 0; i < count; i++)
    b.at((i - (count - 1) * 0.5) * 3.14, 0, 0, 0, () => {
      b.box(0, 6.39, 0.13, 1.71, 2.84, 0.31, shadowRed)
      b.at(0, 5.08, 0.27, 0, () => shutters(b, 1.58, 2.62, cream))
      b.box(0, 5.01, 0.25, 1.99, 0.17, 0.72, trim)
      b.box(0, 7.83, 0.2, 1.92, 0.12, 0.5, trim)
      b.box(0, 1.75, 0.065, 2.06, 3.47, 0.12, ink)
      b.box(0, 2.66, 0.131, 1.67, 0.6, 0.15, '#ffb347', windows)
      b.at(0, 0.09, 0.16, 0, () => shutters(b, 1.83, 2.09, '#4a3126', false))
      b.box(-1.54, 1.92, 1.93, 0.45, 3.83, 0.57, red, stucco)
      b.box(-1.54, 0.38, 1.93, 0.67, 0.76, 0.76, shadowRed)
      b.box(-1.54, 3.59, 1.93, 0.71, 0.21, 0.75, trim)
      b.glow(0, 2.58, 0.65, 3.45, '#ff8d35', 0.65)
      b.light(0, 1.5, 4.7, 5.4)
    })
  b.box(0, 3.83, 1.95, w, 0.22, 0.42, '#50221e')
  b.panel(0, 4.18, 1.26, w + 0.32, 2.88, '#f8ad76', roof, [-1.23, 0, 0], [w / 4, 0.71])
}
function fountain(b: Craft) {
  const ivory = '#ffecd1'
  b.shadow(0, 0, 7.3, 7.3)
  for (const [y, r, h, col] of [
    [0.095, 2.86, 0.19, '#876851'],
    [0.24, 2.61, 0.15, cream],
    [0.41, 2.37, 0.26, ivory],

  ] as const)
    b.cylinder(0, y, 0, r, h, col, r, 48)
  const basin = new T.MeshStandardMaterial({
    color:'#1b9898',metalness:.32,roughness:.18,emissive:0x094c4b,vertexColors:true,
  })
  basin.userData.moving = true
  basin.onBeforeCompile = shader => {
    shader.uniforms.clock = clock
    shader.vertexShader = 'varying vec2 pond;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n pond=position.xz-vec2(13.,5.);')
    shader.fragmentShader = 'varying vec2 pond; uniform float clock;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>', `
        float a=mod(atan(pond.y,pond.x)+.3927,.7854)-.3927;
        float l=length(pond);
        float d=length(l*vec2(cos(a),sin(a))-vec2(1.91,0.));
        float ripple=.5+.5*cos(51.*d-clock*9.5);
        outgoingLight+=vec3(.55,1.,.86)*exp(-d*4.8)*(.4+ripple*ripple);
        #include <opaque_fragment>
      `)
  }
  b.cylinder(0,.557,0,2.29,.04,'white',2.29,64,basin)
  b.ring(0,0.57,0,2.37,.116,chalk,true,plain,tau,64)
  b.ring(0,.38,0,2.367,.034,brass,true,bronze,tau,64)
  b.lathe([[.41,2.42],[.52,2.53],[.8,2.63],[1.1,2.77],[1.16,2.82],[1.13,2.87]],ivory)
  b.lathe([[.4,3.01],[.29,3.18],[.24,3.37],[.34,3.55],[.31,3.61],[.18,3.76],[.15,4.14],[.02,4.56]],cream)
  for (const [y, r, h, t] of [
    [0.78, 1.05, 0.51, 0.8],
    [1.12, 0.88, 0.21, 0.97],
    [1.42, 0.85, 0.44, 0.45],
    [2.02, 0.42, 1.06, 0.34],
    [2.68, 0.5, 0.33, 1.13],
    [2.88, 1.18, 0.14, 1.16],
    [3.23, 0.39, 0.66, 0.21],
    [3.62, 0.25, 0.23, 0.39],
    [3.82, 0.25, 0.34, 0.18],
    [4.18, 0.29, 0.44, 0.09],
    [4.48, 0.1, 0.36, 0.015],
  ]) {
    b.cylinder(0, y, 0, r, h, ivory, t, 24)
  }
  for (const [y, r] of [
    [1.09, 0.95],
    [1.35, 0.72],
    [1.64, 0.49],
    [2.4, 0.47],
    [2.87, 1.15],
    [3.58, 0.33],
    [4.04, 0.26],
  ])
    b.ring(0, y, 0, r, 0.063, cream, true)
  for (let i = 0; i < 8; i++)
    b.at(0, 0, 0, (i * tau) / 8, () => {
      b.cylinder(0, 1.97, 0.46, 0.105, 0.85, ivory, 0.08, 8)
      b.ball(0, 2.31, 0.45, 0.17, 0.16, 0.22, cream, plain, 1)
      b.ball(0, 2.92, 1.12, 0.095, 0.16, 0.1, chalk, plain, 1)
      b.ring(0,1.97,.535,.112,.022,brass,false,bronze,tau,12)
      b.rod([0,2.3,.44],[0,2.86,1.12],.078,cream,.045,plain,10)
      b.ring(0,1.065,.926,.117,.023,brass,false,bronze,tau,12)
      b.cylinder(0,2.862,1.147,.073,.128,brass,.06,12,bronze,[Math.PI/2,0,0])
      for (let j = 0; j < 15; j++) {
        const path = (t: number): XYZ => [0, 2.86 + 0.7 * t - 3.02 * t * t, 1.15 + 0.76 * t]
        b.rod(path(j / 15), path((j + 1) / 15), 0.013, '#679baf', 0.011, lit, 5)
      }
      b.glow(0, 0.91, 1.33, 1.86, '#ffb86f', 0.57)
    })
}
export function square() {
  const b = new Craft()
  b.at(18.4, 0, -6.7, -0.36, () => church(b))
  b.at(5.22, 0, -0.64, 0.38, () => clockTower(b))
  b.at(13, 0, 5, 0, () => fountain(b))
  b.at(28.2, 0, 9.55, -1.739, () => hall(b, 8))
  b.at(9.41, 0, -22.8, 0.04, () => hall(b, 6))
  b.at(25.05, 0, 1.02, -Math.PI / 2, () => {
    for (let i = 0; i < 11; i++) b.box(0, i * 0.122, 0.54 - i * 0.28, 4.5, 0.16, 0.33, cream, stucco)
    for (const k of [-1, 1]) {
      b.box(k * 2.36, 1.15, -0.84, 0.49, 1.06, 4.09, red, stucco, [-0.39, 0, 0])
      b.box(k * 2.36, 1.7, -0.84, 0.62, 0.12, 4.18, trim, stucco, [-0.39, 0, 0])
    }
  })
  return b.finish()
}
