// Standalone game integration test. Run with Node, Playwright and Chromium.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const br=await chromium.launch({executablePath:process.env.CHROME||undefined});
 const game=path.resolve(__dirname,'..'),folder=path.join(game,'tmp','qa');
 fs.mkdirSync(folder,{recursive:true});
 try{
 const p=await br.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce',acceptDownloads:true,hasTouch:true});
 p.setDefaultTimeout(12500);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 const ready=()=>p.waitForSelector('body.ready');
 const click=q=>p.locator(q).click(),op=k=>click('[data-do="'+k+'"]'),choice=k=>click('[data-focus="'+k+'"]'),group=i=>click('[data-group="'+i+'"]');
 const snap=async name=>{await p.waitForTimeout(90);await p.screenshot({path:path.join(folder,name+'.jpg'),quality:93})};
 const state=()=>p.evaluate(()=>current);
 await p.goto(pathToFileURL(path.join(game,'花木兰的锦绣衣橱.html')).href);await ready();
 const first=await state();
 // Draw the real composite at the game resolution and check the centre seam.
 // A narrow strip bridging face and collar should be opaque for every pairing.
 const joints=await p.evaluate(()=>{
  const z=3,w=48,h=126,canvas=canvasOf(w,h),c=canvas.getContext('2d',{willReadFrequently:true});
  const bad=[];let count=0;
  for(const kind of ['dress','top']){
   for(let i=0;i<wardrobe[kind].length;i++)for(let j=0;j<wardrobe.hair.length;j++){
    const o={...initial,pet:-1,ear:-1,headwear:-1,dress:-1,hair:j,[kind]:i};
    const y=ground+(chinFor(o)-ground)*figure.frameScale;
    c.clearRect(0,0,w,h);c.save();c.translate(w/2-mid*z,h/2-y*z);c.scale(z,z);doll(c,o);c.restore();
    const a=c.getImageData(w/2-9,0,18,h).data;count++;
    if(a.some((n,index)=>index%4===3&&n<240))bad.push([kind,i,j]);
   }
  }
  return {count,bad}
 });
 console.log('Neckline coverage',joints);assert.equal(joints.count,234);assert.deepEqual(joints.bad,[]);
 let layoutIssues=[];
 for(const [width,height] of [[320,568],[390,844],[768,1024],[1024,768],[844,390],[1280,720],[1440,900]]){
  await p.setViewportSize({width,height});await snap('viewport-'+width);
  const bad=await p.evaluate(()=>{
    let issues=[];
    for(const el of document.querySelectorAll('main button')){
     const r=el.getBoundingClientRect();
     if(!r.width||!r.height)continue;
     if(r.left<-.5||r.top<-.5||r.right>innerWidth+.6||r.bottom>innerHeight+.6||!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))issues.push([el.ariaLabel||el.textContent,r.x,r.y,r.width,r.height]);
    }
    return issues
  });if(bad.length)layoutIssues.push([width,bad])
 }
 console.log('layout',JSON.stringify(layoutIssues));
 await op('next');await choice('dress17');assert.equal((await state()).dress,17);
 await op('undo');assert.deepEqual(await state(),first);await op('redo');assert.equal((await state()).dress,17);
 await op('reset');await group(1);await op('zoom');await choice('hair3');await choice('sw6');await snap('near');
 await choice('hair0');await choice('sw7');assert.equal((await state()).hair,0);
 await choice('headwear');await choice('clear');assert.equal((await state()).headwear,-1);await op('zoom');
 await group(2);await choice('top2');assert.equal((await state()).dress,-1);await choice('pants');await choice('pants2');assert.equal((await state()).skirt,-1);
 await choice('skirt');await choice('skirt5');assert.equal((await state()).pants,-1);
 await group(4);await choice('fan2');await choice('lantern');await choice('lantern3');await snap('hand');
 await group(5);await choice('pet3');await group(6);await choice('background4');await snap('scene');
 await group(0);await choice('sets');await choice('sets2');await snap('sets');await op('save');const saved=await state();
 await op('random');assert.notDeepEqual(await state(),saved);await op('sound');await p.reload();await ready();assert.equal(await p.evaluate(()=>muted),true);
 await op('album');await snap('saved');await click('.memory button:first-child');assert.deepEqual(await state(),saved);
 await op('photo');await snap('photo');
 const download=p.waitForEvent('download');await click('#inside a');const file=await download;await file.saveAs(path.join(folder,'export.png'));
 const buffer=fs.readFileSync(path.join(folder,'export.png'));assert.equal(buffer.readUInt32BE(16),1200);assert.equal(buffer.readUInt32BE(20),1600);
 await op('close');await op('album');await click('.del');await click('.del');await op('close');assert.equal(await p.evaluate(()=>album.length),0);
 await op('reset');await p.setViewportSize({width:390,height:844});
 await p.tap('[data-do=next]');await choice('dress7');await choice('sw4');await group(1);await choice('hair1');await choice('headwear');await choice('headwear5');
 await group(0);await choice('silk');await choice('silk3');
 await group(6);await op('next');await choice('background6');await snap('lake');
 await group(3);await choice('necklace');await choice('necklace3');await snap('jewels');
 await op('reset');await op('quest');await snap('questlist');
 await click('.letter:first-child');await snap('quest1');
 await click('.targets button:first-child');await choice('dress1');
 await p.reload();await ready();assert.equal(await p.evaluate(()=>mission),0);
 await op('quest');await click('.targets button:nth-child(2)');await choice('headwear1');
 assert.deepEqual(await p.evaluate(()=>stamps),[0]);await snap('stamp');
 for(let i=1;i<6;i++){
   await op('quest');await click('.letter:nth-child('+(i+1)+')');await click('.questActions button:last-child');
   for(let n=0;n<3;n++){
    const k=await p.evaluate(index=>{if(mission<0)return null;const t=quests[mission][2][index];return matched(t)?null:t.join('')},n);
    if(k){await op('quest');await click('.targets button:nth-child('+(n+1)+')');await choice(k)}
   }
   assert.equal(await p.evaluate(()=>mission),-1);
 }
 await p.reload();await ready();assert.deepEqual(await p.evaluate(()=>stamps),[0,1,2,3,4,5]);await op('quest');await snap('allstamps');await op('close');
 await op('reset');await p.setViewportSize({width:1280,height:800});
 await p.waitForTimeout(300);
 const sweep=await p.evaluate(async()=>{
  const hit=new Set(),fail=[];
  for(const [gi,info] of groups.entries()){
   for(const k of info.slice(3)){
    chooseGroup(gi);Array.from($('tabs').children).find(e=>e.dataset.focus===k)?.click();
    const options=k==='sets'?sets:wardrobe[k];
    for(let i=0;i<options.length;i++){
     if(page!==Math.floor(i/limit())){page=Math.floor(i/limit());showShelf()}
     const el=document.querySelector('[data-focus="'+k+i+'"]');
     const r=el.getBoundingClientRect();
     if(!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))fail.push('unreachable:'+k+i);
     el.click();
     if((k==='sets'?sig(current)!==sig(options[i].outfit):current[k]!==i))fail.push(k+i);
     if(k!=='sets')hit.add(k+i);
     if(i%4===0)await new Promise(r=>setTimeout(r,10));
    }
    if(optional.includes(k)){document.querySelector('.remove').click();if(current[k]!==-1)fail.push('clear:'+k)}
   }
  }
  return {count:hit.size,fail}
 });
 assert.equal(sweep.count,101);assert.deepEqual(sweep.fail,[]);assert.deepEqual(errors,[]);
 assert.deepEqual(layoutIssues,[]);console.log('OK: 101 items, 12 sets, 9 removals, 6 flower stamps, undo/redo, shuffle, coloring, zoom, reset, mute, reload, album, download 1200x1600 PNG, 0 HTTP requests and no page errors');
 }finally{await br.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
