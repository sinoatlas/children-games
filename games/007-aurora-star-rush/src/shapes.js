import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const materials=new Map()
const tint=c=>{
 if(c?.isMaterial)return c
 if(!materials.has(c))materials.set(c,new T.MeshPhongMaterial({color:c,shininess:25,specular:0x222639}))
 return materials.get(c)
}
export const V=(x,y,z)=>new T.Vector3(x,y,z)
export function put(g,m,x=0,y=0,z=0){m.position.set(x,y,z);g.add(m);return m}
export function group(g,...p){return put(g,new T.Group(),...p)}
export function mesh(g,geo,c,...p){return put(g,new T.Mesh(geo,tint(c)),...p)}
const globe=new T.SphereGeometry(1,20,14),brick=new T.BoxGeometry(),pebble=new T.IcosahedronGeometry(1,0)
export function oval(g,c,x,y,z,w,h,d,geo=globe){
 const o=mesh(g,geo,c,x,y,z);o.scale.set(w,h,d);return o
}
export const rock=(g,c,x,y,z,w,h,d)=>oval(g,c,x,y,z,w,h,d,pebble)
export function box(g,c,x,y,z,w,h,d,r=0){
 return r?mesh(g,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z):oval(g,c,x,y,z,w,h,d,brick)
}
export function cyl(g,c,x,y,z,top,base,h,n=12){
 return mesh(g,new T.CylinderGeometry(top,base,h,n),c,x,y,z)
}
export function ring(g,c,x,y,z,r,t){
 return mesh(g,new T.TorusGeometry(r,t,7,32),c,x,y,z)
}
export function rod(g,c,a,b,r=.03,R=r,n=8){
 const v=V(...a),d=V(...b).sub(v)
 const m=cyl(g,c,0,0,0,R,r,d.length(),n)
 m.position.copy(v.addScaledVector(d,.5))
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m
}
export function bend(g,c,pts,r=.024){
 const path=new T.CatmullRomCurve3(pts.map(v=>V(...v)))
 return mesh(g,new T.TubeGeometry(path,Math.max(6,pts.length*3),r,6,false),c)
}
export const gold=0xf6b84c, pale=0xffed9b, enameled=0x086090, silver=0xdaedff
export const light=c=>new T.MeshBasicMaterial({color:c})
export const glow=light(0xfff3b3),white=light(0xfffbef)
export function star(g,c,x,y,z,r,n=5){
 const sh=new T.Shape()
 for(let i=0;i<=n*2;i++){
  const q=Math.PI*i/n,rr=r*(i%2?.49:1)
  sh[i?'lineTo':'moveTo'](Math.sin(q)*rr,Math.cos(q)*rr)
 }
 return mesh(g,new T.ExtrudeGeometry(sh,{depth:r*.12,bevelThickness:r*.09,bevelSize:r*.055,bevelSegments:2}),c,x,y,z)
}
// Bake rigid pieces sharing a parent into a pair of colour batches.
const paint=new T.MeshPhongMaterial({vertexColors:true,shininess:16,specular:0x1b1b20})
const shine=new T.MeshBasicMaterial({vertexColors:true})
export function bake(g){
 const lists=[[],[]];g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{
  if(!o.isMesh)return
  const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  a.deleteAttribute('uv');const n=a.attributes.position.count
  const v=new Float32Array(n*3),c=o.material.color
  for(let i=0;i<n;i++)c.toArray(v,i*3)
  a.setAttribute('color',new T.BufferAttribute(v,3))
  lists[o.material.isMeshBasicMaterial?1:0].push(a)
 })
 g.clear()
 lists.forEach((l,k)=>{if(l.length)mesh(g,mergeGeometries(l),k?shine:paint)})
 return g
}
export function seed(a){return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
