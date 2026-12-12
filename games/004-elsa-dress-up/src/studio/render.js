// All lengths below are in the same 600-unit doll space. The origin sits above the chin at the centerline.
const sheet={}, surfaces=new Map();
const canvasOf=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.round(w),height:Math.round(h)});
async function prepare(){
 await Promise.all(Object.entries(payload).map(async ([name,url])=>{
  const im=new Image(); im.src=url; await im.decode(); sheet[name]=im;
 }));
}
const colors=[['原色',''],['冰蓝','#4397eb'],['樱粉','#f283ac'],['紫藤','#a072ed'],['薄荷','#36c4a1'],['暖金','#efad38'],['玫红','#cc284e'],['夜蓝','#334584']];
const hairColors=[['原色',''],['雪银','#c8dcfa'],['桃粉','#e382aa'],['莓紫','#9c6bc3'],['浅棕','#b1744c'],['红棕','#91402b'],['深栗','#542e29'],['墨黑','#26243e']];
function memo(key,draw){
 if(surfaces.has(key))return surfaces.get(key);
 const tex=draw(); surfaces.set(key,tex);
 let area=0;
 for(const cached of surfaces.values())area+=cached.width*cached.height;
 while(area>12500000&&surfaces.size>1){
  const first=surfaces.keys().next().value,t=surfaces.get(first);
  area-=t.width*t.height;surfaces.delete(first);
 }
 return tex;
}
function sprite(k,i,tone=0){
 return memo('tex-'+k+i+'-'+tone,()=>{
  const {asset,source:[x,y,w,h]}=wardrobe[k][i].parts[0], t=canvasOf(w,h), c=t.getContext('2d');
  c.drawImage(sheet[asset],x,y,w,h,0,0,w,h);
  if(tone){
   const isHair=k==='hair', rgb=(isHair?hairColors:colors)[tone][1].slice(1).match(/../g).map(v=>parseInt(v,16));
   const pix=c.getImageData(0,0,w,h), p=pix.data;
   for(let j=0;j<p.length;j+=4){
    if(!p[j+3])continue;
    const light=(.27*p[j]+.55*p[j+1]+.18*p[j+2])/255,
    mid=isHair?.81:.65,
    bright=Math.pow(Math.max(0,(light-mid)/(1-mid)),isHair?2:1.45),
    shade=Math.min(1,Math.pow(light/mid,isHair?1.7:1.08));
    for(let b=0;b<3;b++)p[j+b]=rgb[b]*shade*(1-bright)+bright*255;
   }
   c.putImageData(pix,0,0);
  }
  return t;
 });
}
// source waist, shoulder y, horizontal scales at shoulder / waist, full hem width, hem y
const cut=[
 [.232,114,.93,.94,324,544],[.233,114,.93,.94,314,541],[.22,114,1,1,318,543],
 [.22,113,1,1,328,540],[.23,114,.93,.94,308,542],[.22,114,.99,.94,339,534],
 [.22,114,.94,.96,334,545],[.22,113,1.01,1,320,540],[.219,114,.96,.93,324,544],
 [.23,114,.96,.96,319,541],[.211,111,.89,.92,322,541],[.195,119,.98,.94,332,541],
 [.207,113,.84,.82,320,541],[.184,119,.8,.83,255,542],[.196,100,.93,.82,286,542],
 [.2,112,.86,.82,305,540],[.19,114,.91,.86,321,541],[.206,102,1.04,.85,323,540],
 [.144,112,.43,.465,335,548],[.144,112,.44,.474,335,546]
];
// Warp on whole output pixel rows, so adjacent transparent edges never acquire gaps.
function fitted(k,i,tone){
 return memo('fit-'+k+i+'-'+tone,()=>{
  const src=sprite(k,i,tone), S=3, t=canvasOf(400*S,480*S), c=t.getContext('2d');
  const [waist,y0,shoulderScale,waistScale,hem,y1]=k==='dress'?cut[gowns[i]]:[
   [.66,114,.48,.52,92,231],[.675,115,.49,.55,98,228],[.68,114,.49,.52,96,228],
   [.69,114,.51,.53,97,228],[.68,106,.51,.53,96,231],[.68,114,.51,.52,94,232]
  ][i];
  const start=100,middle=199;
  const at=y=>y<=middle?waist*(y-y0)/(middle-y0):waist+(1-waist)*(y-middle)/(y1-middle);
  for(let line=(y0-start)*S;line<(y1-start)*S;line++){
   const y=start+line/S, p=at(y), q=at(y+1/S), f= Math.min(1,Math.max(0,(y-middle)/(k==='dress'?246:30)));
   const width=y<=middle?src.width*(shoulderScale+(waistScale-shoulderScale)*Math.min(1,(y-y0)/76)):
   src.width*waistScale*(1-f)+hem*f;
   c.drawImage(src,0,p*src.height,src.width,(q-p)*src.height,((400-width)*.5+(k==='dress'&&i<2?(i===0?-3:4)*(1-f):0))*S,line,width*S,1);
  }
  return t;
 });
}
function gradient(c,x,y,x2,y2,...stops){
 const g=c.createLinearGradient(x,y,x2,y2);
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
}
function shape(c,path,fill){c.fillStyle=fill;c.fill(new Path2D(path))}
function clipped(c,path,draw){c.save();c.clip(new Path2D(path));draw();c.restore()}
function shade(c,x,y,rx,ry,color){
 c.save();c.translate(x,y);c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,color.startsWith('rgba')?color.replace(/,[^,]+\)$/,',0)'):color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function withDepth(c,fn,blur=2,dy=1,opacity=.27){
 c.save();const q=Math.hypot(c.getTransform().a,c.getTransform().b);c.shadowColor='rgba(53,33,79,'+opacity+')'; c.shadowBlur=q*blur;c.shadowOffsetY=q*dy;fn();c.restore();
}
// Align each inner hairline instead of centering by the sheet, especially the asymmetric ponytail.
const hairFit=[null,[110,61,.454,.417],[136,61,.455,.436],[161,61,.45,.433],[145,69,.457,.416],
 [107,65,.46,.421],[111,70,.455,.411],[176,87,.46,.423],[105,67,.46,.43]];
