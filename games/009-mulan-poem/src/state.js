// Pure, serialisable rules. A scene never decides if a purchase counts.
export const blank=(mode=0,phase='home')=>({phase, mode, step:0, horse:null, help:false})
export function advance(s,a,n){
 switch(a){
 case 'home':return blank(s.mode)
 case 'begin':return blank(s.mode,'story')
 case 'play':return blank(n,'market')
 case 'hint':return {...s,help:true}
 case 'stall':
  if(s.phase!=='market'||s.step!==n)return s
  return {...s,phase:n?'fit':'pick',help:false}
 case 'horse':
  if(s.phase!=='pick'||![0,1].includes(n))return s
  return {...s,phase:'fit',horse:n}
 case 'done':
  if(s.phase!=='fit')return s
  return {...s,step:s.step+1,phase:s.step===3?'ready':'market',help:false}
 case 'depart':return s.phase==='ready'?{...s,phase:'road'}:s
 case 'arrive':return s.phase==='road'?{...s,phase:'end'}:s
 default:return s
 }
}
export function line(s){
 const {phase,step,mode,help}=s
 if(phase==='pick')return 'pick'
 if(phase==='ready')return 'go'
 if(phase==='market'&&step<4)return (mode===1&&!help?'q':'p')+step
 return ''
}
