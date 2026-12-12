// Node + sharp. Rebuild the standalone game with exactly the original atlas dimensions.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url'),game=path.resolve(__dirname,'..'),root=path.join(game,'src');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
(async()=>{
 const {rects,categories,items,sets,figure}=await import(pathToFileURL(path.join(root,'catalog.mjs')));
 const temp=path.join(game,'tmp');fs.mkdirSync(temp,{recursive:true});
 const payload={},assets=[];
 for(const name of Object.keys(rects)){
  const bytes=fs.readFileSync(path.join(game,'assets',name)),sha256=hash(bytes);
  const file=path.join(temp,sha256+'.webp');
  if(!fs.existsSync(file)||!process.argv.includes('--fast')){
   await sharp(bytes).webp({quality:name==='faces.png'?96:90,alphaQuality:98,effort:4}).toFile(file)
  }
  const {width,height}=await sharp(bytes).metadata();
  for(const [l,t,r,b] of rects[name])if(l<0||t<0||r>width||b>height||l>=r||t>=b)throw Error(name+' atlas out of bounds');
  assets.push({file:'assets/'+name,width,height,sha256});
  payload[name]='data:image/webp;base64,'+fs.readFileSync(file).toString('base64');
 }
 const text=read('index.html').replace('/*styles*/',()=>read('style.css')).replace('/*data*/',()=>JSON.stringify(payload))
 .replace('/*code*/',()=>['catalog.mjs','render.js','game.js'].map(read).join('\n').replace(/^export /gm,''));
 fs.writeFileSync(path.join(game,'花木兰的锦绣衣橱.html'),text);
 const {version}=JSON.parse(fs.readFileSync(path.join(game,'game.json'),'utf8'));
 for(const [key,values] of Object.entries(figure.chinY)){
  if(values.length!==categories.find(category=>category.id===key).count)throw Error('Missing chin positions for '+key);
 }
 const layout={version,canvas:{width:1200,height:1600},figure,categories,item_count:items.length,preset_count:sets.length,assets,items};
 fs.writeFileSync(path.join(game,'references','layout.json'),JSON.stringify(layout,null,2)+'\n');
 console.log(items.length,'items',Buffer.byteLength(text),'bytes',hash(text));
})().catch(e=>{console.error(e);process.exitCode=1})
