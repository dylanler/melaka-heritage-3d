import { film } from './film'
import * as T from 'three'
import {
  clock,
  lamps,
  wet,
  dusk,
  night,
  sun,
  V,
  c,
  lit,
  pool,
  windows,
  texture,
  weathered,
  stucco,
  rand,
  shade,
} from './craft'

const target = new T.WebGLRenderTarget(768, 448, { type: T.HalfFloatType })
const mirror = new T.PerspectiveCamera()
const mirrored = { value: new T.Matrix4() }
const uniforms = {
  clock,
  lamps,
  wet,
  dusk,
  night,
  sun,
  reflection: { value: target.texture },
  mirrored,
}
const common = `
uniform vec3 sun;
uniform float clock, lamps, wet, dusk, night;
float hash(vec2 p){return fract(sin(dot(p, vec2(33.8, 164.1))) * 43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
    mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
`
function skyDome() {
  const clouds = texture('sky', false)
  clouds.wrapT = T.ClampToEdgeWrapping
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { ...uniforms, clouds: { value: clouds } },
    vertexShader: `varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      }`,
    fragmentShader:
      common +
      `
      varying vec3 dir;
      uniform sampler2D clouds;
      void main(){
        vec3 v=normalize(dir);
        float a=atan(v.x,-v.z)-atan(sun.x,-sun.z);
        float y=max(0.,v.y);
        vec2 coord=vec2(.606+a/6.28318+clock*.00006,asin(y)*.63662);
        vec3 sky=texture2D(clouds,coord).rgb;
        float d=length(sun-v);
        float l=dot(sky,vec3(.32,.55,.13));
        float cloud=smoothstep(-.12,.21,sky.b-sky.r);
        float horizon=exp(-y*6.5);
        float scatter=exp(-d*3.1);
        vec3 air=mix(vec3(.015,.036,.143),vec3(.23,.084,.21),exp(-y*3.8));
        air=mix(air,vec3(1.6,.262,.061),horizon*.73);
        vec3 cloudsCol=mix(vec3(.041,.023,.099),vec3(.48,.078,.113),smoothstep(.47,.71,l));
        cloudsCol=mix(cloudsCol,vec3(1.2,.25,.061),smoothstep(.68,.84,l));
        cloudsCol=mix(cloudsCol,vec3(2.65,.771,.176),smoothstep(.813,.974,l));
        vec3 warm=mix(cloudsCol,air,cloud*(1.-smoothstep(.65,.93,l)));
        warm=mix(warm,air,.065);
        warm+=vec3(.53,.097,.014)*scatter*(horizon+.04);
        vec3 color=mix(pow(sky,vec3(2.15))*vec3(1.52,1.42,1.36),warm,dusk);
        vec3 moonDir=normalize(vec3(.32,.2,-1.));
        float md=length(v-moonDir);
        vec3 blue=vec3(.004,.013,.049)+vec3(.035,.085,.18)*l*horizon+
          vec3(.18,.13,.25)*(1.-cloud)*pow(l,2.)*exp(-3.*y);
        blue+=vec3(.5,.8,1.)*(.26*exp(-md*17.)+3.*(1.-smoothstep(.017,.018,md)));
        color=mix(color,blue,night);
        vec2 stars=coord*vec2(1280.,320.);
        float star=step(.995,hash(floor(stars)))*(1.-smoothstep(.09,.34,length(fract(stars)-.5)));
        color+=star*night*smoothstep(.015,.25,y)*1.65;
        color=mix(color,vec3(.23,.351,.47)*(.18+l*.88),wet);
        float ray=atan(v.x-sun.x,v.y-sun.y);
        float shaft=noise(vec2(ray*13.,.9))*.65+noise(vec2(ray*47.,0.))*.35;
        color+=max(0.,1.-wet-night)*vec3(1.,.385,.061)*
          (.51*shaft*exp(-d*6.)+1.55*exp(-d*16.)+2.4*exp(-d*54.))+
          vec3(18.,14.,7.)*(1.-smoothstep(.0165,.018,d))*max(0.,1.-wet-night);
        color=mix(vec3(.048,.036,.086),color,smoothstep(-.07,-.003,v.y));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(180, 48, 32), mat)
  sky.frustumCulled = false
  sky.renderOrder = 2
  return sky
}
const mirrorGLSL = `
uniform mat4 mirrored;
uniform sampler2D reflection;
vec3 reflected(vec3 p,vec2 delta){
  vec4 ref=mirrored*vec4(p,1.);
  vec2 uv=.5+.5*ref.xy/ref.w;
  return texture2D(reflection,clamp(uv+delta,.002,.998)).rgb;
}
`
function water() {
  const river = new T.Mesh(
    new T.PlaneGeometry(13, 230),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
      fragmentShader:
        common +
        mirrorGLSL +
        `
    varying vec3 world;
    void main(){
      vec2 p=world.xz;
      float t=clock*.55;
      p.y+=.053*sin(p.x*1.96+t)+.11*sin(p.x*1.3+p.y*1.35-t);
      p.x+=.12*sin(t*.4+p.y*.83);
      float u=noise(p*vec2(1.4,7.)+t);
      float v=noise(p*vec2(3.,16.)-vec2(t,t*1.2));
      float h=(u-.5)*.7+(v-.5)*.42+.37*(noise(p*vec2(6.,29.)+vec2(t,-t))-.5);
      vec3 eye=normalize(cameraPosition-world);
      vec3 normal=normalize(vec3((u-.5)*.095,1.,h*.26));
      float fresnel=pow(1.-max(0.,dot(eye,normal)),3.);
      vec2 shift=vec2((v-.5)*.013,h*.082)*(1.+.55*wet);
      vec3 shine=reflected(world,shift);
      vec3 color=mix(vec3(.008,.092,.123)*(1.-.85*night)*(1.+h*.37),shine*vec3(.86,.94,1.),.325+.59*fresnel);
      float spec=max(0.,dot(reflect(-eye,normal),sun));
      color+=(1.-night-wet)*(pow(spec,230.)*.59+pow(spec,1320.)*6.2)*vec3(1.,.52,.13);
      color+=vec3(.4,.54,.57)*smoothstep(.41,.62,h)*.34;
      float edge=min(-world.x,world.x+13.);
      // Elongate the tiny reflections of the lamps along each quay.
      float glint=pow(max(0.,.5+.5*sin((p.y+v*1.02)*1.71)),10.)*v*v;
      color+=vec3(1.,.325,.06)*glint*pow(1.-smoothstep(0.,4.,edge),2.)*lamps*(.12+2.4*u*u*u);
      float bridge=abs(world.z+15.4);
      color*=.52+.48*smoothstep(.0,3.6,bridge);
      color*=.54+.46*smoothstep(0.,1.5,edge);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  )
  river.rotation.x = -Math.PI / 2
  river.position.set(-6.5, -1.1, 0)
  return river
}

