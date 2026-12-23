import {blank,advance,line} from './state.js'
import {boot,layout,less} from './world.js'
import {warm,hush,toggle,soundOn,speak,current,delayForVoice,chime,buckle,hoof,snort,theme} from './audio.js'
const $=s=>document.querySelector(s), stage=$('#stage'),dialog=$('dialog')
const svg=paths=>'<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>'
const book=svg('<path d="M16 9Q11 4 3 6V25Q11 23 16 27Q21 23 29 25V6Q21 4 16 9V27 M7 12L12 13M7 17L12 18M20 13L25 12M20 18L25 17"/>')
const sound=off=>svg('<path d="M4 12H9L16 6V26L9 20H4Z" fill="currentColor"/>'+(off?'<path d="M22 12L30 20M22 20L30 12"/>':'<path d="M21 11Q26 16 21 21M25 6Q35 16 25 26"/>'))
const cloud='<svg viewBox="0 0 84 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"><path d="M2 27H64Q79 27 79 18C79 9 67 8 63 14C66 -2 41 -2 43 11C44 18 53 17 52 12M16 20H51M37 14H28"/></svg>'
const arrow='<i class="arrow"></i>'
const pos=(x,y,w,h)=>'style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"'
const interact=(id,label,rect,extra='')=>'<button class="blank" id="'+id+'" aria-label="'+label+'" '+pos(...rect)+'>'+extra+'</button>'
const say=(text)=>'<button id="hear" class="scroll strip" aria-label="再听一次">'+sound(false)+'<span>'+text+'</span></button>'
const rows=()=>'<div class="rows">'+RULES.markets.map((m,i)=>'<button class="verse" data-v="'+i+'">'+sound(false)+CUES['p'+i].slice(0,5)+'</button>').join('')+'</div>'
const playIds=['p0','p1','p2','p3']
let state=blank(),world,L,timers=new Set(),noticeTimer,drag
let resizeId
function cancel(keepReading=false){
 for(const t of timers)clearTimeout(t)
 timers.clear();if(!keepReading)hush();clearTimeout(noticeTimer);clearDrag()
}
function later(ms,fn){
 const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id
}
function notice(text,ms=2350){
 clearTimeout(noticeTimer);stage.querySelector('.notice')?.remove()
 const n=document.createElement('div');n.setAttribute('role','status');n.className='notice';n.textContent=text;stage.append(n)
 noticeTimer=setTimeout(()=>n.remove(),ms)
}
function highlight(id){
 for(const row of document.querySelectorAll('.verse'))row.classList.toggle('now','p'+row.dataset.v===id)
}
function read(ids){warm();highlight('');speak(ids,highlight,()=>highlight(''))}
function caption(){
 const {mode,help,step}=state
 if(step>=4)return '拍一拍马背'
 if(mode===2&&!help&&soundOn())return '仔细听一听'
 return RULES.markets[step]+'买<em>'+(mode===1&&!help?'……':RULES.goods[step])+'</em>'
}
function render(resized=false){
 const {phase:p,step,horse,mode,help}=state
 L=layout(innerWidth,innerHeight,state)
 world.render(state,L,resized)
 const {w,rabbit:[rx,ry,rh],girl:[mx,my,mh],pony:[x,y,bw],shops}=L
 stage.dataset.phase=p;stage.dataset.step=step;stage.dataset.mode=mode;stage.dataset.horse=horse??''
 let out=''
 if(p==='home'){
  out='<section class="float hero"><div class="brand">'+cloud+'<span>木兰辞</span>'+cloud+'</div><h1><span>四</span><span>市</span><span>备</span><span>马</span></h1><button class="main" id="begin"><i class="letter"></i>拆开军帖'+arrow+'</button></section>'
  out+=interact('mulan','听木兰讲故事',[mx,my,mh*.37,mh])+interact('pet','和小枣马打招呼',[x,y,bw,bw*.95])
 }
 if(p==='story'){
  out='<section class="scroll scene"><h2>木兰辞</h2><button class="read" id="intro">'+sound(false)+'愿为市鞍马，从此替爷征。</button><button id="story" class="storytext">阿爷要出远门了。<br>这一趟，我替他去。<br>星星，陪我去挑一匹马吧！</button><button class="main" id="play">去赶集'+arrow+'</button></section>'
 }
 if(p==='market'||p==='fit'){
  out=say(caption())

  for(const [i,[a,b,size]] of shops.entries()){
   const got=step>i,hi=help&&i===step,goods=MEDIA[i?RULES.assets[i]:(horse?'white':'chestnut')]
   const label=RULES.markets[i]+RULES.goods[i]
   out+='<button class="shop'+(got?' got':'')+(hi?' lit':'')+'" data-i="'+i+'" aria-label="'+label+'" style="left:'+a+'px;top:'+b+'px;width:'+size+'px;height:'+size*.92+'px;font-size:'+Math.max(16,Math.min(size*.147,43))+'px"><img alt="" draggable="false" src="'+MEDIA[i===1||i===3?'jade':'coral']+'"><img class="goods" draggable="false" alt="" src="'+goods+'"><span class="plaque">'+RULES.markets[i]+'</span></button>'
  }
  if(horse!=null)out+=interact('pet','摸摸'+RULES.horses[horse],[x,y,bw,bw*.95])
  else out+=interact('mulan','木兰再念一次',[mx,my,mh*.425,mh])
 }
 if(p==='pick'){
  out=say('选一匹马')
  for(let i=0;i<2;i++){
   const xx=x+(i?1:-1)*Math.min(bw*.67,w*.24)
   out+='<button class="choose" data-h="'+i+'" '+pos(xx,y+bw*.115,bw*1.05,bw*1.23)+'><span class="name">'+RULES.horses[i]+'</span></button>'
  }
 }
 if(p==='ready'){
  out=say('马儿备好啦')
  out+=interact('depart','轻拍马背出发',[x,y,bw*1.25,bw*1.16])+'<div class="tip"><button id="go" class="main">拍拍马背，出发'+arrow+'</button></div>'
 }
 if(p==='end'){
  out='<section class="scroll scene end"><h2>木兰辞</h2>'+rows()+'<div class="row"><button id="all" class="read">'+sound(false)+'听四句</button><button class="main" id="next">'+['我来接诗','只听声音','再玩一次'][mode]+arrow+'</button></div></section>'
  out+=interact('pet','摸摸'+RULES.horses[horse],[x,y,bw,bw*.95])
 }
 if(['home','market','ready'].includes(p)){
  const label=p==='market'&&!help?'<small>带路</small>':''
  out+=interact('rabbit','铃铛兔带路',[rx,ry,Math.max(46,rh*.91),Math.max(49,rh*1.16)],label)
 }
 stage.innerHTML=out
 if(p==='end')highlight(current())
 for(const el of [$('#book'),$('#sound')])el.disabled=p==='road'||p==='fit'
}

