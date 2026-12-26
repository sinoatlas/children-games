import {job,costume} from './path.js'
export function box(x,y,w,h,l=x,t=y,a=w,b=h){
 return 'style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;--h:'+h+'%;--l:'+l+'%;--t:'+t+'%;--a:'+a+'%;--b:'+b+'%"'
}
export const img=(key,cl='')=>'<img draggable="false" alt="" class="'+cl+'" src="'+MEDIA[key]+'">'
export const thing=(what,rect,cl='')=>'<div class="object '+cl+'" '+box(...rect)+'>'+what+'</div>'
export const tap=(id,label,what,rect,cl='')=>'<button type="button" data-act="'+id+'" class="object hit '+cl+'" aria-label="'+label+'" '+box(...rect)+'>'+what+'</button>'
const tag=t=>'<span class="tag">'+t+'</span>'
const picture=(id,rect,cl='')=>thing(img(id),rect,'shadow '+cl)
const range=n=>Array.from({length:n},(_,i)=>i)
export function mount(horse,count=4){
 let layers=''
 for(let j=1;j<count;j++){
  const [x,y,w,h]=RULES.spots[j]
  layers+='<img draggable="false" alt="" style="left:'+x/6.08+'%;top:'+y/5.76+'%;width:'+w/6.08+'%;height:'+h/5.76+'%" src="'+MEDIA[RULES.assets[j]]+'">'
 }
 return '<div class="pony">'+img(horse?'white':'chestnut')+layers+'</div>'
}
export const flower=(n)=>'<span class="flower color'+n+'">'+range(5).map(i=>'<i style="--turn:'+72*i+'deg"></i>').join('')+'<b></b></span>'
export function dressed(s){
 return '<div class="look look'+s.dress+'">'+img(costume(s.dress))+'<div class="placed">'+flower(s.flower)+'</div></div>'
}
export const kin=()=>[...['father','mother','sister','brother']].map((key,i)=>picture(key,[
 [20,54,19,61,14,52,27,57],[37,53,23,64,35,51,29,59],[72,53,19,64,73,51,23,59],[86,62,15,47,90,56,19,47]][i])).join('')
