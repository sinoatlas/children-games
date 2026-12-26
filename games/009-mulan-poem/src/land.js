// Phaser owns scenery, weather, light and feedback. Actions live in journey.js.
export const quiet=matchMedia('(prefers-reduced-motion: reduce)')
export function scenery(start){
 let scene,bg,sky,layer,key='',w,h,fall=[],reading=false,weather=''
 const fields=['garden','ridge','river','house','snow','court','yard','room','meadow','bamboo','market','festival']
 const R=()=>Math.min(2,devicePixelRatio||1,2300/innerWidth)
 const config={type:Phaser.CANVAS,canvas:document.querySelector('canvas'),width:innerWidth,height:innerHeight,
  backgroundColor:'#f5d9a3',banner:false,fps:{target:36},input:{mouse:false,touch:false,keyboard:false},audio:{noAudio:true},
  scene:{
   preload(){for(const name of [...fields,'petal','spark'])this.load.image(name,MEDIA[name])},
   create(){
    scene=this
    layer=this.add.container(0,0)
    bg=this.add.image(0,0,'garden');layer.add(bg)
    sky=this.add.container(0,0);layer.add(sky)
    for(let i=0;i<23;i++){
     const item=this.add.image(0,0,'petal');sky.add(item)
     fall.push({item,x:Math.random(),y:Math.random(),f:.025+Math.random()*.046,p:Math.random()*4})
    }
    window.addEventListener('resize',size)
    change('garden');start({change,spark,sky:atmosphere,pan})
   },
   update(t,dt){
    if(quiet.matches||!h)return
    for(const o of fall){
     o.y=(o.y+Math.min(dt,64)*o.f*.001)%1
     o.item.setPosition((o.x*w+Math.sin(t*.001+o.p)*.026*w+o.y*.14*w)%w,o.y*h)
     o.item.rotation=t*.001+o.p
     if(weather!=='snow')o.item.scaleX=o.item.scaleY*Math.sin(t*.002+o.p)
    }
   }
  }}
 new Phaser.Game(config)
 function size(){
  w=innerWidth;h=innerHeight
  scene.scale.resize(Math.round(w*R()),Math.round(h*R()));layer.setScale(R())
  const atlas=bg.texture.getSourceImage(),ratio=atlas.width/atlas.height
  const sh=reading&&w/h<=.9?h*.47:h
  const long=Math.max(w,Math.min(ratio,1.32)*sh)
  bg.setPosition(w/2,sh/2).setDisplaySize(long,sh)
  if(key==='house'&&w<h)bg.x-=.43*(long-w)
  if(key==='snow'&&w<h)bg.x-=.26*(long-w)
  if(key==='market'&&w<h)bg.displayWidth=Math.max(w,h*.96)
  atmosphere(weather)
 }
 function atmosphere(kind){
  weather=kind;const snow=kind==='snow'
  for(let i=0;i<fall.length;i++){
   const {item,f}=fall[i],d=Math.min(w,h)*(.012+.21*f)
   item.visible=!quiet.matches&&kind!=='none'&&(snow||i<14)
   item.setTexture(snow?'spark':'petal').setDisplaySize(d,snow?d:d*.62).setAlpha(snow?.76:.85)
   item.setTint(kind==='gold'?0xffbf43:0xffffff)
  }
 }
 function change(k,recap=false){
  reading=recap
  if(!fields.includes(k))return
  key=k;bg.setTexture(k)
  weather=k==='snow'?'snow':['court','ridge','river'].includes(k)?'gold':['room','market','house'].includes(k)?'none':'spring'
  size()
 }
 function pan(f){bg.x=w/2+(bg.displayWidth-w)*(.38-.76*f)}
 function spark(x,y){
  if(quiet.matches)return
  const d=Math.min(w,h)
  for(let i=0;i<14;i++){
   const theta=i*Math.PI/7,len=(.09+Math.random()*.13)*d
   const obj=scene.add.image(x,y,'spark').setDisplaySize(d*.046,d*.046)
   layer.add(obj);scene.tweens.add({targets:obj,alpha:0,x:x+len*Math.cos(theta),y:y+len*Math.sin(theta),angle:170,duration:760,ease:'Quad.Out',onComplete:()=>obj.destroy()})
  }
 }
}
