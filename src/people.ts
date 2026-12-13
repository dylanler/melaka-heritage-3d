import * as T from 'three'
import { createHumanoid } from './render-kit/humanoid'
import { Craft, pick, rand, tau, V, plain, canvas } from './craft'

const shirt = ['#ffa53f','#faf2da','#35606c','#ec4f36','#108680','#90b3bf','#9d2746','#ffc6ac']
const trousers = ['#282634','#3c4454','#46382f','#32425c','#b39373']
const skin = ['#985637','#d28551','#e4aa7f','#a9613e','#e59567']
const cloth=canvas(128,128,g=>{
  g.fillStyle='#fff'
  g.fillRect(0,0,128,128)
  g.translate(64,64)
  g.strokeStyle='#806965'
  g.lineWidth=4
  for(let j=0;j<8;j++){
    g.rotate(tau/8)
    g.beginPath()
    g.ellipse(0,33,11,29,.24,0,tau)
    g.stroke()
    g.fillStyle='#ad9381'
    g.beginPath()
    g.arc(0,34,5,0,tau)
    g.fill()
  }
})
cloth.wrapS=cloth.wrapT=T.RepeatWrapping

const people:ReturnType<typeof createHumanoid>[]=[]
function visitor(sit=false) {
  const id=people.length, scarf=id%5===2
  const actor=createHumanoid({
    height: [1.62,1.74,1.68,1.79][id%4], build: [.37,.61,.44][id%3],
    hair:id%4===0?'long':'short', sleeves:scarf||id%4===1?'long':'short', seed:id*37+17,
    colors:{skin:pick(skin),hair:'#281b1d',top:pick(shirt),bottom:pick(trousers),shoes:'#24191f'},
  })
  const mesh = actor.mesh
  // Bake the five fabric / skin tints into one colour buffer for one draw per rig.
  const geo=mesh.geometry=mesh.geometry.clone()
  const uv = new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2)
  const color=geo.attributes.color
  const visited=new Set<number>()
  for(const group of geo.groups) {
    const {color:tint}=mesh.material[group.materialIndex!]
    for(let i=group.start;i<group.start+group.count;i++) {
      const j=geo.index!.getX(i)
      if(visited.has(j)) continue
      visited.add(j)
      color.setXYZ(j,color.getX(j)*tint.r,color.getY(j)*tint.g,color.getZ(j)*tint.b)
      if(group.materialIndex===2 && id%3===0) {
        uv.setXY(j,geo.attributes.position.getX(j)*7,geo.attributes.position.getY(j)*7)
      }
    }
  }
  geo.setAttribute('uv',uv)
  geo.clearGroups()
  geo.addGroup(0,geo.index!.count,0)
  mesh.material=[costume]
  mesh.castShadow=false
  mesh.userData.moving=true
  if(scarf || id%6===0) {
    const hat=new Craft()
    if (scarf) {
      const fabric=pick(['#ffbd96','#e0cfaa','#4c6978','#9a465b'])
      hat.ball(0,.077,.038,.149,.147,.137,fabric)
      hat.cylinder(0,-.027,.046,.194,.22,fabric,.121,16,plain,[-.23,0,0])
    } else {
      hat.cylinder(0,.151,0,.224,.019,'#dfb067',.235,24)
      hat.cylinder(0,.19,0,.134,.099,'#ffda8e',.112,20)
      hat.cylinder(0,.173,0,.136,.025,'#74322b',.131,20)
    }
    actor.bones.Head.add(hat.finish())
  }
  if(sit) {
    actor.set({action:'sit',seat:.45})
    actor.update(1)
    actor.update(1)
  } else {
    const shade=new Craft()
    shade.shadow(0,0,.97,.68)
    shade.shadow(0,0,.53,.33)
    actor.root.add(shade.finish())
  }
  actor.root.traverse(child=>{
    child.castShadow=false
    child.userData.moving=true
  })
  people.push(actor)
  return actor
}
const costume = new T.MeshStandardMaterial({vertexColors:true,map:cloth,roughness:.8,side:T.DoubleSide})

export function passenger(group:T.Group,x:number,y:number,z:number,driver=false){
  const person=visitor(true)
  person.root.position.set(x,y,z)
  if(driver)person.root.rotation.y=Math.PI
  group.add(person.root)
}

export function pedestrians(scene:T.Scene) {
  const first=people.length
  for(const [x,z] of [
    [9,-2.4],[8.8,2.2],[17.8,.13],[21,4],[15,-2.2],[5.4,6.5],[19,11.5],[12.9,14.1],
    [9,-7],[23,6.5],[-14.8,1],[-15.7,3],[-14,-8],[-20,-12.3],[-23,-17.7],
    [-31,-16.4],[-37,-14.5],[3.6,-13],[-14,-17],[-42,-16.3],
  ]){
    const pair=rand()>.45
    for(let j=0;j<(pair?2:1);j++){
      const person=visitor()
      person.root.position.set(x+j*.82,0,z+rand(-.12,.12))
      person.root.rotation.y=pair ? (j-.5)*Math.PI+rand(-.38,.38):rand(0,tau)
      person.set({action:pair && !j ? 'talk':'none'})
      scene.add(person.root)
    }
  }
  const paths=[
    [[8.2,6.3],[10,1],[11.8,-1.6],[20.8,1.6],[17.6,7.1],[13.6,9.1],[9,8.5]],
    [[-22,-14.68],[-38,-14.68],[-52,-14.68],[-53,-16.02],[-37,-16.02],[-22,-16.02]],
    [[-15.3,-8],[-15,-3],[-14.44,14],[-15.05,17],[-15.51,10],[-15.61,0]],
  ].map(points=>new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)),true))
  const walkers=Array.from({length:7},(_,i)=>{
    const actor=visitor()
    scene.add(actor.root)
    const path=paths[i%3], speed=rand(.76,1.22)
    actor.set({speed})
    return {actor,path,rate:speed/path.getLength(),at:i*.239}
  })
  return (dt:number, eye:T.Vector3)=>{
    for (const w of walkers) {
      w.at=(w.at+dt*w.rate)%1
      w.path.getPointAt(w.at,w.actor.root.position)
      const dir=w.path.getTangentAt(w.at)
      w.actor.root.rotation.y=Math.atan2(-dir.x,-dir.z)
    }
    for(let j=first;j<people.length;j++) {
      const actor=people[j]
      actor.root.visible=actor.root.position.distanceToSquared(eye)>.58
      actor.update(dt)
    }
  }
}
