import * as T from 'three'

type Finish = 'paint' | 'clay' | 'lime' | 'quay' | 'metal' | 'timber' | 'paving'

function makeMap(side: number, color = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = side
  const tex = new T.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 6
  if (color) tex.colorSpace = T.SRGBColorSpace
  return tex
}

// Periodic value noise. Different frequencies describe saw marks, pores and larger
// patches of weathering without introducing seams at the edge of a tile.
function octave(width: number, height: number, random: () => number) {
  const field = Float32Array.from({ length: width * height }, random)
  const ease = (v: number) => v * v * (3 - 2 * v)
  return (u: number, v: number) => {
    const x = u * width, y = v * height
    const i = Math.floor(x), j = Math.floor(y)
    const a = ease(x - i), b = ease(y - j)
    const next = (i + 1) % width
    const row = (k: number) => field[k * width + i] * (1 - a) + field[k * width + next] * a
    return row(j) * (1 - b) + row((j + 1) % height) * b - 0.5
  }
}

export function finish(type: Finish, source?: T.Texture) {
  const size = source ? 512 : 256
  const albedo = makeMap(size, true)
  const roughness = makeMap(size)
  const normal = makeMap(size)
  const wood = type === 'timber'
  const metal = type === 'metal'
  const settings = {
    paint: [0.62, 0.42], metal: [0.34, 0.32], timber: [0.6, 0.69],
    clay: [0.78, 2.9], lime: [0.85, 1.85], quay: [0.9, 2.5], paving: [0.58, 1.2],
  }[type]
  function bake() {
    let seed = 1753
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    const broad = octave(9, 8, random)
    const mid = octave(38, wood ? 4 : 36, random)
    const micro = octave(112, wood ? 6 : 128, random)
    const fields = [albedo, roughness, normal].map((texture) => {
      const ctx = (texture.image as HTMLCanvasElement).getContext('2d')!
      if (source) ctx.drawImage(source.image, 0, 0, size, size)
      const image = ctx.getImageData(0, 0, size, size)
      return { texture, ctx, image, bytes: image.data }
    })
    const [rgb, gloss, n] = fields.map(f => f.bytes)
    const height = new Float32Array(size * size)
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size, i = (x + size * y) * 4
      const base = source ? (rgb[i] + rgb[i+1] + rgb[i+2]) / 765 : 0.75
      const grain = mid(u,v) * 0.43 + micro(u,v) * 0.48 + (random() - 0.5) * 0.39
      const patina = broad(u,v) * 0.75 + grain
      const shade = 1 + patina * (wood ? 0.37 : 0.14)
      for (let j = 0; j < 3; j++) {
        rgb[i+j] = (source ? rgb[i+j] : 240) * shade
        gloss[i+j] = 255 * (settings[0] - 0.26 * patina - 0.3 * (base - 0.58))
      }
      height[i/4] = base + grain * (source ? 0.18 : 0.4)
      rgb[i+3] = gloss[i+3] = n[i+3] = 255
    }
    const at = (x: number, y: number) => height[(x & (size - 1)) + (y & (size - 1)) * size]
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = (x + size * y) * 4
      const dx = settings[1] * (at(x-1,y) - at(x+1,y))
      const dy = settings[1] * (at(x,y+1) - at(x,y-1))
      const inv = 127 / Math.hypot(dx,dy,1)
      n[i] = 128 + dx * inv
      n[i+1] = 128 + dy * inv
      n[i+2] = 128 + inv
    }
    fields.forEach(({ texture, ctx, image }) => {
      ctx.putImageData(image, 0, 0)
      texture.needsUpdate = true
    })
  }
  if (!source) bake()
  return {
    bake,
    material: new T.MeshStandardMaterial({
      map: source ?? albedo, roughnessMap: roughness,
      normalMap: normal, metalness: metal ? 0.8 : 0,
      side: T.DoubleSide, vertexColors: true,
    }),
  }
}
