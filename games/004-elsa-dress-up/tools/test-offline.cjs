// Smoke-test the standalone file directly, including the real capture and saving path.
// Requires Playwright. Set CHROME to a local Chromium executable if needed.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const br=await chromium.launch({executablePath:process.env.CHROME||undefined});
 const game=path.resolve(__dirname,'..'),folder=path.join(game,'tmp','studio');
 fs.mkdirSync(folder,{recursive:true});
 try{
 const p=await br.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce',acceptDownloads:true});
 p.setDefaultTimeout(8000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 const ready=()=>p.waitForSelector('body.ready');
 const click=q=>p.locator(q).click(),op=k=>click('[data-do="'+k+'"]'),choice=k=>click('[data-focus="'+k+'"]');
 const snap=async name=>{await p.waitForTimeout(90);await p.screenshot({path:path.join(folder,name+'.jpg'),quality:92})};
 const state=()=>p.evaluate(()=>current);
 await p.goto(pathToFileURL(path.join(game,'艾莎的冰雪衣橱.html')).href);await ready();
 const first=await state();
 await op('next');await choice('dress17');assert.equal((await state()).dress,17);
 await op('undo');assert.deepEqual(await state(),first);await op('redo');assert.equal((await state()).dress,17);
 await op('reset');await click('[data-group="1"]');await op('zoom');await choice('hair3');await choice('sw6');await snap('waves');
 await choice('hair0');await choice('sw7');assert.equal((await state()).hair,0);await snap('braid');
 await choice('headwear');await choice('clear');assert.equal((await state()).headwear,-1);await op('zoom');
 await click('[data-group="2"]');await choice('top2');assert.equal((await state()).dress,-1);await choice('pants');await choice('pants3');assert.equal((await state()).skirt,-1);
 await choice('skirt');await choice('skirt5');assert.equal((await state()).pants,-1);
 await click('[data-group="4"]');await choice('wing3');await choice('wand');await choice('wand2');
 await click('[data-group="5"]');await choice('pet3');await click('[data-group="6"]');await choice('background4');await snap('scene');
 await click('[data-group="0"]');await choice('sets');await choice('sets1');await snap('sets');await op('save');const saved=await state();
 await op('random');assert.notDeepEqual(await state(),saved);await op('sound');await p.reload();await ready();assert.equal(await p.evaluate(()=>muted),true);
 await op('album');await snap('saved');await click('.memory button:first-child');assert.deepEqual(await state(),saved);
 await op('photo');await snap('photo');
 const download=p.waitForEvent('download');await click('#inside a');const file=await download;await file.saveAs(path.join(folder,'export.png'));
 const buffer=fs.readFileSync(path.join(folder,'export.png'));assert.equal(buffer.readUInt32BE(16),1200);assert.equal(buffer.readUInt32BE(20),1600);
 await op('close');await op('album');await click('.del');await click('.del');await op('close');assert.equal(await p.evaluate(()=>album.length),0);
 await op('reset');await p.setViewportSize({width:390,height:844});
 await op('next');await choice('dress7');await choice('sw4');await click('[data-group="1"]');await choice('hair1');await choice('headwear');await choice('headwear5');
 await click('[data-group="0"]');await choice('outer');await choice('clear');
 await click('[data-group="6"]');await op('next');await choice('background6');await snap('lake');
 await click('[data-group="4"]');await choice('wing4');await snap('butterfly');
 await click('[data-group="3"]');await choice('necklace');await choice('necklace3');await snap('jewels');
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
 assert.equal(sweep.count,109);assert.deepEqual(sweep.fail,[]);assert.deepEqual(errors,[]);
 console.log('OK: 109 items, 12 sets, 8 removals, undo/redo, shuffle, coloring, zoom, reset, mute, reload, album, download 1200x1600 PNG, 0 HTTP requests and no page errors');
 }finally{await br.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
