const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const sharp=require('sharp'),esbuild=require('esbuild')
const read=f=>fs.readFileSync(f,'utf8'),hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const json=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n')
async function build(){
 const urls={}
 async function crop(id,f,x,y,w,h,q=92){
   let img=sharp('assets/'+f+'.png')
   if(w)img=img.extract({left:x,top:y,width:w,height:h})
   urls[id]='data:image/webp;base64,'+(await img.webp({quality:q,alphaQuality:100}).toBuffer()).toString('base64')
 }
 await crop('wide0','canal')
 for(let i=0;i<2;i++)await crop('wide'+(i+1),'coast',0,i*724+2,1086,720)
 for(let i=0;i<3;i++)await crop('tall'+i,'mobile',512*i+2,0,508,1024)
 for(let i=0;i<6;i++)await crop('bun'+i,'rabbits',i%2?626:12,[63,450,838][Math.floor(i/2)],610,359,96)
 urls.cone='data:image/png;base64,'+(await sharp('assets/cone.svg',{density:128}).png().toBuffer()).toString('base64')
 const font='data:font/woff;base64,'+fs.readFileSync('assets/title.woff').toString('base64')
 const packed=esbuild.buildSync({absWorkingDir:process.cwd(),entryPoints:['src/app.js'],bundle:true,write:false,format:'iife',target:'es2020',minify:true,charset:'utf8'}).outputFiles[0].text
 const js='const MEDIA='+JSON.stringify(urls)+';\n'+read('node_modules/phaser/dist/phaser.min.js').replace(/\/\/# sourceMappingURL=[^\n]+/g,'')+';\n'+packed
 const html=read('src/index.html').replace('/*STYLES*/',()=>read('src/style.css').replace('FONT_FILE',font)).replace('/*JS*/',()=>js.replace(/<\/script/gi,'<\\/script')).replace(/<\/body><\/html>\s*$/,()=>'<!--\n'+read('references/Phaser-LICENSE.txt')+'\n'+read('references/OFL.txt')+'\n-->\n</body></html>\n')
 new (require('node:vm').Script)(html.split('<script>')[1].split('</script>')[0])
 const meta=JSON.parse(read('game.json'))
 fs.writeFileSync(meta.files.web_entry,html)
 meta.assets=fs.readdirSync('assets').sort().map(n=>'assets/'+n)
 meta.web.entry_sha256=hash(Buffer.from(html))
 json('game.json',meta)
 json('references/manifest.json',{assets:meta.assets.map(file=>({file,sha256:hash(fs.readFileSync(file))})),rules_sha256:hash(fs.readFileSync(meta.files.rules)),keys:Object.keys(urls)})
 console.log('Built',meta.files.web_entry,Buffer.byteLength(html),'bytes')
}
build().catch(e=>{console.error(e);process.exitCode=1})
