const $=id=>document.getElementById(id);
const icons={
 undo:'M9 5 3 11l6 6M4 11h9c6 0 8 3 8 8',redo:'m15 5 6 6-6 6m5-6h-9c-6 0-8 3-8 8',
 sound:'M3 9h4l5-5v16l-5-5H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
 magic:'m13.8 3.9.8-2.4 2.5 4.2 4.8.9-3.3 3.2.6 5-4.3-2.4-4.4 2.2.9-4.8L8 6.3l4.8-.6ZM11 13l-8.5 8.5M3.8 3v4M2 5h4M17 18v4m-2-2h4',
 reset:'M3 10a9 9 0 1 1 1.1 7M3 4v6h6',
 zoom:'M17 17l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M7 10.5h7M10.5 7v7',
 shrink:'M17 17l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M7 10.5h7',
 album:'M6 4h13a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 4v18M2 9h4M2 17h4M11 11c0-1.8 2.5-2 3.5-.3 1.3-1.7 3.5-1.5 3.5.3 0 1.3-1 2.4-3.5 4.4C12 13.4 11 12.3 11 11Z',
 camera:'M3.5 7H7l2-3h6l2 3h3.5A1.5 1.5 0 0 1 22 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-10A1.5 1.5 0 0 1 3.5 7ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 heart:'M12 21C9.3 18.6 2 14 2 8.4 2 3.2 8.8 1.3 12 6.5 15.2 1.3 22 3.2 22 8.4 22 14 14.7 18.6 12 21Z',
 prev:'m15.5 5-7 7 7 7',next:'m8.5 5 7 7-7 7',check:'m5 12 5 5L20 7',x:'M6 6l12 12M6 18 18 6',
 hanger:'M9.5 5a2.5 2.5 0 1 1 3.1 2.4Q12 7.6 12 9v1l9 6q2.5 2-1 2H4q-3.5 0-1-2l9-6',
 paint:'M12 2C6 2 2 6 2 12s4 10 10 10c3 0 3-2 2-4s0-3 2-3h2c6 0 5-13-6-13ZM7 12h.3M9 7h.3M14 6.5h.3M17 10h.3',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',off:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM6 18 18 6',
 star:'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2ZM4 3v4M2 5h4M18 17v5M16 19.5h4'
};
function svg(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
const act=k=>document.querySelector('[data-do="'+k+'"]');
function decorate(){
 for(const el of document.querySelectorAll('[data-icon]')){
  el.innerHTML=svg(el.dataset.icon);if(el.ariaLabel)el.title=el.ariaLabel;
 }
 const flake='<svg viewBox="-30 -30 60 60" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round">'+Array.from({length:6},(_,i)=>'<g transform="rotate('+i*60+')"><path d="M0 0V-28M-7-19 0-13 7-19M-4-23 0-20 4-23M0-12 6-4 0 0-6-4Z"/><path d="M0-24-2-26 0-30 2-26Z" fill="#fff"/></g>').join('')+'<circle r="3.8" fill="white"/></svg>';
 document.querySelector('.jewel').innerHTML=flake;
 document.querySelector('.lace').innerHTML='<svg viewBox="0 0 200 16" fill="white"><path d="M0 8 79 6 87 8 79 9ZM200 8 121 6 113 8 121 9ZM100 0 104 6 112 8 104 10 100 16 96 10 88 8 96 6Z"/></svg>';
 document.querySelector('.crest').innerHTML='<svg viewBox="0 0 200 40"><path fill="#f8fcff" stroke="#b2cbff" d="M0 21Q70 20 90 11L100 1 110 11Q130 20 200 21Q130 22 110 28L100 39 90 28Q70 22 0 21Z"/><path fill="#8396ee" d="M100 5 110 20 100 34 90 20Z"/><path fill="#a5dfff" d="M100 5 110 20 90 20Z"/><path fill="#e2f5ff" d="M100 5 100 20 90 20Z"/><path fill="#adbafb" d="M100 34 100 20 90 20ZM77 14 83 20 77 26 71 20ZM123 14 129 20 123 26 117 20Z"/></svg>';
 for(let i=1;i<49;i++){
  const n=document.createElement('i');
  n.style.cssText='top:'+((i*47)%99)+'%;left:'+((i*31)%59)+'%;width:'+(4+i%13)+'px;aspect-ratio:1;animation-delay:-'+(i*.29)+'s';
  $('glints').append(n)
 }
}
const saveKey='yoyo.snowCloset.studio.2', portrait=matchMedia('(max-aspect-ratio:10999/10000)');
const limit=()=>portrait.matches||['sets','background'].includes(part)?6:9, copy=o=>({...o,tones:{...o.tones}});
let group=0,part='dress',page=0,current=copy(initial),historyList=[],redoList=[],album=[],muted=false,zoom=false,localOK=true;
function clean(raw){
 const o=copy(initial);
 if(!raw||typeof raw!=='object')return o;
 for(const {id,count} of categories){
  const n=raw[id],t=raw.tones?.[id];
  if(Number.isInteger(n)&&n<count&&(n>=0||n===-1&&[...optional,'dress','pants','skirt'].includes(id)))o[id]=n;
  if(Number.isInteger(t)&&t>0&&t<8)o.tones[id]=t;
 }
 if(o.pants>=0)o.skirt=-1;else if(o.skirt<0)o.skirt=0;
 return o;
}
function restoreGame(){
 try{
  const data=JSON.parse(localStorage.getItem(saveKey)||'{}');
  current=clean(data.look);muted=!!data.quiet;
  if(Array.isArray(data.album))album=data.album.slice(0,24).map(clean);
 }catch{localOK=false}
}
function persist(){
 try{localStorage.setItem(saveKey,JSON.stringify({look:current,album,quiet:muted}));localOK=true}
 catch{localOK=false}
}
const active=(o,k)=>!(['top','skirt','pants'].includes(k)&&o.dress>=0)&&o[k]>=0;
const sig=o=>categories.map(({id})=>active(o,id)?o[id]+'.'+(o.tones[id]||0):'-').join('/');
function pick(o,k,i){
 if(k==='sets')return copy(sets[i].outfit);
 o=copy(o);o[k]=i;delete o.tones[k];
 if(['top','skirt','pants'].includes(k))o.dress=-1;
 if(k==='skirt')o.pants=-1;
 if(k==='pants')o.skirt=-1;
 return o;
}
const roll=n=>Math.floor(Math.random()*n);
function randomLook(){
 let o=copy(initial);
 for(const {id,count} of categories)o[id]=roll(count);
 if(roll(3)===0)o.dress=-1;
 if(roll(3))o.pants=-1;else o.skirt=-1;
 for(const id of ['necklace','gloves','bag','wand','outer','wing','pet'])if(roll(2))o[id]=-1;
 if(o.outer>=0)o.wing=-1;
 if(o.wand>=0)o.bag=-1;
 if(o.hair>0&&roll(2))o.tones.hair=roll(7)+1;
 if(sig(o)===sig(current))o.background=(o.background+1)%wardrobe.background.length;
 return o;
}
let noteTimer,ac;
function note(text){
 const el=$('message');el.textContent=text;el.classList.add('show');clearTimeout(noteTimer);
 noteTimer=setTimeout(()=>el.classList.remove('show'),2000);
}
function chime(big=false){
 if(muted)return;
 try{
  ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  (big?[659,830,988,1318]:[784,1046]).forEach((f,i)=>{
   const osc=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+i*.062;
   osc.frequency.value=f;osc.connect(v);v.connect(ac.destination);v.gain.setValueAtTime(.0001,t);
   v.gain.exponentialRampToValueAtTime(.035,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+.34);osc.start(t);osc.stop(t+.36);
  })
 }catch{}
}
function sparkle(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const m=$('mirror');
 for(let i=0;i<15;i++){
  const s=document.createElement('i');s.className='burst';
  s.style.cssText='width:'+(10+roll(20))+'px;aspect-ratio:1;top:'+(14+roll(69))+'%;left:'+(28+roll(44))+'%;animation-delay:'+roll(140)+'ms;opacity:0';m.append(s);setTimeout(()=>s.remove(),930)
 }
}
let bgKey;
function scenery(){
 const el=$('backdrop'),d=Math.min(2,devicePixelRatio),w=Math.round(el.clientWidth*d),h=Math.round(el.clientHeight*d);
 const key=[w,h,current.background,portrait.matches].join('.');
 if(key===bgKey)return;bgKey=key;el.width=w;el.height=h;
 const c=el.getContext('2d'),im=sprite('background',current.background);
 const m=$('mirror').getBoundingClientRect(),mobile=portrait.matches;
 const bw=mobile?w:Math.max(m.width*d*1.19,h*.91),bh=mobile?m.height*d*1.07:h;
 const x=mobile?0:m.width*d*.527-bw/2;
 c.drawImage(im,x,0,bw,bh);
 if(mobile){c.save();c.translate(0,bh*2-1);c.scale(1,-1);c.drawImage(im,0,0,w,bh);c.restore()}
 else{
  c.save();c.translate(2*(x+bw)-1,0);c.scale(-1,1);c.drawImage(im,0,0,bw,h);c.restore();
  if(x>0)c.drawImage(im,0,0,1,im.height,0,0,x+1,h);
 }
}
function refresh(){
 scenery();
 const c=$('doll').getContext('2d');c.clearRect(0,0,c.canvas.width,c.canvas.height);c.drawImage(outfitCanvas(current),0,0);
 c.canvas.ariaLabel='艾莎 · '+categories.filter(({id})=>active(current,id)).map(({id})=>wardrobe[id][current[id]].name).join('、');
 act('undo').disabled=!historyList.length;act('redo').disabled=!redoList.length;
 act('sound').innerHTML=svg(muted?'mute':'sound');act('sound').title=act('sound').ariaLabel=muted?'打开音效':'静音';
 const saved=album.some(o=>sig(o)===sig(current));act('save').setAttribute('aria-pressed',saved);
 act('save').querySelector('b').textContent=saved?'已收藏':'收藏搭配';
}
function commit(o,record=true){
 if(record&&JSON.stringify(current)===JSON.stringify(o))return;
 $('message').classList.remove('show');
 if(record){historyList.push(current);if(historyList.length>50)historyList.shift();redoList=[]}
 current=o;persist();refresh();showShelf();sparkle();chime()
}

function thumb(k,i,w,h,scale){
 const t=canvasOf(w,h),c=t.getContext('2d');c.imageSmoothingQuality='high';
 const cached=memo('thumb-'+k+i+'-'+w,()=>{
  const tmp=canvasOf(w,h),ctx=tmp.getContext('2d');ctx.imageSmoothingQuality='high';
  mini(ctx,k,i,scale);return tmp;
 });
 c.drawImage(cached,0,0); t.ariaHidden='true';return t;
}
const sectionName=k=>k==='sets'?'整套搭配':shelf[k][0];
function chooseGroup(i){
 group=i;part=groups[i][3];goSelected();showShelf()
}
function goSelected(){
 const index=part==='sets'?sets.findIndex(s=>sig(current)===sig(s.outfit)):current[part];page=Math.floor(Math.max(0,index)/limit());
}
function makeGroups(){
 groups.forEach(([name,k,i],index)=>{
  const el=document.createElement('button');el.className='group';el.dataset.group=index;
  el.append(thumb(k,i,164,124,k==='background'?1:.96),document.createTextNode(name));
  el.onclick=()=>chooseGroup(index);$('groups').append(el);
 })
}
function showShelf(){
 const grid=$('grid'),tabs=$('tabs'),dye=$('tint'),focus=document.activeElement?.dataset?.focus;
 const list=part==='sets'?sets:wardrobe[part],max=Math.ceil(list.length/limit());
 page=Math.max(0,Math.min(max-1,page));
 Array.from($('groups').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===group));
 $('counter').textContent=(page+1)+' / '+max; $('pager').hidden=max<=1;
 const sub=groups[group].slice(3);
 tabs.replaceChildren();tabs.className=sub.length===1?'one':'';
 if(sub.length===1)tabs.textContent=part==='pet'?'魔法伙伴':'切换背景';
 else for(const k of sub){
  const b=document.createElement('button');b.textContent=sectionName(k);b.dataset.focus=k;b.setAttribute('aria-pressed',part===k);
  b.onclick=()=>{part=k;goSelected();showShelf()};tabs.append(b);
 }
 grid.replaceChildren();grid.dataset.view=part;
 const start=page*limit(),last=Math.min(list.length,start+limit()),row=last-start>6?3:2;
 grid.style.gridTemplateRows='repeat('+row+',minmax(0,1fr))';
 grid.style.gridTemplateColumns=list.length===4?'repeat(2,minmax(0,1fr))':'repeat(3,minmax(0,1fr))';
 for(let i=start;i<last;i++){
  const el=document.createElement('button'),on=part==='sets'?sig(current)===sig(list[i].outfit):active(current,part)&&current[part]===i;
  el.className='tile';el.dataset.focus=part+i;el.setAttribute('aria-pressed',on);el.title=list[i].name;
  let im;
  if(part==='sets')im=thumb(part,i,270,360,1);
  else if(part==='background')im=thumb(part,i,400,400,1);
  else im=thumb(part,i,330,330,['wing','headwear','wand','shoes','bag','necklace','gloves','top'].includes(part)?.83:.99);
  el.append(im,document.createTextNode(list[i].name));
  if(on){const s=document.createElement('span');s.className='selected';s.innerHTML=svg('check');el.append(s)}
  el.onclick=()=>{const next=pick(current,part,i);if(zoom&&['sets','pants','skirt','shoes','background','pet'].includes(part))toggleZoom();commit(next)};
  grid.append(el);
 }
 dye.replaceChildren();
 const canDye=!['sets','pet','background'].includes(part);
 const canRemove=optional.includes(part);
 dye.hidden=!canDye&&!canRemove;
 if(canRemove){
  const remove=document.createElement('button');remove.className='remove';remove.dataset.focus='clear';remove.innerHTML=svg('off')+(part==='pet'?'暂别伙伴':'卸下');
  remove.disabled=!active(current,part);remove.onclick=()=>commit(pick(current,part,-1));dye.append(remove);
 }else if(canDye)dye.innerHTML='<span>'+svg('paint')+'换色</span>';
 if(canDye){
  const swatches=document.createElement('div');swatches.className='swatches';
  const palette=part==='hair'?hairColors:colors;
  palette.forEach(([name,color],n)=>{
   const b=document.createElement('button');b.className='swatch';b.setAttribute('aria-pressed',active(current,part)&&(current.tones[part]||0)===n);
   b.style.setProperty('--sw',color||'conic-gradient(#ff99c7,#ffe9a5,#95e3d5,#9dc7fb,#c6b1fe,#ff99c7)');
   b.title=b.ariaLabel=name;b.dataset.focus='sw'+n;
   if(!n)b.innerHTML=svg('reset');
   b.onclick=()=>{
    let o=copy(current);
    if(!active(o,part))o=pick(o,part,Math.max(0,o[part]));

    if(n)o.tones[part]=n;else delete o.tones[part];
    commit(o)
   };
   swatches.append(b);
  });dye.append(swatches)
 }
 if(focus)document.querySelector('[data-focus="'+focus+'"]')?.focus({preventScroll:true});
}
function toggleZoom(){
 zoom=!zoom;$('mirror').classList.toggle('zoomed',zoom);
 act('zoom').firstElementChild.innerHTML=svg(zoom?'shrink':'zoom');
 act('zoom').lastElementChild.textContent=zoom?'全身':'放大'
}
function favorite(){
 if(album.some(o=>sig(o)===sig(current))){showAlbum();return}
 if(album.length>=24){note('相册满了，可以先移出一套');return}
 album.unshift(copy(current));persist();refresh();chime(true);
 note(localOK?'已放进相册':'仅本次有效，请拍照保存')
}
function modal(title,cls){
 $('modalTitle').textContent=title;
 const box=$('popup');box.className=cls;
 $('inside').replaceChildren();
 if(!box.open)box.showModal();return $('inside');
}
function photo(){
 chime(true);
 const el=modal('我的换装照','photo'),src=picture(current).toDataURL('image/png');
 const im=new Image();im.src=src;im.alt='换装照片，长按可保存';
 const a=document.createElement('a');a.href=src;a.className='action iris';a.download='冰雪衣橱-'+Date.now()+'.png';
 a.innerHTML=svg('download')+'保存图片';
 const p=document.createElement('p');p.textContent='也可以长按照片保存';
 el.append(im,a,p)
}
function showAlbum(){
 const el=modal('我的相册 · '+album.length+' / 24','album');
 if(!album.length){el.innerHTML='<p class="empty">还没有收藏的搭配。<br>换好衣服后，点「收藏搭配」就能放进相册。</p>';return}
 const grid=document.createElement('div');grid.className='memories';
 album.forEach((o,i)=>{
  const div=document.createElement('div');div.className='memory';
  const b=document.createElement('button');b.append(picture(o,300,400));b.ariaLabel='穿回第'+(i+1)+'套';
  b.onclick=()=>{$('popup').close();if(zoom)toggleZoom();currentLook(o)};
  const button=document.createElement('button');button.className='del';button.ariaLabel='移出第'+(i+1)+'套';button.innerHTML=svg('x');
  button.onclick=()=>{
   if(button.dataset.sure){album.splice(i,1);persist();showAlbum();refresh()}
   else{button.textContent='确认移出';button.style.borderRadius='12px';button.dataset.sure='1'}
  };
  div.append(b,button);grid.append(div)
 });el.append(grid);
 const p=document.createElement('p');p.textContent='点照片穿回这套搭配。收藏只保存在当前浏览器。';el.append(p)
}
function currentLook(o){
 group=o.dress>=0?0:2;part=o.dress>=0?'dress':'top';page=Math.max(0,Math.floor(o[part]/limit()));commit(copy(o));showShelf()
}
function flip(inc){
 const num=Math.ceil((part==='sets'?sets:wardrobe[part]).length/limit());page=(page+inc+num)%num;showShelf()
}
const operations={
 undo(){if(historyList.length){redoList.push(current);commit(historyList.pop(),false)}},
 redo(){if(redoList.length){historyList.push(current);commit(redoList.pop(),false)}},
 sound(){muted=!muted;persist();refresh();chime();note(muted?'音效已关闭':'音效已开启')},
 prev:()=>flip(-1),next:()=>flip(1),zoom:toggleZoom,
 random(){if(zoom)toggleZoom();currentLook(randomLook())},
 reset(){if(zoom)toggleZoom();currentLook(initial);note('已还原冰雪造型')},
 save:favorite,album:showAlbum,photo,close(){ $('popup').close() }
};
async function boot(){
 try{
  decorate();restoreGame();await prepare();makeGroups();
  for(const [key,fn] of Object.entries(operations))act(key).onclick=fn;
  $('popup').addEventListener('click',e=>{
   const box=$('popup'),r=box.getBoundingClientRect();
   if(e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))box.close();
  });
  let pointer;
  $('grid').addEventListener('touchstart',e=>pointer=e.touches[0].clientX,{passive:true});
  $('grid').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-pointer;if(Math.abs(d)>48)flip(d>0?-1:1)},{passive:true});
  document.addEventListener('keydown',e=>{
   if($('popup').open)return;
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?operations.redo():operations.undo()}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')flip(e.key==='ArrowLeft'?-1:1);
  });
  new ResizeObserver(()=>scenery()).observe($('mirror'));
  portrait.addEventListener('change',()=>{goSelected();showShelf()});
  if(current.dress===-1){group=2;part='top'}
  goSelected();showShelf();refresh();document.body.classList.add('ready');
 }catch(err){console.error(err);$('loading').innerHTML='<button class="action iris" onclick="location.reload()">重新打开衣橱</button>'}
}
boot();
