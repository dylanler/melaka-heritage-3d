import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { finish } from './surfaces'

export type XYZ = [number, number, number]
export type Paint = string | T.Color | number
export const tau = 2 * Math.PI
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const c = (v: Paint) => new T.Color(v)
let seed = 1886
export const rand = (a = 0, b = 1) => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + (seed / 4294967296) * (b - a)
}
export const pick = <A>(list: A[]) => list[Math.floor(rand(0, list.length))]
export const clock = { value: 0 }
export const lamps = { value: 1 }
export const wet = { value: 0 }
export const dusk = { value: 1 }
export const night = { value: 0 }
export const sun = { value: V(-0.25, 0.096, -1).normalize() }
const loader = new T.TextureLoader()
const resources: Promise<void>[] = []
const finishes: ReturnType<typeof finish>[] = []
export async function assetsReady() {
  await Promise.all(resources)
  for (const surface of finishes) surface.bake()
}
export function weathered(name: string, type: Parameters<typeof finish>[0]) {
  const surface = finish(type, texture(name))
  finishes.push(surface)
  return surface.material
}
export function texture(name: string, color = true) {
  let loaded!: () => void
  resources.push(
    new Promise<void>((done) => {
      loaded = done
    }),
  )
  const t = loader.load('/' + name + '.jpg', loaded, undefined, loaded)
  if (color) t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 6
  return t
}
export const matte = (map: T.Texture | null = null) =>
  new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.79, side: T.DoubleSide })
export const plain = finish('paint').material,
  bronze = finish('metal').material,
  timber = finish('timber').material,
  roof = weathered('roof', 'clay'),
  stucco = weathered('limewash', 'lime'),
  stone = weathered('bank', 'quay')
export const lit = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
export const windows = lit.clone()
export function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  draw(el.getContext('2d')!)
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 6
  return t
}
export function decal(map: T.Texture, unlit = false) {
  const m = unlit ? lit.clone() : matte()
  m.map = map
  m.alphaTest = 0.35
  return m
}
const soft = canvas(128, 128, (g) => {
  const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [r, a] of [
    [0, 1],
    [0.45, 0.76],
    [0.72, 0.32],
    [1, 0],
  ])
    gradient.addColorStop(r, 'rgba(255,255,255,' + a + ')')
  g.fillStyle = gradient
  g.fillRect(0, 0, 128, 128)
})
export const shade = new T.MeshBasicMaterial({
  map: soft,
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  opacity: 0.7,
})
export const pool = new T.MeshBasicMaterial({
  map: soft,
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
})

const cube = new T.BoxGeometry()
const bevels = new Map<string,T.BufferGeometry>()
const sphere = new T.SphereGeometry(1, 9, 6)
const rough = new T.IcosahedronGeometry(1)
const round = new T.IcosahedronGeometry(1, 1)
const rect = new T.PlaneGeometry()
const cylinders = new Map<string, T.CylinderGeometry>()
const yAxis = V(0, 1, 0)
const vec = V(),
  n = V(),
  normalMatrix = new T.Matrix3(),
  rotation = new T.Quaternion(),
  euler = new T.Euler()