const faceOutline='M142 60 Q143 42 155 38 Q163 34 170 38 Q182 34 190 46 C198 50 198 64 196 72 Q194 85 179 94 Q169 100 160 94 C149 88 142 79 142 60Z';
const refOutline='M157.5 94 Q150 91 145 84 Q141 81 141 78 Q137 75 136.6 70 C129 58 131.7 50 132.8 46 Q131 39 135 33 L139 24 Q141 20 145 20 L151 20 Q159 10 170 13 Q180 9 184 12 Q195 16 197 26 Q207 34 210 50 Q211 54 205 56 Q204 69 210 68 Q208 71 203 70 L200.8 79 Q205 84 202 95 Q207 101 203 116 Q200 127 198 130 Q198 138 192 143 Q192 151 187 162 Q190 168 186 183 Q178 173 184 164 Q177 159 181 145 Q178 140 183 132 L185 114 Q185.8 94 181 94 Q170 101 157.5 94Z';
function reference(c,front,tone=0){
 c.save();c.translate(-169.4,-1);
 const draw=()=>tone?c.drawImage(sprite('hair',0,tone),128,8):c.drawImage(sheet['reference.jpg'],0,0);
 if(front){
  clipped(c,refOutline,draw);
  if(tone)clipped(c,'M141 60 Q143 42 155 39 Q163 37 168 40 Q177 37 188 45 C195 51 197 58 197 68 Q195 86 181 94 Q170 101 157.5 94 Q141 85 141 60Z',()=>c.drawImage(sheet['reference.jpg'],0,0));
 }else clipped(c,'M140 68 Q140 90 150 94 Q149 99 157 102 L159 85 L187 85 L187 102 L195 95 L201 73Z',draw);
 c.restore();
}
function hairstyle(c,o,front){
 const i=o.hair;
 if(!i){if(front)withDepth(c,()=>reference(c,true,o.tones.hair),1.6,.8,.22);else reference(c,false,o.tones.hair);return}
 const [cx,line,sx,sy]=hairFit[i],im=sprite('hair',i,o.tones.hair),x=-cx*sx,y=35.6-line*sy;
 const locks=()=>c.drawImage(im,x,y,im.width*sx,im.height*sy);
 if(!front){
  // Volume at the nape prevents blue wedges between the cheeks and the hair.
  const col=o.tones.hair?hairColors[o.tones.hair][1]:'#cc9c6c';
  if([2,3,4].includes(i))shape(c,'M-28 64H28V112Q0 129 -28 112Z',col);
  shape(c,'M-31 56 Q0 12 31 56 Q32 81 19 94 Q-1 107 -19 94 Q-32 82 -31 56Z',col);
  shade(c,0,82,34,23,'#3c1729bd');locks();return
 }
 c.save();
 // Back of head and exposed ears stay behind the actual face.
 const skin=gradient(c,-30,58,30,58,'#aa7184','#deb2c2','#f6d3de','#ffdae4','#dea5b0');
 shape(c,'M-28 61 Q-30 29 0 27 Q33 28 28 68 Q27 83 12 91 Q0 101 -14 90 Q-28 81 -28 61Z',skin);
 c.save();c.translate(-169.4,-1);
 clipped(c,faceOutline,()=>c.drawImage(sheet['reference.jpg'],0,0));c.restore();
 // Leave the back of updos behind the neck, and only let front strands overlap the jaw.
 const h=[1,6].includes(i)?'L52 152 L25 152 L22 94 L29 85 L20 77 L-20 77 L-29 85 L-22 94 L-25 152 L-52 152':
 'L100 260 L-100 260';
 const edge=[1,6].includes(i)?'M-52 -10 H52 ':'M-100 -10 H100 ';
 clipped(c,edge+h+'Z',()=>withDepth(c,locks,1.45,1.15,.26));
 c.restore();
}
function neckAndArms(c,front,o){
 const glove=o.gloves;
 const neck='M-12 86 C-11.7 100 -13 107 -21 109 C-34 113 -44 112 -48 122 Q-51 133 -44 146 L-35 158 L-20 199 H20 L35 158 L44 146 Q51 133 48 122 C44 112 34 113 21 109 C13 107 11.7 100 12 86Z';
 if(!front){
  const skin=gradient(c,-48,0,48,0,'#e8b6c8','#e8b6c8','#eebdca','#f5c8d4','#fed4da','#fbd2db','#fbd2db');
  const high=o.dress===15||o.dress===17;
  if(high)c.save();
  if(high)c.clip(new Path2D(o.dress===15?'M-14 85H14V104L46 129V200H-46V129L-14 104Z':'M-14 85H14V104L46 122V200H-46V122L-14 104Z'));
  shape(c,neck,skin);
  clipped(c,neck,()=>{
   shade(c,-3,96,22,16,'rgba(92,41,71,.49)');
   shade(c,6,111,18,15,'rgba(255,246,233,.3)');
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1);c.rotate(-.135);shade(c,0,121,15,2,'rgba(159,74,91,.13)');
    shade(c,0,119,15,2,'rgba(255,246,240,.41)');c.restore();
   }
  });
  if(high)c.restore();
 }
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  if(!front&&o.dress===15)c.clip(new Path2D('M26 113L55 138V280H24Z'));
  if(!front&&o.dress===17)c.clip(new Path2D('M28 112L55 124V280H23Z'));
  const light=side===1?'#fbd2db':'#e8b6c8';
  const wrist=glove<0?278:glove===0||glove===3?223:253;
  if(front){
   const start=177;
   c.beginPath();c.rect(32,start,50,wrist-start);c.clip();
  }
  const arm='M34 115 Q49 111 51 134 C54 152 53 176 58 194 C64 213 67 245 68.5 265 Q69 272 69 274 L54 278 Q57 269 56 263 C54 247 45 221 43 201 C40 181 39 173 34 156 Q29 137 34 115Z';
  shape(c,arm,light);
  clipped(c,arm,()=>{
   c.transform(1,0,.14,1,-16,0);
   const g=gradient(c,30,0,51,0,'#a76b8a8c','#a8688044','#ffffff00','#fffbef47','#cc889638');
   c.fillStyle=g;c.fillRect(28,115,26,171);
   const ramp=gradient(c,0,116,0,139,light,light+'00');
   c.fillStyle=ramp;c.fillRect(28,114,26,26);
   shade(c,46,126,10,16,'#fff6fb54');
   shade(c,41,194,12,16,'#c175851f');
   shade(c,40,269,14,17,'#f3cbd9');
  });
  c.restore();
 }
}
function hands(c,o,get){
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(62.4,268);
  if(o.gloves>=0){
   const glove=get('gloves'),long=[0,3].includes(o.gloves);
   c.rotate(-.14); c.drawImage(glove,glove.width/2,0,glove.width/2,glove.height,-15,long?-56:-23,27,long?94:62);
  }else{
   c.rotate(-.13);c.scale(.82,.83);c.translate(-213,-276);
   clipped(c,'M208 272 Q203 277 199.5 284 L196 300.8 Q199 302 202.8 289 L202.9 303 L200.3 316 Q201.5 321 207 312 L210.5 309 L216 297 L220 280 L217 280 L212 274Z',()=>c.drawImage(sheet['reference.jpg'],0,0));
  }
  c.restore();
 }
}
function legs(c,o,get){
 const boots=o.shoes===4;
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  if(o.dress<0&&(o.skirt>=0||o.pants===1)){
   const pearl=gradient(c,2,0,40,0,'#987b96','#d7b9c8','#ffe2e8','#f5d4dd','#be91ac');
   shape(c,'M3 270 L46 271 C44 313 38 363 37 380 C44 434 27 486 28 536 H13 Q14 506 7.5 463 Q2 432 7 396 Q5 354 3 270Z',pearl);
  }
  c.restore();
 }
 const pair=get('shoes');
 c.drawImage(pair,-40,boots?493:508,80,boots?67:52);
 if(!boots&&o.dress<0&&(o.skirt>=0||o.pants===1)){
  for(const s of [-1,1]){
   c.save();c.scale(s,1);
   const skin=gradient(c,8,0,34,0,'#c192ac','#f3d5df','#f5dbe6','#c08fa9');
   shape(c,'M12.5 508 L28.5 508 L31 534 Q21 529 10 534 Z',skin);c.restore();
  }
 }
}
function doll(c,o){
 const get=k=>sprite(k,o[k],o.tones[k]), centered=(k,w,y,h)=>c.drawImage(get(k),-w/2,y,w,h);
 shade(c,0,554,o.dress>=0?191:99,17,'rgba(38,39,106,.36)');
 shade(c,0,558,62,7,'rgba(44,39,84,.41)');
 if(o.wing>=0)withDepth(c,()=>centered('wing',422,69,201),3,2,.15);
 const capes=[[373,100,417],[184,96,119],[358,99,411],[194,102,157],[393,102,411],[348,97,405]];
 if(o.outer>=0 && ![1,3].includes(o.outer))centered('outer',...capes[o.outer]);
 legs(c,o,get);
 c.save();c.translate(0,2);hairstyle(c,o,false);c.restore();neckAndArms(c,false,o);
 if(o.dress>=0){
  withDepth(c,()=>c.drawImage(fitted('dress',o.dress,o.tones.dress),-200,100,400,480),2.8,2,.21);
 }else{
  withDepth(c,()=>c.drawImage(fitted('top',o.top,o.tones.top),-200,100,400,480),1,1,.18);
  if(o.skirt>=0)withDepth(c,()=>centered('skirt',[166,174,174,177,184,180][o.skirt],194,[163,162,149,152,163,170][o.skirt]),2,1);
  else {
   const [w,h]=[[91,337],[113,123],[108,329],[134,346]][o.pants];
   withDepth(c,()=>centered('pants',w,194,h),2,1);
  }
 }
 neckAndArms(c,true,o);
 if(o.outer===1||o.outer===3)withDepth(c,()=>centered('outer',...capes[o.outer]));
 if(o.necklace>=0){
  const w=[46,46,46,46,34,48][o.necklace],h=[43,43,32,42,23,46][o.necklace];
  const high=o.necklace===4, y=high?100:103;
  clipped(c,'M-18 108 Q0 111 18 108 L34 117 V158 H-34 V117Z',()=>withDepth(c,()=>centered('necklace',w,y,h),.8,.55,.43));
 }
 if(o.bag>=0)withDepth(c,()=>{c.save();c.translate(-63,283);c.rotate(.1);centered('bag',67,-1,73);c.restore()});
 if(o.wand>=0)withDepth(c,()=>{c.save();c.translate(61,287);c.rotate(.51);const s=get('wand');centered('wand',152*s.width/s.height,-120,152);c.restore()});
 hands(c,o,get);
 c.save();c.translate(0,2);hairstyle(c,o,true);c.restore();
 if(o.headwear>=0){
  const [w,y,h]=[[75,-6,48],[80,0,43],[80,2,43],[86,4,40],[82,-1,45],[80,-3,46],[44,7,27],[79,4,41]][o.headwear];
  c.save();if(o.headwear===6){c.translate(-30,5);c.rotate(-.43)}
  withDepth(c,()=>centered('headwear',w,y+3,h),1.5,1,.35);c.restore();
 }
 if(o.pet>=0){
  const a=get('pet'),h=[93,83,99,110,94,85][o.pet],w=h*a.width/a.height;
  const x=o.dress<0?92:133;
  shade(c,x,555,w*.7,9,'rgba(39,39,96,.55)');
  withDepth(c,()=>c.drawImage(a,x-w/2,557-h,w,h),2,2,.26);
 }
}
function outfitCanvas(o){
 return memo('model'+JSON.stringify(o),()=>{
  const t=canvasOf(1380,1800),c=t.getContext('2d');
  c.scale(3,3); c.translate(230,20); c.imageSmoothingQuality='high';doll(c,o);return t;
 });
}
function picture(o,w=1200,h=1600){
 const t=canvasOf(w,h),c=t.getContext('2d');
 const im=sprite('background',o.background),n=Math.max(w,h);c.imageSmoothingQuality='high';
 c.drawImage(im,(w-n)/2,(h-n)/2,n,n);
 const a=Math.min(h*.94,w*1.36);c.save();c.translate(w/2,(h-a)*.46+a/30);c.scale(a/600,a/600);doll(c,o);c.restore();
 return t;
}
function mini(c,k,i,scale=.93){
 let t;
 if(k==='sets')t=picture(sets[i].outfit,315,420);
 else if(k==='hair'){
  t=canvasOf(288,348);const ctx=t.getContext('2d');ctx.scale(1.62,1.62);ctx.translate(89,3);
  const look={hair:i,tones:{}};
  hairstyle(ctx,look,false);hairstyle(ctx,look,true);
 }else t=sprite(k,i);
 const cw=c.canvas.width,ch=c.canvas.height,s=Math.min(cw/t.width,ch/t.height)*scale;
 c.drawImage(t,(cw-s*t.width)/2,(ch-s*t.height)/2,s*t.width,s*t.height);
}
