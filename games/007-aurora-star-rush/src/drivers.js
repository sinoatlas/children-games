import {group,oval,rod,bend,star,box,white,light,bake,cyl} from './shapes.js'

const ink=0x21203f, snow=0xfffaf1, dark=0x29243e
const colors=[
  [snow,0xff357b,0xff87b4], [snow,0xf59b00,0xffdb3f],
  [0xff7621,0x00aa9c,0x73ffd2], [0xffc270,0x7142da,0xc194ff]
]

// Origin is the seat. All four share the same hand positions and scarf rig.
export function driver(root,index){
  const [fur,scarf,coat]=colors[index]
  const bunny=index===0,panda=index===1,fox=index===2,cat=index===3
  const frame=group(root,0,.5,0), torso=group(frame)
  oval(torso,coat,0,-.22,0,.37,.34,.305)
  const head=group(frame,0,.377,-.04),face=group(head)
  oval(face,fur,0,0,0,.515,.462,.46)
  const ears=[],tails=[],legs=[]
  for(const s of [-1,1]){
    const paw=panda||fox?dark:fur
    rod(torso,coat,[s*.27,-.13,0],[s*.28,-.219,-.27],.126,.1)
    rod(torso,paw,[s*.28,-.219,-.27],[s*.207,-.236,-.47],.09,.087)
    oval(torso,paw,s*.208,-.228,-.472,.119,.116,.105)
    const leg=group(frame,s*.365,-.439,.014)
    oval(leg,coat,s*.083,-.037,0,.133,.23,.162).rotation.z=s*.4
    oval(leg,paw,s*.164,-.218,-.039,.101,.116,.162)
    legs.push(bake(leg))

    if (panda) oval(face,dark,s*.216,.03,-.375,.141,.17,.067).rotation.z=s*.35
    if (fox) {
      oval(face,snow,.215*s,-.144,-.306,.273,.157,.148).rotation.z=s*.22
      oval(face,fur,.398*s,-.075,-.01,.163,.141,.203).rotation.z=s*.33
    }
    if (cat) {
      if(s===1)for(const j of [0,1,2]){
        const x=.164*(j-1)
        oval(face,0xd37a31,x,.31,.273,.052,.145,.067).rotation.x=-.63
      }
      for (const j of [-1,1]) rod(face,0x794224,[s*.258,-.139,-.416],[s*.493,-.148+j*.056,-.32],.009)
    }
    oval(face,ink,.192*s,.006,-.425,.065,.086,.039)
    oval(face,white,.192*s+.015,.037,-.457,.021,.027,.013)
    oval(face,0xff919a,.32*s,-.098,-.346,.073,.036,.025)
    oval(face,snow,s*.07,-.128,-.438,.099,.079,.043)
    bend(face,0x662e38,[[0,-.128,-.481],[.045*s,-.159,-.484],[.084*s,-.135,-.484]],.01)
    const e=group(head,(bunny?.191:.322)*s,bunny?.27:.289,0)
    if(bunny){
      oval(e,fur,0,.265,0,.148,.402,.111)
      oval(e,0xff91ad,0,.278,-.05,.098,.296,.077)
    }else if(panda){
      oval(e,dark,.04*s,.055,0,.184,.184,.112)
      oval(e,0x795567,.047*s,.065,-.051,.12,.12,.072)
    }else{
      const h=fox?.419:.344
      cyl(e,fur,0,.104,0,.026,.208,h,16).scale.z=.66
      cyl(e,fox?dark:0xd37a31,0,.113+h*.4,0,.026,.078,.113,16).scale.z=.68
      cyl(e,0xff9989,0,.073,-.073,.016,.116,h*.63,12).scale.z=.48
    }
    if (bunny&&s===1){
      for (const side of [-1,1]){
        const clip=group(e,0,.167,side*.104)
        if(side<0)clip.rotation.y=Math.PI
        star(clip,0xff8b0d,0,0,0,.16)
        star(clip,light(0xffe137),0,0,.032,.137)
        star(clip,white,-.028,.05,.063,.03,4)
      }
    }
    ears.push(bake(e))
    const l=group(head,-.28,-.427,.31), length=s===1?.65:.48
    box(l,scarf,0,0,length/2,.166,.066,length,.03)
    for(let j=1;j<3;j++)box(l,snow,0,0,length-j*.063,.169,.068,.024,.009)
    l.rotation.y=-.43+s*.36
    tails.push(bake(l))
  }
  oval(face,fox||panda?dark:0xef4980,0,-.091,-.484,.054,.036,.027)
  for(const y of [-.404,-.478])oval(face,scarf,0,y,.032,.411,.12,.37)
  oval(face,coat,-.29,-.409,.305,.126,.122,.109)
  bake(face)
  bake(torso)
  return (t,turn,saddle=false,boost=0)=>{
    head.rotation.z=turn*.16+.027*Math.cos(t*3)
    for(let i=0;i<2;i++){
      legs[i].visible=saddle
      ears[i].rotation.z=(i?-1:1)*(bunny?.24:.288)+.046*Math.sin(4*t+i)
      ears[i].rotation.x=(bunny?.18+boost*.16:.042)+.087*Math.sin(t*4+i)
      tails[i].rotation.x=-.08-.18*boost+.12*Math.sin(7*t+i)
    }
  }
}
