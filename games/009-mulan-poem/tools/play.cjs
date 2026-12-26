const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const game=require('../game.json'),chapters=require('../editable/八幕.json')
const href=pathToFileURL(game.files.web_entry).href
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const errors=[]
async function run(browser,touch){
 const width=touch?390:1200,height=touch?844:760
 const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?1.5:1,offline:true,reducedMotion:touch?'reduce':'no-preference'})
 page.setDefaultTimeout(16000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('unexpected external request')})
 await page.addInitScript(()=>{
  const orig=AudioContext.prototype.decodeAudioData,start=AudioBufferSourceNode.prototype.start
  window.audit={decoded:0,plays:0}
  AudioContext.prototype.decodeAudioData=function(...a){return orig.apply(this,a).then(v=>{if(v.duration>.25)window.audit.decoded++;return v})}
  AudioBufferSourceNode.prototype.start=function(...a){window.audit.plays++;return start.apply(this,a)}
 })
 const loc=id=>page.locator('[data-act="'+id+'"]').first()
 const hit=async b=>touch?b.tap():b.click()
 const act=async id=>hit(await page.locator('dialog[open]').count()?page.locator('dialog [data-act="'+id+'"]').first():loc(id))
 const shot=async id=>{await page.waitForTimeout(170);await page.screenshot({path:'tmp/qa-'+width+'-'+id+'.jpg',type:'jpeg',quality:93,scale:'css'})}
 const center=async b=>{const {x,y,width,height}=await b.boundingBox();return [x+width/2,y+height/2]}
 const wait=async i=>page.waitForSelector('#stage[data-page="game"][data-step="'+i+'"]')
 const drag=async (from,target)=>{
  const [x,y]=await center(loc(from)),[a,b]=await center(page.locator(target))
  if(touch){
   const c=await page.context().newCDPSession(page)
   for(let i=0;i<=6;i++)await c.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===6?'touchEnd':'touchMove',touchPoints:i===6?[]:[{x:x+(a-x)*i/5,y:y+(b-y)*i/5}]})
   await c.detach()
  }else{
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(a,b,{steps:7});await page.mouse.up()
  }
 }
 await page.goto(href)
 await loc('start').waitFor()
 await shot('cover')
 await act('poem')
 await page.waitForFunction(()=>window.audit.decoded===82)
 await page.waitForSelector('dialog .reading')
 assert.equal(await page.locator('dialog .verse').count(),33)
 await act('listen');await shot('poem')
 await act('listen')
 await hit(page.locator('dialog [data-verse="line31"]'));await page.waitForSelector('dialog .reading[data-verse="line31"]')
 await act('atlas')
 assert.equal(await page.locator('dialog .atlas button').count(),8)
 await shot('map')
 await act('close')
 await act('start')
 const actions=[
 ['weave','weave','weave'],['bundle0','bundle2','bundle1'],['choose'+Number(touch)],['shop2','help','shop1','shop2','shop3'],
 [],['wave1','wave0','wave1','wave2'],['light1','light1','light0','light2'],['drum','drum','drum','drum'],
 ['seal0','seal2','seal1'],['hat','horse'],['knock1','knock0'],['serve0','serve1','serve2'],
 ['robe0','robe1','robe2','confirm'],['petal2','petal0','petal1','confirm'],['find0'],['hug1','hug0']]
 for(let i=0;i<16;i++){
  await wait(i)
  assert.equal(await page.locator('#stage').getAttribute('data-id'),chapters[i>>1].tasks[i%2].id)
  if(i===3){
   assert.equal(await page.locator('.mount img').first().evaluate(el=>el.naturalWidth),608)
   await act('line')
  }
  if(i===4){
   assert.equal(await page.locator('.runner img').evaluate(el=>el.naturalWidth),451)
   if(!touch){
    const [x,y]=await center(page.locator('.gallop'))
    await page.mouse.move(x,y);await page.mouse.down();await page.waitForTimeout(630);await page.mouse.up()
    const progress=await page.locator('.trail div').evaluate(el=>el.style.width)
    await page.waitForTimeout(280)
    assert.equal(progress,await page.locator('.trail div').evaluate(el=>el.style.width))
    assert(parseFloat(progress)>0&&parseFloat(progress)<100)
    await page.mouse.down();await page.waitForTimeout(5100);await page.mouse.up()
   }else{
    await page.setViewportSize({width:844,height:390});await shot('landscape')
    await page.setViewportSize({width,height})
    for(let j=0;j<6;j++)await hit(page.locator('.gallop'))
   }
  }
  if(i===6){
   await page.click('#sound');await page.click('#sound')
   await page.reload();await loc('start').waitFor();await act('start');await wait(6)
  }
  if(i===14){
   await page.waitForSelector('#stage[data-ready=true]')
   await act('find1')
   await page.waitForSelector('#stage[data-ready=true]')
  }
  if(i!==4)await shot(i)
  for(const a of actions[i]){
   if(a==='shop1')await drag(a,'.mount')
   else if(a==='serve0')await drag('tray','[data-act=serve0]')
   else if(a==='hug1')await drag(a,'.look')
   else await act(a)
   if(a.startsWith('robe')||a.startsWith('petal'))await shot(a)
  }
  if(i%2){
   await loc('next').waitFor()
   assert.equal(await page.locator('.verse').count(),chapters[i>>1].lines.length)
   await page.waitForSelector('.verse.reading')
   await shot('read'+i)
   await act('next')
  }
  if(i%4===3)console.log(width,'through scene',(i+1)/2)
 }
 await page.waitForSelector('#stage[data-page=final]')
 await shot('end');await act('atlas')
 assert.equal(await page.locator('.atlas b').count(),8)
 await act('chapter6');await wait(12)
 await hit(page.locator('#book'));await act('home')
 await loc('start').focus();await page.keyboard.press('Enter');await wait(12)
 const result=await page.evaluate(()=>window.audit)
 assert(result.plays>4);console.log('Passed',width,result)
 await page.close()
}
;(async()=>{
 fs.mkdirSync('tmp',{recursive:true})
 const browser=await chromium.launch(fs.existsSync(edge)?{executablePath:edge}:{})
 try{
  for(const mobile of process.argv.includes('--phone')?[true]:process.argv.includes('--desktop')?[false]:[false,true])await run(browser,mobile)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(errors,e.stack.slice(0,850));process.exitCode=1})
