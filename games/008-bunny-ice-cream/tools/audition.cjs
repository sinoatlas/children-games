const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
process.chdir(path.resolve(__dirname,'..'))
async function audition(){
 const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
 const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||(fs.existsSync(edge)?edge:undefined)})
 try{
  const p=await b.newPage({offline:true})
  const code=require('esbuild').buildSync({absWorkingDir:process.cwd(),entryPoints:['src/music.js'],bundle:true,globalName:'box',format:'iife',write:false}).outputFiles[0].text
  await p.addScriptTag({content:code})
  const rate=24000
  const raw=await p.evaluate(async rate=>{
   const ac=new OfflineAudioContext(1,Math.ceil(rate*13.2),rate)
   for(let i=0;i<12;i++)box.bar(ac,ac.destination,i,.04+i*box.beat*4)
   box.cadence(ac,ac.destination,.04+12*box.beat*4+.26)
   const data=(await ac.startRendering()).getChannelData(0)
   const out=new Int16Array(data.length)
   let peak=0,parts=''
   for(let i=0;i<data.length;i++){
    peak=Math.max(peak,Math.abs(data[i]));out[i]=Math.round(data[i]*32767)
   }
   const bytes=new Uint8Array(out.buffer)
   for(let i=0;i<bytes.length;i+=8192)parts+=String.fromCharCode(...bytes.subarray(i,i+8192))
   return {peak,data:btoa(parts),beat:box.beat}
  },rate)
  assert(raw.peak>.09&&raw.peak<.9)
  const data=Buffer.from(raw.data,'base64')
  const tones=[523,523,784,784,880,880,784]
  for(const [j,expected] of tones.entries()){
   const start=Math.round(rate*(.055+j*raw.beat))
   let bestHz,bestEnergy=-1
   for(const hz of [523,587,659,698,784,880]){
    let x=0,y=0
    for(let i=0;i<2500;i++){
     const v=data.readInt16LE(2*(i+start)),a=2*Math.PI*hz*i/rate
     x+=Math.cos(a)*v;y+=Math.sin(a)*v
    }
    if(x*x+y*y>bestEnergy){bestEnergy=x*x+y*y;bestHz=hz}
   }
   assert.equal(bestHz,expected)
  }
  const head=Buffer.alloc(44)
  head.write('RIFF');head.writeUInt32LE(data.length+36,4);head.write('WAVEfmt ',8)
  head.writeUInt32LE(16,16);head.writeUInt16LE(1,20);head.writeUInt16LE(1,22)
  head.writeUInt32LE(rate,24);head.writeUInt32LE(rate*2,28)
  head.writeUInt16LE(2,32);head.writeUInt16LE(16,34);head.write('data',36);head.writeUInt32LE(data.length,40)
  fs.mkdirSync('tmp/qa',{recursive:true})
  fs.writeFileSync('tmp/qa/小星星试听.wav',Buffer.concat([head,data]))
  console.log('Offline Web Audio render OK, 12 bars and cadence. First phrase 1155665. Peak:',raw.peak)
 }finally{await b.close()}
}
audition().catch(e=>{console.error(String(e.stack).slice(0,650));process.exitCode=1})
