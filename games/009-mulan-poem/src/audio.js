// A single voice channel. The current action owns all future cues in the queue.
let ctx,active,serial=0,enabled=true,playing='',playingSince=0
const buffer={}, tracks={}
export function warm(){
 if(!ctx){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  ctx=new Context()
  for(const id of Object.keys(CUES)){
   const bytes=Uint8Array.from(atob(MEDIA[id].split(',')[1]),c=>c.charCodeAt(0))
   tracks[id]=ctx.decodeAudioData(bytes.buffer).then(b=>buffer[id]=b).catch(()=>null)
  }
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
export const current=()=>playing
export const soundOn=()=>enabled
export function hush(){
 ++serial
 if(active){active.onended=null;active.stop();active=null}
 playing=''
}
export function toggle(){enabled=!enabled;if(!enabled)hush();return enabled}
export function speak(ids,change=()=>{},done=()=>{}){
 hush()
 const owner=serial
 const next=async i=>{
  if(owner!==serial)return
  if(i>=ids.length){playing='';done();return}
  const id=ids[i]
  if(!id){next(i+1);return}
  const voice=enabled?await tracks[id]:null
  if(owner!==serial)return
  playing=id;playingSince=Date.now();change(id)
  const after=()=>{if(owner===serial){active=null;next(i+1)}}
  if(!voice||ctx.state!=='running'){
   setTimeout(after,Math.max(1350,CUES[id].length*290));return
  }
  active=ctx.createBufferSource();active.buffer=voice
  active.connect(ctx.destination);active.onended=after;active.start()
 }
 next(0)
}
export function delayForVoice(id){
 return playing===id?Math.max(0,(buffer[id]?.duration||2.3)*1000-(Date.now()-playingSince)):0
}
function tone(hz,sec,vol,offset=0,end=hz,type='sine'){
 if(!enabled||!ctx||ctx.state!=='running')return
 const t=ctx.currentTime+offset,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+sec)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+sec)
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+sec+.02)
}
export function chime(i=0){
 const root=[523,587,659,784,880][i]
 tone(root,.55,.071);tone(root*2,.32,.018);tone(root*1.5,.62,.042,.095)
}
export function hoof(n=2){
 for(let i=0;i<n;i++){const t=i*.215+(i%2)*.039
  tone(300,.115,.085,t,85,'triangle');tone(660,.055,.047,t+.017,270,'triangle')}
}
export function snort(){
 tone(386,.29,.032,0,781,'triangle')
 for(let i=0;i<6;i++)tone(790-i*56,.155,.038,.18+i*.073,545-i*47,'triangle')
}
export function buckle(){tone(1360,.072,.078,0,395,'triangle');tone(1560,.055,.042,.064,740)}
export function theme(){
 ;[392,440,523,587,659,784,659,523].forEach((v,i)=>{
   const t=i*.255;tone(v,1,.047,t);tone(v*2,.6,.013,t+.009);if(i%3===0)tone(v/2,1.3,.036,t)
 })
}

export function drum(gain=.17){
 tone(138,.39,gain,0,46,'sine');tone(268,.13,gain*.29,0,66,'triangle')
}
export function river(){
 if(!enabled||!ctx)return
 const a=ctx.createBuffer(1,ctx.sampleRate*1.25,ctx.sampleRate),arr=a.getChannelData(0)
 let prev=0
 for(let i=0;i<arr.length;i++){
  prev=prev*.83+Math.random()*.18-.09
  arr[i]=prev*Math.sin(i/arr.length*Math.PI)*.55
 }
 const src=ctx.createBufferSource();src.buffer=a;src.connect(ctx.destination);src.start()
 tone(480,.27,.044,0,910);tone(715,.24,.04,.18,1180)
}
