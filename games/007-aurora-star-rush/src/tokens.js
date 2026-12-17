import * as T from 'three'
import {group,oval,rod,ring,bend,light,glow,white,star,bake,cyl,mesh} from './shapes.js'
function radial(center){
 const c=document.createElement('canvas');c.width=c.height=128
 const x=c.getContext('2d'),gr=x.createRadialGradient(64,64,1,64,64,64)
 gr.addColorStop(0,center);gr.addColorStop(.36,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)')
 x.fillStyle=gr;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
export const soft=radial('white')
export function littleStar(){
 const p=new T.Group(),core=group(p)
 star(core,light(0xffa51c),0,0,-.049,.57)
 star(core,light(0xffe365),0,0,.04,.511)
 const eyes=[]
 for(let s of [-1,1]){
   const eye=group(p,s*.117,.006,.162)
   oval(eye,light(0x542d29),0,0,0,.035,.061,.03)
   oval(eye,white,-.008,.021,.024,.012,.016,.014)
   eyes.push(bake(eye))
   oval(core,light(0xff9166),s*.182,-.056,.158,.058,.029,.012)
 }
 bend(core,light(0x984028),[[-.054,-.054,.157],[0,-.083,.164],[.054,-.054,.157]],.013)
 star(core,white,-.065,.238,.143,.059,4)
 bake(core)
 const halo=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffbb3a,transparent:true,depthWrite:false,opacity:.86,blending:T.AdditiveBlending}))
 halo.position.z=-.143;halo.scale.setScalar(2.22);p.add(halo)
 p.blink=t=>{for(const eye of eyes)eye.scale.y=Math.max(.08,Math.min(1,Math.abs(t%4.2-.24)*9))}
 return p
}
export function note(){
 const p=new T.Group(),g=group(p)
 const rim=light(0xb51071),fill=light(0xff459a)
 oval(g,rim,0,0,0,.585,.585,.092)
 ring(g,white,0,0,.046,.537,.028)
 oval(g,fill,0,0,.055,.51,.51,.066)
 for(const x of [-.205,.16]){
   const y=x*.28
   oval(g,white,x-.039,y-.172,.127,.122,.087,.04).rotation.z=.3
   rod(g,white,[x+.042,y-.177,.136],[x+.042,y+.254,.136],.038)
 }
 rod(g,white,[-.162,.168,.137],[.202,.271,.137],.065)
 star(g,white,.423,.374,.125,.123,4)
 bake(g)
 const aura=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xff62da,transparent:true,depthWrite:false,opacity:.84}))
 aura.position.z=-.104;aura.scale.setScalar(2.12);p.add(aura)
 return p
}

export function imp(red){
 const p=new T.Group(),g=group(p)
 const violet=red?0xe93552:0x7625cb,mid=red?0xff753c:0xb44aff
 const dark=light(0x330e4b),horn=red?0x461564:0xff437d
 oval(g,violet,0,0,0,.548,.509,.425)
 oval(g,mid,0,.112,.073,.47,.399,.336)
 const wings=[]
 for(const s of [-1,1]){
   const tip=group(g,s*.30,.41,0)
   tip.rotation.z=-s*.42
   cyl(tip,horn,0,.064,0,.024,.148,.331,10)
   cyl(tip,red?0x9222ad:0xffc2cb,0,.20,0,.003,.062,.136,10)
   oval(g,white,s*.197,.056,.367,.14,.147,.084)
   oval(g,dark,s*.164,.04,.432,.066,.085,.033)
   oval(g,white,s*.16,.079,.459,.021,.022,.012)
   rod(g,dark,[s*.065,.124,.444],[s*.314,.24,.368],.038)
   oval(g,light(0xff79a3),s*.339,-.106,.352,.076,.035,.012)
   oval(g,violet,s*.206,-.44,.04,.128,.103,.14)
   const arm=group(p,s*.418,.046,-.037)
   if(red){
     oval(arm,mid,.161*s,.011,0,.198,.145,.135)
     oval(arm,violet,.203*s,.009,.04,.183,.174,.127)
     star(arm,light(0xffb330),s*.246,.024,.153,.095,4)
   }else{
     const path=new T.Shape()
     path.moveTo(0,0)
     path.quadraticCurveTo(.159,.447,.558,.341)
     path.quadraticCurveTo(.394,.259,.433,.052)
     path.quadraticCurveTo(.251,.15,.23,-.122)
     path.quadraticCurveTo(.115,.01,0,-.195)
     path.closePath()
     mesh(arm, new T.ExtrudeGeometry(path,{depth:.06,bevelThickness:.018,bevelSize:.025,bevelSegments:2}),0x542595).scale.x=s
     bend(arm,0xc078ff,[[0,0,.08],[s*.18,.24,.08],[s*.33,.31,.08],[s*.537,.335,.08]],.022)
   }
   wings.push(bake(arm))
 }
 oval(g,dark,0,-.155,.407,.151,.108,.027)
 oval(g,light(0xff647e),0,-.208,.43,.087,.048,.008)
 for(const s of [-1,1])cyl(g,white,s*.078,-.119,.435,.043,0,.084,6)
 bake(g)
 p.flap=t=>wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*Math.sin(t*10)*.39})
 return p
}
