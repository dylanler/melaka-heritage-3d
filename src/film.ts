import * as T from 'three'
import { staticPass } from './backdrop'

const vertexShader = `
  varying vec2 coords;
  void main(){
    coords=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }`

// Keep glass, light pools and the river in linear HDR all the way to the last pass.
// The software renderer can reuse the opaque geometry and depth at rest.
export function film(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera, software: boolean) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) {
    return () => renderer.render(scene, camera)
  }
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const hdr = new T.WebGLRenderTarget(1,1,{
    type: T.HalfFloatType, depthTexture: depth,
    samples: software || renderer.getPixelRatio() >= 1.75 ? 0 : 4,
  })
  const reuse = software ? staticPass(renderer, scene, camera, hdr) : null
  const size = new T.Vector2()
  const levels = Array.from({length: 4}, () => new T.WebGLRenderTarget(1,1,{
    type: T.HalfFloatType, depthBuffer: false,
  }))
  const quad = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial())
  quad.frustumCulled = false
  const view = new T.Camera()
  // A filtered pyramid retains narrow highlights. The soft knee uses the
  // brightest channel so saturated reds can bloom without bleaching the shadows.
  const down = new T.ShaderMaterial({
    vertexShader, depthTest:false, depthWrite:false,
    uniforms: {
      src: { value: hdr.texture }, texel: { value: new T.Vector2() },
      first: { value: true },
    },
    fragmentShader:`
    uniform sampler2D src;
    uniform vec2 texel;
    uniform bool first;
    varying vec2 coords;
    vec3 tap(vec2 dir) {
      vec3 c=texture2D(src,coords+dir*texel).rgb;
      float h=max(max(c.r,c.g),c.b);
      return first ? min(c,vec3(14.))*smoothstep(1.02,2.8,h) : c;
    }
    void main(){
      vec3 c=tap(vec2(0.))*.25;
      c+=.1875*(tap(vec2(1.,1.))+tap(vec2(-1.,1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,-1.)));
      gl_FragColor=vec4(c,1.);
    }`,
  })
  // Paired depth samples cancel sloping floors. Test in view-space metres
  // and reject the far side of silhouettes instead of haloing the skyline.
  const ao = new T.WebGLRenderTarget(1,1,{ depthBuffer:false, format:T.RedFormat })
  const contact = new T.ShaderMaterial({
    vertexShader, depthTest:false, depthWrite:false,
    uniforms: {
      zBuffer: {value: depth}, limits: {value:new T.Vector2(camera.near,camera.far)},
      lens: {value:new T.Vector2()},
    },
    fragmentShader:`
    uniform sampler2D zBuffer;
    uniform vec2 limits,lens;
    varying vec2 coords;
    float distanceAt(vec2 p){
      float z=texture2D(zBuffer,p).r;
      return limits.x*limits.y/(limits.y-z*(limits.y-limits.x));
    }
    float horizon(float dz,float r){
      return clamp(dz/(r+abs(dz)), -1., 1.)*(1.-smoothstep(.38,1.4,abs(dz)));
    }
    void main(){
      float z=distanceAt(coords);
      float a=0.;
      if(z<72.){
        vec2 axis=vec2(.976,.218);
        for(int i=0;i<8;i++){
          float r=.07+.046*float(i);
          vec2 d=axis*lens*r/max(z,2.);
          float l=z-distanceAt(coords-d);
          float h=z-distanceAt(coords+d);
          a+=max(0.,horizon(l,r)+horizon(h,r)-.06);
          axis=mat2(.362,.932,-.932,.362)*axis;
        }
      }
      gl_FragColor=vec4(max(.36,1.-a*.125),0.,0.,1.);
    }`,
  })
  const output = new T.ShaderMaterial({
    vertexShader, depthTest:false, depthWrite:false,
    uniforms: {
      src: {value:hdr.texture}, nearGlow:{value:levels[0].texture},
      glow:{value:levels[1].texture}, spread:{value:levels[2].texture},
      halo:{value:levels[3].texture}, occlusion:{value:ao.texture},
    },
    fragmentShader:`
      uniform sampler2D src, nearGlow, glow, spread, halo, occlusion;
      varying vec2 coords;
      void main(){
        vec3 c=texture2D(src,coords).rgb;
        float ao=texture2D(occlusion,coords).r;
        c*=mix(vec3(ao),vec3(1.),smoothstep(.28,1.4,max(c.r,max(c.g,c.b))));
        c+=.058*texture2D(nearGlow,coords).rgb+.117*texture2D(glow,coords).rgb
          +.129*texture2D(spread,coords).rgb+.105*texture2D(halo,coords).rgb;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        vec3 film=gl_FragColor.rgb;
        float l=dot(film,vec3(.2126,.7152,.0722));
        film=mix(vec3(l),film,1.065);
        film+=vec3(.004,.008,.018)*(1.-smoothstep(.0,.25,l));
        gl_FragColor.rgb=film;
        #include <colorspace_fragment>
        // Sub-LSB dither for the darkest sky gradients.
        gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/255.;
      }`,
  })
  function pass(material: T.ShaderMaterial, target: T.WebGLRenderTarget | null) {
    quad.material = material
    renderer.setRenderTarget(target)
    renderer.render(quad,view)
  }
  return (invalidate: boolean) => {
    renderer.getDrawingBufferSize(size)
    hdr.setSize(size.x,size.y)
    if (reuse) reuse(invalidate)
    else {
      renderer.setRenderTarget(hdr)
      renderer.render(scene,camera)
    }
    ao.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
    contact.uniforms.lens.value.set(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5]).multiplyScalar(.5)
    pass(contact,ao)
    let last = hdr
    for (const layer of levels) {
      layer.setSize(Math.ceil(last.width/2),Math.ceil(last.height/2))
      down.uniforms.first.value = last === hdr
      down.uniforms.src.value = last.texture
      down.uniforms.texel.value.set(1/last.width,1/last.height)
      pass(down,layer)
      last = layer
    }
    pass(output,null)
  }
}
