// Every driver on every ride through the same controls as the offline player.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright'),sharp=require('sharp')
process.chdir(path.resolve(__dirname,'..'))
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const dir='tmp/qa/'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
  const {Round,rules}=await import('../src/round.js')
  const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync(edge)?edge:undefined),args:['--enable-unsafe-swiftshader']})
  try{
    const page=await browser.newPage({viewport:{width:960,height:600},hasTouch:true,offline:true})
    const problems=[]
    page.on('pageerror',e=>problems.push(String(e)))
    page.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,250))})
    page.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url())})
    await page.addInitScript(()=>{
      window.ms=0
      performance.now=()=>ms
      Math.random=()=>.32
    })
    await page.goto(pathToFileURL('极光追星曲.html').href)
    const tap=id=>page.tap('#'+id),key=k=>page.keyboard.press(k)
    const txt=id=>page.locator('#'+id).textContent()
    const time=value=>page.evaluate(async value=>{
      window.ms=value
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    },value)
    const shot=async name=>page.screenshot({path:dir+name+'.jpg',quality:94})
    const match=async(driver,ride)=>{
      for(const [group,index] of [['drivers',driver],['rides',ride]]){
        assert.equal(await page.locator('#'+group+' button').count(),4)
        assert.equal(await page.locator('#'+group+' [aria-pressed=true]').textContent(),rules[group][index])
      }
    }
    const select=async(driver,ride)=>{
      await tap('drivers button:nth-child('+(driver+1)+')')
      await tap('rides button:nth-child('+(ride+1)+')')
      await match(driver,ride)
    }
    await tap('choose')
    const sheet=[],frames=[]
    const collect=async (out,clip,i,j)=>{
      const input=await sharp(await page.screenshot({clip})).resize(288,254,{fit:'contain',background:'#11204a'}).png().toBuffer()
      out.push({input,left:j*288,top:i*254})
    }
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      await select(i,j)
      await collect(sheet,{x:0,y:86,width:485,height:460},i,j)
      await tap('drive')
      assert.equal(await txt('time'),'60')
      assert.equal(await txt('gear'),'1')
      await time(1000+(i*4+j)*1000)
      await collect(frames,{x:310,y:162,width:340,height:428},i,j)
      await tap('pause')
      await tap('back')
      await tap('choose')
    }
    for(const [name,items] of [['lineup',sheet],['road',frames]]){
      await sharp({create:{width:1152,height:1016,channels:3,background:'#11204a'}}).composite(items).jpeg({quality:92}).toFile(dir+name+'.jpg')
    }
    console.log('16 combinations selected and driven')
    await page.reload()
    await tap('choose')
    await match(3,3)
    await page.setViewportSize({width:1366,height:768})
    await select(1,1)
    await shot('garage')
    await page.setViewportSize({width:390,height:844})
    await select(2,2)
    await shot('garage-phone')
    await tap('drive')
    await time(2100)
    const score=await txt('points')
    assert.equal(score,'10')
    await key('ArrowDown');assert.equal(await txt('gear'),'1')
    await tap('up');assert.equal(await txt('gear'),'2')
    await key('ArrowUp');assert.equal(await txt('gear'),'3')
    await key('ArrowUp');assert.equal(await txt('gear'),'3')
    await tap('pause')
    await tap('swap')
    await select(3,3)
    await time(20000)
    await tap('drive')
    assert.equal(await txt('points'),score)
    assert.equal(await txt('gear'),'3')
    assert.equal(await txt('time'),'58')
    await tap('down');assert.equal(await txt('gear'),'2')
    await key('ArrowDown');assert.equal(await txt('gear'),'1')
    await tap('pause');await tap('again')
    assert.equal(await txt('points'),'0')
    await key('ArrowUp');await key('ArrowUp')
    const model=new Round(undefined,()=>.32)
    model.shift(1);model.shift(1)
    // The deterministic lane stream is known to the test. Drive via normal
    // keyboard events only. Do not set score or consult in-game state.
    while(model.rows[0].at/2<54){
      const row=model.rows[0],diff=row.lane-model.lane
      if(diff)await key(diff<0?'ArrowLeft':'ArrowRight')
      model.steer(row.lane)
      model.advance(row.at/2+.001)
      await time(20000+model.time*1000)
      assert.equal(await txt('points'),String(model.score))
    }
    const lead=model.score
    assert.ok(lead>=1000)
    await page.setViewportSize({width:320,height:568})
    const bars=await page.evaluate(()=>['hud','tools'].map(id=>document.getElementById(id).getBoundingClientRect().toJSON()))
    assert.ok(bars[0].right<bars[1].left)
    await page.setViewportSize({width:1366,height:768})
    await time(73900)
    await page.waitForTimeout(850)
    await shot('speed')
    await time(79999)
    assert.equal(await txt('time'),'1')
    await time(80000)
    await page.waitForSelector('body[data-phase=end]')
    model.advance(60)
    const result=Number(await txt('final'))
    assert.equal(result,model.score)
    assert.ok(result>600)
    await shot('high')
    await page.reload()
    assert.equal(await page.locator('#home .best').textContent(),String(result))
    await tap('choose')
    await match(3,3)
    assert.deepEqual(problems,[])
    console.log('Shift limits, mid-game swap and persistence passed. Verified final score',result)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
