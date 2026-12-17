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
function bunny(body){
 const g=group(body,0,1.6,0)
 const pink=0xff3972,fur=0xfff9f2
 oval(g,0xff7ab6,0,-.23,0,.39,.35,.31)
 for(const s of sides){
   rod(g,fur,[s*.28,-.12,0],[s*.20,-.23,-.49],.13,.107)
   oval(g,fur,s*.207,-.22,-.49,.126,.13,.135)
 }
 const head=group(g,0,.365,-.06),face=group(head)
 oval(face,fur,0,0,0,.508,.463,.441)
 for(const s of sides){
   oval(face,ink,s*.194,.016,-.415,.049,.071,.033)
   oval(face,white,s*.183,.043,-.445,.016,.019,.008)
   oval(face,0xff9d9f,s*.299,-.066,-.359,.08,.047,.021)
 }
 oval(face,pink,0,-.062,-.449,.037,.025,.03)
 // Pink knitted scarf, tied to the left, with a swinging twin tail.
 for(const y of [-.405,-.485])oval(face,pink,0,y,.032,.408,.126,.381)
 oval(face,0xff7396,-.29,-.409,.305,.127,.128,.109)
 bake(face)
 const tails=[], ears=[]
 for(const s of sides){
   const l=group(head,-.28,-.434,.31)
   const length=s===1?.64:.49
   box(l,pink,0,0,length/2,.173,.068,length,.031)
   for(let j=1;j<3;j++)box(l,0xffe0d3,0,0,length-j*.065,.174,.07,.024,.009)
   l.rotation.y=-.43+s*.36
   tails.push(bake(l))
   const e=group(head,.188*s,.28,0)
   oval(e,fur,0,.263,0,.148,.402,.111)
   oval(e,0xff94af,0,.28,-.047,.097,.295,.076)
   if(s===1) {
      star(e,0xff9a13,0,.147,.098,.164)
      star(e,light(0xffe737),0,.147,.132,.139)
      star(e,white,-.035,.183,.17,.031,4)
   }
   ears.push(bake(e))
 }
 return (t,turn)=>{
   head.rotation.z=-turn*.18+.027*Math.cos(t*3)
   for(let i=0;i<2;i++){
      ears[i].rotation.z=(i?-.224:.34)+.056*Math.sin(4*t+i)
      ears[i].rotation.x=.34+.14*Math.cos(t*4+i)
      tails[i].rotation.x=-.16+.114*Math.sin(7*t+i)
   }
 }
}
export function roadster(root){
 const body=group(root),g=group(body)
 const tyre=0x1e2945, leather=0x733957
 box(g,ink,0,.47,0,1.66,.18,3.05,.085)
 box(g,enameled,0,.712,.05,1.60,.57,2.86,.24)
 box(g,blue,0,.854,.06,1.53,.49,2.73,.22)
 box(g,teal,0,1.031,-.95,1.22,.43,1.14,.15)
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
 const animate=bunny(body)
 return (t,d,turn)=>{
   animate(t,turn);body.position.y=.013*Math.sin(t*1.6+d*1.7)
   body.rotation.z=-turn*.08
   for(const w of wheels){w.rotation.x=-d/.41;if(w.position.z<0)w.rotation.y=-turn*.46}
 }
}
