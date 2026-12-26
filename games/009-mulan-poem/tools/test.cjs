const {chromium}=require('playwright'),{pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
const meta=require('../game.json')
const entry=pathToFileURL(meta.files.legacy||meta.files.web_entry).href
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const errors=[]
async function test(browser,mobile){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1200,height:760},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:mobile?'reduce':'no-preference',offline:true})
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request')})
 await p.addInitScript(()=>{
  const decode=AudioContext.prototype.decodeAudioData
  const start=AudioBufferSourceNode.prototype.start
  window.audioAudit={decoded:0,plays:0}
  AudioContext.prototype.decodeAudioData=function(...args){return decode.apply(this,args).then(b=>{if(b.length>12000)window.audioAudit.decoded++;return b})}
  AudioBufferSourceNode.prototype.start=function(...args){window.audioAudit.plays++;return start.apply(this,args)}
 })
 await p.goto(entry)
 const act=s=>mobile?p.tap(s):p.click(s)
 const wait=(phase,step)=>p.waitForSelector('#stage[data-phase="'+phase+'"]'+(step==null?'':'[data-step="'+step+'"]'))
 const at=async s=>{const b=await p.locator(s).boundingBox();return [b.x+b.width/2,b.y+b.height/2]}
 const shot=async id=>{await p.waitForTimeout(310);await p.screenshot({path:'tmp/'+id+'.jpg',quality:93,scale:'css'})}
 await wait('home');await shot(mobile?'phone':'desktop')
 await act('#begin');await wait('story')
 await p.waitForFunction(()=>window.audioAudit.decoded===23)
 await act('#play');await wait('market',0)
 await act('[data-i="2"]');assert.equal(await p.locator('.notice').textContent(),'南市，卖辔头。')
 await act('#hear')
 if(mobile)await act('#rabbit')
 await p.waitForSelector('[data-i="0"].lit')
 assert.match(await p.locator('.notice').innerText(),/东市/)
 await act('#book');await act('dialog [data-v="1"]');await p.waitForSelector('dialog .now');await act('#close')
 assert.equal(await p.locator('dialog').count(),1)
 for(let mode=0;mode<3;mode++){
  if(mode)await act('#next')
  await wait('market',0)
  const readout=()=>p.locator('#hear').textContent()
  assert.equal(await readout(),['东市买骏马','东市买……','仔细听一听'][mode])
  if(mode===2){
   await act('#sound');assert.equal(await readout(),'东市买骏马')
   await act('#sound');assert.equal(await readout(),'仔细听一听')
  }
  await act('[data-i="0"]');await wait('pick')
  const horse=(mode+Number(mobile))%2
  await act('[data-h="'+horse+'"]')
  await wait('market',1)
  if(!mode){
   await p.waitForTimeout(1500)
   if(mobile){await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300);await shot('horizontal');await p.setViewportSize({width:390,height:844});await p.waitForTimeout(380)}
   else{await act('#pet');await p.waitForTimeout(900)}
   const [sx,sy]=await at('[data-i="1"]')
   if(!mobile){
    await p.mouse.move(sx,sy);await p.mouse.down();await p.mouse.move(10,135,{steps:5});await p.mouse.up()
    await p.waitForTimeout(400);await wait('market',1)
   }
   const [ex,ey]=await at('#pet')
   if(mobile){
    const c=await p.context().newCDPSession(p)
    for(let i=0;i<=6;i++)await c.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===6?'touchEnd':'touchMove',touchPoints:i===6?[]:[{x:sx+(ex-sx)*i/5,y:sy+(ey-sy)*i/5}]})
   }else{
    await p.mouse.move(sx,sy);await p.mouse.down();await p.mouse.move(ex,ey,{steps:9});await p.mouse.up()
   }
  }else {await act('#rabbit');await p.waitForSelector('[data-i="1"].lit');await act('[data-i="1"]')}
  await wait('market',2)
  if(!mode)await shot(mobile?'mobile':'field')
  if(mode===2){await act('#rabbit');await p.waitForSelector('[data-i="2"].lit')}
  await act('[data-i="2"]');await wait('market',3)
  if(mode===2){await act('#rabbit');await p.waitForSelector('[data-i="3"].lit')}
  await act('[data-i="3"]');await wait('ready',4)
  if(!mode){await p.waitForTimeout(900);await shot(mobile?'kit-phone':'kit')}
  await act(mode?'#go':'#depart')
  await wait('end')
  assert.equal(await p.locator('#stage').getAttribute('data-horse'),String(horse))
  assert.equal(await p.locator('.verse').count(),4)
  await act('#all');await p.waitForSelector('.verse.now')
  if(!mode)await shot(mobile?'ridge-phone':'ridge')
  await act('.verse[data-v="2"]');await p.waitForSelector('.verse.now[data-v="2"]')
 }
 await act('#book');await act('[data-m="1"]');await wait('market',0)
 await act('#book');await act('#replay');await wait('home')
 await p.focus('#begin');await p.keyboard.press('Enter');await wait('story')
 const audio=await p.evaluate(()=>window.audioAudit);assert(audio.plays>=15)
 console.log(mobile?'touch':'mouse','all three modes and both horses passed',audio)
 await p.close()
}
;(async()=>{
 fs.mkdirSync('tmp',{recursive:true})
 const browser=await chromium.launch(fs.existsSync(edge)?{executablePath:edge}:{})
 try{
  await test(browser,false);for(let i=0;i<(Number(process.env.TOUCH_RUNS)||1);i++)await test(browser,true);assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(errors,e.stack.slice(0,1000));process.exitCode=1})