export const wear=(s)=>thing(dressed(s),[51.8,52,26,75,54,51,31,65],'shadow')
export const horseName=s=>RULES.horses[s.horse]
const three=fn=>range(3).map(fn).join('')
export function content(s,r){
 const id=job(s).id,N=r.n,H=s.horse
 switch(id){
 case 'loom':
  return picture('girl',[23,50,29,93,18,49,36,82])+tap('weave','拨动梭子',img('loom')+
    '<span id="cloth" style="height:'+N*11+'%"></span><span class="thread" style="top:'+(60-N*11)+'%;left:'+(N%2?75:25)+'%">'+img('shuttle')+'</span><span class="arrows">'+(N%2?'←':'→')+'</span>',
    [62,51,53,84,64,50,65,76],'loom shadow draggable')
 case 'orders':
  return picture('girl',[22,46,26,90,30,38,33,56])+picture('father',[78,48,27,78,68,38,35,57])+
   three(i=>tap('bundle'+i,'打开第'+(i+1)+'捆军书',r.bits.includes(i)?'<b class="seal">爷</b>':img('orders'),[50,20+i*30,30,28,18+i*32,82,29,27],r.bits.includes(i)?'taken':'shadow lift'))
 case 'pick':
  return [0,1].map(i=>tap('choose'+i,RULES.horses[i],mount(i,1)+tag(RULES.horses[i]),[29+i*42,52,34,66,25+i*50,51,45,56],'choice shadow '+(i?'':'flip'))).join('')+picture('hare',[50,79,10,20,50,83,18,20])
 case 'gear':
  return picture('girl',[39,49,15,54,43,38,19,27])+thing(mount(H,N+1),[55,51,22,44,51,57,36,32],'shadow mount')+
  range(4).map(i=>{
   const icon=i?img(RULES.assets[i],'goods'):img(H?'white':'chestnut','goods')
   return tap('shop'+i,RULES.markets[i]+RULES.goods[i],img(i%2?'jade':'coral')+icon+tag(RULES.markets[i]+(i<=N?' ✓':'')),
    [[79,50,24,43,84,50,30,30],[21,50,24,43,16,50,30,30],[50,85,21,33,50,85,35,28],[50,14,21,33,50,14,35,28]][i],
    'shop shadow draggable '+(N>=i?'taken':'')+(i===N+1?' correct':''))
  }).join('')+tap('help','请小兔带路',img('hare')+tag('带路'),[7,87,10,22,12,84,21,18],'help')
 case 'ride':return '<div class="trail"><div></div><b>黄河</b></div>'+tap('run','按住奔跑',img('ride'+H+'0'),[20,67,37,62,24,62,49,60],'runner shadow')+
   '<button class="pill gallop" data-act="run">按住奔跑</button>'
 case 'row':
  return thing('<div class="passengers">'+img('warrior')+img(H?'white':'chestnut')+'</div>'+img('boat'),[17+N*22,59-N*9,33,32,23+N*17,55-N*7,42,26],'vessel')+
   three(i=>tap('wave'+i,'水花'+(i+1),'<span></span><b>✦</b>',[39+i*22,56-i*10,14,19,37+i*23,56-i*10,23,15],'wave '+(i<N?'gone':i===N?'shine':'far')))
 case 'light':
  return picture('warrior',[82,55,24,91,83,62,30,68])+three(i=>tap('light'+i,'点亮第'+(i+1)+'盏灯',img('lamp'),[14+i*23,70-i*20,17,39,15+i*23,71-i*23,22,32],r.bits.includes(i)?'lit':'unlit'))
 case 'beat':
  return picture('warrior',[23,54,23,89,18,60,31,66])+
   '<div class="seasons">'+['春','夏','秋','冬'].map((x,i)=>'<span class="'+(i===N?'season':i<N?'passed':'')+'">'+x+'</span>').join('')+'</div>'+
   tap('drum','击鼓',img('drum'),[61,60,38,71,63,63,59,64],'shadow drum')
 case 'stamp':
  return picture('king',[50,30,24,58,50,31,48,61])+picture('warrior',[18,50,23,94,18,44,30,61])+
   thing('<div class="merit"><b>木 兰</b>'+three(i=>'<button aria-label="功印'+(i+1)+'" class="mark '+(r.bits.includes(i)?'ink':'')+'" data-act="seal'+i+'"><span>'+(r.bits.includes(i)?'功':'✧')+'</span></button>')+'</div>',[56,77,57,34,50,78,88,27],'paper')
 case 'wish':
  return picture('king',[50,29,24,56,50,28,54,57])+
   tap('hat','官帽',img('hat')+tag('留下做官'),[23,63,27,38,24,68,39,27],'shadow choice')+
   tap('horse','快马',mount(H)+tag('骑马回家'),[76,58,30,56,76,64,42,38],'shadow choice')
 case 'door':
  return picture('ride'+H+'0',[20,60,36,62,20,75,43,39])+
   thing(img('door')+[0,1].map(i=>'<button aria-label="敲'+(i?'右':'左')+'门环" data-act="knock'+i+'" class="knock '+(r.bits.includes(i)?'knocked':'')+'"></button>').join(''),[62,52,53,94,56,43,78,80],'gate shadow')
 case 'meal':
  return ['father','mother','sister','brother'].map((k,i)=>picture(k,[[18,36,15,62,12,48,23,50],[32,36,21,61,34,47,29,52],[56,36,21,61,60,47,24,52],[77,43,16,48,86,51,24,44]][i])).join('')+
   '<div class="table"></div>'+three(i=>tap('serve'+i,'给'+['爹娘','姐姐','弟弟'][i]+'分饺子',(r.bits.includes(i)?img('meal'):'<i class="dish"></i>')+tag(['爹娘','姐姐','弟弟'][i]),[24+i*27,75,22,25,18+i*32,74,29,23],'food '+(r.bits.includes(i)?'served':'')))+
   tap('tray','端起饺子',img('meal'),[91,81,17,23,50,96,24,16],'tray draggable')
 case 'dress':
  return picture(r.changed?costume(s.dress):'warrior',[29,50,36,98,50,33,60,65])+
   three(i=>tap('robe'+i,'换上'+['红衣','粉衣','绿衣'][i],img(costume(i)),[54+i*16,55,15,50,19+i*31,82,25,32],'robe shadow '+(r.changed&&s.dress===i?'selected':'')))
 case 'flower':
  return thing(img('mirror')+'<div class="face"><div class="bust bust'+s.dress+'">'+img(costume(s.dress))+'</div>'+(r.changed?'<div class="forehead">'+flower(s.flower)+'</div>':'')+'</div>',[34,51,53,92,50,36,80,74],'mirror shadow')+
    three(i=>tap('petal'+i,'贴上'+['金花','红花','粉花'][i],flower(i),[69+(i===1?14:0),21+i*30,14,23,21+i*29,87,22,20],'ornament draggable '+(r.changed&&s.flower===i?'selected':'')))
 case 'chase':
  return [0,1].map(i=>tap('find'+i,i?'白兔':'铃铛兔',img('bunny'+i+'0'),[26+48*i,65,28,51,25+50*i,58,44,45],'rabbit shadow')).join('')+
  '<div class="grass"></div>'
 case 'hug':
  return wear(s)+[0,1].map(i=>tap('hug'+i,'抱起'+(i?'小白兔':'铃铛兔'),img('bunny'+i+'0'),r.bits.includes(i)?[43+i*18,77,14,26,36+i*31,77,24,22]:[19+i*62,67,22,39,16+i*68,62,32,31],'shadow draggable '+(i?'flip ':'')+(r.bits.includes(i)?'taken':''))).join('')
 }
}
export function reunion(s){
 return kin()+wear(s)+[0,1].map(i=>picture('bunny'+i+'0',[40+i*22,85,11,25,35+i*31,77,23,22],i?'flip':'')).join('')
}
export function recapImage(s){
 const k=s.step>>1
 const key=['girl',s.horse?'white':'chestnut','ride'+s.horse+'1','warrior','ride'+s.horse+'2','mother','friend','bunny00'][k]
 let inside=img(key)
 if(k===1)inside=mount(s.horse)
 if(k===5)inside=img('father')+img('mother')
 if(k===6)inside=dressed(s)+img('friend')
 if(k===7)inside=img('bunny00')+img('bunny10','flip')
 return '<div class="picture pic'+k+'">'+inside+'</div>'
}
