import type { Bone, BufferGeometry, Group, MeshStandardMaterial, SkinnedMesh } from 'three'

export function createHumanoid(options: {
  height:number
  build:number
  hair:'short'|'long'
  sleeves:'long'|'short'
  seed:number
  colors:Record<string,string>
}):{
  root:Group
  mesh:SkinnedMesh<BufferGeometry, MeshStandardMaterial[]>
  bones:Record<string,Bone>
  set(state:{speed?:number, action?:'none'|'talk'|'sit'|'wave', seat?:number}):void
  update(dt:number):void
}
