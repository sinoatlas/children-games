const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright'),sharp=require('sharp')
const target=process.argv[2]&&path.resolve(process.argv[2])
process.chdir(path.resolve(__dirname,'..'))
const rules=require('../editable/rules.json')
const file=target||path.resolve(require('../game.json').files.web_entry)
const dir='tmp/qa'
fs.mkdirSync(dir,{recursive:true})
function simulate(){
 const code=require('esbuild').buildSync({absWorkingDir:process.cwd(),entryPoints:['src/game.js'],bundle:true,write:false,format:'cjs'}).outputFiles[0].text
 const unit={}
 new Function('module',code)(unit)
 const {pose,round,FALL}=unit.exports
 const until=(g,fn)=>{
  for(let i=0;i<1500&&!fn(g);i++)g.step(.005)
  assert(fn(g),'Unexpected phase '+g.phase)
 }
 const drop=(g,zone)=>{
  until(g,o=>o.phase==='aim'&&o.zone===zone)
  assert(g.drop());assert(!g.drop())
  until(g,o=>o.phase!=='fall')
 }
 for(let i=0;i<3;i++){
  const events=[],g=round(i,false,e=>events.push(e))
  drop(g,'out');assert.equal(g.count,0);assert.equal(g.lives,3)
  for(let j=0;j<rules.goals[i];j++){
   drop(g,j%2?'center':'hit')
   assert.equal(g.count,j+1)
   assert.equal(g.stack[j].kind,rules.places[i].set[j%6])
   const soft=pose(g.stack,j,.08),rebound=pose(g.stack,j,.25)
   assert(soft.sx>1.13&&soft.sy<.74&&rebound.sy>1.03)
   if(j>0)assert(pose(g.stack,j-1,.12).sy<.85)
  }
  until(g,o=>o.phase==='done')
  assert.equal(g.zoom,1);assert.deepEqual(events.slice(-2),['finish','panorama'])
 }
 const events=[],g=round(0,true,e=>events.push(e))
 drop(g,'out');assert.equal(g.lives,2)
 for(let i=0;i<60;i++){
  drop(g,'center');assert.equal(g.count,i+1)
  assert.equal(g.stack.length,g.count)
  if(i===2)assert.equal(g.lives,3)
 }
 for(let i=2;i>=0;i--){
  drop(g,'out');assert.equal(g.lives,i)
 }
 until(g,o=>o.phase==='done')
 assert.equal(g.count,60);assert.equal(g.zoom,1);assert.equal(events.at(-1),'panorama')
 assert.equal(FALL,.46)
 console.log('Logic OK: real misses, 6/8/12 layers, squash and rebound, combo health, 60 layers retained and finale')
}
async function browse(){
 const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
 const executablePath=process.env.BROWSER_EXE||(fs.existsSync(edge)?edge:undefined)
 const browser=await chromium.launch({executablePath})
 try{
  const p=await browser.newPage({offline:true,hasTouch:true,acceptDownloads:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,160))})
  p.setDefaultTimeout(12500)
  const tap=s=>p.locator(s).tap(),visible=s=>p.locator(s).waitFor()
  const pane=name=>visible('dialog[open][data-pane="'+name+'"]')
  const snap=async n=>{await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})}
  const size=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(180)}
  const active=async()=>{assert(!await p.locator('#home').isVisible());await visible('#drop')}
  const home=async()=>{await visible('#playEasy');assert(!await p.locator('#playArea').isVisible())}
  const waitLit=n=>p.waitForFunction(n=>document.querySelectorAll('#marks .lit').length===n,n)
  await p.goto(pathToFileURL(file).href)
  await home()
  assert(await p.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(x=>x.id);return ids.length===new Set(ids).size}))
  for(const [w,h] of [[1280,720],[768,1024],[720,720],[844,390],[568,320],[320,568],[390,844]]){
   await size(w,h)
   const overlaps=await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    const boxes=['#place','#tools','#brand','#playHard','#playEasy'].map(rect)
    return boxes.some((a,i)=>a.x<0||a.right>innerWidth+1||a.bottom>innerHeight||
     boxes.slice(i+1).some(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom))
   })
   assert(!overlaps,'Check controls at '+w+'x'+h)
   await snap('start'+w)
  }
  // Use the displayed targeting cue, without bypassing the game's logic or clock.
  const release=async zone=>{
   await p.waitForFunction(zone=>{
     const el=document.getElementById('drop')
     if(el.dataset.zone!==zone||el.hidden)return false
     el.click();return true
   },zone)
   await p.waitForFunction(()=>document.getElementById('drop').dataset.zone==='fall')
  }
  const landed=async n=>p.waitForFunction(n=>parseInt(document.getElementById('layers').innerText)===n,n)
  const finish=()=>visible('#vista')
  await tap('#helpBtn');await pane('help');await tap('#closeBtn')
  await tap('#soundBtn');assert.equal(await p.locator('#soundBtn').getAttribute('aria-label'),'打开声音')
  await tap('#playEasy');await active()
  await tap('#pauseBtn');await pane('pause');await size(844,390)
  await tap('#actions button:nth-child(2)');await active()
  await p.waitForFunction(()=>document.getElementById('drop').dataset.zone==='out')
  await p.touchscreen.tap(410,220)
  await p.waitForFunction(()=>document.getElementById('drop').dataset.zone==='miss')
  for(let i=0;i<3;i++){
   if(i===2)await tap('#soundBtn')
   await size(...[[390,844],[1280,720],[390,844]][i])
   assert.match(await p.locator('#where').innerText(),new RegExp(rules.places[i].name))
   await snap('play'+i)
   for(let j=1;j<=rules.goals[i];j++){
    await release(j%3===1?'center':'hit')
    await landed(j)
    assert.equal(await p.locator('#layers').innerText(),j+' / '+rules.goals[i]+' 层')
    if(j===3&&i===0){
     await p.waitForTimeout(52);await snap('squash')
     await p.waitForTimeout(440);await snap('rest')
     await tap('#pauseBtn');await pane('pause')
     await tap('#actions button:nth-child(3)');await finish()
     await tap('#finishRow button:last-child');await active()
    }
    if(j===5&&i===2){await p.waitForTimeout(850);await snap('phone5')}
   }
   await finish()
   assert((await p.locator('#total').innerText()).includes(String(rules.goals[i])))
   await snap('vista'+i)
   await tap('#finishRow button:nth-child(2)')
   await pane('card');await snap('postcard'+i)
   const [dl]=await Promise.all([p.waitForEvent('download'),tap('#actions button:first-child')])
   assert(dl.suggestedFilename().includes(rules.places[i].name))
   const png=dir+'/post'+i+'.png'
   await dl.saveAs(png)
   const info=await sharp(png).metadata()
   assert.deepEqual([info.width,info.height,info.format],[1440,1050,'png'])
   await tap('#closeBtn');await finish()
   if(i<2){await tap('#finishRow button:last-child');await active()}
   console.log('Offline panorama and postcard OK:',rules.places[i].name,rules.goals[i])
  }
  await size(568,320);await snap('landscape12')
  await tap('#soundBtn')
  await tap('#finishRow button:first-child');await home()
  await p.reload();await home()
  assert.equal(await p.locator('#count').innerText(),'3')
  assert.equal(await p.locator('#soundBtn').getAttribute('aria-label'),'打开声音')
  await tap('#album');await pane('map');assert.equal(await p.locator('.view').count(),3)
  await tap('.choice:first-child .view');await pane('card')
  const content=await p.locator('.post').getAttribute('src')
  assert(Buffer.from(content.split(',')[1],'base64').equals(fs.readFileSync(dir+'/post0.png')))
  await tap('#closeBtn');await pane('map');await tap('#closeBtn')
  await tap('#place');await tap('.choice:nth-child(2) .placeChoice')
  await tap('#soundBtn');await size(844,390)
  await tap('#playHard');await active();await waitLit(3)
  await p.keyboard.press('Space');await waitLit(2)
  for(let n=1;n<=3;n++){await release('center');await landed(n)}
  await waitLit(3);await snap('healed')
  for(let i=2;i>=0;i--){await release('out');await waitLit(i)}
  await finish();await snap('challenge')
  await tap('#finishRow button:last-child');await waitLit(3)
  await p.keyboard.press('Escape');await pane('pause');await tap('#actions button:first-child')
  await home();assert.deepEqual(errors,[])
  console.log('Browser OK: 7 sizes, touch, keyboard, directions, mid-round view, album reload, sound toggle, challenge health and replay; no HTTP or JS errors.')
 }finally{await browser.close()}
}
simulate()
browse().catch(err=>{console.error(String(err.stack).slice(0,1000));process.exitCode=1})
