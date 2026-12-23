// Optional export from the sibling Mulan wardrobe. The game ships the rendered frames.
const fs=require('node:fs'),{chromium}=require('playwright'),sharp=require('sharp');
const prev='../005-mulan-wardrobe/', read=p=>fs.readFileSync(prev+p,'utf8');
(async()=>{
 const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch(fs.existsSync(edge)?{executablePath:edge}:{});
 try{
 const page=await browser.newPage();
 const sources=['faces','robes','rides','charms','pals','scenery','places','courtyard'];
 const payload=Object.fromEntries(sources.map(n=>[n+'.png','data:image/png;base64,'+fs.readFileSync(prev+'assets/'+n+'.png').toString('base64')]));
 await page.evaluate(p=>window.payload=p,payload);
 await page.addScriptTag({content:read('src/catalog.mjs').replaceAll('export const','const')+'\n'+read('src/render.js')});
 const result=await page.evaluate(async()=>{
  await prepare();
  function figureShot(look){
   const c=canvasOf(920,1200),ctx=c.getContext('2d');
   ctx.scale(2,2);ctx.imageSmoothingQuality='high';
   doll(ctx,{...look,headwear:-1,pet:-1,bird:-1,ear:-1});return c
  }
  const frames={girl:figureShot(initial),warrior:figureShot(sets[2].outfit),
    hare:sprite('pet',0),garden:sprite('background',0),ridge:sprite('background',3),house:sprite('background',8)};
  return Object.fromEntries(Object.entries(frames).map(([k,v])=>[k,v.toDataURL().split(',')[1]]));
 });
 for(const [id,data] of Object.entries(result)){
  let layer=sharp(Buffer.from(data,'base64'));
  if(['girl','warrior','hare'].includes(id))layer=layer.trim({threshold:12});
  await layer.png().toFile('assets/'+id+'.png');
 }
 const prompts=JSON.parse(read('references/prompts.json'));
 fs.writeFileSync('references/衣橱原图提示词.json',JSON.stringify(Object.fromEntries(sources.filter(n=>n!=='charms').map(n=>['assets/'+n+'.png',prompts['assets/'+n+'.png']])),null,2)+'\n')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
