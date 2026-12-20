import rules from '../editable/rules.json'
import {FALL,pose,PITCH} from './game.js'
export const sources={}
export async function prepare(){
 await Promise.all(Object.entries(MEDIA).map(async([key,url])=>{
  const i=new Image(); i.src=url;await i.decode();sources[key]=i
 }))
 for(let i=0;i<6;i++)edges.push(profile(sources['bun'+i]))
 await document.fonts.load('48px Sweet','兔兔冰激凌星星')
}
// Scan the visible silhouette once. Ears, paws and the sloping back all
// change where an off-centre rabbit first touches its neighbour.
const edges=[]
function profile(img){
 const c=document.createElement('canvas')
 const w=c.width=192,h=c.height=113
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(img,0,0,w,h)
 const a=ctx.getImageData(0,0,w,h).data
 const top=[],bottom=[]
 for(let x=0;x<w;x++){
   let y=0,z=h-1
   while(y<h&&a[4*(w*y+x)+3]<145)y++
   while(z>=0&&a[4*(w*z+x)+3]<145)z--
   top.push((y/h-.5)*.638);bottom.push(((z+1)/h-.5)*.638)
 }
 return {top,bottom}
}
function contact(lower,upper){
 const a=edges[lower.kind].top,b=edges[upper.kind].bottom
 let separation=0
 const shift=upper.x-lower.x
 for(let j=4;j<b.length-4;j+=2){
   const dx=((j+.5)/b.length-.5)*1.084*upper.sx
   const k=Math.floor(((shift+dx)/(1.084*lower.sx)+.5)*a.length)
   if(k<0||k>=a.length)continue
   const gap=b[j]*upper.sy+dx*upper.angle-a[k]*lower.sy-(shift+dx)*lower.angle
   separation=Math.max(separation,gap)
 }
 return separation-.053*Math.min(lower.sy,upper.sy)
}
function column(stack,elapsed=Infinity){
 const bodies=[]
 for(let j=0;j<stack.length;j++){
  const p=pose(stack,j,elapsed),item=stack[j]
  const b={...p,x:item.x+p.dx,kind:item.kind}
  const lower=bodies.at(-1)
  b.y=lower?lower.y+contact(lower,b):.31*b.sy-.114
  bodies.push(b)
 }
 return bodies
}
function candyStar(){
 const el=document.createElement('canvas');el.width=el.height=150
 const c=el.getContext('2d');c.translate(75,74)
 const p=new Path2D('M-13 -54 Q0 -82 13 -54 L27 -31 L52 -26 Q83 -22 60 0 L42 19 L45 46 Q48 76 21 62 L0 51 L-25 64 Q-52 74 -46 45 L-41 19 L-60 0 Q-83 -25 -51 -26 L-26 -31 Z')
 const g=c.createLinearGradient(0,-66,0,66);g.addColorStop(0,'#fffca4');g.addColorStop(.6,'#ffdb4c');g.addColorStop(1,'#ffa52d')
 c.fillStyle=g;c.strokeStyle='#994314';c.lineWidth=7;c.fill(p);c.stroke(p)
 function dot(x,y,r,h,col){c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
 for(const side of [-1,1]){
  dot(18*side,1,5,8,'#75361e');dot(29*side,12,9,5,'#ff9474')
 }
 dot(-5,-40,5,8,'#fff')
 c.beginPath();c.arc(0,7,8,.25,Math.PI-.25);c.strokeStyle='#713427';c.lineWidth=4;c.stroke()
 return el
}
export function drawCard(card){
 const {place,stack}=card,site=rules.places[place]
 const el=document.createElement('canvas');el.width=1440;el.height=1050
 const c=el.getContext('2d')
 c.fillStyle='#fff9e8';c.fillRect(0,0,1440,1050)
 c.save();c.beginPath();c.roundRect(34,34,1372,799,30);c.clip()
 c.drawImage(sources['wide'+place],34,20,1372,875)
 const light=c.createRadialGradient(720,465,58,720,465,396)
 light.addColorStop(0,'#fffbeaee');light.addColorStop(1,'#fffbea00');c.fillStyle=light;c.fillRect(0,0,1440,840)
 c.shadowColor='#7143254d';c.shadowOffsetY=10;c.shadowBlur=18
 const bodies=column(stack)
 const u=Math.min(258,698/(1.34+bodies.at(-1).y))
 const lip=799-u
 c.drawImage(sources.cone,720-u/2,lip-.12*u,u,u*480/420)
 c.shadowOffsetY=Math.min(6,u*.035);c.shadowBlur=Math.min(10,u*.05)
 for(const b of bodies){
  const {sx,sy,angle}=b
  c.save();c.translate(720+b.x*u,lip-b.y*u);c.rotate(angle)
  c.drawImage(sources['bun'+b.kind],-.542*u*sx,-.319*u*sy,1.084*u*sx,.638*u*sy)
  c.restore()
 }
 for(const [x,y,n] of [[335,316,74],[1010,128,95],[966,545,52]]){
  c.save();c.translate(x,y);c.rotate(x<600?-.25:.23)
  c.drawImage(sources.candy,0,0,n,n);c.restore()
 }
 c.restore()
 c.strokeStyle='#a66840';c.lineWidth=4;c.beginPath();c.roundRect(34,34,1372,799,30);c.stroke()
 c.textAlign='left';c.textBaseline='middle'
 c.font='66px Sweet, Microsoft YaHei, sans-serif';c.fillStyle='#723621'
 c.fillText('星星的盐城明信片',68,900)
 c.font='bold 38px Microsoft YaHei, sans-serif';c.fillStyle='#a04140';c.fillText('✦ '+stack.length+' 层',655,903)
 c.font='bold 38px Microsoft YaHei, sans-serif';c.fillStyle='#a04140';c.fillText(site.message,70,983)
 c.save();c.translate(1198,938);c.rotate(-.074)
 c.strokeStyle='#c3554b';c.setLineDash([12,6]);c.lineWidth=4;c.beginPath();c.roundRect(-174,-72,348,142,15);c.stroke()
 c.textAlign='center';c.fillStyle='#b44436';c.font='bold 30px Microsoft YaHei, sans-serif';c.fillText('江苏 · 盐城   0'+(place+1),0,-32)
 c.font='46px Sweet, Microsoft YaHei, sans-serif';c.fillText(site.name,0,25);c.restore()
 return el.toDataURL('image/png')
}
export function startCanvas(state,loaded,advance){
 const canvas=document.getElementById('world')
 const ratio=()=>Math.min(devicePixelRatio||1,2,Math.sqrt(2600000/(innerWidth*innerHeight)))
 let W,H,pen,cone,scoops,sparkles,decals,stage
 let clock=0,particles=[]
 const low=matchMedia('(prefers-reduced-motion: reduce)').matches
 function place(node,x,y,w,h){
   node.setPosition(x,y).setDisplaySize(w,h).setVisible(true)
 }
 function create(){
   const scene=this;stage=this
   sources.candy=candyStar()
   for(const [k,img] of Object.entries(sources)){
     if(k==='candy')scene.textures.addCanvas(k,img)
     else if(k==='cone'||k.startsWith('bun')){
       scene.textures.addImage(k,img)
       // Prefilter progressively smaller textures for the pull-back. A single
       // bilinear lookup from the full atlas drops fine strokes on small screens.
       let source=img
       for(const w of [304,152,76,38]){
         const mip=document.createElement('canvas');mip.width=w;mip.height=Math.round(w*img.height/img.width)
         const c=mip.getContext('2d');c.imageSmoothingQuality='high'
         c.drawImage(source,0,0,mip.width,mip.height)
         scene.textures.addCanvas(k+'_'+w,mip);source=mip
       }
     }
   }
   pen=scene.add.graphics()
   cone=scene.add.image(0,0,'cone')
   scoops=Array.from({length:10},()=>scene.add.image(0,0,'bun0').setDepth(2).setVisible(false))
   decals=Array.from({length:3},()=>scene.add.image(0,0,'candy').setDepth(3))
   sparkles=scene.add.graphics().setDepth(4)
   const resize=()=>{
     W=Math.round(innerWidth*ratio());H=Math.round(innerHeight*ratio())
     scene.scale.resize(W,H);canvas.style.width='100%';canvas.style.height='100%'
   }
   window.addEventListener('resize',resize);resize()
   state.splash=(n,x,y)=>{
     if(low)return
     for(let i=0;i<n;i++){
       const a=Math.PI*2*i/n
       particles.push({x,y,dx:Math.cos(a)*(.55+Math.random()),dy:Math.sin(a)-.72,l:0,r:Math.random()*.046+.028,col:[0xffcc37,0xff728f,0xffffff,0x54d9cc][i%4]})
     }
   }
   loaded()
 }
 function sparkle(x,y,r,col,a,points=4){
  const pts=[]
  for(let i=0;i<2*points;i++){
    const ang=i*Math.PI/points,rr=r*(i%2?points===4?.27:.51:1)
    pts.push({x:x+Math.sin(ang)*rr,y:y-Math.cos(ang)*rr})
  }
  sparkles.fillStyle(col,a);sparkles.fillPoints(pts,true)
 }
 function update(now,millis){
   if(!state.ready)return
   const dt=state.paused?0:Math.min(.08,millis/1000);clock+=dt
   if(state.run&&!state.paused)advance(dt)
   const g=state.run,home=!g,narrow=W/H<.8,t=low?0:clock
   const cx=W*.5,count=home?3:g.count
   const stack=home?rules.places[state.place].set.slice(0,3).map((kind,n)=>({kind,x:[-.01,.051,-.022][n]})):g.stack
   const zoom=home?0:state.preview?1:low&&g.phase==='zoom'?1:g.zoom
   const playingU=Math.min(W*.238,H*(g?.challenge?.154:.166))
   const bodies=home?[]:column(stack,low||zoom===1?Infinity:g.impact)
   const top=bodies.at(-1)
   const fit=Math.min(playingU*1.08,H*(narrow?.59:.625)/(1.35+(top?.y||0)))
   const floor=Math.floor(g?.scroll||0)
   const lowY=floor?bodies[floor-1].y+.27:0
   const highY=bodies[floor]?bodies[floor].y+.27:0
   const lift=lowY+(highY-lowY)*((g?.scroll||0)-floor)
   const u=home?Math.min(W*.414,H*(narrow?.187:.20)):playingU+(fit-playingU)*zoom
   // Interpolate both scale and the top of the column. Even an exceptionally
   // tall stack stays in shot during the pull-back.
   const base=home?H*(narrow?.805:.819):(.865*H+lift*playingU)*(1-zoom)+H*.808*zoom
   const bob=home?Math.sin(t*1.89)*u*.021:0
   const lip=base-u+bob
   const upper=H*(narrow?.317:.276)
   pen.clear();sparkles.clear()
   scoops.forEach(s=>s.setVisible(false));decals.forEach(s=>s.setVisible(false))
   if(base<=H){
    pen.fillStyle(0x7f4939,.18);pen.fillEllipse(cx,base+.055*u,.92*u,.134*u)
    pen.fillStyle(0xfff5cf,.56);pen.fillEllipse(cx,base+.031*u,.75*u,.075*u)
   }
   const texture=(name,w)=>name+(w<39?'_38':w<77?'_76':w<153?'_152':w<305?'_304':'')
   cone.setTexture(texture('cone',u))
   place(cone,cx,lip+.451*u,u,u*480/420)
   let used=0
   const drawRabbit=(kind,x,y,angle=0,sx=1,sy=1)=>{
     if(used===scoops.length)scoops.push(stage.add.image(0,0,'bun0').setDepth(2))
     const o=scoops[used++];o.setTexture(texture('bun'+kind,1.084*u*sx))
     place(o,x,y,1.084*u*sx,.638*u*sy);o.rotation=angle
   }
   for(let j=0;j<count;j++){
     const b=stack[j]
     if(home){
       drawRabbit(b.kind,cx+b.x*u,lip-u*(.194+.493*j),[.024,-.036,.026][j])
       continue
     }
     const body=bodies[j]
     if(lip-body.y*u<H+u){
       drawRabbit(b.kind,cx+body.x*u,lip-body.y*u,body.angle,body.sx,body.sy)
     }
   }
   const incoming={x:g?.to,kind:g?.kind,sx:1,sy:1,angle:0}
   const gap=top&&g.hit&&g.phase==='fall'?contact(top,incoming):PITCH
   const pos=top?lip-(top.y+gap)*u:lip-.196*u
   const support=pos+.31*u
   if(g&&!zoom){
     state.impact=support/u
     const zone=g.phase==='aim'?g.zone:g.phase
     const drop=document.getElementById('drop')
     if(drop.dataset.zone!==zone)drop.dataset.zone=zone
   }
   if(!home&&!zoom&&g.phase==='aim'){
     const aimX=cx+g.x*u,y=support-.076*u,good=g.zone!=='out'
     for(let yy=upper+u*.36;yy<y-u*.08;yy+=Math.max(10*ratio(),u*.102)){
       pen.fillStyle(0x723d30,.49);pen.fillCircle(aimX,yy,u*.024)
       pen.fillStyle(good?0xffe453:0xfffff0,1);pen.fillCircle(aimX,yy,u*.016)
     }
     pen.lineStyle(u*.051,0x723e30,.8);pen.strokeEllipse(aimX,y,.48*u,.127*u)
     pen.lineStyle(u*.034,good?0xffd329:0xfffef0,1);pen.strokeEllipse(aimX,y,.48*u,.127*u)
     if(good){
       pen.fillStyle(0xffcc36,.47);pen.fillEllipse(aimX,y,.48*u,.127*u)
       if(g.zone==='center')place(decals[0],aimX,y-.06*u,.24*u,.24*u)
       decals[0].rotation=0
     }
   }
   if(home){
    for(const [i,[dx,dy,k]] of [[-.88,-1.51,.337],[.86,-2.02,.27],[.71,-.85,.201]].entries()){
      place(decals[i],cx+dx*u,base+(dy+.041*Math.sin(2.1*t+i))*u,u*k,u*k)
      decals[i].rotation=(i?1:-1)*.27+.11*Math.sin(t*1.34+i)
    }
    for(let i=0;i<12;i++){
      const a=i*2.39,r=1.01+.075*(i%4)
      sparkle(cx+u*r*Math.sin(a),base-u*1.58+u*.89*Math.cos(a),u*(.024+i%3*.014)*(.94+.3*Math.sin(2*t+i)),i%3?0xfffef5:0xffd660,.95)
    }
   }else if(zoom===1){
     const r=Math.min(H*.042,W*.065)
     for(const [i,[sign,k]] of [[-1,.25],[1,.66],[-1,.84]].entries()){
       const x=cx+sign*Math.min(W*.41,1.18*u+r*1.52)
       place(decals[i],x,base+(support-base)*k+Math.sin(t*2+i)*r*.13,r*1.3,r*1.3)
       decals[i].rotation=sign*.23+.12*Math.sin(t*1.8+i)
     }
   }else if(['aim','fall','miss'].includes(g.phase)){
     let x=cx+g.x*u,y=upper,rot=.039*Math.sin(t*3),stretch=0
     if(g.phase==='fall'){
       const k=Math.min(1,g.age/FALL);y=upper+(pos-upper)*k*k;rot=(1-k)*.056*g.x
       if(!low)stretch=.085*k*k
       y-=.31*u*stretch
     }else if(g.phase==='miss'){
       const dir=Math.sign(g.x-g.anchor)
       x+=dir*u*g.age*1.65;y=pos-u*.14*Math.sin(g.age*10)+H*2.36*g.age*g.age;rot=dir*2.2*g.age
     }
     drawRabbit(g.kind,x,y,rot,1-stretch*.46,1+stretch)
   }
   if(!g||zoom)particles=[]
   for(const p of particles){
     p.l+=dt;const a=p.l
     sparkle(cx+u*(p.x+p.dx*a),u*(p.y+p.dy*a+1.12*a*a),u*p.r*(1-.4*a),p.col,Math.max(0,1-a),5)
   }
   particles=particles.filter(p=>p.l<.94)
 }
 new Phaser.Game({type:Phaser.CANVAS,canvas,parent:'scene',width:innerWidth,height:innerHeight,transparent:true,banner:false,audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false,gamepad:false},fps:{target:60},scene:{create,update}})
}
