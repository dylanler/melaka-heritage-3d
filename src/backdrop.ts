import * as T from 'three'

// On software WebGL the cost of redrawing all the roof tiles, shutters and
// leaves dwarfs the cost of the animation. Keep the static opaque pass (including
// its depth) until the lighting or camera changes. Water, boats, beca and every
// transparent effect still render in 3D each frame.
export function staticPass(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera, hdr: T.WebGLRenderTarget) {
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const buffer = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthTexture: depth,
    samples: renderer.getPixelRatio() > 1 ? 0 : 4,
  })
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        opaque: { value: buffer.texture },
        zBuffer: { value: depth },
      },
      vertexShader: `varying vec2 coords;
      void main(){
        coords=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
      fragmentShader: `varying vec2 coords;
      uniform sampler2D opaque;
      uniform sampler2D zBuffer;
      void main(){
        float z=texture2D(zBuffer,coords).x;

        gl_FragDepth=z;
        gl_FragColor=texture2D(opaque,coords);
      }`,
    }),
  )
  quad.frustumCulled = false
  quad.renderOrder = -1
  quad.layers.set(2)
  const size = new T.Vector2(),
    matrix = new T.Matrix4(),
    projection = new T.Matrix4()
  let initialized = false
  return (invalidate: boolean) => {
    if (!initialized) {
      scene.traverse((obj) => {
        if (obj instanceof T.Light) obj.layers.enable(1)
        if (
          obj instanceof T.Mesh &&
          (obj.material.transparent ||
            (obj.material instanceof T.ShaderMaterial && obj.material.depthWrite) ||
            obj.userData.moving || obj.material.userData?.moving)
        )
          obj.layers.set(1)
        if (obj instanceof T.LineSegments || obj instanceof T.Points) obj.layers.set(1)
      })
      scene.add(quad)
      initialized = true
    }
    renderer.getDrawingBufferSize(size)
    if (
      invalidate ||
      !matrix.equals(camera.matrixWorld) ||
      !projection.equals(camera.projectionMatrix) ||
      buffer.width !== size.x ||
      buffer.height !== size.y
    ) {
      matrix.copy(camera.matrixWorld)
      projection.copy(camera.projectionMatrix)
      buffer.setSize(size.x, size.y)
      camera.layers.set(0)
      renderer.setRenderTarget(buffer)
      renderer.render(scene, camera)

    }
    renderer.setRenderTarget(hdr)
    camera.layers.set(1)
    camera.layers.enable(2)
    renderer.render(scene, camera)
    camera.layers.set(0)
  }
}
