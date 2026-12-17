import * as T from 'three'
import {mesh,group,oval,box,cyl,ring,rod,bend,star,gold,pale,enameled,glow,white,light,bake} from './shapes.js'
const blue=0x20bede,ink=0x102344,ice=0x95eaff,teal=0x1178b5,cream=0xfff6cc
const sides=[-1,1],pi=Math.PI
function flake(g,x,y,z,r){
 const n=group(g,x,y,z)
 for(let i=0;i<6;i++){
  const s=group(n);s.rotation.z=i*pi/3
  rod(s,glow,[0,0,0],[0,r,0],.011)
  for(let v of sides)rod(s,glow,[0,r*.6,0],[v*r*.22,r*.78,0],.01)
 }
}
export function roadster(root,seat){
 const body=group(root),g=group(body)
 const tyre=0x1e2945, leather=0x733957
 box(g,ink,0,.47,0,1.66,.18,3.05,.085)
 box(g,enameled,0,.712,.05,1.60,.57,2.86,.24)
 box(g,blue,0,.854,.06,1.53,.49,2.73,.22)
 box(g,teal,0,1.031,-.95,1.22,.43,1.14,.15)
 // Front badge and grille visible in the selection view.
 box(g,ink,0,.874,-1.55,.754,.63,.065,.03)
 for(let i=-3;i<=3;i++)rod(g,gold,[i*.1,.608,-1.589],[i*.1,1.134,-1.589],.017)
 const badge=group(g,0,.866,-1.607)
 badge.rotation.y=pi
 ring(badge,gold,0,0,0,.227,.029)
 oval(badge,enameled,0,0,0,.218,.218,.031)
 flake(badge,0,0,.036,.18)
 box(g,gold,0,.418,-1.558,1.899,.106,.12,.042)
 box(g,ice,0,1.257,-.96,.135,.034,.99,.01)
 box(g,leather,0,1.011,.02,1.33,.18,1.28,.085)
 box(g,0x244c77,0,1.136,.45,1.25,.305,.23,.112)
 box(g,gold,0,1.262,.445,1.16,.041,.23,.019)
 ring(g,ink,0,1.33,-.454,.237,.028).rotation.x=-.52
 for(let s of sides){
  box(g,gold,s*.826,.442,.05,.50,.09,1.59,.04)
  rod(g,pale,[s*.67,1.1,-.595],[s*.664,1.52,-.5],.031)
  oval(g,gold,s*.846,1.23,-.495,.1,.071,.052)
  rod(g,gold,[s*.65,1.103,-.61],[s*.84,1.23,-.51],.018)
  bend(g,gold,[[s*.80,.90,-1.24],[s*.784,1.03,-.53],[s*.78,1.061,.25],[s*.742,1,1.18],[s*.62,.916,1.4]],.026)
  for(let z of [-1.015,1.015]){
    const f=group(g,s*.881,.417,z)
    const arch=mesh(f,new T.TorusGeometry(.461,.132,8,24,pi),teal)
    arch.rotation.y=pi/2;arch.scale.z=1.73
    const trim=mesh(f,new T.TorusGeometry(.478,.028,7,24,pi),gold,s*.213,0,0)
    trim.rotation.y=pi/2
  }
  oval(g,gold,s*.851,.678,1.457,.155,.154,.071)
  oval(g,light(0xff4351),s*.851,.677,1.512,.113,.109,.043)
  oval(g,white,s*.841,.715,1.546,.064,.027,.012)
  oval(g,gold,s*.686,.927,-1.487,.178,.171,.114)
  oval(g,glow,s*.686,.927,-1.566,.141,.132,.067)
  box(g,teal,s*.636,1.044,.87,.17,.128,.759,.06)
 }
 rod(g,pale,[-.661,1.52,-.5],[.661,1.52,-.5],.024)
 box(g,ink,0,.782,1.476,1.159,.632,.455,.12)
 box(g,0x1694bc,0,.818,1.5,1.114,.59,.444,.087)
 for(let s of sides)box(g,gold,s*.361,.818,1.506,.07,.613,.472,.026)
 box(g,gold,0,.915,1.736,1.083,.035,.028,.01)
 ring(g,gold,0,.824,1.75,.212,.026)
 oval(g,enameled,0,.825,1.745,.206,.206,.034)
 flake(g,0,.825,1.78,.175)
 box(g,gold,0,.355,1.616,1.97,.081,.132,.039)
 box(g,pale,0,.401,1.623,1.91,.023,.094,.01)
 for(let k of sides){
   rod(g,gold,[k*.468,.96,1.4],[k*.588,1.516,1.306],.019)
   star(g,glow,k*.588,1.51,1.306,.085,4)
 }
 bake(g)
 const wheels=[]
 for(let s of sides)for(let z of [-1.015,1.015]){
  const w=group(root,s*.91,.411,z)
  cyl(w,tyre,0,0,0,.403,.403,.275,32).rotation.z=pi/2
  for(let [r,t,c] of [[.346,.062,tyre],[.298,.029,cream],[.233,.022,gold]])ring(w,c,s*.142,0,0,r,t).rotation.y=pi/2
  cyl(w,enameled,s*.152,0,0,.237,.237,.035,32).rotation.z=pi/2
  for(let i=0;i<10;i++)rod(w,gold,[s*.18,0,0],[s*.18,.22*Math.cos(i*.628),.22*Math.sin(i*.628)],.013)
  oval(w,gold,s*.188,0,0,.057,.094,.094)
  wheels.push(bake(w))
 }
 const glass=box(body,new T.MeshPhongMaterial({color:0xacfffe,opacity:.27,transparent:true}),0,1.313,-.549,1.305,.395,.026)
 glass.rotation.x=.22
 body.add(seat)
 seat.position.set(0,1.1,0)
 return (t,d,turn)=>{
   body.position.y=.013*Math.sin(t*1.6+d*1.7)
   body.rotation.z=-turn*.08
   for(const w of wheels){w.rotation.x=-d/.41;if(w.position.z<0)w.rotation.y=-turn*.46}
 }
}