class Buffer {
  pivots: number[] = []
  p: number[] = []
  n: number[] = []
  uv: number[] = []
  color: number[] = []
  index: number[] = []
  mesh(material: T.Material) {
    const geo = new T.BufferGeometry()
    for (const [key, arr, size] of [
      ['position', this.p, 3],
      ['normal', this.n, 3],
      ['uv', this.uv, 2],
      ['color', this.color, 3],
    ] as const)
      geo.setAttribute(key, new T.Float32BufferAttribute(arr, size))
    if (this.pivots.length) geo.setAttribute('pivot',new T.Float32BufferAttribute(this.pivots,3))
    geo.setIndex(this.index)
    const mesh = new T.Mesh(geo, material)
    mesh.castShadow = !material.transparent && !material.userData.suspended && material instanceof T.MeshStandardMaterial
    mesh.receiveShadow = true
    return mesh
  }
}
// Bake each neighbourhood to indexed meshes, one draw per surface finish.
export class Craft {
  private buffers = new Map<T.Material, Buffer>()
  private world = new T.Matrix4()
  private transform = new T.Matrix4()
  private auras: number[] = []
  group = new T.Group()
  point(x: number, y: number, z: number) {
    return V(x, y, z).applyMatrix4(this.world)
  }
  at(x: number, y: number, z: number, angle: number, draw: () => void, scale = 1) {
    const last = this.world
    this.world = last.clone().multiply(
      new T.Matrix4()
        .makeRotationY(angle)
        .scale(V(scale, scale, scale))
        .setPosition(x, y, z),
    )
    draw()
    this.world = last
  }
  add(
    geo: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Paint,
    mat: T.Material = plain,
    rot: XYZ | T.Quaternion = [0, 0, 0],
    uv?: [number, number],
    ao = 0.08,
  ) {
    if (mat === plain && (color === '#b8803a' || color === '#e8a43e')) mat = bronze
    let buf = this.buffers.get(mat)
    if (!buf) {
      buf = new Buffer()
      this.buffers.set(mat, buf)
    }
    const base = buf.p.length / 3
    const p = geo.attributes.position,
      normals = geo.attributes.normal,
      coords = geo.attributes.uv
    const q = rot instanceof T.Quaternion ? rot : rotation.setFromEuler(euler.set(...rot, 'YXZ'))
    const m = this.transform.compose(vec.set(x, y, z), q, n.set(w, h, d)).premultiply(this.world)
    normalMatrix.getNormalMatrix(m)
    const col = c(color)
    const textured = mat === stucco || mat === stone || mat === timber || mat === bronze || mat === plain
    for (let i = 0; i < p.count; i++) {
      vec.fromBufferAttribute(p, i).applyMatrix4(m)
      n.fromBufferAttribute(normals, i).applyNormalMatrix(normalMatrix)
      if (mat.userData.suspended) {
        const pivot = this.world.elements
        buf.pivots.push(pivot[12],pivot[13],pivot[14])
      }
      buf.p.push(vec.x, vec.y, vec.z)
      buf.n.push(n.x, n.y, n.z)
      const factor = 1 - ao * Math.max(0, Math.min(1, 0.5 - p.getY(i)))
      buf.color.push(col.r * factor, col.g * factor, col.b * factor)
      if (textured) {
        const k = mat === stone ? 0.2 : mat === stucco ? 0.173 : 0.65
        buf.uv.push(
          (Math.abs(n.x) > 0.75 ? vec.z : vec.x) * k,
          (Math.abs(n.y) > 0.75 ? vec.z : vec.y) * k,
        )
      } else buf.uv.push(coords.getX(i) * (uv?.[0] ?? 1), coords.getY(i) * (uv?.[1] ?? 1))
    }
    const ix = geo.index
    for (let i = 0; i < (ix?.count ?? p.count); i++) buf.index.push(base + (ix ? ix.getX(i) : i))
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: Paint,
    mat?: T.Material,
    rot?: XYZ,
    ao?: number,
  ) {
    this.add(cube, x, y, z, w, h, d, col, mat, rot, undefined, ao)
  }
  bevel(x: number, y: number, z: number, w: number, h: number, d: number,
    radius: number, col: Paint, mat: T.Material = plain, rot?: XYZ) {
    const key = [w,h,d,radius].join('/')
    if (!bevels.has(key)) bevels.set(key, new RoundedBoxGeometry(w,h,d,1,radius))
    this.add(bevels.get(key)!, x, y, z, 1, 1, 1, col, mat, rot)
  }
  lathe(profile: [number, number][], col: Paint, mat: T.Material = plain, sides = 32) {
    const geometry = new T.LatheGeometry(profile.map(([r,y]) => new T.Vector2(r,y)), sides)
    this.add(geometry, 0, 0, 0, 1, 1, 1, col, mat)
  }
  panel(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    col: Paint,
    mat?: T.Material,
    rot?: XYZ,
    uv?: [number, number],
  ) {
    this.add(rect, x, y, z, w, h, 1, col, mat, rot, uv, 0)
  }
  ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: Paint,
    mat?: T.Material,
    lod = 2,
  ) {
    this.add(
      lod === 0 ? rough : lod === 1 ? round : sphere,
      x,
      y,
      z,
      w,
      h,
      d,
      col,
      mat,
      undefined,
      undefined,
      mat === lit ? 0 : 0.33,
    )
  }
  cylinder(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    col: Paint,
    rt = r,
    sides = 12,
    mat?: T.Material,
    rot?: XYZ | T.Quaternion,
  ) {
    const ratio = Math.round((rt / r) * 1000) / 1000,
      key = ratio + '_' + sides
    let g = cylinders.get(key)
    if (!g) {
      g = new T.CylinderGeometry(ratio, 1, 1, sides)
      cylinders.set(key, g)
    }
    this.add(g, x, y, z, r, h, r, col, mat, rot)
  }
  rod(a: XYZ, b: XYZ, r: number, col: Paint, rt = r, mat?: T.Material, sides = 6) {
    const dir = V(...b).sub(V(...a)),
      mid = V(...a).lerp(V(...b), 0.5)
    this.cylinder(
      mid.x,
      mid.y,
      mid.z,
      r,
      dir.length(),
      col,
      rt,
      sides,
      mat,
      rotation.setFromUnitVectors(yAxis, dir.normalize()),
    )
  }
  ring(
    x: number,
    y: number,
    z: number,
    r: number,
    t: number,
    col: Paint,
    flat = false,
    mat?: T.Material,
    arc = tau,
    sides = 32,
  ) {
    const g = new T.TorusGeometry(r, t, 6, sides, arc)
    this.add(g, x, y, z, 1, 1, 1, col, mat, flat ? [-Math.PI / 2, 0, 0] : undefined)
  }
  shape(shape: T.Shape, x: number, y: number, z: number, depth: number, col: Paint, mat?: T.Material) {
    const g = depth
      ? new T.ExtrudeGeometry(shape, { depth, bevelEnabled: depth > 0.25,
          bevelSize: 0.026, bevelThickness: 0.019, bevelSegments: 2, curveSegments: 16 })
      : new T.ShapeGeometry(shape)
    this.add(g, x, y, z, 1, 1, 1, col, mat)
  }
  shadow(x: number, z: number, w: number, d: number, y = 0.018) {
    this.panel(x, y, z, w, d, 0x211221, shade, [-Math.PI / 2, 0, 0])
  }
  light(x: number, z: number, w: number, d: number, col: Paint = '#ff7b29', y = 0.027) {
    this.panel(x, y, z, w, d, col, pool, [-Math.PI / 2, 0, 0])
  }
  glow(x: number, y: number, z: number, size: number, col: Paint, power = 1) {
    const pos = this.point(x, y, z),
      rgb = c(col).multiplyScalar(power)
    this.auras.push(pos.x, pos.y, pos.z, size, rgb.r, rgb.g, rgb.b)
  }
  finish() {
    for (const [mat, buf] of this.buffers) this.group.add(buf.mesh(mat))
    if (this.auras.length) this.group.add(halos(this.auras))
    this.buffers.clear()
    return this.group
  }
}

