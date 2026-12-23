
const min=Math.min,max=Math.max
export const less=matchMedia('(prefers-reduced-motion: reduce)')
// All coordinates in CSS pixels. The renderer scales its backing store independently.
export function layout(w,h,s){
 const portrait=w/h<.91, dense=w/h<.72, u=min(w/100,h/100)
 const cx=w*.5, cy=h*(portrait?.504:.532)
 const arm=min(w*.334,h*.392),sz=min(h*.272,w*.231)
 const side=portrait?min(.293*w,h*.22):sz*1.175
 const narrow=portrait?min(w*.349,h*.195):sz*.945
 const shops=[[cx+(portrait?.34*w:arm),cy,side],[cx-(portrait?.34*w:arm),cy,side],[cx,h*(portrait?.79:.843),narrow],[cx,h*(portrait?.238:.266),narrow]]
 let bw=min(h*.278,w*(portrait?.336:.222))
 let pony=[cx+bw*.225,cy+bw*.075,bw],girl=[cx-bw*.56,cy+bw*.035,bw*1.26]
 if(portrait){
  pony=[cx+w*.019,cy+h*.043,bw]
  girl=[cx-bw*.225,cy-bw*.365,bw*1.03]
 }
 if(s.horse==null)girl=[cx,cy,min(h*(portrait?.283:.331),w*.53)]
 let rabbit=[w*(portrait?.14:.093),h*(portrait?.86:.848),min(w*.213,h*.138)]
 const which=s.phase
 if(['home','story','end'].includes(which)){
  const opening=which==='home', story=which==='story'
  if(portrait){
   const gH=min(w*.99,h*(story?.419:.505))
   const gy=story?.266:opening?.559:.266
   girl=[w*(story?.5:.344),h*gy,gH]
   const size=min(w*.48,h*.319)
   pony=[w*.657,h*gy+gH*.48-size*.493,size]
   rabbit=[w*(story?.69:.16),h*gy+gH*.404,min(h*.127,w*.18)]
   if(!opening&&!story){girl[2]*=.84;pony[1]-=gH*.074;rabbit[1]-=gH*.078}
  }else{
   const gH=min(w*.69,h*.831)
   girl=[w*(story?.29:opening?.22:.199),h*.523,gH]
   const size=min(h*.472,w*.223)
   pony=[girl[0]+gH*.122+size*.38,girl[1]+gH*.478-size*.492,size]
   rabbit=[story?w*.423:max(w*.078,girl[0]-gH*.172),h*.844,min(h*.162,w*.136)]
  }
 }
 if(which==='pick'){const r=min(w*.391,h*.465);pony=[cx,cy,r]}
 if((which==='ready'||which==='road')&&portrait){
  girl=[w*.309,h*.519,min(w*.788,h*.488)]
  pony=[w*.647,girl[1]+girl[2]*.48-w*.234,w*.49]
 }else if(which==='ready'||which==='road'){
  const gh=min(h*.574,w*.64)
  girl=[cx-gh*.35,h*.493,gh]
  pony=[cx+gh*.236,girl[1]+gh*.133,gh*.73]
 }
 return {portrait,dense,u,w,h,shops,pony,girl,rabbit}
}
export function boot(ready){
 let L,scene,stage,horse,person,bunny,stageBg,items=[],leaves=[],sky,prev
 const R=()=>min(window.devicePixelRatio||1,2,2400/innerWidth)

 const game=new Phaser.Game({
  type:Phaser.CANVAS,canvas:document.querySelector('canvas'),width:Math.round(innerWidth*R()),height:Math.round(innerHeight*R()),
  banner:false,backgroundColor:'#ffeaca',audio:{noAudio:true},transparent:false,
  input:{mouse:false,touch:false,keyboard:false},fps:{target:45},scene:{
   preload(){for(const id of ART)this.load.image(id,MEDIA[id])},
   create(){
    scene=this;stage=this.add.container(0,0);sky=this.add.container(0,0).setDepth(30)
    for(let i=0;i<20;i++){
     let p=this.add.image(0,0,'petal').setAlpha(.38+Math.random()*.51)
     sky.add(p);leaves.push({p,x:Math.random(),y:Math.random(),v:.026+Math.random()*.052,a:Math.random()*6.28})
    }
    ready({render,hop,twinkle,road,pet})
   },
   update(t,delta){
    if(!L||less.matches)return
    const {w,h}=L
    for(const l of leaves){
     l.y=(l.y+min(delta,70)*l.v*.001)%1
     l.p.x=(l.x*w+Math.sin(l.a+t*.0013)*w*.032+l.y*w*.23)%w
     l.p.y=l.y*h;l.p.rotation=t*.0011+l.a;l.p.scaleX=l.p.scaleY*Math.cos(t*.002+l.a)
    }
   }
  }
 })
 function sprite(key,x,y,w,h,layer=stage){
  const a=scene.add.image(x,y,key)
  layer.add(a);a.setDisplaySize(w||h*a.width/a.height,h||w*a.height/a.width)
  return a
 }
 function horseFigure(key,step,x,y,w){
  const obj=scene.add.container(x,y),k=w/608;stage.add(obj)
  sprite('shadow',12*k,255*k,w*.91,w*.107,obj)
  sprite(key,0,0,w,w*576/608,obj)
  for(let i=1;i<step;i++){
   const [a,b,c,d]=RULES.spots[i]
   const piece=sprite(RULES.assets[i],(a+c/2-304)*k,(b+d/2-288)*k,c*k,d*k,obj)
   items.push(piece)
  }
  return obj
 }
 function render(s,l,redraw=false){
  L=l;const {w,h,portrait,pony,girl,rabbit}=L

  const resized=redraw||stage.scaleX!==R()
  if(resized||scene.scale.width!==Math.round(w*R())||scene.scale.height!==Math.round(h*R())){
   scene.scale.resize(Math.round(w*R()),Math.round(h*R()));stage.setScale(R());sky.setScale(R())
  }
  const oldBunny=bunny&&[bunny.x,bunny.y]
  scene.tweens.killAll();stage.removeAll(true);items=[];person=horse=bunny=null
  const end=s.phase==='end',home=s.phase==='home',story=s.phase==='story',pick=s.phase==='pick'
  const ready=['ready','road'].includes(s.phase),field=!home&&!story&&!end
  const bg=home?'garden':story?'house':end?'ridge':'market'
  const split=portrait&&(story||end)
  const sh=split?h*.54:h,sw=max(w,sh*(field?1.1:bg==='garden'?1.38:1))

  stageBg=sprite(bg,w/2,sh*.5,sw,sh)
  if(story&&!portrait)stageBg.flipX=true
  if(portrait&&story)stageBg.x=w*.5-(sw-w)*.46
  leaves.forEach(({p},i)=>{p.visible=i<(field?9:18)&&!less.matches;p.setTint(end?0xffac68:0xffffff);p.setDisplaySize(min(24,w*.03,h*.024),min(13,w*.016,h*.013))})
  if(!pick){
   person=sprite(end||ready?'warrior':'girl',girl[0],girl[1],null,girl[2])
   if((s.horse!=null||home)&&!story){
    const level=home?1:s.step
    horse=horseFigure(s.horse?'white':'chestnut',level,...pony)
    if(!resized&&s.phase==='market'&&prev==='fit'&&!less.matches){
     if(s.step===1){scene.tweens.add({targets:horse,x:{from:w+pony[2]/2,to:pony[0]},ease:'Cubic.Out',duration:580})}
     else{const piece=items.at(-1);if(piece)scene.tweens.add({targets:piece,scaleX:{from:piece.scaleX*.42,to:piece.scaleX},scaleY:{from:piece.scaleY*.42,to:piece.scaleY},duration:345,ease:'Back.Out'})}
    }
   }
   if(s.help&&s.phase==='market'){
    const [x,y,width]=L.shops[s.step],left=x>w*.5||s.step===2
    rabbit[0]=max(rabbit[2]*.44,min(w-rabbit[2]*.44,x+width*(left?-.6:.61)))
    rabbit[1]=min(h-rabbit[2]*.55,y+width*.285)
    if(s.step<2){rabbit[0]=x;rabbit[1]=y+width*.52+rabbit[2]*.45}
    else if(portrait){rabbit[0]=x+(s.step===2?-1:1)*(width*.52+rabbit[2]*.42);rabbit[1]=y+width*.12}
   }
   const [rx,ry,rh]=rabbit
   sprite('shadow',rx,ry+rh*.456,rh*.91,rh*.116)
   bunny=sprite('hare',rx,ry,null,rh);bunny.flipX=rx<w/2
   if(s.help&&oldBunny&&!resized&&!less.matches){
    scene.tweens.add({targets:bunny,x:{from:oldBunny[0],to:rx},y:{from:oldBunny[1],to:ry},duration:440,ease:'Quad.Out',onComplete:()=>hop()})
   }
  }else{
   const [x,y,size]=pony
   for(let i=0;i<2;i++){
    const pos=x+(i?1:-1)*min(size*.67,w*.24)
    const p=horseFigure(i?'white':'chestnut',1,pos,y,size)
    if(!i)p.scaleX=-1
   }
  }
  if(ready&&s.phase==='ready'&&!less.matches)pet()
  prev=s.phase
 }
 function hop(){
  if(bunny&&!less.matches&&!scene.tweens.isTweening(bunny))scene.tweens.add({targets:bunny,y:'-='+min(24,L.h*.024),ease:'Quad.Out',duration:195,yoyo:true,repeat:1})
 }
 function pet(){
  if(!horse||less.matches||scene.tweens.isTweening(horse))return
  scene.tweens.add({targets:horse,angle:-4,x:horse.x-L.pony[2]*.039,y:horse.y-3,duration:210,yoyo:true,repeat:1,ease:'Sine.InOut'})
 }
 function twinkle(x,y){
  if(less.matches)return
  for(let i=0;i<12;i++){
   const ang=i*Math.PI/6,r=min(L.w,L.h)*(.055+Math.random()*.11),sz=min(L.w,L.h)*.04
   const star=sprite('spark',x,y,sz,sz)
   scene.tweens.add({targets:star,x:x+r*Math.cos(ang),y:y+r*Math.sin(ang),alpha:0,angle:148,duration:670+Math.random()*270,ease:'Quad.Out',onComplete:()=>star.destroy()})
  }
 }
 function road(){
  if(less.matches)return
  const {w,h}=L
  for(const obj of [horse,person]){
   if(!obj)continue
   scene.tweens.killTweensOf(obj)
   if(obj===horse)obj.scaleX=-1
   scene.tweens.add({targets:obj,x:w*.5+(obj===horse?1:-1)*w*.025,y:h*.183,scaleX:obj.scaleX*.165,scaleY:obj.scaleY*.165,duration:1580,ease:'Sine.InOut'})
  }
 }
}
