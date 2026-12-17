import {rules,baseSpeed,lap} from './round.js'
import * as T from 'three'
import {V,mesh,group,oval,box,cyl,ring,rod,bend,rock,star,gold,glow,light,bake,seed} from './shapes.js'
const rand=seed(70),tau=Math.PI*2,snow=0xecf8ff,deep=0x344572
const lilac=light(0xffafbf),aqua=light(0x77ffff)
function fir(g,c=0x175271){
 cyl(g,0x613a37,0,.64,0,.16,.23,1.28,7)
 for(let i=0;i<4;i++){
  const scale=1-i*.185
  const y=1.46+i*.91
  cyl(g,c,0,y,0,.025,1.51*scale,1.84*scale+ .55,9).rotation.y=i
  cyl(g,i%2?snow:0xcde4ff,0,y+.297,0,.007,scale*1.47,1.86*scale+.61,9).rotation.y=i
  for(let k=0;k<7;k++){
   const t=k*tau/7+i
   const x=Math.sin(t)*scale,z=Math.cos(t)*scale
   const leaf=rock(g,snow,x,y-.87*scale+.107,z,.57*scale,.224*scale,.518*scale)
   leaf.rotation.set(.28*Math.cos(t),0,-.28*Math.sin(t))
  }
 }
}
function lamp(g,i){
 const iron=0x253764
 cyl(g,iron,0,1.21,0,.049,.101,2.42,8)
 cyl(g,deep,0,.28,0,.126,.214,.56,8)
 for(let y of [.5,2.16])cyl(g,gold,0,y,0,.119,.132,.10,8)
 cyl(g,iron,0,2.36,0,.25,.092,.19,6)
 cyl(g,glow,0,2.68,0,.226,.186,.51,6)
 for(let k=0;k<6;k++){
  const a=k*tau/6
  rod(g,iron,[Math.sin(a)*.186,2.413,Math.cos(a)*.186],[Math.sin(a)*.226,2.946,Math.cos(a)*.226],.018,.018,4)
 }
 cyl(g,gold,0,3.024,0,.075,.331,.228,6)
 cyl(g,snow,0,3.088,0,.037,.291,.201,6)
 rock(g,glow,0,3.246,0,.058,.111,.058)
 if(i===1||i===3){
  const r=i===1?0xb23045:0x156dba
  bend(g,r,[[-.08,2.333,.07],[-.31,2.37,.08],[-.286,2.177,.118],[0,2.309,.102],[.274,2.38,.121],[.251,2.19,.083],[-.08,2.333,.07]],.041)
  for(let s of [-1,1])rod(g,r,[0,2.33,.09],[s*.178,1.97,.157],.048,.028)
 }
}
function cottage(g,k){
 const paint=[0xac4b43,0x16788b,0xd5824d][k]
 box(g,paint,0,1.358,0,3.49,2.72,3.6)
 box(g,deep,0,.198,0,3.54,.405,3.65)
 const roof=cyl(g,paint,0,2.68,0,2,2,3.57,3)
 roof.rotation.x=Math.PI/2;roof.scale.z=.89
 for(let s of [-1,1]){
  box(g,0x554059,s*1.02,3.51,0,3.04,.221,4.46).rotation.z=-s*.742
  box(g,snow,s*1.03,3.669,0,3.07,.247,4.53).rotation.z=-s*.742
  box(g,0x713a3f,s*1.724,1.46,0,.138,2.53,3.71)
  for(let k=0;k<8;k++)rock(g,snow,s*2.104,2.67,k*.567-2,.295,.145,.482)
  for(let z of [-.906,.898]){
   const w=group(g,1.812*s,1.541,z);w.rotation.y=s*Math.PI/2;windowPane(w)
  }
  windowPane(group(g,1.102*s,1.415,1.85))
 }
 const w=group(g,0,3.355,1.939);w.scale.setScalar(.632);windowPane(w)
 box(g,0x473453,0,.987,1.88,.96,1.97,.13)
 box(g,glow,0,1.435,1.968,.566,.589,.05)
 box(g,0x7c4654,1.02,4.24,-.73,.598,1.684,.679)
 box(g,snow,1.02,5.123,-.73,.75,.189,.81)
 for(let i=-8;i<=8;i++)rock(g,[glow,lilac,aqua][(i+9)%3],i*.236,2.36+.27*(i/8)**2,2.146,.068,.086,.068)
}
function windowPane(w){
 box(w,0x573344,0,0,0,.809,1.14,.1)
 box(w,glow,0,0,.051,.663,1,.056)
 box(w,deep,0,0,.095,.043,1,.061)
 box(w,deep,0,0,.095,.661,.054,.062)
 box(w,snow,0,-.575,.083,.966,.131,.206)
}
function crystal(g){
 for(let i=-1;i<=1;i++){
  const w=group(g,i*.29,0,.24*i*i);w.rotation.z=-i*.385
  const h=2.8-Math.abs(i)*1.24
  cyl(w,i===0?0x40c4fc:0x788ade,0,h*.48,0,.323,.451,h,5)
  cyl(w,0xadf4ff,0,h+.33,0,.014,.32,.771,5)
  rod(w,aqua,[0,.12,.432],[0,h,.324],.015)
  for(let j=0;j<4;j++)rock(w,snow,.31*Math.cos(j*1.55),.1,.31*Math.sin(j*1.55),.23,.17,.28)
 }
}
function tower(g){
 cyl(g,0x95b9ec,0,2.36,0,1.27,1.53,4.79,9)
 for(let y of [1,4.52,4.85])cyl(g,y===4.52?gold:snow,0,y,0,1.55,1.64,.238,9)
 for(let k=0;k<9;k++){
  let w=group(g);w.rotation.y=(k+.5)*tau/9
  box(w,deep,0,3.23,1.313,.517,1.57,.144)
  box(w,glow,0,3.23,1.396,.304,1.31,.113)
  box(w,0xdeeaff,.504,2.444,1.262,.108,4.17,.147)
  rock(w,glow,.504,4.973,1.262,.081,.223,.089)
 }
 cyl(g,0x306ad7,0,6.606,0,.075,1.61,3.536,9)
 cyl(g,gold,0,6.036,0,1.062,1.166,.167,9)
 cyl(g,gold,0,8.448,0,.038,.102,.92,7)
 star(g,glow,0,8.948,0,.327,4)
}
const stage=new T.Group()
function proto(fn){
 const p=group(stage);fn(p);return bake(p)
}
function buildTemplates(){
 const trees=[proto(g=>fir(g)),proto(g=>fir(g,0x127776))]
 const lightposts=[0,1,2,3].map(i=>proto(g=>lamp(g,i)))
 const houses=[0,1,2].map(i=>proto(g=>cottage(g,i)))
 const spire=proto(tower),ice=proto(crystal),pile=proto(g=>{
  for(let j=0;j<8;j++)rock(g,j%3?0xf1f8ff:0xa6c6ed,rand()*2-.8,0,rand()*1.4-.7,.499+rand()*.934,.21+rand()*.396,.631+rand()*.57)
 })
 const fence=proto(g=>{
  for(let y of [.38,.754])box(g,0x885147,0,y,0,.132,.124,3.42)
  box(g,0xd9edff,0,.857,0,.174,.099,3.45)
  box(g,0x734555,0,.476,1.622,.213,1.012,.21)
  rock(g,snow,0,1.021,1.624,.192,.107,.211)
 })
 const rope=proto(g=>{
  const pts=[]
  for(let i=-12;i<=12;i++){
   const x=i*.375,y=2.25+x*x*.032
   pts.push([x,y,0])
   rock(g,[glow,lilac,aqua,glow][(i+12)%4],x,y-.079,0,.075,.097,.075)
  }
  bend(g,deep,pts,.028)
  for(let s of [-1,1])rod(g,deep,[s*4.52,0,0],[s*4.52,2.91,0],.088,.052)
 })
 return {trees,lightposts,houses,spire,ice,pile,fence,rope}
}
export const curve=s=>1.58*Math.sin(s*.042)+.73*Math.sin(s*.063)
export const slope=s=>curve(s+.5)-curve(s-.5)
function roadMap(){
 const c=document.createElement('canvas');c.width=512;c.height=1024
 const x=c.getContext('2d'),random=seed(112)
 const g=x.createLinearGradient(0,0,512,0)
 ;[[0,'#819ec2'],[.048,'#c1dbed'],[.16,'#d6f0ff'],[.5,'#f3f9ff'],[.84,'#d6f0ff'],[.952,'#c1dbed'],[1,'#819ec2']].forEach(([n,v])=>g.addColorStop(n,v))
 x.fillStyle=g;x.fillRect(0,0,512,1024)
 for(let i=0;i<4200;i++){
  x.fillStyle=random()>.5?'#7b90b312':'#ffffff44'
  x.fillRect(512*random(),1024*random(),1+random()*2,2+random()*18)
 }
 for(let u of [24,173,333,486]){
   x.fillStyle='#35599989';x.fillRect(u,0,8,1024)
   x.fillStyle='#ffffffef';x.fillRect(u+8,0,3,1024)
 }
 for(let u of [44,466])for(let j=0;j<1024;j+=64){
  x.fillStyle='#ffffff';x.beginPath();x.moveTo(u-3,j+16);x.lineTo(u,j+4);x.lineTo(u+3,j+16);x.lineTo(u,j+28);x.fill()
 }
 const m=new T.CanvasTexture(c);m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;return m
}
const pathTexture=roadMap()
// A single continuous route. Change the scenery alongside the car rather
// than rebuilding the scene or teleporting at a chapter boundary.
export function terrain(){
 const {trees,lightposts,houses,spire,ice,pile,fence,rope}=buildTemplates()
 const parent=new T.Group(), map=new Map(), rnd=seed(117)
 const pos=[],uv=[],indices=[],colors=[]
 const ground=0x9fbffe, road=0xc6eaff
 const base=-14,last=Math.ceil(rules.seconds*Math.max(...rules.speeds))+110
 const period=lap*baseSpeed
 for(let s=base;s<=last;s++){
  const x=curve(s),k=(s-base)*8
  const row=[-115,-5.12,-3.88,-3.78,3.78,3.88,5.12,115]
  row.forEach((u,n)=>{
   pos.push(x+u,[0,.09,.147,.006,.006,.147,.09,0][n],-s)
   uv.push(n<=3?0:1,(s-base)*.063)
   const col=new T.Color(n===3||n===4?road:n===2||n===5?snow:ground)
   colors.push(col.r,col.g,col.b)
   if(n<7&&s<last)indices.push(k+n,k+n+1,k+n+8,k+n+1,k+n+9,k+n+8)
  })
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);geom.computeVertexNormals()
 const mat=new T.MeshPhongMaterial({map:pathTexture,vertexColors:true,shininess:6,specular:0x12131b})
 mesh(parent,geom,mat)
 const set=(p,u,s,scale=1,angle=0,y=0)=>{
  if(!map.has(p))map.set(p,[])
  map.get(p).push(new T.Matrix4().compose(V(curve(s)+u,y,-s),new T.Quaternion().setFromAxisAngle(V(0,1,0),angle),V(scale,scale,scale)))
 }
 for(let side of [-1,1]){
   for(let s=base;s<last;s+=3.43){
     set(pile,side*(4.75+rnd()*.72),s,.42+.68*rnd(),rnd()*3)
     if(s%period<150||s%period>322)set(fence,side*4.91,s,1,-Math.atan(slope(s)))
   }
   for(let s=base;s<last;s+=5+rnd()*3){
     const w=side*(6.7+rnd()*2.5), segment=s%period
     if(segment<143&&rnd()<.63) set(houses[Math.floor(rnd()*3)],w+.44*side,s,.97+rnd()*.24,-side*(.4+rnd()*.7))
     else if(segment>146&&segment<315&&rnd()<.68)set(ice,w,s,.66+rnd()*1.35,rnd())
     else if(segment>322&&rnd()<.35)set(spire,w,s,.61+rnd()*.48)
     else set(trees[rnd()>.5?0:1],w,s,.66+rnd()*.704,rnd()*6)
   }
   for(let s=base;s<last;s+=4.51)set(trees[1],side*(13+rnd()*14),s,.77+rnd()*1.09,rnd()*6)
   for(let s=3.5;s<last;s+=13)set(lightposts[s%period<152?1:3],side*4.234,s,1,.3)
   for(let s=162;s<last;s+=20)if(s%period>150&&s%period<300)set(ice,side*5.2,s,.43)
 }
 for(let s=25;s<last;s+=38)if(s%period<165||s%period>305){
   for(let side of [-1,1])set(rope,side*4.54,s,.89,Math.PI/2)
 }
 // Batch by road section so objects behind the player can be culled as a group.
 const blocks=[]
 map.forEach((matrices,p)=>{
  for(let a=-40;a<last;a+=40){
   const ms=matrices.filter(m=>-m.elements[14]>=a&&-m.elements[14]<a+40)
   if(!ms.length)continue
   for(const part of p.children){
    const item=new T.InstancedMesh(part.geometry,part.material,ms.length)
    ms.forEach((m,j)=>item.setMatrixAt(j,m))
    parent.add(item);blocks.push({item,a})
   }
  }
 })
 return {parent,update:s=>{for(const b of blocks)b.item.visible=b.a+40>s-13&&b.a<s+88},dispose:()=>{geom.dispose();mat.dispose();blocks.forEach(b=>b.item.dispose())}}
}
