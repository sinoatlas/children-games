// Play an unmodified offline round with the browser's real clock.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
process.chdir(path.resolve(__dirname,'..'))
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync(edge)?edge:undefined),args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1024,height:600},offline:true})
  const problems=[]
  page.on('pageerror',e=>problems.push(String(e)))
  page.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url())})
  await page.goto(pathToFileURL('极光追星曲.html').href)
  await page.evaluate(()=>{
    const report=window.timings={}
    new MutationObserver(()=>{
      report[document.body.dataset.phase]=performance.now()
    }).observe(document.body,{attributeFilter:['data-phase']})
  })
  await page.click('#start')
  await page.waitForTimeout(2700)
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(1550)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowUp')
  await page.waitForSelector('body[data-phase=end]',{timeout:80000})
  const r=await page.evaluate(()=>{
    const number=id=>Number(document.getElementById(id).textContent.replace('×',''))
    return {elapsed:timings.end-timings.play,score:number('final'),stars:number('stars'),notes:number('notes'),bumps:number('bumps')}
  })
  console.log('Real time, ms and counts',r)
  assert.ok(r.elapsed>59000&&r.elapsed<61500)
  assert.ok(r.score>0)
  assert.deepEqual(problems,[])
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
