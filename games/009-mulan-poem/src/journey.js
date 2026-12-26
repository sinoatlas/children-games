import {scenery,quiet} from './land.js'
import {initial,restore,save,go,finish,job,track,chaptersDone} from './path.js'
import {box,img,content,recapImage,reunion,horseName} from './objects.js'
import {warm,soundOn,toggle,hush,speak,current,chime,hoof,buckle,snort,theme,drum,river} from './audio.js'
const $=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)],root=$('#stage'),panel=$('dialog')
const icon=d=>'<svg viewBox="0 0 32 32" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor" aria-hidden="true">'+d+'</svg>'
const vol=off=>icon('<path fill="currentColor" d="M4 12H9L16 6V26L9 20H4Z"/>'+(off?'<path d="M22 12L30 20M22 20L30 12"/>':'<path d="M21 11Q26 16 21 21M25 6Q35 16 25 26"/>'))
const book=icon('<path d="M16 9Q11 4 3 6V25Q11 23 16 27Q21 23 29 25V6Q21 4 16 9V27 M7 12L12 13M7 17L12 18M20 13L25 12M20 18L25 17"/>')
const cloud=icon('<path d="M2 23H24Q32 23 29 18Q26 15 22 17Q25 9 17 9Q8 10 13 17L6 17"/>')
const names='一二三四五六七八',badge=['shuttle','chestnut','boat','drum','hat','door','mirror','bunny00']
const longLines=CHAPTERS.flatMap(c=>c.lines)
const desc=['拨动梭子，织三行锦','展开三捆军书','选一匹马和木兰同行','点铺子，或拖马具到马身上','按住小马跑，松开就停','顺着水花，划过黄河','点亮山路上的三盏灯','跟着鼓点，走过四季','给木兰的功册盖上印章','木兰想回家，该选什么呢？','敲响左右两只门环','点盘子，分一分饺子','挑选一身衣裳','为木兰贴上花黄','跟紧戴铃铛的小兔','把两只小兔抱回来']
const targets=[3,3,1,3,3,3,3,4,3,1,2,3,1,1,1,2]
const btn=(id,t,cls='pill')=>'<button class="'+cls+'" data-act="'+id+'">'+t+'</button>'
let land,s=restore(),r,page='home',generation=0,clocks=[],frame,drag,down,readList=[],readAt=0,paused=false
let guideTimer
function delay(t,fn){
 const gen=generation
 const timer=setTimeout(()=>{if(generation===gen)fn()},t);clocks.push(timer);return timer
}
function reset(){
 generation++;clocks.forEach(clearTimeout);clocks=[];cancelAnimationFrame(frame);drop();hush()
 readList=[];paused=false;readAt=0;document.body.classList.remove('locked')
}
function soundUI(){
 const b=$('#sound');b.innerHTML=vol(!soundOn());b.setAttribute('aria-pressed',soundOn());b.setAttribute('aria-label',soundOn()?'关闭声音':'打开声音')
}
function home(){
 reset();page='home';land.change('garden')
 root.dataset.page=page;root.dataset.id='';root.innerHTML='<div class="titleScene">'+img('ride'+s.horse+'1','lead')+img('bunny00','pet')+img('bunny10','other')+
 '<section class="cover"><div class="brand">'+cloud+'<span>替父从军</span>'+cloud+'</div><h1>木兰辞</h1>'+
 btn('start',s.seen?'继续故事':'和木兰出发')+'<div class="links">'+btn('atlas',book+'选一幕','link')+btn('poem',vol(false)+'听全诗','link')+'</div></section></div>'
}
function verseButtons(ids){return ids.map(id=>'<button class="verse" data-verse="'+id+'">'+CUES[id]+'</button>').join('')}
function mark(id){
 all('.verse').forEach(el=>el.classList.toggle('reading',el.dataset.verse===id))
 const active=$(panel.open?'dialog .reading':'#stage .reading')
 if(active)active.scrollIntoView({block:'nearest',behavior:quiet.matches?'instant':'smooth'})
}
function readingUI(active){
 const control=$(panel.open?'dialog [data-act=listen]':'#stage [data-act=listen]')
 if(control)control.innerHTML=active?'Ⅱ 暂停':paused?'▷ 继续读':vol(false)+(panel.open?'听全诗':'听这一段')
}
function read(ids,from=0){
 if(!soundOn()){toggle();soundUI()}
 readList=ids;readAt=from;paused=false;readingUI(true)
 speak(ids.slice(from),id=>{readAt=ids.indexOf(id);mark(id)},()=>{mark('');readList=[];paused=false;readingUI(false)})
}
function listen(){
 if(readList.length&&!paused){hush();paused=true;readingUI(false)}
 else if(paused)read(readList,readAt)
 else read(panel.open?longLines:track(s).lines)
}
function openPanel(kind){
 if(r?.locked&&page==='game')return
 if(page==='game'){stopRun();drop();clearTimeout(guideTimer)}
 hush();paused=false;readList=[];readingUI(false);mark('')
 if(!panel.open)panel.showModal()
 panel.dataset.tab=kind
 const tabs='<div class="tabs">'+btn('atlas','八幕故事',kind==='atlas'?'tab active':'tab')+btn('poem','听全诗',kind==='poem'?'tab active':'tab')+'<button aria-label="合上书卷" class="close" data-act="close">×</button></div>'
 if(kind==='atlas'){
  panel.innerHTML=tabs+'<div class="atlas">'+CHAPTERS.map((c,i)=>'<button data-act="chapter'+i+'" class="'+((s.step>>1)===i?'here':'')+'">'+img(badge[i])+'<span>'+c.name+'<small>'+c.tasks.map(t=>t.title).join(' · ')+'</small></span>'+(((s.completed>>(2*i))&3)===3?'<b>✓</b>':'')+'</button>').join('')+'</div><div class="bookfoot">'+btn('home','回到首页','link')+'<small>已走过 '+chaptersDone(s)+' / 8 幕</small></div>'
 }else{
  panel.innerHTML=tabs+'<div class="poetry">'+CHAPTERS.map((c,i)=>'<h3>'+names[i]+' · '+c.name+'</h3>'+verseButtons(c.lines)).join('')+'</div><div class="bookfoot">'+btn('listen','听全诗','pill mini')+btn('again','从头听','link')+'</div>';read(longLines)
 }
 $('dialog .close').focus({preventScroll:true})
}
function shut(resume=true){
 panel.close();panel.innerHTML='';hush();readList=[];paused=false;mark('');readingUI(false)
 if(page==='game'&&resume){
  if(s.step===14&&!r.done)chase()
  else guide()
 }
}
function startAt(step){
 if(panel.open)shut(false)
 s=go(s,step);save(s);play()
}
function progress(){
 if(!$("#pips"))return
 const count=targets[s.step]
 $('#pips').innerHTML=Array.from({length:count},(_,i)=>'<i class="'+(r.n>i?'on':'')+'"></i>').join('')
}
function caption(text){const el=$('#chant span');if(el)el.textContent=text}
function hint(t){const el=$('#hint span');if(el)el.textContent=t}
function sayLine(){
 clearTimeout(guideTimer)
 const id=s.step===3?'p'+(r.n+1):track(s).lines[job(s).line]
 caption(CUES[id]);speak([id])
}
function guide(){
 clearTimeout(guideTimer)
 const cue=job(s).id+'Hint'
 if(s.step===3){sayLine();guideTimer=delay(4800,lightShop);return}
 speak([cue])
}
function lightShop(){
 if(s.step!==3||r.locked||page!=='game'||panel.open)return
 const el=$('.correct');if(el)el.classList.add('shine')
 speak(['h'+(r.n+1)])
}
function scene(){
 $('#field').innerHTML=content(s,r);progress()
}
function play(){
 reset();page='game';r={n:0,bits:[],changed:false,locked:false,run:0,ready:false,done:false}
 const c=track(s),t=job(s)
 land.change(s.step===7?'ridge':c.bg)
 root.dataset.page=page;root.dataset.id=t.id;root.dataset.step=s.step
 root.innerHTML='<header><button id="chant" data-act="line" aria-label="听这一句诗" class="paper">'+vol(false)+'<span>'+CUES[c.lines[t.line]]+'</span></button><div class="ribbon">第'+names[s.step>>1]+'幕 · '+c.name+'</div></header><div id="field"></div><footer><button id="hint" data-act="hint">'+vol(false)+'<span>'+desc[s.step]+'</span></button><div id="pips"></div></footer>'
 scene()
 if(s.step===14){chase();return}
 if(s.step===7){land.change('yard');beatPulse()}
 if(s.step===3)guide()
 else speak([t.id+'Hint'])
}
function beatPulse(){
 if(page!=='game'||s.step!==7||r.locked)return
 if(!panel.open&&!document.hidden){
  const el=$('.drum')
  if(el&&!quiet.matches)el.animate([{scale:'1.07',filter:'brightness(1.3)'},{scale:'1',filter:'brightness(1)'}],{duration:500})
  drum(.045)
 }
 delay(1470,beatPulse)
}
function burst(b){
 if(!b)return;const a=b.getBoundingClientRect();land.spark(a.x+a.width/2,a.y+a.height/2)
}
function finishTask(ms=920,cue){
 if(r.locked)return
 r.locked=true;r.n=targets[s.step];progress();clearTimeout(guideTimer)
 document.body.classList.add('locked')
 if(cue){speak([cue]);hint(CUES[cue])}else hush()
 chime(4)
 const end=()=>{
  if(cue&&current()===cue&&soundOn()){delay(150,end);return}
  s=finish(s);save(s);s.recap?recap():play()
 }
 delay(ms,end)
}
function recap(){
 reset();page='recap'
 const c=track(s),i=s.step>>1
 land.change(['house','market','river','snow','yard','yard','room','meadow'][i],true)
 root.dataset.page=page;root.dataset.id='recap'
 root.innerHTML=recapImage(s)+'<section class="page paper"><h2>'+c.name+'</h2><div class="poemLines">'+verseButtons(c.lines)+'</div><p>'+c.ending+'</p><div class="turn">'+btn('listen',vol(false)+'听这一段','link')+btn('next',i===7?'一起回家':'下一幕 ›','pill mini')+'</div></section>'
 if(soundOn())read(c.lines)
}
function finale(){
 reset();page='final';root.dataset.page=page;root.dataset.id=''
 land.change('yard')
 root.innerHTML='<div class="finishTitle">木兰回家啦</div><div id="field">'+reunion(s)+'</div><div class="endlinks">'+btn('atlas','八幕故事','link')+btn('poem','听全诗','pill mini')+btn('replay','再玩一次','link')+'</div>'
 theme();speak(['last'])
}
function register(n,button){
 if(r.bits.includes(n))return false
 r.bits.push(n);r.n++;progress();burst(button);chime(Math.min(r.n,4));return true
}
function buy(i,b){
 if(i!==r.n+1){
  clearTimeout(guideTimer)
  hint(CUES['s'+i]);speak(['s'+i],()=>{},()=>{if(!panel.open&&!r.locked){hint(desc[3]);guide()}});return
 }
 clearTimeout(guideTimer);burst(b);buckle();r.n++;scene()
 $('.mount').classList.add('pop')
 if(r.n===3){hint('马具备齐啦！');snort();finishTask(1180);return}
 guide()
}
function startRun(){
 if(r.locked||r.running||page!=='game'||s.step!==4||panel.open)return
 r.running=true
 let prev=performance.now(),last=0
 function move(t){
  if(!r.running)return
  r.run=Math.min(1,r.run+Math.min(t-prev,80)/4180);prev=t
  if(t-last>390){hoof();last=t}
  updateRun()
  if(r.run<1)frame=requestAnimationFrame(move)
 }
 frame=requestAnimationFrame(move)
}
function updateRun(){
 const f=r.run,runner=$('.runner');if(!runner)return
 runner.style.left=(24+f*52)+'%'
 const frameId=quiet.matches?0:[0,1,2,1][Math.floor(f*34)%4]
 const im=$('.runner img'),name='ride'+s.horse+frameId
 if(im.dataset.id!==name){im.src=MEDIA[name];im.dataset.id=name;im.style.width=[84,90,100][frameId]+'%'}
 $('.trail div').style.width=(100*f)+'%'
 const segment=Math.floor(f*3)
 if(r.n!==segment){r.n=segment;progress();chime(segment)}
 if(!quiet.matches)land.pan(f)
 if(f>=1&&!r.locked){r.running=false;river();finishTask(950,'riverSound')}
}
function stopRun(){if(s.step===4&&page==='game'){r.running=false;cancelAnimationFrame(frame)}}
function chase(){
 if(s.step!==14||page!=='game'||r.locked)return
 r.ready=false;root.dataset.ready='false';r.round=(r.round||0)+1
 const round=r.round,g=generation,side=Math.random()<.5
 const rabbits=all('.rabbit')
 rabbits.forEach((el,i)=>{el.style.left=(25+i*50)+'%';el.style.top='62%';el.querySelector('img').src=MEDIA['bunny'+i+'0']})
 const first=round===1
 hint(first?'记住戴铃铛的兔子':'再看一次，记住金铃铛')
 speak([first?'chaseHint':'again'])
 delay(first?2100:1100,()=>{
  if(round!==r.round||panel.open)return
  const begin=performance.now(),duration=quiet.matches?1000:3420
  function tick(now){
   if(g!==generation||round!==r.round||panel.open)return
   const f=Math.min(1,(now-begin)/duration),turns=side?3:2,t=f*turns
   rabbits.forEach((el,i)=>{
    const p=t+i,v=Math.cos(p*Math.PI),direction=Math.sin(p*Math.PI)
    const src='bunny'+i+(f===1||quiet.matches?0:[1,2,1,0][Math.floor(f*29)%4])
    const im=el.querySelector('img')
    if(im.dataset.name!==src){im.src=MEDIA[src];im.dataset.name=src}
    im.style.transform=direction<0?'scaleX(-1)':'none'
    if(!quiet.matches||f===1){
     el.style.left=(50-25*v)+'%';el.style.top=(62-18*direction-4*Math.abs(Math.sin(p*Math.PI*4)))+'%'
     el.style.zIndex=direction<0?3:1
    }
   })
   if(f<1)frame=requestAnimationFrame(tick)
   else{r.ready=true;root.dataset.ready='true';hint('哪一只是铃铛兔？');chime()}
  }
  frame=requestAnimationFrame(tick)
 })
}
function gameAct(id,b){
 if(r.locked)return
 const i=Number(id.slice(-1))
 if(id==='line'){sayLine();return}
 if(id==='hint'){if(s.step===3)lightShop();else if(s.step===14&&!r.ready)speak(['chaseHint']);else guide();return}
 if(id==='weave'){
  chime(r.n);buckle();r.n++;progress()
  $('#cloth').style.height=r.n*11+'%';$('.thread').style.left=(r.n%2?75:25)+'%';$('.thread').style.top=(60-r.n*11)+'%';$('.arrows').textContent=r.n%2?'←':'→'
  if(r.n===3){burst(b);finishTask(900)}
 }else if(id.startsWith('bundle')&&register(i,b)){
  b.innerHTML='<b class="seal pop">爷</b>';b.className='object taken'
  if(r.n===3){caption(CUES.line05);finishTask(1300,'found')}
 }else if(id.startsWith('choose')){
  s.horse=i;snort();burst(b);b.classList.add('chosen');hint(horseName(s)+'，跟我们走吧！');finishTask(1200)
 }else if(id.startsWith('shop'))buy(i,b)
 else if(id==='help')lightShop()
 else if(id==='run'){r.run=Math.min(1,r.run+.18);hoof();updateRun()}
 else if(id.startsWith('wave')){
  if(r.n!==i){$('.wave.shine')?.classList.add('guide');return}
  r.n++;burst(b);river();progress()
  b.classList.add('gone');b.classList.remove('shine')
  const boat=$('.vessel');boat.style.left='calc(var(--base) + '+r.n+' * var(--jump))';boat.style.top=(58-r.n*8)+'%'
  const next=$('[data-act=wave'+r.n+']')
  if(next){next.classList.add('shine');next.classList.remove('far')}
  else{snort();finishTask(1070)}
 }else if(id.startsWith('light')&&register(i,b)){
  b.classList.remove('unlit');b.classList.add('lit')
  if(r.n===3)finishTask()
 }else if(id==='drum'){
  drum(.23);burst(b);$('.season')?.classList.add('passed');$('.season')?.classList.remove('season');r.n++;progress()
  if(r.n===4){land.change('snow');finishTask(1100)}
  else{land.change(['ridge','bamboo','ridge','snow'][r.n]);all('.seasons span')[r.n].classList.add('season')}
 }else if(id.startsWith('seal')&&register(i,b)){
  b.classList.add('ink');b.innerHTML='<span>功</span>';buckle()
  if(r.n===3)finishTask()
 }else if(id==='hat'){hint('木兰想早点回家呀');speak(['wrongHat']);b.classList.add('nudge')}
 else if(id==='horse'){caption(CUES.line22);snort();burst(b);finishTask(1050)}
 else if(id.startsWith('knock')&&register(i,b)){
  b.classList.add('knocked');drum(.14)
  if(r.n===2){$('.gate').classList.add('open');finishTask(1400,'family')}
 }else if(id.startsWith('serve')&&register(i,b)){
  scene()
  if(r.n===3)finishTask()
 }else if(id==='tray'){all('.food:not(.served)').forEach(el=>el.classList.add('guide'))}
 else if(id.startsWith('robe')||id.startsWith('petal')){
  const robe=id.startsWith('robe')
  if(robe)s.dress=i;else s.flower=i
  r.changed=true;r.n=1;scene();chime(i+1);hint(robe?'换好啦，去照镜子':'花黄贴好啦');save(s)
  $('footer').innerHTML=btn('confirm',robe?'去照镜子 ›':'见见伙伴 ›','pill mini')
 }else if(id==='confirm'){finishTask(230)}
 else if(id.startsWith('find')&&r.ready){
  if(i===0){r.done=true;burst(b);chime();finishTask(900)}
  else{chase()}
 }else if(id.startsWith('hug')&&register(i,b)){
  scene();if(r.n===2)finishTask(970)
 }
}
function click(e){
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 warm()
 if(b.dataset.verse){read([b.dataset.verse]);return}
 const id=b.dataset.act||b.id
 if(id==='book'||id==='atlas'||id==='poem'){openPanel(id==='poem'?'poem':'atlas');return}
 if(id==='sound'){
  toggle();soundUI();paused=false;readList=[];mark('');readingUI(false)
  if(soundOn()){if(page==='game')guide();else chime()}return
 }
 if(id==='close'){shut();return}
 if(id==='again'){read(longLines);return}
 if(id==='listen'){listen();return}
 if(id==='home'){shut(false);home();return}
 if(id.startsWith('chapter')){startAt(Number(id.slice(7))*2);return}
 if(id==='start'){chime();if(s.recap)recap();else startAt(s.step);return}
 if(id==='next'){if(s.step===15)finale();else startAt(s.step+1);return}
 if(id==='replay'){s=initial();startAt(0);return}
 if(page==='game')gameAct(id,b)
}
function drop(){
 drag?.ghost?.remove();drag=null;down=null;stopRun()
}
function begin(e){
 const b=e.target.closest('[data-act]')
 if(!b||e.button!==0||!e.isPrimary||page!=='game'||r.locked)return
 const id=b.dataset.act;warm()
 if(id!=='run'&&!b.classList.contains('draggable'))return
 b.setPointerCapture(e.pointerId);down=e.pointerId
 drag={b,id,x:e.clientX,y:e.clientY,t:performance.now()}
 if(id==='run')startRun()
}
function move(e){
 if(!drag||down!==e.pointerId||drag.id==='run')return
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){
  const inner=drag.b.querySelector('.goods')||drag.b.querySelector('.thread')||drag.b.firstElementChild
  drag.ghost=document.createElement('div');drag.ghost.className='ghost'
  drag.ghost.append(inner.cloneNode(true));root.append(drag.ghost)
 }
 if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
}
function release(e){
 if(!drag||e.pointerId!==down)return
 const {b,id,ghost,t}=drag;drop()
 const suppress=ev=>{if(ev.detail){ev.stopImmediatePropagation();ev.preventDefault()}}
 b.addEventListener('click',suppress,{once:true,capture:true});setTimeout(()=>b.removeEventListener('click',suppress,true),380)
 if(id==='run'){if(performance.now()-t<215&&!r.locked)gameAct(id,b);return}
 if(ghost){
  if(id==='tray'){
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.food')
   if(target)gameAct(target.dataset.act,target)
   return
  }
  const target=id.startsWith('shop')?'.mount':id.startsWith('hug')?'.look':id.startsWith('petal')?'.mirror':null
  const area=target&&$(target)?.getBoundingClientRect()
  if(area&&(Math.abs(e.clientX-area.x-area.width/2)>area.width/2+45||Math.abs(e.clientY-area.y-area.height/2)>area.height/2+45)){hint('也可以直接点一下');return}
 }
 gameAct(id,b)
}
scenery(api=>{
 land=api;$('#book').innerHTML=book;soundUI();home()
 document.addEventListener('click',click)
 panel.addEventListener('cancel',e=>{e.preventDefault();shut()})
 root.addEventListener('pointerdown',begin);root.addEventListener('pointermove',move);root.addEventListener('pointerup',release);root.addEventListener('pointercancel',drop)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){drop();hush();if(readList.length){paused=true;readingUI(false)}}
 })
})
