// Run with Node and sharp installed. The browser only needs the generated HTML.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {pathToFileURL}=require('node:url');
const game=path.resolve(__dirname,'..'),source=path.join(game,'src','studio');
const read=name=>fs.readFileSync(path.join(source,name),'utf8');
(async()=>{
 const {rects,categories,items,sets}=await import(pathToFileURL(path.join(source,'catalog.mjs')));
 const cache=path.join(game,'tmp','offline-cache.json');
 const fast=process.argv.includes('--fast')&&fs.existsSync(cache);
 const payload=fast?JSON.parse(fs.readFileSync(cache,'utf8')):{};
 for(const name of Object.keys(rects)){
  if(fast&&payload[name])continue;
  const data=fs.readFileSync(path.join(game,'assets',name));
  const keep=name.endsWith('.jpg');
  const buf=keep?data:await sharp(data).webp({quality:name==='bg.png'?94:93,alphaQuality:98,effort:4}).toBuffer();
  payload[name]='data:image/'+(keep?'jpeg':'webp')+';base64,'+buf.toString('base64');
 }
 fs.mkdirSync(path.dirname(cache),{recursive:true});
 if(!fast)fs.writeFileSync(cache,JSON.stringify(payload));
 const text=read('index.html').replace('/*styles*/',()=>read('style.css')).replace('/*data*/',()=>JSON.stringify(payload))
 .replace('/*code*/',()=>['catalog.mjs','render.js','game.js'].map(read).join('\n').replace(/^export /gm,''));
 fs.writeFileSync(path.join(game,'艾莎的冰雪衣橱.html'),text);
 const hash=buf=>require('node:crypto').createHash('sha256').update(buf).digest('hex');
 const layout={
  version:'2.0.0',canvas:{width:1200,height:1600},figure:{width:460,height:600,scale:3,waist:199},
  categories,item_count:items.length,preset_count:sets.length,
  assets:Object.keys(rects).map(name=>({file:'assets/'+name,sha256:hash(fs.readFileSync(path.join(game,'assets',name)))})),
  items
 };
 if(!fast)fs.writeFileSync(path.join(game,'references','studio-layout.json'),JSON.stringify(layout,null,2)+'\n');
 console.log('Offline bundle',Buffer.byteLength(text),'bytes');
})();
