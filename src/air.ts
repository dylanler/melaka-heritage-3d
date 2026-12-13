import * as T from 'three'
import { clock, lamps, rand, tau, wet, night } from './craft'

// Each particle's initial attributes encode its own position along the path.
// No CPU-side buffer uploads are needed while the scene is running.
function motes(seeds:number[], vertex:string, fragment:string, additive=true) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
  const material = new T.ShaderMaterial({
    uniforms:{clock,lamps,wet,night},
    transparent:true,
    depthWrite:false,
    blending:additive?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`
      uniform float clock,lamps,wet,night;
      varying float alpha;
      void main(){
        vec3 p=position;
        float radius=1.;
        ${vertex}
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        alpha*=smoothstep(0.,1.,-v.z);
        gl_PointSize=clamp(radius/max(.1,-v.z),1.,142.);
      }
    `,
    fragmentShader:`
      varying float alpha;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float d=dot(uv,uv);
        if(d>1.)discard;
        ${fragment}
      }
    `,
  })
  const points=new T.Points(geometry,material)
  points.frustumCulled=false
  return points
}
function swifts() {
  const geometry=new T.BufferGeometry()
  const positions:number[]=[],flock:number[]=[]
  for (let j=0;j<11;j++) {
    const dx = rand(-9,9),dy = rand(-2.6,2.6),dz = rand(-4,4)
    for (const k of [-1,1]) {
      positions.push(0,0,-.095, k*.23,.136,.05, k*.51,.01,.14,
                     0,0,-.095,0,0,.102, k*.23,.136,.05)
      for (let i=0;i<6;i++) flock.push(dx,dy,dz)
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('origin',new T.Float32BufferAttribute(flock,3))
  const mat=new T.ShaderMaterial({
    uniforms:{clock}, side:T.DoubleSide,
    vertexShader:`
      attribute vec3 origin;
      uniform float clock;
      void main(){
        vec3 p=position;
        float t=clock*.082;
        p.y+=abs(p.x)*.39*sin(9.4*clock+origin.x*5.)*smoothstep(-.6,.3,sin(clock*1.28+origin.z));
        p.z+=.09*abs(p.x);
        p.xz=mat2(.82,-.57,.57,.82)*p.xz;
        p+=origin+vec3(-7.+34.*sin(t),22.8+1.64*sin(t*3.+origin.z),-28.-8.*cos(t));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:'void main(){gl_FragColor=vec4(.047,.019,.04,1.);}',
  })
  const birds=new T.Mesh(geometry,mat)
  birds.frustumCulled=false
  birds.castShadow=false
  return birds
}
export function air() {
  const group = new T.Group()
  const dust:number[]=[],steam:number[]=[],spray:number[]=[]
  for(let i=0;i<540;i++) dust.push(rand(-17,25),rand(.3,7.6),rand(-34,19))
  for(let j=0;j<4;j++) for (const k of [-1,1]) for(let i=0;i<14;i++)
    steam.push(-28.24-5.84*j+.87*k,rand(),-15.4+k*2.56)
  for(let i=0;i<8;i++) for(let j=0;j<51;j++) spray.push(i*tau/8,rand(),rand(-1,1))
  group.add(swifts(),
    motes(dust,`
      float t=clock*.7+position.x*4.6;
      p+=vec3(.36*cos(t),.25*sin(t*1.37),.4*sin(t*.88));
      alpha=.65*(1.-wet)*(.5+.5*sin(t*2.5))*(.55+.45*night)*lamps;
      radius=69.;
    `,`gl_FragColor=vec4(3.5,1.48,.35,alpha*(exp(-d*5.)+.85*exp(-d*28.)));`),
    motes(steam,`
      float age=fract(clock*.51+position.y);
      p.y=1.32+age*.94;
      p.x+=age*.26*sin(2.*clock+position.z+age*4.);
      p.z+=age*.14*cos(2.*clock+position.x+age);
      alpha=.117*sin(age*3.14159);
      radius=125.+age*412.;
    `,`gl_FragColor=vec4(1.,.78,.58,alpha*(1.-d)*(1.-d));`,false),
    motes(spray,`
      float t=fract(position.y+clock*1.22);
      float r=1.15+.76*t+.066*t*position.z;
      p=vec3(13.+sin(position.x)*r,2.86+.7*t-3.02*t*t,5.+cos(position.x)*r);
      if(position.y<.36){
        r=1.91+position.z*.22*t;
        p=vec3(13.+sin(position.x+t*.06)*r,.59+.49*t*(1.-t),5.+cos(position.x+t*.06)*r);
      }
      radius=36.+position.z*15.;
      alpha=.68+.24*sin(position.z*20.+clock*11.);
    `,`gl_FragColor=vec4(1.47,2.1,2.32,alpha*(1.-d));`))
  return group
}
