import {music} from './music.js'
import rules from '../editable/rules.json'
import {round} from './game.js'
import {prepare,drawCard,startCanvas} from './art.js'
const $=id=>document.getElementById(id),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const key='xingxing-bunnies-v1'
let saved={}
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
const valid=i=>Number.isInteger(i)&&i>=0&&i<3
const cards=rules.places.map((_,i)=>{
 const v=saved.cards?.[i]
 return Array.isArray(v)&&(v.length===3||v.length===rules.goals[i])&&v.every(x=>Number.isFinite(x?.x)&&Math.abs(x.x)<=.65&&Number.isInteger(x.kind)&&x.kind>=0&&x.kind<6)?v:null
})
const state={place:valid(saved.place)?saved.place:0,run:null,paused:false,ready:false}
let sound=saved.sound!==false,best=Number.isSafeInteger(saved.best)?saved.best:0,stored=true
const speaker=music()
let toastLeft=0,lastFocus=null
const dlg=$('dialog')
function save(){
 try{localStorage.setItem(key,JSON.stringify({place:state.place,cards,best,sound}))}catch{stored=false}
 $('count').textContent=cards.filter(Boolean).length
 $('count').hidden=!cards.some(Boolean)
}
function unlock(){if(sound)speaker.unlock()}
function toggleSound(){
 sound=!sound;setSound();save()
 if(!sound)speaker.stop()
 else{unlock();speaker.chime()}
}
function setSound(){
 $('soundBtn').innerHTML=icon(sound?'sound':'silent')
 $('soundBtn').setAttribute('aria-label',sound?'关闭声音':'打开声音')
}
function choose(place){
 state.place=place
 for(const k of ['wide','tall'])$('back').style.setProperty('--'+k,'url("'+MEDIA[k+place]+'")')
 $('place').querySelector('span').textContent='盐城 · '+rules.places[place].name
 $('where').textContent='盐城 · '+rules.places[place].name
 save()
}
function close(){
 if(dlg.open)dlg.close()
 state.paused=false
 lastFocus?.focus({preventScroll:true});lastFocus=null
}
function home(){
 close();speaker.stop();state.run=null;state.preview=false;document.body.dataset.view='home'
 $('home').hidden=false
 $('playArea').hidden=$('pauseBtn').hidden=$('vista').hidden=true
 $('helpBtn').hidden=$('album').hidden=false
}
function playView(){
 document.body.dataset.view='play'
 $('home').hidden=$('helpBtn').hidden=$('album').hidden=$('vista').hidden=true
 $('playArea').hidden=$('pauseBtn').hidden=$('drop').hidden=$('tally').hidden=$('where').hidden=false
}
function start(challenge=false,place=state.place){
 close();speaker.stop();unlock();choose(place)
 state.preview=false;playView()
 state.run=round(place,challenge,handle)
 hud()
 $('tip').textContent='等圆圈变成金色，点一下！'
 toast(challenge?'三次连续正中，补一颗心！':rules.places[place].greeting,2.4)
}
function drop(){
 const g=state.run
 if(g&&!state.paused){unlock();g.drop()}
}
function toast(t,d=1.32){$('toast').textContent=t;toastLeft=d}
function hud(){
 const g=state.run
 $('layers').textContent=g.count+(g.challenge?'':' / '+g.goal)+' 层'
 $('marks').className=g.challenge?'hard':''
 $('marks').innerHTML=g.challenge?[0,1,2].map(i=>'<span class="'+(i<g.lives?'lit':'empty')+'">'+icon('heart')+'</span>').join(''):icon('star')
 $('tally').setAttribute('aria-label','已叠'+g.count+'层，'+(g.challenge?'还剩'+g.lives+'颗心':'目标'+g.goal+'层'))
}
function handle(type){
 const g=state.run
 switch(type){
  case 'drop':
   if(sound)speaker.play(g.beats)
   break
  case 'land':{
   hud()
   state.splash(g.perfect?23:11,g.to,state.impact)
   const complete=!g.challenge&&g.count===g.goal
   const cheer=g.healed?'连中三次，补回一颗心！':g.perfect?(g.streak>1?'连续 '+g.streak+' 次正中！':'正中间，星星好棒！'):
      g.count===1?rules.cheers[0]:rules.more[(g.count-1)%4]
   toast(complete?rules.cheers[2]:!g.challenge&&g.count===g.goal-1?rules.cheers[1]:cheer)
   if(g.challenge&&g.count>best){best=g.count;save()}
   if(complete){
    $('tip').textContent='星星，看看你的兔兔塔！'
    cards[state.place]=g.stack.map(({kind,x})=>({kind,x}));save()
   }else $('tip').textContent=g.challenge?'连续正中 '+g.streak+' 次 · 最高 '+best+' 层':'还差 '+(g.goal-g.count)+' 层 · 金圈亮了再点'
   break
  }
  case 'miss':
   hud()
   toast(g.lives?'差一点，星星再试试！':'兔兔们，集合拍照啦！')
   $('tip').textContent=g.count?'对准最上面，金圈亮了再点':'等移到甜筒上面，再点一下'
   break
  case 'finish':
   $('drop').hidden=$('pauseBtn').hidden=$('tally').hidden=$('where').hidden=true
   toast('',0)
   if(sound&&g.count)speaker.finish()
   break
  case 'panorama':panorama(false);break
 }
}
function advance(dt){
 if((toastLeft-=dt)<=0&&$('toast').textContent)$('toast').textContent=''
 state.run?.step(dt)
}
function control(label,fn,style='btn',symbol=''){
 const b=document.createElement('button')
 b.type='button';b.className=style;b.innerHTML=(symbol?icon(symbol):'')+label
 b.onclick=fn;return b
}
function open(pane,heading,content,buttons=[],exit=close){
 if(!dlg.open)lastFocus=document.activeElement
 state.paused=true;dlg.dataset.pane=pane;$('heading').textContent=heading
 $('body').innerHTML=content;$('actions').replaceChildren(...buttons)
 $('closeBtn').onclick=exit
 dlg.oncancel=e=>{e.preventDefault();exit()}
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
 $('closeBtn').focus({preventScroll:true})
}
const backBtn=()=>{let b=control('',home,'icon','house');b.setAttribute('aria-label','回到首页');return b}
function resume(){
 close();state.preview=false;playView();unlock()
 $('drop').focus({preventScroll:true})
}
function pause(){
 const g=state.run
 if(!g||state.paused||['zoom','done'].includes(g.phase))return
 speaker.pause()
 const buttons=[backBtn(),control('继续玩',resume,'btn','play')]
 if(g.count)buttons.push(control('看全景',()=>panorama(true),'btn cream'))
 buttons.push(control('再来一次',()=>start(g.challenge),'btn yellow'))
 open('pause','休息一下','<img class="character" src="'+MEDIA['bun'+g.kind]+'" alt=""><p>星星已经叠了 '+g.count+' 层。<br>兔兔在这里等你。</p>',buttons,resume)
}
function help(){
 open('help','怎么玩','<img class="character" src="'+MEDIA.bun1+'" alt=""><p>等圆圈变成金色，就点一下放手。<br>也可以按空格键或回车键。</p><p>叠叠乐从水街出发，三站分别叠 6、8、12 层。点偏了可以再试。每次落下，都会接着奏响《小星星》。</p><p>挑战模式有三颗心。对准中心的小星星，连续三次正中就能补一颗心。最高纪录是 '+best+' 层。</p><p>暂停后可以看全景，结束时还可以保存整座兔兔塔。</p>',[control('开始叠叠乐',()=>start(false),'btn','play')])
}
function collection(album){
 const count=cards.filter(Boolean).length
 const tip=album&&count===3?'星星，三张都集齐了！点「看卡片」就可以再看。':album?'星星已收集 '+count+' / 3 张。完成一站，收一张明信片。':'从水街出发，兔兔会越跑越快。'
 open('map',album?'星星的明信片':'盐城风景', '<p>'+tip+'</p><div class="list" id="places"></div>')
 rules.places.forEach((site,i)=>{
  const row=document.createElement('div')
  row.className='choice'+(i===state.place?' selected':'')
  const label='<img src="'+MEDIA['wide'+i]+'" alt=""><span>'+site.name+'<small>'+rules.goals[i]+' 层 · '+(album?'去叠兔兔':i===state.place?'当前':'换到这里')+'</small></span>'
  row.append(control(label,()=>{if(album)start(false,i);else{choose(i);close()}},'placeChoice'))
  if(cards[i])row.append(control('看卡片',()=>post(i),'view'))
  $('places').append(row)
 })
}
function panorama(preview){
 close()
 const g=state.run
 state.preview=preview;state.paused=preview
 document.body.dataset.view='panorama'
 $('drop').hidden=$('pauseBtn').hidden=$('tally').hidden=$('where').hidden=true
 toast('',0)
 $('vista').hidden=false
 $('total').textContent=g.count?'星星叠了 '+g.count+' 层！':'再来一次吧！'
 const place=rules.places[g.place]
 $('caption').textContent=g.count?place.name+' · '+(g.challenge?'最高 '+best+' 层':g.perfects?'正中 '+g.perfects+' 次':place.badge):'金圈亮起来，再点一下'
 const next=[1,2,3].map(j=>(g.place+j)%3).find(j=>!cards[j])
 const buttons=[backBtn()]
 if(g.count)buttons.push(control(g.challenge||preview?'存全景':'明信片',()=>post(g.place,g.stack),'btn yellow','save'))
 if(preview)buttons.push(control('接着叠',resume,'btn','play'))
 else if(!g.challenge&&next!==undefined)buttons.push(control('下一站',()=>start(false,next)))
 else buttons.push(control('再来一次',()=>start(g.challenge)))
 $('finishRow').replaceChildren(...buttons)
}
function post(i,stack=null){
 const img=drawCard({place:i,stack:stack||cards[i]})
 const download=()=>{
   const a=document.createElement('a')
   a.href=img;a.download='星星的兔兔冰激凌·'+rules.places[i].name+'.png'
   document.body.append(a);a.click();a.remove()
   $('status').textContent='已请求保存。手机上也可以长按图片保存。'
 }
 const exit=stack?()=>panorama(state.preview):()=>collection(true)
 const inAlbum=!stack||(!state.preview&&!state.run.challenge)
 const heading=inAlbum&&cards.every(Boolean)?'星星，三张集齐啦！':inAlbum?'星星的明信片':'星星的兔兔塔'
 open('card',heading,
  '<img class="post" alt="星星的盐城明信片 · '+rules.places[i].name+'" src="'+img+'"><p class="small" role="status" id="status">'+(inAlbum?stored?'星星已收集 '+cards.filter(Boolean).length+' / 3 张。':'本次未能自动记住进度，请保存图片。':'把这座兔兔塔保存下来吧！')+'</p>',
  [control('保存图片',download,'btn yellow','save'),control(stack?'看全景':'返回',exit)],exit)
}
function init(){
 const title=document.querySelector('h1')
 document.querySelector('.ribbon span').childNodes[1].textContent=' '+rules.shop+' '
 title.innerHTML=Array.from(rules.title,(l,i)=>'<span data-c="'+l+'" style="--a:'+[-9,-5,0,4,9][i]+'deg;--dy:'+ [.087,-.02,-.059,-.02,.087][i]+'em">'+l+'</span>').join('')
 choose(state.place);setSound()
 $('place').onclick=()=>collection(false);$('album').onclick=()=>collection(true)
 $('soundBtn').onclick=toggleSound;$('pauseBtn').onclick=pause;$('helpBtn').onclick=help
 $('playEasy').onclick=()=>start(false);$('playHard').onclick=()=>start(true)
 $('drop').onpointerdown=e=>{if(e.isPrimary&&e.button===0)drop()}
 $('drop').onclick=e=>{if(!e.detail)drop()}
 document.addEventListener('keydown',e=>{
   if(dlg.open||!state.run||e.altKey||e.metaKey||e.ctrlKey)return
   if(state.preview&&e.key==='Escape'){resume();return}
   if(state.run.phase==='done'||state.preview)return
   if(e.key==='Escape'||e.code==='KeyP'){e.preventDefault();pause()}
   if(e.code==='Space'||e.code==='Enter'){
     if(e.target.tagName==='BUTTON'&&e.target.id!=='drop')return
     e.preventDefault();if(!e.repeat)drop()
   }
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.run&&!dlg.open)pause()})
 state.ready=true;$('loading').hidden=true;$('ui').hidden=false
}
prepare().then(()=>startCanvas(state,init,advance)).catch(e=>{console.error(e);$('loading').textContent='甜品铺加载失败，请重新打开。'})
