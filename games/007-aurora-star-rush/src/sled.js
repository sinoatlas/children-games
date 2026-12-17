import {group,oval,box,cyl,ring,rod,bend,star,light,glow,white,gold,bake} from './shapes.js'

// Twin rocket pods on a curved pair of ski runners.
export function sled(root, seat) {
  const trunk=group(root), shell=group(trunk)
  const cherry=0xe5304d, ruby=0x9b1547, metal=0x312650, ivory=0xfff2c6
  const burners=[]
  box(shell,ruby,0,.53,0,1.19,.39,2.65,.18)
  box(shell,cherry,0,.813,0,1.23,.51,2.49,.236)
  oval(shell,cherry,0,.954,-1.03,.601,.42,.777)
  oval(shell,ivory,0,1.072,-1.334,.103,.318,.523)
  star(shell,glow,0,1.174,-1.713,.176).rotation.y=Math.PI
  box(shell,metal,0,1.033,.105,.997,.115,1.285,.056)
  box(shell,ivory,0,1.175,.691,1.083,.48,.235,.117)
  rod(shell,metal,[-.39,1.346,-.492],[.39,1.346,-.492],.056)
  rod(shell,gold,[0,.981,-.56],[0,1.34,-.493],.044)
  for (let s of [-1,1]) {
    const x=s*.741
    bend(shell,gold,[[x,.104,1.51],[x,.093,.69],[x,.093,-1.238],[x,.179,-1.568],[x,.469,-1.856],[x,.586,-1.722]],.069)
    oval(shell,glow,x,.588,-1.718,.086,.086,.086)
    for (const z of [-.884,.807])rod(shell,metal,[x,.116,z],[s*.49,.619,z*.79],.072)
    const pod=group(shell,x,.765,.096)
    oval(pod,cherry,0,0,0,.319,.336,1.345)
    cyl(pod,metal,0,0,1.034,.291,.23,.554,24).rotation.x=Math.PI/2
    for(const z of [-.597,.684,1.033,1.321])ring(pod,gold,0,0,z,.284,.039)
    oval(pod,light(0xff8d13),0,0,1.34,.237,.237,.056)
    oval(pod,white,0,0,1.375,.151,.151,.048)
    star(pod,glow,s*.326,.046,.016,.188).rotation.y=s*Math.PI/2
    const fin=box(pod,cherry,0,.339,.793,.117,.631,.693,.056)
    fin.rotation.x=.441
    oval(pod,ivory,0,.602,.91,.057,.107,.337).rotation.x=-.397
    const jet=group(trunk,x,.765,1.48)
    for (let i=0;i<3;i++){
      cyl(jet,light([0xff771c,0xffdc26,0xfff5c7][i]),0,0,.326+i*.045,0,.203-i*.051,.773+i*.1,12).rotation.x=Math.PI/2
    }
    burners.push(bake(jet))
  }
  ring(shell,gold,0,.818,1.249,.25,.043)
  oval(shell,metal,0,.818,1.236,.25,.25,.044)
  star(shell,glow,0,.818,1.296,.195)
  bake(shell)
  trunk.add(seat)
  seat.position.set(0,1.104,.051)
  return (t,d,turn,speed)=>{
    trunk.rotation.z=turn*.113
    trunk.position.y=.017+.017*Math.sin(t*3)
    for(const [i,b] of burners.entries()){
      b.visible=speed>0
      b.scale.z=speed*.046*(1+.117*Math.sin(t*21+i))
    }
  }
}