function paving() {
  const mat = weathered('square','paving')
  mat.vertexColors = false
  mat.normalMap = texture('normal', false)
  for (const tex of [mat.map,mat.normalMap,mat.roughnessMap]) tex!.repeat.set(33,49)
  mat.normalScale.set(.6,.6)
  mat.color.set(0xb9bbc2)
  mat.side = T.FrontSide
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      'varying vec3 world;\n' +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\n world=(modelMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 world;\n' +
      common +
      mirrorGLSL +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec2 p=world.xz;
      float band=abs(length(p-vec2(13.,5.))-3.65);
      if(band<.09||abs(band-.38)<.055||abs(band-1.85)<.095)outgoingLight*=vec3(.52,.44,.44);
      float damp=.046+.26*dusk+.35*night+.745*wet;
      if(damp>.001){
      float splash=noise(p*21.+clock*4.)*wet;
      float puddle=smoothstep(.23,.77,noise(p*.81)+.14*splash+.19*noise(p*3.6));
      vec2 perturb=texture2D(normalMap,vNormalMapUv).xy-.5;
      vec3 mirrorLight=reflected(world,(perturb*.06+.007*(splash-.5))*(1.-puddle*.67));
      float cobble=smoothstep(.27,.7,texture2D(map,vMapUv).g*2.4);
      float grazing=1.-normalize(cameraPosition-world).y;
      float specular=damp*(.21+.73*puddle)*(.28+.72*cobble)*(.26+.67*grazing*grazing);
      outgoingLight=outgoingLight*(1.-.57*damp)+min(mirrorLight,vec3(4.))*specular;
      outgoingLight*=.83+.24*noise(world.xz*.4);
      }
      #include <opaque_fragment>
    `,
      )
  }
  const land = new T.Group()
  for (const x of [-83, 70]) {
    const obj = new T.Mesh(new T.PlaneGeometry(140, 208), mat)
    obj.position.x = x
    obj.rotation.x = -Math.PI / 2
    obj.receiveShadow = true
    land.add(obj)
  }
  return land
}
function drizzle() {
  const g = new T.BufferGeometry(),
    coords = []
  for (let i = 0; i < 4300; i++) {
    const x = rand(-25, 25),
      y = rand(0, 29),
      z = rand(-25, 25)
    coords.push(x, y, z, x + 0.024, y - 0.26, z)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const m = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float clock;
      varying float alpha;
      void main(){
        vec3 p=position;
        float end=mod(float(gl_VertexID),2.);
        p.y=mod(p.y+end*.26-clock*10.,29.)-end*.26;
        p.x+=sin(p.y*.12+clock)*.46;
        vec4 v=modelViewMatrix*vec4(p,1.);
        alpha=smoothstep(0.,3.,-v.z)*(1.-smoothstep(9.,25.,-v.z));
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: `uniform float wet;varying float alpha;
    void main(){gl_FragColor=vec4(.83,.9,1.,.56*alpha*wet);}`,
  })
  const rain = new T.LineSegments(g, m)
  rain.frustumCulled = false
  return rain
}

// Warm grazers on the masonry. Project in the local frames of the two
// landmarks, so each pool follows its pilaster rather than the camera.
function uplights() {
  stucco.onBeforeCompile = (shader) => {
    shader.uniforms.lamps = lamps
    shader.vertexShader = 'varying vec3 surface;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n surface=position;')
    shader.fragmentShader = `
    varying vec3 surface;
    uniform float lamps;
    float spot(float x,float y,float width) {
      float radius=width+.19*max(y,0.);
      return smoothstep(-.18,.26,y)*exp(-x*x/(radius*radius)-max(0.,y)*.34);
    }
    `+ shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 facade=mat2(.936,-.352,.352,.936)*(surface.xz-vec2(18.4,-6.7));
      vec2 tower=abs(mat2(.929,.371,-.371,.929)*(surface.xz-vec2(5.22,-.64)));
      float x=abs(facade.x),y=surface.y;
      float grazingLight=0.;
      if(abs(facade.y-.22)<.9 && x<8.1) {
        grazingLight+=spot(x-5.75,y-4.87,.42)+.86*spot(x-1.7,y-4.87,.37);
        grazingLight+=spot(x-2.17,y-10.22,.59)*.7;
      }
      if(abs(facade.y-2.9)<.5 && x<6.65)
        grazingLight+=.81*spot(abs(x-3.93)-1.95,y-.21,.33);
      if(max(tower.x,tower.y)<2.01) {
        float lateral=min(tower.x,tower.y);
        grazingLight+=spot(lateral-1.31,y-.8,.26)+.74*spot(lateral-1.2,y-3.86,.23);
        grazingLight+=.56*spot(lateral,y-8.51,1.);
      }
      outgoingLight+=(diffuseColor.rgb*vec3(2.5,1.32,.48)+vec3(.088,.07,.021))*grazingLight*lamps;
      #include <opaque_fragment>
    `)
  }
}

