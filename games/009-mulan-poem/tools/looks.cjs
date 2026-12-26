// Optional export from the sibling Mulan wardrobe. The game ships the rendered frames.
const fs=require('node:fs'),{chromium}=require('playwright'),sharp=require('sharp');
const prev='../005-mulan-wardrobe/', read=p=>fs.readFileSync(prev+p,'utf8');
(async()=>{
 const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch(fs.existsSync(edge)?{executablePath:edge}:{});
 try{
 const page=await browser.newPage();
 const sources=['pieces','lower','adorn','faces','robes','rides','charms','pals','scenery','places','courtyard'];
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
  const frames={rose:figureShot({...initial,dress:1,hair:4}),jadeDress:figureShot({...sets[11].outfit,necklace:-1,silk:-1}),festival:sprite('background',1),bamboo:sprite('background',2),meadow:sprite('background',5),room:sprite('background',7),lamp:sprite('lantern',0),pin:sprite('headwear',1)};
  return Object.fromEntries(Object.entries(frames).map(([k,v])=>[k,v.toDataURL().split(',')[1]]));
 });
 for(const [id,data] of Object.entries(result)){
  let layer=sharp(Buffer.from(data,'base64'));
  if(['rose','jadeDress','lamp','pin'].includes(id))layer=layer.trim({threshold:12});
  await layer.png().toFile('assets/'+id+'.png');
 }
 const prompts=JSON.parse(read('references/prompts.json'));
 fs.writeFileSync('references/全篇衣橱提示词.json',JSON.stringify(Object.fromEntries(sources.map(n=>['assets/'+n+'.png',prompts['assets/'+n+'.png']])),null,2)+'\n')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