const haloMat = new T.ShaderMaterial({
  uniforms: { lamps, clock },
  vertexShader: `
    attribute vec4 tint;
    varying vec3 vTint;
    varying vec2 offset;
    varying float dist;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      dist=-p.z;
      p.xy+=uv*tint.a;
      p.z+=min(tint.a*.13,.39);
      gl_Position=projectionMatrix*p;
      offset=uv*2.;
      vTint=tint.rgb;
    }`,
  fragmentShader: `
    uniform float lamps;
    varying float dist;
    varying vec2 offset;
    varying vec3 vTint;
    void main(){
      float r=length(offset);
      float haze=exp(-r*4.)*.7+exp(-r*r*24.)*.24+exp(-r*r*340.)*.8;
      gl_FragColor=vec4(vTint*haze*lamps*(1.-smoothstep(.55,1.,r))*smoothstep(0.,2.,dist)*(1.-smoothstep(55.,105.,dist)),1.);
    }`,
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  side: T.DoubleSide,
})
function halos(data: number[]) {
  const pos = [],
    uv = [],
    tint = [],
    indices = []
  for (let i = 0; i < data.length; i += 7) {
    const k = pos.length / 3
    for (let j = 0; j < 4; j++) {
      pos.push(...data.slice(i, i + 3))
      tint.push(...data.slice(i + 4, i + 7), data[i + 3])
      uv.push(j === 1 || j === 2 ? 0.5 : -0.5, j < 2 ? -0.5 : 0.5)
    }
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('tint', new T.Float32BufferAttribute(tint, 4))
  geo.setIndex(indices)
  const mesh = new T.Mesh(geo, haloMat)
  mesh.renderOrder = 4
  return mesh
}

// All the parts on one suspension share a pivot. Store it per vertex so hundreds
// of lanterns still take only a few draw calls.
export function breeze<M extends T.Material>(material: M, style: 'silk'|'frond'|'flag'|'tassel') {
  material.userData.moving = true
  const swing = style === 'silk' || style === 'tassel'
  material.userData.suspended = swing
  material.customProgramCacheKey = () => style
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms,{ clock, lamps })
    const deformation = swing ? `
      float phase = 1.63*clock+dot(pivot.xz,vec2(.74,.57));
      float angle = .098*sin(phase)+.043*sin(phase*1.61);
      vec3 p = position-pivot;
      p.xy = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xy;
      p.z += .06*sin(phase*.79)*p.y;
      transformed = pivot+p;
    ` : style === 'flag' ? `
      float flutter = uv.x*8.-clock*4.75+position.y*1.22;
      transformed.z += uv.x*(sin(flutter)*.145+.052*sin(1.81*flutter));
      transformed.y += uv.x*(.093*sin(flutter*.62)-.12);
      transformed.x -= uv.x*.065;
    ` : `
      float wind=clock*1.14+dot(position.xz,vec2(.52,.28));
      transformed.xz+=uv.y*uv.y*vec2(.2*sin(wind),.11*sin(wind*1.26));
      transformed.y+=.11*uv.y*sin(wind+.3);
    `
    shader.vertexShader = 'uniform float clock;\n'+(swing?'attribute vec3 pivot;\n':'')+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+deformation)
    if (style === 'silk') {
      shader.fragmentShader = 'uniform float lamps,clock;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'outgoingLight *= .49+lamps*(.74+.06*sin(clock*3.7));\n#include <opaque_fragment>')
    }
  }
  return material
}
