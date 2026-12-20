import rules from '../editable/rules.json'
import {FALL} from './game.js'

// Traditional melody. One four-beat bar per release. The third attack
// coincides with contact. A dash is a held note, not another attack.
const frequency=[0,523.251,587.33,659.255,698.456,783.991,880]
export const beat=FALL/2
function partial(ctx,out,at,hz,peak,tail,attack=.009){
 const o=ctx.createOscillator(),a=ctx.createGain()
 o.frequency.value=hz
 a.gain.setValueAtTime(0,at)
 a.gain.linearRampToValueAtTime(peak,at+attack)
 a.gain.exponentialRampToValueAtTime(.00007,at+tail)
 o.connect(a);a.connect(out)
 o.start(at);o.stop(at+tail+.012)
}
function bell(ctx,out,at,hz,volume,hold){
 // Soft celesta strike and a quieter, longer fundamental.
 const tail=hold?.99:.66
 partial(ctx,out,at,hz,volume,tail,.012)
 partial(ctx,out,at,hz*2.006,volume*.24,.29)
 partial(ctx,out,at,hz*3.98,volume*.057,.135,.004)
 partial(ctx,out,at+.008,hz/2,volume*.32,tail*.9,.019)
}
export function bar(ctx,out,index,when=ctx.currentTime+.004){
 const notes=rules.song[index%rules.song.length]
 for(let i=0;i<4;i++){
  if(notes[i]==='-')continue
  const hz=frequency[+notes[i]],at=when+i*beat
  bell(ctx,out,at,hz,i===2?.155:i===0?.139:.113,notes[i+1]==='-')
  if(i===2)partial(ctx,out,at,hz/4,.054,.29,.017)
 }
}
export function cadence(ctx,out,at=ctx.currentTime+.006){
 for(const [i,n] of [1,3,5,1].entries())
  bell(ctx,out,at+i*.128,frequency[n]*(i===3?2:1),.09,i===3)
}
export function music(){
 let ctx,bus
 function unlock(){
  try{
   ctx??=new AudioContext()
   if(!bus){bus=ctx.createGain();bus.connect(ctx.destination)}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
 }
 function stop(){
  if(!bus)return
  const b=bus;bus=null
  b.gain.setTargetAtTime(.00001,ctx.currentTime,.008)
  setTimeout(()=>b.disconnect(),85)
 }
 return {unlock,stop,pause:()=>ctx?.suspend().catch(()=>{}),
  play:i=>{if(bus)bar(ctx,bus,i)},
  finish:()=>{if(bus)cadence(ctx,bus)},
  chime:()=>{if(bus)bell(ctx,bus,ctx.currentTime+.003,frequency[5],.105,false)}}
}
