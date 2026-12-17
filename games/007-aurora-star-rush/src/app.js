import { createView } from './view.js'
import { Round, rules, baseSpeed } from './round.js'
import { Music } from './audio.js'

const $ = id => document.getElementById(id)
const skies = [...document.querySelectorAll('#sky>div')]
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const music = new Music()
const storage = {
  get(key){ try { return localStorage.getItem('aurora007.'+key) } catch { return null } },
  put(key,value){ try { localStorage.setItem('aurora007.'+key,value) } catch {} }
}
let best = Number(storage.get('best')) || 0
music.muted = storage.get('mute') === 'yes'
let phase='home', round, view, startAt, raf, prevFrame, slow=0, lost=false
const modal=$('modal')
let garageFrom='home', icons
function savedIndex(key) {
  const i=Number(storage.get(key))
  return Number.isInteger(i)&&i>=0&&i<rules[key].length?i:0
}
const selection={drivers:savedIndex('drivers'),rides:savedIndex('rides')}
function displayChoice(){
  view.select(selection.drivers,selection.rides)
  for(const [i,key] of ['drivers','rides'].entries()){
    const selected=selection[key]
    $(i?'rideIcon':'driverIcon').src=icons[i][selected]
    const list=$(key)
    Array.from(list.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===selected)))
  }
  const pair=rules.drivers[selection.drivers]+' · '+rules.rides[selection.rides]
  $('choose').title=pair
  $('world').setAttribute('aria-label',pair+'，三条冰雪车道')
  if(phase==='garage')view.preview($('stage').getBoundingClientRect())
}
function createChoices(){
  icons=view.icons()
  for(const [i,key] of ['drivers','rides'].entries()){
    rules[key].forEach((name,j)=>{
      const button=document.createElement('button'),img=new Image()
      img.src=icons[i][j]
      img.alt=''
      button.append(img,name)
      button.onclick=()=>{
        if(lost)return
        selection[key]=j
        storage.put(key,j)
        displayChoice()
        music.open()
        music.tone(12+j*2+i*4,0,.48,.132)
      }
      $(key).appendChild(button)
    })
  }
  displayChoice()
}
function garage(){
  if(lost||!view)return
  garageFrom=phase
  show('garage')
  $('drive').querySelector('span').textContent=garageFrom==='pause'?'继续游戏':'开始游戏'
  displayChoice()
}
function leaveGarage(){
  if(lost)return
  show(garageFrom)
  if(garageFrom!=='home')view.draw(round)
}
function soundLabel(){
  document.body.classList.toggle('muted',music.muted)
  $('sound').setAttribute('aria-label',music.muted?'开启声音':'静音')
}
function updateBest(){
  document.querySelectorAll('.best').forEach(n=>n.textContent=best)
}
function hud(){
  if($('meter').dataset.gear!==String(round.gear)){
    $('gear').textContent=round.gear
    $('meter').dataset.gear=round.gear
    $('up').setAttribute('aria-disabled',String(round.gear===rules.speeds.length))
    $('down').setAttribute('aria-disabled',String(round.gear===1))
  }
  const time = Math.ceil(rules.seconds-round.time)
  if ($('time').textContent !== String(time)) $('time').textContent=time
  $('time').parentElement.classList.toggle('urgent',time<=10)
  if ($('points').textContent !== String(round.score)) $('points').textContent=round.score
}
function show(mode){
  cancelAnimationFrame(raf)
  finger=null
  phase=mode
  $('garage').hidden=mode!=='garage'
  document.body.dataset.phase=mode
  const home=mode==='home'||mode==='help'
  $('home').hidden=$('help').hidden=!home
  $('pause').hidden=$('hud').hidden=$('steer').hidden=mode!=='play'
  $('effects').replaceChildren()
  if (mode!=='play') music.silence()
  if (modal.open) modal.close()
  if (mode==='home'||mode==='play'||mode==='garage') return
  const end=mode==='end', help=mode==='help'
  $('rules').hidden=!help
  $('result').hidden=!end
  $('pauseInfo').hidden=mode!=='pause'
  $('swap').hidden=$('back').hidden=help
  $('again').hidden=mode!=='pause'
  if (mode==='pause') $('pauseInfo').textContent=round.score+' 分　·　还剩 '+Math.ceil(rules.seconds-round.time)+' 秒'
  $('heading').textContent=help?'怎么玩':end?'挑战完成':'休息一下'
  $('primary').textContent=help?'知道了':end?'再玩一次':'继续游戏'
  modal.showModal()
  $('primary').focus({preventScroll:true})
}
function finish(){
  best=Math.max(best, Number(storage.get('best'))||0)
  const record=round.score>best
  if (record) {
    best=round.score
    storage.put('best',best)
  }
  updateBest()
  $('stars').textContent='×'+round.stars
  $('notes').textContent='×'+round.notes
  $('bumps').textContent='×'+round.bumps
  $('final').textContent=round.score
  show('end')
  if(record) $('heading').textContent='新纪录！'
  music.flourish()
}
function reward(row,result,delta){
  music.pickup(row.key,result)
  if(result==='miss')return
  $('effects').replaceChildren()
  const [x,y]=view.position()
  const add=(kind)=>{
    const p=document.createElement('span')
    p.className=kind
    p.style.left=x+'px'
    p.style.top=y+'px'
    $('effects').appendChild(p)
    setTimeout(()=>p.remove(),800)
    return p
  }
  const pop=add('pop '+result)
  pop.textContent=delta>0?'+'+delta:delta<0?'−'+(-delta):'哎呀'
  if(reduce)return
  for(let i=0;i<12;i++){
    const p=add('glint'),a=Math.PI*i/6,r=9+Math.random()*9
    p.style.setProperty('--x',r*Math.cos(a)+'vmin')
    p.style.setProperty('--y',r*Math.sin(a)+'vmin')
    if(result==='trick')p.style.background='#af4be2'
    if(result==='note'&&i%2)p.style.background='#ff499c'
  }
}
function sync(){
  round.advance((performance.now()-startAt)/1000)
  hud()
  if(round.done){ finish();return false }
  return true
}
function frame(){
  if(phase!=='play'||!sync())return
  music.tick(round.progress,round.speed/baseSpeed)
  view.draw(round)
  const now=performance.now()
  slow=now-prevFrame>47?slow+1:Math.max(0,slow-1)
  if(slow>=12){view.lowerResolution();slow=0}
  prevFrame=now
  raf=requestAnimationFrame(frame)
}
function start(fresh){
  if(lost||!view)return
  music.open()
  soundLabel()
  if(fresh){
    $('meter').dataset.gear=''
    round=new Round(reward)
    music.last=-1
  }
  show('play')
  startAt=performance.now()-round.time*1000
  prevFrame=performance.now()
  frame()
}
function pause(){
  if(phase==='play'&&sync())show('pause')
}
function shift(step){
  if(phase!=='play'||!sync())return
  const old=round.gear
  round.shift(step)
  if(old===round.gear)return
  hud()
  music.tone(5+old*3,0,.18,.105,'triangle',5+round.gear*3)
}
function steer(lane){
  if(phase==='play'&&sync())round.steer(lane)
}
$('sound').onclick=()=>{
  music.muted=!music.muted
  if(music.muted)music.silence()
  else {music.open();music.tone(16,0,.55,.19)}
  storage.put('mute',music.muted?'yes':'no')
  soundLabel()
}
$('start').onclick=()=>start(true)
$('choose').onclick=$('swap').onclick=garage
$('leave').onclick=leaveGarage
$('drive').onclick=()=>start(garageFrom!=='pause')
$('pause').onclick=pause
$('again').onclick=()=>start(true)
$('back').onclick=()=>show('home')
$('help').onclick=()=>show('help')
$('primary').onclick=()=>phase==='help'?show('home'):start(phase==='end')
modal.oncancel=e=>{
  e.preventDefault()
  if(phase==='pause')start(false)
  else show('home')
}
const actions={
  left:()=>steer(round.lane-1),right:()=>steer(round.lane+1),
  up:()=>shift(1),down:()=>shift(-1)
}
for(const [id,action] of Object.entries(actions)){
  const button=$(id)
  button.onpointerdown=e=>{if(e.button===0)action()}
  button.onclick=e=>{if(e.detail===0)action()}
}
let finger=null
$('world').onpointerdown=e=>{
  if(phase!=='play'||!e.isPrimary||e.button!==0)return
  finger={x:e.clientX,y:e.clientY}
  $('world').setPointerCapture(e.pointerId)
}
$('world').onpointerup=e=>{
  if(phase!=='play'||!e.isPrimary||!finger)return
  const {x,y}=finger
  finger=null
  const dx=e.clientX-x
  if(Math.abs(dx)>30)return steer(round.lane+Math.sign(dx))
  const d=p=>Math.hypot(p.x-x,p.y-y)
  const closest=view.targets.slice().sort((a,b)=>d(a)-d(b))[0]
  if(closest && d(closest)<Math.max(40,innerHeight*.088))steer(closest.lane)
  else steer(x<innerWidth*.36?-1:x>innerWidth*.64?1:0)
}
$('world').onpointercancel=()=>finger=null
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  const key=e.key.toLowerCase()
  const direction=({arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',d:'right',w:'up',s:'down'})[key]
  if(key==='escape'&&phase==='garage'){
    e.preventDefault()
    leaveGarage()
  }else if(phase==='play'&&direction){
    e.preventDefault()
    actions[direction]()
    const b=$(direction)
    b.classList.add('held')
    setTimeout(()=>b.classList.remove('held'),130)
  }else if(key==='escape'&&phase==='play'){
    e.preventDefault()
    pause()
  }else if(key===' ' && (phase==='play'||phase==='pause') && !e.target.matches('button:focus-visible:not(#primary)')){
    e.preventDefault()
    phase==='play'?pause():start(false)
  }else if((key==='enter'||key===' ')&&phase==='home'&&e.target===document.body){
    e.preventDefault()
    start(true)
  }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',pause)
window.addEventListener('blur',pause)
function resize(){
  if(!view||lost)return
  view.resize()
  if(phase==='garage')view.preview($('stage').getBoundingClientRect())
  else view.draw(round)
}
window.addEventListener('resize',resize)
$('world').addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  lost=true
  pause()
  $('failure').hidden=false
  $('failure').textContent='正在恢复画面…'
  $('primary').disabled=$('again').disabled=true
})
$('world').addEventListener('webglcontextrestored',()=>{
  lost=false
  resize()
  $('primary').disabled=$('again').disabled=false
  $('failure').hidden=true
})
document.documentElement.style.setProperty('--cover','url('+ASSETS.cover+')')
skies.forEach((el,i)=>el.style.backgroundImage='url('+ASSETS.skies[i]+')')
updateBest()
soundLabel()
try {
  view=createView($('world'),skies,reduce)
  round=new Round()
  createChoices()
  view.draw(round)
  $('choose').disabled=false
  $('start').disabled=false
  $('start').querySelector('span').textContent='开始游戏'
} catch (error) {
  $('failure').hidden=false
  console.error(error)
}
