const storeKey='mulan.chapters.v2'
export function initial(){return {step:0,horse:0,dress:0,flower:0,completed:0,seen:0,recap:false}}
export function restore(){
 const d=initial()
 try{
  const data=JSON.parse(localStorage.getItem(storeKey))
  if(data&&['step','horse','dress','flower','completed','seen'].every((k,i)=>Number.isInteger(data[k])&&data[k]>=0&&data[k]<=[15,1,2,2,65535,1][i])){
   for(const k of Object.keys(d))d[k]=k==='recap'?data[k]===true&&data.step%2===1:data[k]
  }
 }catch{}
 return d
}
export function save(data){try{localStorage.setItem(storeKey,JSON.stringify(data))}catch{}}
export function go(data,step){return {...data,seen:1,step,recap:false}}
export function finish(data){
 const completed=data.completed|(1<<data.step)
 return {...data,completed,step:data.step%2?data.step:data.step+1,recap:data.step%2===1}
}
export const costume=i=>['girl','rose','jadeDress'][i]
export const chaptersDone=s=>CHAPTERS.filter((c,i)=>((s.completed>>(i*2))&3)===3).length
export const track=s=>CHAPTERS[Math.floor(s.step/2)]
export const job=s=>track(s).tasks[s.step%2]