function change(action,value,keepReading=false){
 cancel(keepReading);state=advance(state,action,value);render()
}
function openStory(){
 change('begin');chime();speak(['start','intro'])
}
function play(mode=state.mode,explain=false){
 change('play',mode);promptLine(explain)
}
let hintTimer=0
function promptLine(explain=false){
 const {phase:p,mode,step}=state
 clearTimeout(hintTimer)
 const prefix=explain&&mode?[mode===1?'next':'ear']:[]
 speak([...prefix,line(state)])
 if(p!=='market')return
 if(step===0&&!mode)later(2050,()=>{if(state.step===0&&state.phase==='market'&&!state.help)snort()})
 if(mode!==2&&!state.help){
  hintTimer=later((RULES.hintSeconds+mode*3+prefix.length*3)*1000,()=>{if(drag||dialog.open)return;help()})
 }
}
function help(){
 if(state.phase!=='market')return
 cancel();state=advance(state,'hint');render();world.hop();chime()
 const id='h'+state.step
 speak([id]);notice(CUES[id],4200)
}
function equip(i,point){
 const x=point?point.x:L.shops[i][0],y=point?point.y:L.shops[i][1]
 const [px,py,bw]=L.pony
 const [a,b,c,d]=RULES.spots[i]
 const tx=i?px+(a+c*.5-304)*bw/608:px,ty=i?py+(b+d*.5-288)*bw/608:py
 if(i){
  const elem=document.createElement('img');elem.src=MEDIA[RULES.assets[i]];elem.className='drag'
  const size=L.shops[i][2]*.45
  elem.style.cssText=pos(x,y,size,size).slice(7,-1);stage.append(elem)
  elem.animate([{left:x+'px',top:y+'px'},{left:tx+'px',top:ty+'px',width:bw*c/608+'px',height:bw*d/608+'px'}],{duration:less.matches?1:485,easing:'ease-out',fill:'forwards'})
 }
 const finish=()=>{

  state=advance(state,'done');render()
  const target=state.phase==='ready'?L.pony:[i?tx:L.pony[0],i?ty:L.pony[1]]
  world.twinkle(...target);chime(i+1)
  if(!i){hoof();later(670,()=>{world.pet();snort()})}
  else{buckle();if(i===2)world.pet()}
  if(state.phase==='ready')hoof()
  const follow=()=>{
   if(dialog.open||state.help)return
   if(soundOn()&&current()==='p'+i){later(Math.max(110,delayForVoice('p'+i)+70),follow);return}
   if(!current()||!soundOn())promptLine()
  }
  later(i?490:1220,follow)
 }
 later(i&&!less.matches?485:65,finish)
}
function buy(i,point){
 if(state.phase!=='market')return
 if(i!==state.step){
  clearTimeout(hintTimer)
  const id='s'+i
  notice(CUES[id]);speak([id],()=>{},()=>{if(state.phase==='market'&&!dialog.open)promptLine()})
  return
 }
 const reciting=soundOn()&&current()==='p'+i
 change('stall',i,reciting)
 if(i===0){
  chime()
  if(reciting)later(delayForVoice('p0')+100,()=>speak(['pick']))
  else speak(state.mode===1?['p0','pick']:['pick'])
  return
 }
 if(state.mode===1&&!reciting)speak(['p'+i])
 equip(i,point)
}
function mount(i){
 if(state.phase!=='pick')return
 const reciting=current()==='p0'
 change('horse',i,reciting);equip(0)
}
function go(){
 if(state.phase!=='ready')return
 change('depart');world.road();theme();hoof(7)
 later(less.matches?190:1780,()=>{change('arrive');read(['end',...playIds])})
}
function openBook(){
 cancel();stage.querySelector('.notice')?.remove()
 dialog.innerHTML='<button aria-label="合上诗卷" id="close" class="circle">×</button><h2>木兰辞</h2>'+rows()+'<button class="read" id="all">'+sound(false)+'连听四句</button><p>鞍鞯（ān jiān）是马鞍和鞍下的垫子。<br>辔头（pèi tóu）是用来牵马、驭马的用具。<br>点铺子，或拖马具给小马。点小兔能听提示。</p><div>'+RULES.modes.map((m,i)=>'<button class="mode '+(i===state.mode?'selected':'')+'" data-m="'+i+'">'+m+'</button>').join('')+'</div><button id="replay">回到开头</button>'
 dialog.showModal()
}
function closeBook(resume=true){
 dialog.close();dialog.innerHTML='';hush()
 if(!resume)return
 if(['market','ready','pick'].includes(state.phase))promptLine()
 if(state.phase==='story')speak(['start'])
}
function soundUi(){
 const on=soundOn(),el=$('#sound')
 el.innerHTML=sound(!on);el.setAttribute('aria-pressed',String(on));el.setAttribute('aria-label',on?'关闭声音':'打开声音')
}
function press(e){
 const b=e.target.closest('button')
 if(!b||!world||b.disabled||['fit','road'].includes(state.phase))return
 warm()
 if(b.dataset.v!=null){read(['p'+b.dataset.v]);return}
 if(b.dataset.m!=null){closeBook(false);play(+b.dataset.m,true);return}
 if(b.dataset.i!=null){buy(+b.dataset.i);return}
 if(b.dataset.h!=null){mount(+b.dataset.h);return}
 switch(b.id){
  case 'book':openBook();break
  case 'close':closeBook();break
  case 'replay':closeBook(false);change('home');break
  case 'sound':
   toggle();soundUi();highlight('')
   if(state.mode===2&&state.phase==='market')render()
   if(soundOn()){if(line(state))promptLine();else chime()}
   break
  case 'mulan':if(state.phase==='home')openStory();else promptLine();break
  case 'begin':openStory();break
  case 'intro':case 'story':speak([b.id==='intro'?'intro':'start']);break
  case 'play':play();break
  case 'hear':promptLine();break
  case 'pet':world.pet();snort();world.twinkle(L.pony[0]-.28*L.pony[2],L.pony[1]-.19*L.pony[2]);break
  case 'rabbit':world.hop();if(state.phase==='market')help();else if(state.phase==='ready')promptLine();else chime(4);break
  case 'depart':case 'go':go();break
  case 'all':read(playIds);break
  case 'next':play((state.mode+1)%3,true);break
 }
}
function clearDrag(){
 drag?.node?.remove();$('#pet')?.classList.remove('target');drag=null
}
function startDrag(e){
 const el=e.target.closest('.shop')
 if(!el||drag||!e.isPrimary||e.button!==0||state.phase!=='market'||!state.step)return
 const index=+el.dataset.i
 if(!index)return
 warm();el.setPointerCapture(e.pointerId)
 drag={index,el,id:e.pointerId,x:e.clientX,y:e.clientY}
}
function move(e){
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.node){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return
  drag.node=document.createElement('img');drag.node.src=MEDIA[RULES.assets[drag.index]];drag.node.className='drag'
  const size=Math.max(57,L.pony[2]*.53)
  drag.node.style.width=drag.node.style.height=size+'px';stage.append(drag.node);$('#pet')?.classList.add('target')
 }
 drag.node.style.left=e.clientX+'px';drag.node.style.top=e.clientY+'px'
}
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 const dragOrigin=drag
 const {node,index,el}=drag;clearDrag()
 // Resolve both tap and drag on release. A rapid follow-up touch need not wait
 // for the browser to synthesize a click after a captured drag.
 if(!node&&Math.hypot(e.clientX-dragOrigin.x,e.clientY-dragOrigin.y)>15)return
 el.addEventListener('click',suppress,{once:true,capture:true})
 function suppress(ev){if(ev.detail!==0){ev.stopImmediatePropagation();ev.preventDefault()}}
 setTimeout(()=>el.removeEventListener('click',suppress,true),350)
 if(!node){buy(index);return}
 const [x,y,w]=L.pony
 if(Math.abs(e.clientX-x)<=w*.73&&Math.abs(e.clientY-y)<=w*.7)buy(index,{x:e.clientX,y:e.clientY})
 else{notice('拖到马身上，或轻点铺子');if(!state.mode)promptLine()}
}
boot(api=>{
 world=api;render();$('#book').innerHTML=book;soundUi()
 document.addEventListener('click',press)
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeBook()})
 stage.addEventListener('pointerdown',startDrag)
 stage.addEventListener('pointermove',move)
 stage.addEventListener('pointerup',release)
 stage.addEventListener('pointercancel',clearDrag)
 window.addEventListener('resize',()=>{cancelAnimationFrame(resizeId);resizeId=requestAnimationFrame(()=>{clearDrag();render(true)})})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else if(!dialog.open&&line(state))promptLine()})
})
