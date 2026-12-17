const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
process.chdir(path.resolve(__dirname,'..'))
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const dir='tmp/qa/'
fs.mkdirSync(dir,{recursive:true})

;(async()=>{
 const {Round}=await import('../src/round.js')
 for(let i=1;i<=128;i++)for(let gear=1;gear<=3;gear++){
   const random=()=>{
     let seed=i
     return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   }
   const perfect=new Round(undefined,random()), evade=new Round(undefined,random())
   for(const game of [perfect,evade]){
     game.shift(-1)
     assert.equal(game.gear,1)
     for(let j=1;j<gear;j++)game.shift(1)
   }
   const rate=perfect.speed/8
   while(perfect.rows[0].at/rate<60){
     const row=perfect.rows[0]
     assert.notEqual(row.foe,row.lane)
     assert.ok(Math.abs(row.lane-perfect.lane)<=1)
     assert.ok(perfect.rows.length<=5)
     perfect.steer(row.lane)
     evade.steer(row.foe??(row.lane?0:-1))
     const now=row.at/rate+.0001
     perfect.advance(now)
     evade.advance(now)
     assert.equal(evade.score,0)
   }
   assert.ok(evade.bumps>=16)
   assert.equal(perfect.bumps,0)
   assert.equal(perfect.score,perfect.stars*10+perfect.notes*20)
   if(gear===1)assert.deepEqual([perfect.stars,perfect.notes],[24,18])
   if(gear>1)assert.ok(perfect.score>600)
   perfect.advance(59.999)
   assert.equal(perfect.done,false)
   perfect.advance(60)
   assert.equal(perfect.done,true)
   const result=perfect.score
   perfect.advance(61)
   assert.equal(perfect.score,result)
   assert.ok(Math.abs(perfect.distance-60*perfect.speed)<1e-6)
 }
 const test=new Round()
 test.advance(4)
 test.shift(1)
 test.advance(6)
 test.shift(1)
 test.shift(1)
 test.advance(7)
 assert.equal(test.distance,72)
 test.shift(-1)
 test.advance(8)
 assert.equal(test.distance,84)
 const continuous=new Round(undefined,()=>.32), skipped=new Round(undefined,()=>.32)
 for(let j=0;j<60;++j){
   for(const g of [continuous,skipped])g.shift(j%4<2?1:-1)
   for(let tick=1;tick<=60;tick++)continuous.advance(j+tick/60)
   skipped.advance(j+1)
 }
 assert.deepEqual([continuous.score,continuous.notes,continuous.bumps],[skipped.score,skipped.notes,skipped.bumps])
 console.log('128 courses x 3 gears, high scores, floor, shifting and dropped frames passed')
 if(process.argv.includes('--sim'))return
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync(edge)?edge:undefined),args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true,offline:true})
   const problems=[]
   page.setDefaultTimeout(30000)
   page.on('pageerror',e=>problems.push(String(e)))
   page.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,240))})
   page.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url().slice(0,100))})
   // Stub the clock and lane randomness only. The release has no test commands.
   await page.addInitScript(()=>{
     window.ms=0
     performance.now=()=>ms
     Math.random=()=>.32
     window.sounds=0
     const start=OscillatorNode.prototype.start
     OscillatorNode.prototype.start=function(...args){window.sounds++;return start.apply(this,args)}
   })
   const key=k=>page.keyboard.press(k)
   const tap=id=>page.tap('#'+id)
   const txt=id=>page.locator('#'+id).textContent()
   const phase=p=>page.waitForSelector('body[data-phase="'+p+'"]')
   const time=ms=>page.evaluate(async value=>{
     window.ms=value
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   },ms)
   const shot=async name=>{
     await page.waitForTimeout(850)
     await page.screenshot({path:dir+name+'.jpg',quality:94})
   }
   const size=async(width,height)=>{
     await page.setViewportSize({width,height})
     await page.waitForTimeout(180)
   }
   async function inside(...ids){
     const {width,height}=page.viewportSize()
     const rects=[]
     for(const id of ids){
       const b=await page.locator('#'+id).boundingBox()
       assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width+.1&&b.y+b.height<=height+.1,id+' '+JSON.stringify(b))
       for(const a of rects)assert.ok(a.x+a.width<=b.x||a.y+a.height<=b.y||b.x+b.width<=a.x||b.y+b.height<=a.y,'Overlapping controls '+id)
       rects.push(b)
     }
   }
   await page.goto(pathToFileURL('极光追星曲.html').href)
   await page.waitForSelector('#start:enabled')
   await shot('home')
   for(const [w,h] of [[320,568],[667,375],[768,1024],[1024,768],[844,390],[390,844]]){
     await size(w,h)
     await inside('sound','help','start','choose','legend')
     await tap('choose')
     await inside('leave','drivers','rides','drive','sound')
     await tap('leave')
     if(w===390) await shot('portrait')
     await tap('help');await phase('help')
     await inside('primary','rules')
     await tap('primary')
   }
   await tap('sound')
   await tap('start')
   await phase('play')
   await inside('left','right','sound','pause','hud','up','down','meter')
   await time(2000)
   assert.equal(await txt('points'),'10')
   assert.equal(await page.evaluate(()=>sounds),0)
   await tap('sound')
   await time(2220)
   // Hit the visible pink note by tapping its lane.
   await page.touchscreen.tap(122,438)
   await time(3000)
   assert.equal(await txt('points'),'30')
   assert.ok(await page.evaluate(()=>sounds>=5))
   await tap('right')
   await time(4500)
   assert.equal(await txt('points'),'40')
   await key('ArrowLeft')
   await time(5500)
   assert.equal(await txt('points'),'60')
   await key('ArrowRight')
   await time(7000)
   assert.equal(await txt('points'),'70')
   await tap('left')
   await time(8000)
   assert.equal(await txt('points'),'80')
   await key('Escape');await phase('pause')
   const info=await txt('pauseInfo')
   await time(11000)
   assert.equal(await txt('pauseInfo'),info)
   await tap('primary')
   assert.equal(await txt('time'),'52')
   await tap('right')
   await time(12000)
   assert.equal(await txt('points'),'100')
   await time(15100)
   await shot('mobile')
   await time(15500)
   const before=Number(await txt('points'))
   await key('ArrowLeft')
   await time(16000)
   assert.equal(Number(await txt('points')),before-10)
   await key('ArrowRight')
   await size(844,390)
   await time(17400)
   await inside('left','right','pause','sound','hud','up','down','meter')
   await shot('landscape')
   await size(1366,768)
   await time(26800)
   await shot('lake')
   await key('ArrowLeft')
   await time(50350)
   await shot('desktop')
   await time(62999)
   await phase('play')
   assert.equal(await txt('time'),'1')
   await time(63000)
   await phase('end')
   const score=Number(await txt('final'))
   const count=async id=>Number((await txt(id)).slice(1))
   assert.equal(score,(await count('stars')-await count('bumps'))*10+await count('notes')*20)
   assert.equal(await page.locator('#result .best').textContent(),String(score))
   await shot('result')
   await tap('primary');await phase('play')
   assert.equal(await txt('points'),'0')
   assert.equal(await txt('time'),'60')
   await time(65500)
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await phase('pause')
   await tap('again');await phase('play')
   assert.equal(await txt('time'),'60')
   await tap('pause');await tap('back')
   await phase('home')
   await page.reload()
   assert.equal(await page.locator('#home .best').textContent(),String(score))
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.reload()
   await size(320,568)
   await key('Enter');await phase('play')
   await time(2000)
   assert.equal(await page.locator('.glint').count(),0)
   await key('Space');await phase('pause')
   await key('Space');await phase('play')
   await time(60000);await phase('end')
   await inside('primary','back','result')
   assert.deepEqual(problems,[])
   console.log('Offline Edge, layouts, steering, sound, pause, penalty, timer, replay, high score and reduced motion passed',score)
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
