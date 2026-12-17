import {group,oval,rod,bend,cyl,star,gold,glow,white,bake} from './shapes.js'
const sides=[-1,1],pi=Math.PI,teal=0x1178b5,cream=0xfff6cc,honey=0xecbd79,ink=0x102344
export function mount(root,seat,deer){
 const coat=deer?0xba6835:0xf6f3ff, shade=deer?0x75432d:0xc5cdec
 const boot=deer?0x422432:0x596688,mane=deer?0xf4cf98:0xa893d9
 const torso=group(root),g=group(torso)
 oval(g,coat,0,1.176,.03,.453,.469,.955)
 oval(g,coat,0,1.196,.63,.471,.491,.522)
 oval(g,coat,0,1.173,-.546,.438,.521,.533)
 const neck=oval(g,coat,0,1.69,-.875,.327,.737,.354);neck.rotation.x=-.457
 for(let i=0;i<8;i++)oval(g,mane,0,1.46+.115*i,-.50-.069*i,.127,.198,.157).rotation.x=-.3
 const head=group(g,0,2.26,-1.206)
 oval(head,coat,0,0,0,.313,.367,.396)
 oval(head,coat,0,-.165,-.277,.235,.233,.39).rotation.x=-.452
 oval(head,shade,0,-.273,-.545,.219,.179,.165)
 for(let s of sides){
   oval(head,boot,s*.12,-.266,-.67,.044,.036,.023)
   oval(head,coat,s*.235,.302,.025,.11,.253,.084).rotation.z=-.46*s
   oval(head,0xf2aca5,s*.24,.322,.08,.065,.147,.042).rotation.z=-.46*s
   oval(head,ink,s*.26,.048,-.203,.054,.073,.053)
   oval(head,white,s*.283,.077,-.232,.018,.019,.019)
   bend(head,teal,[[s*.203,.232,.27],[s*.312,.005,.014],[s*.238,-.23,-.384]],.03)
   oval(head,gold,s*.312,0,0,.049,.065,.067)
   bend(g,0x855130,[[s*.311,2.25,-1.205],[s*.422,1.68,-.68],[s*.247,1.82,-.34]],.019)
   if(deer){
    const antler=group(head)
    const points=[[s*.169,.28,-.041],[s*.23,.549,.02],[s*.456,.77,.106],[s*.621,.954,.094],[s*.65,1.168,-.014]]
    for(let i=1;i<5;i++)rod(antler,honey,points[i-1],points[i],.081-i*.012,.081-(i+1)*.012)
    rod(antler,honey,points[1],[s*.147,.921,-.034],.049,.009)
    rod(antler,honey,points[2],[s*.39,1.187,-.051],.045,.006)
    rod(antler,honey,points[3],[s*.932,1.075,.028],.042,.007)
    for(let p of points.slice(1))oval(antler,glow,...p,.044,.044,.044)
    for(let j=0;j<6;j++)oval(g,cream,s*(.345+.06*Math.sin(j)),1.45-.108*(j%2),.47+.092*j,.042,.055,.049)
   }
   oval(g,teal,s*.37,1.294,.087,.135,.361,.46)
   bend(g,gold,[[s*.44,1.4,.484],[s*.49,1.097,.309],[s*.49,1.03,.041],[s*.47,1.133,-.261]],.03)
   star(g,glow,s*.515,1.279,.07,.114).rotation.y=s*pi/2
 }
 oval(g,0x884644,0,1.561,.13,.45,.132,.41)
 bake(g)
 torso.add(seat)
 seat.position.set(0,1.63,.12)
 const tail=group(torso,0,1.444,1.015)
 for(let s=-1;s<=1;s++)bend(tail,deer?cream:s===0?0xe9dffc:mane,[[s*.041,0,0],[s*.081,-.117,.198],[s*.092,deer?-.28:-.493,.306],[s*.111,deer?-.32:-.83,.379]],deer?.059:.079)
 bake(tail)
 const legs=[]
 for(let s of sides)for(let back of [false,true]){
   const hip=group(root,s*.281,1.173,back?.63:-.611),upper=group(hip)
   oval(upper,coat,0,-.21,0,.151,.366,.195)
   rod(upper,coat,[0,-.22,0],[0,-.54,0],.144,.084)
   bake(upper)
   const knee=group(hip,0,-.54,0)
   oval(knee,shade,0,0,0,.096,.107,.097)
   rod(knee,shade,[0,-.02,0],[0,-.488,0],.09,.059)
   cyl(knee,cream,0,-.419,0,.075,.092,.151)
   cyl(knee,boot,0,-.539,-.022,.092,.122,.154)
   bake(knee)
   legs.push({hip,knee,back,phase:(s>0?pi:0)+(back?pi:0)})
 }
 return (t,d,turn,speed)=>{
   const f=Math.min(1,speed*.22),a=d*1.25
   torso.position.y=.007*Math.sin(t*2)+f*.057*(1+Math.cos(a*2))
   torso.rotation.z=turn*.066
   torso.rotation.x=f*.042*Math.sin(a*2)
   tail.rotation.z=.164*Math.cos(t*2)+.12*Math.cos(a)
   tail.rotation.x=-f*(.22+.092*Math.cos(a))
   for(let {hip,knee,phase,back} of legs){
     const k=a+phase,bend=Math.max(0,Math.cos(k))*.92*(back?1:-1)*f
     hip.rotation.x=Math.sin(k)*.56*f-bend*.48
     knee.rotation.x=bend;hip.position.y=1.166-.142*Math.sin(k)**2*f+.026*Math.max(0,Math.cos(k))*f
   }
 }
}
