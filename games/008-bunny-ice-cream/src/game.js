import rules from '../editable/rules.json'
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export const smooth=n=>n*n*(3-2*n)
export const FALL=.46, PITCH=.472, TRAVEL=1.46
// x, height and compression are in cone widths. A damped spring under each
// rabbit passes the impulse down the column. The feet follow their support.
export function pose(stack,i,elapsed=Infinity){
 const depth=stack.length-i-1
 const load=depth===0?0:depth===1?.043:.057
 const t=elapsed-depth*.035
 const impulse=depth<5&&t>0&&t<.68 ? Math.exp(-7.6*t)*Math.sin(16.6*t)*(.61*.56**depth):0
 const squash=load+impulse
 const offset=depth?stack[i+1].x-stack[i].x:stack[i].x-(stack[i-1]?.x||0)
 return {sx:1+.60*squash,sy:1-squash,angle:offset*(.075+impulse*.48),
   dx:offset*impulse*(depth?.2:-.24)}
}
export function round(place,challenge,emit){
 const g={place,challenge,lives:rules.lives,goal:rules.goals[place],count:0,stack:[],phase:'ready',
   age:0,x:0,scroll:0,turn:0,streak:0,perfects:0,impact:1,zoom:0,beats:0,misses:0}
 const change=p=>{g.age=0;g.phase=p}
 const swing=()=>{
   g.x=g.start*TRAVEL*Math.cos(g.age*g.rate-.69)
   g.delta=Math.abs(g.x-g.anchor)
   g.zone=g.delta<.115?'center':g.delta<=g.tolerance?'hit':'out'
 }
 const aim=()=>{
   const set=rules.places[place].set
   g.kind=set[g.count%set.length]
   g.start=g.turn++%2?1:-1
   g.anchor=g.stack.at(-1)?.x||0
   const stage=challenge?Math.min(1,g.count/17):Math.min(1,(g.count+place*3)/15)
   g.rate=challenge?2.04+stage*1.02:1.36+stage*.77
   g.tolerance=challenge?.425-stage*.115:.54-stage*.148
   change('aim');swing()
 }
 g.drop=()=>{
  if(g.phase!=='aim')return false
  g.from=g.x;g.hit=g.zone!=='out';g.perfect=g.zone==='center'
  g.to=g.hit?clamp(g.anchor*.92+(g.x-g.anchor)*.74,-.645,.645):g.x
  change('fall');emit('drop');g.beats++;return true
 }
 g.step=dt=>{
   g.age+=dt;g.impact+=dt
   const final=!challenge&&g.count===g.goal
   if(g.phase!=='zoom'&&g.phase!=='done'&&!final){
     const target=Math.max(0,g.count-3)
     // Let the landing settle before lifting the camera to follow the tower.
     if(g.impact>.21)g.scroll+=(1-Math.exp(-dt*13))*(target-g.scroll)
   }
   switch(g.phase){
    case 'aim':swing();break
    case 'fall':{
      const q=Math.min(1,g.age/FALL)
      g.x=g.from+(g.to-g.from)*smooth(q)
      if(q<1)break
      if(!g.hit){
       change('miss');g.misses++;g.streak=0
       if(challenge)g.lives--
       emit('miss');break
      }
      g.streak=g.perfect?g.streak+1:0
      if(g.perfect)g.perfects++
      g.healed=challenge&&g.streak>0&&g.streak%3===0&&g.lives<rules.lives
      if(g.healed)g.lives++
      g.count++;g.stack.push({x:g.to,kind:g.kind});g.impact=0
      change('rest');emit('land');break
    }
    case 'miss':
      if(g.age>.65){if(g.lives<1){change('zoom');emit('finish')}else aim()}
      break
    case 'rest':
      if(final){
        if(g.age>.75){change('zoom');emit('finish')}
      }else if(g.age>.58)aim()
      break
    case 'zoom':
      g.zoom=smooth(Math.min(1,g.age/1.32))
      if(g.zoom===1){change('done');emit('panorama')}
      break
   }
 }
 aim()
 return g
}
