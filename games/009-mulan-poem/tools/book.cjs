const fs=require('node:fs'),sharp=require('sharp'),esbuild=require('esbuild'),{createHash}=require('node:crypto')
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n')
const put=(p,o)=>fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const entry=JSON.parse(read('game.json')),rules=JSON.parse(read(entry.files.rules)),cues=JSON.parse(read(entry.files.voice))
const url=(mime,buf)=>'data:'+mime+';base64,'+buf.toString('base64')
async function build(){
 const media={},chapters=JSON.parse(read(entry.files.chapters)),reading=JSON.parse(read(entry.files.reading))
 const add=async(id,img,q=88)=>media[id]=url('image/webp',await img.webp({quality:q,alphaQuality:94,effort:4}).toBuffer())
 for(const id of ['garden','market','house','ridge','girl','warrior','hare'])await add(id,sharp('assets/'+id+'.png'),id==='market'?92:89)
 const silk=url('image/svg+xml',fs.readFileSync('assets/brocade.svg'))
 const regions={chestnut:[4,8,608,576],white:[632,8,608,576],jade:[10,663,601,555],coral:[645,663,601,555]}
 for(const [id,[left,top,width,height]] of Object.entries(regions))await add(id,sharp('assets/market-sprites.png').extract({left,top,width,height}))
 for(const id of rules.assets.slice(1))await add(id,sharp('assets/'+id+'.svg'),96)
 const small=(id,content)=>add(id,sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 100 100">'+content+'</svg>')))
 await small('shadow','<defs><radialGradient id="s"><stop stop-color="#6c2f14" stop-opacity=".46"/><stop offset="1" stop-color="#512208" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="49" fill="url(#s)"/>')
 await small('petal','<path d="M8 50Q52 -24 96 24L87 44Q103 49 89 74Q56 105 8 50" fill="#ff99a5"/><path d="M8 50Q45 20 92 29Q33 24 8 50" fill="white"/>')
 await small('spark','<path d="M50 5Q53 46 95 50Q53 53 50 95Q46 54 5 50Q45 46 50 5" stroke="#ffbd37" stroke-width="4" fill="#fffce0"/>')
 for(const id of ['lamp','pin','room','festival','meadow','bamboo','rose','jadeDress'])await add(id,sharp('assets/'+id+'.png'))
 const atlases={
  journey:{river:[1,1,766,510],snow:[769,1,766,510],court:[1,513,766,510],yard:[769,513,766,510]},
  family:{father:[100,0,350,505],mother:[550,0,440,505],sister:[1090,0,345,505],brother:[85,515,340,509],king:[558,513,424,511],friend:[1082,511,406,513]},
  props:{loom:[0,0,416,413],shuttle:[422,113,406,193],orders:[831,101,423,300],boat:[0,502,422,240],drum:[428,426,387,391],hat:[821,488,433,228],meal:[0,818,408,418],door:[408,826,435,421],mirror:[860,830,394,420]},
  gallop:{},leap:{}
 }
 for(let r=0;r<2;r++)for(let j=0;j<3;j++){
  atlases.gallop['ride'+r+j]=[[0,465,980][j],r*512+20,[451,500,556][j],450]
  atlases.leap['bunny'+r+j]=[j*512,r*512+5,510,499]
 }
 for(const [name,atlas] of Object.entries(atlases))for(const [id,[left,top,width,height]] of Object.entries(atlas)){
  const texture=sharp('assets/'+name+'.png').extract({left,top,width,height})
  if(name==='family'||name==='props'){
   const cut=await texture.png().toBuffer()
   await add(id,sharp(cut).trim({threshold:15}),90)
  }else await add(id,texture,90)
 }
 const art=Object.keys(media)
 for(const id in reading)media[id]=url('audio/mpeg',fs.readFileSync('assets/reading/'+id+'.mp3'))
 Object.assign(cues,reading)
 for(const id in cues)if(!media[id])media[id]=url('audio/mpeg',fs.readFileSync('assets/voice/'+id+'.mp3'))
 const font=url('font/woff',fs.readFileSync('assets/poem.woff'))
 const code=esbuild.buildSync({entryPoints:['src/journey.js'],write:false,bundle:true,target:'es2020',minify:true,charset:'utf8'}).outputFiles[0].text
 const data='const MEDIA='+JSON.stringify(media)+';\nconst CHAPTERS='+JSON.stringify(chapters)+',ART='+JSON.stringify(art)+',RULES='+JSON.stringify(rules)+',CUES='+JSON.stringify(cues)+';\n'
 const escape=s=>s.replace(/<\/script/gi,'<\\/script')
 const html=read('src/full.html')
  .replace('/*STYLE*/',()=>read('src/full.css').replace('FONT_FILE',font).replace('SILK_FILE',silk))
  .replace('/*DATA*/',()=>data)
  .replace('/*PHASER*/',()=>escape(read('node_modules/phaser/dist/phaser.min.js').replace(/\/\/# sourceMappingURL=.*$/gm,'')))
  .replace('/*APP*/',()=>escape(code))
  .replace(/<\/body>(?=<\/html>\s*$)/,()=>'<!--\n'+read(entry.files.license)+'\n'+read(entry.files.font_license)+'\n-->\n</body>')
 fs.writeFileSync(entry.files.web_entry,html)
 entry.assets=fs.readdirSync('assets',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/')).sort()
 entry.web.entry_sha256=sha(html)
 const manifest={keys:Object.keys(media),regions,atlases,assets:entry.assets.map(file=>({file,sha256:sha(fs.readFileSync(file))})),sources:{}}
 for(const file of [...fs.readdirSync('src').map(n=>'src/'+n),entry.files.rules,entry.files.voice,entry.files.chapters,entry.files.reading,'tools/book.cjs'])manifest.sources[file]=sha(read(file))
 put(entry.files.manifest,manifest);put('game.json',entry)
 console.log(entry.files.web_entry,Buffer.byteLength(html),'bytes',art.length,'images',Object.keys(cues).length,'voices')
}
build().catch(e=>{console.error(e);process.exitCode=1})