export function weather(scene: T.Scene, renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const rain = drizzle(),
    land = paving(),
    river = water()
  const fog = (scene.fog = new T.FogExp2('#ffb887', 0.011))
  const sky = skyDome()
  uplights()
  const ambient = new T.HemisphereLight('#ffe3e3', '#dda0ac', 1.7)
  const key = new T.DirectionalLight('#ffcb89', 2.8)
  key.position.set(-47, 32, 9)
  key.target.position.set(2, 0, 0)
  key.castShadow = true
  const shadow = key.shadow
  shadow.mapSize.set(2048, 2048)
  Object.assign(shadow.camera, { left: -41, right: 41, bottom: -41, top: 41, near: 0.5, far: 125 })
  shadow.camera.updateProjectionMatrix()
  shadow.bias = -0.00027
  shadow.normalBias = 0.035
  shadow.radius = 2
  scene.add(sky, rain, river, land, ambient, key, key.target)
  renderer.shadowMap.enabled = true
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info')
  const software = info && /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  renderer.shadowMap.type = T.PCFSoftShadowMap
  if (!renderer.extensions.has('EXT_color_buffer_float')) target.texture.type = T.UnsignedByteType
  target.setSize(software ? 576 : 1024, software ? 340 : 600)
  // Use the same cloud and sunset radiance for the lighting probe and visible sky.
  // Bake after the local cloud texture is decoded. The hemisphere light supplies
  // the changing diffuse tint as the sky transitions between weather presets.
  let probeReady = false
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const composite = film(renderer, scene, camera, !!software)
  mirror.layers.enable(1)
  let frame = 0,
    lastMode = -1
  const oldProjection = new T.Matrix4()
  const oldLens = new T.Matrix4()
  function render(mode: number, dt: number) {
    if (!probeReady && renderer.extensions.has('EXT_color_buffer_float')) {
      const environment = new T.Scene()
      const dome = sky.clone()
      environment.add(dome)
      const pmrem = new T.PMREMGenerator(renderer)
      scene.environment = pmrem.fromScene(environment, 0.018, .1, 240, {size:128}).texture
      pmrem.dispose()
      probeReady = true
      renderer.shadowMap.needsUpdate = true
    }
    const blend = 1 - Math.exp(-dt * 5.2)
    for (const [i, value] of [dusk, night, wet].entries())
      value.value += ((mode === i + 1 ? 1 : 0) - value.value) * blend
    const d = dusk.value,
      n = night.value,
      r = wet.value
    lamps.value = 0.11 + d * 0.86 + n * 1.13 + r * 0.66
    scene.environmentIntensity = .62 - .28*d - .55*n - .41*r
    renderer.toneMappingExposure = 1.02 + .09*n - .04*d
    sun.value.set(Math.max(-0.26, -camera.aspect * 0.262), 0.36 - 0.278 * d, -1).normalize()
    ambient.color.copy(c('#e3efff')).lerp(c('#a9c9ff'), d).lerp(c('#8ba8ff'), n).lerp(c('#a6c7ea'), r)
    ambient.intensity = 1.24 - 0.18 * d - 0.74 * n - 0.09 * r
    ambient.groundColor
      .copy(c('#ffcca7'))
      .lerp(c('#e8928c'), d)
      .lerp(c('#8e6687'), n)
      .lerp(c('#a4a5bf'), r)
    key.color.copy(c('#ffe1b1')).lerp(c('#ffaf68'), d).lerp(c('#b3cfff'), n).lerp(c('#c2d5e4'), r)
    key.intensity = 3.02 - 0.55 * d - 2.42 * n - 2.12 * r
    fog.color.copy(c('#ffd9ba')).lerp(c('#cd8092'), d).lerp(c('#2e417a'), n).lerp(c('#91afbf'), r)
    fog.density = 0.0065 + 0.0002 * d + 0.004 * n + 0.009 * r
    pool.opacity = 0.204 * lamps.value
    lit.color.setScalar(0.9 + lamps.value * 2.39)
    windows.color.setScalar(0.2 + lamps.value * 1.74)
    shade.opacity = 0.78 - 0.14 * n
    rain.position.set(camera.position.x, 0, camera.position.z)
    camera.updateMatrixWorld()
    // Reproject cached reflections between passes while the camera is still.
    const still = oldProjection.equals(camera.matrixWorld) && oldLens.equals(camera.projectionMatrix)
    const changing = mode !== lastMode || (Math.max(d, n, r) > 0.003 && Math.max(d, n, r) < 0.997)
    if (++frame % (software ? 10 : 3) === 1 || !still || changing) {
      lastMode = mode
      oldProjection.copy(camera.matrixWorld)
      oldLens.copy(camera.projectionMatrix)
      const height = -1.1
      mirror.position.copy(camera.position)
      mirror.position.y = height * 2 - camera.position.y
      const direction = camera.getWorldDirection(V())
      direction.y *= -1
      mirror.lookAt(direction.add(mirror.position))
      mirror.projectionMatrix.copy(camera.projectionMatrix)
      mirror.updateMatrixWorld()
      mirrored.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      river.visible = land.visible = rain.visible = false
      renderer.setRenderTarget(target)
      renderer.render(scene, mirror)
      renderer.setRenderTarget(null)
      river.visible = land.visible = true
    }
    rain.visible = r > 0.002
    composite(changing)
  }
  return render
}
