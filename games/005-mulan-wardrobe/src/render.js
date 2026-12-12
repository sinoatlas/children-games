// All layers are anchored to the same 460 × 600 figure. Atlas bounds stay in original pixels.
const sheets={},cache=new Map();
const canvasOf=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
async function prepare(){
 await Promise.all(Object.entries(payload).map(async ([k,url])=>{
  const im=new Image();im.src=url;await im.decode();sheets[k]=im
 }))
}
const colors=[['原色',''],['朱砂','#db3c30'],['桃红','#f0789d'],['紫藤','#9e69d0'],['碧玉','#27a987'],['杏黄','#efa431'],['湖蓝','#339fe1'],['黛青','#253d64']];
const hairColors=[['原色',''],['红棕','#753029'],['桃木','#864354'],['紫檀','#573161'],['墨绿','#153f3d'],['栗色','#794826'],['靛蓝','#2e4162'],['银灰','#90888c']];
function memo(key,draw){
 if(cache.has(key)){const t=cache.get(key);cache.delete(key);cache.set(key,t);return t}
 const t=draw();cache.set(key,t);
 if(cache.size>52)cache.delete(cache.keys().next().value);
 return t
}
// Thin transparent gutters occasionally include the edge of a neighbouring silhouette.
function isolate(d,w,h){
 const N=w*h,mark=new Uint32Array(N),q=new Uint32Array(N);
 let n=0,max=0,id=0;
 for(let i=0;i<N;i++){
  if(mark[i]||d[4*i+3]<24)continue;
  let k=0,len=1;mark[i]=++n;q[0]=i;
  while(k<len){
   const a=q[k++];
   for(const j of [a-1,a+1,a-w,a+w])if(j>=0&&j<N&&!mark[j]&&d[4*j+3]>=24){mark[j]=n;q[len++]=j}
  }
  if(len>max){max=len;id=n}
 }
 for(let i=0;i<N;i++)if(mark[i]&&mark[i]!==id)d[4*i+3]=0
}
function sprite(k,i,t=0){
 if(i<0)return null;
 return memo(k+':'+i+':'+t,()=>{
  const {asset,source:[x,y,r,b]}=wardrobe[k][i].parts[0],w=r-x,h=b-y;
  const im=canvasOf(w,h),c=im.getContext('2d');
  if(t)c.drawImage(sprite(k,i),0,0);
  else c.drawImage(sheets[asset],x,y,w,h,0,0,w,h);
  const trim=!t&&(k==='hair'||k==='dress'||k==='top');
  if(!trim&&!t)return im;
  const pixels=c.getImageData(0,0,w,h),d=pixels.data;
  if(trim)isolate(d,w,h);
  if(t){
   const hair=k==='hair',sw=(hair?hairColors:colors)[t][1].slice(1).match(/../g).map(v=>parseInt(v,16)/255);
   for(let j=0;j<d.length;j+=4){
    if(d[j+3]<3)continue;
    const r=d[j],g=d[j+1],b=d[j+2],v=(.3*r+.59*g+.11*b)/255;
    const skin=r>g&&g>=b-9&&r-b<123&&r>143&&g>85&&g/r>.6&&b/g>.6;
    if(hair){
     const u=j/4,dx=((u%w+x)-heads[i][0]*1.5)/86,dy=((Math.floor(u/w)+y)-heads[i][1]*1.5+95)/101;
     if(skin||dx*dx+dy*dy<.91||r>g*1.8)continue;
     for(let a=0;a<3;a++)d[j+a]=255*(v+(sw[a]-.095)*Math.max(0,1-v)*.68);
    }else{
     if((k==='top'||k==='dress')&&skin)continue;
     const amount=.83*Math.min(1,(Math.max(r,g,b)-Math.min(r,g,b)+45)/76);
     for(let a=0;a<3;a++){
      const value=v<.5?v*2*sw[a]:sw[a]+(1-sw[a])*(v-.5)*2;
      d[j+a]=d[j+a]*(1-amount)+value*255*amount;
     }
    }
   }
  }
  c.putImageData(pixels,0,0);
  if(!t&&(k==='dress'||k==='top'))fitCollar(im,k,i,x,y);
  return im
 })
}
function paintBG(c,im,x,y,w,h){
 const scale=Math.max(w/im.width,h/im.height),sw=w/scale,sh=h/scale;
 const tall=im.width>im.height*1.3;
 const left=(im.width-sw)*(tall?.21:.5);
 c.drawImage(im,left,(im.height-sh)*.52,sw,sh,x,y,w,h)
}
function shadow(c,x,y,rx,ry,alpha=.25){
 c.save();c.translate(x,y);c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(62,24,13,'+alpha+')');g.addColorStop(1,'rgba(72,31,16,0)');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function center(c,img,x,y,w,h=w*img.height/img.width){
 c.drawImage(img,x-w/2,y-h/2,w,h)
}
function contain(c,im,x,y,w,h){
 const s=Math.min(w/im.width,h/im.height);center(c,im,x,y,im.width*s,im.height*s)
}
// Each face has separately registered chin, scale, earlobes, pin and crown.
// Measurements in a 2:3 proof of the source atlas.
const heads=[
 [107,264,.492,54,210,86,310],[425,262,.497,54,207,80,303],[713,266,.492,55,211,88,320],
 [146,506,.488,58,450,91,310],[439,504,.49,56,448,94,310],[713,511,.487,56,453,86,302],
 [151,797,.49,57,737,90,317],[431,794,.465,56,741,89,308],[723,805,.473,57,748,82,312]
];
const mid=figure.width/2,ground=figure.feet;
const topAxes=[135,390,636,890];
// Fit the uppermost part of the collar once per cached sprite. Its width returns
// smoothly to 100% before the shoulder line. Fur-trimmed pieces flare out earlier.
function fitCollar(im,k,i,atlasX,atlasY){
 const dress=k==='dress',m=dress?metrics[gowns[i]]:null;
 const axis=(dress?m[0]:topAxes[i%4])-atlasX;
 const unitsPerRow=dress?(figure.waist-figure.neckTop)/(m[1]-atlasY):(i<4?202:207)/im.height;
 const span=dress?({8:14,14:17}[i]||29):({6:15,7:10}[i]||23);
 const rows=Math.ceil(span/unitsPerRow),w=im.width;
 const slice=canvasOf(w,rows),ctx=slice.getContext('2d');
 for(let j=0;j<rows;j++){
  const u=Math.max(0,(j/rows-.36)/.64);
  const ratio=figure.collarScale[k]+(1-figure.collarScale[k])*u*u*(3-2*u);
  ctx.drawImage(im,0,j,w,1,axis*(1-ratio),j,w*ratio,1)
 }
 const dest=im.getContext('2d');dest.clearRect(0,0,w,rows);dest.drawImage(slice,0,0)
}
function chinFor(o){
 return o.dress>=0?figure.chinY.dress[o.dress]:figure.chinY.top[o.top]
}
function head(c,o,get){
 // A single transform keeps hair, ears and jewellery registered to the chin.
 const chin=chinFor(o);
 c.save();c.translate(mid,chin);c.scale(figure.headScale,figure.headScale);c.translate(-mid,-chin);
 const [cx,cy,s,earX,earY,pinRise,crown]=heads[o.hair];
 const [sx,sy]=wardrobe.hair[o.hair].parts[0].source;
 const img=get('hair'),r=s/1.5;
 const left=mid+(sx-cx*1.5)*r,top=chin+(sy-cy*1.5)*r;
 c.save();c.globalCompositeOperation='source-atop';
 shadow(c,mid,chin-1.5,18,11,.49);c.restore();
 c.save();c.shadowColor='#48231d35';c.shadowBlur=4;c.shadowOffsetY=2;
 c.drawImage(img,left,top,img.width*r,img.height*r);c.restore();
 const ear=get('ear');
 if(ear){
  const w=ear.width/2,h=16.7,dw=w*h/ear.height;
  for(let side=0;side<2;side++)c.drawImage(ear,w*side,0,w,ear.height,mid+(side?1:-1)*earX*s-dw/2,chin+(earY-cy)*s-1,dw,h)
 }
 const pin=get('headwear');
 if(pin){
   c.save();c.shadowColor='#34150869';c.shadowBlur=3;c.shadowOffsetY=1.5;
   if(o.headwear<4){
    const x=mid+27, y=chin-pinRise*.83;
    const w=o.headwear===3?34:36;
    // The needle goes into the hair behind the blossom.
    c.beginPath();c.moveTo(x-w/2,y-w/2-6);c.lineTo(x+w/2+2,y-w/2-6);c.lineTo(x+w/2+2,y+w);c.lineTo(x-3,y+w);c.lineTo(x-4,y+3);c.lineTo(x-w/2,y-2);c.closePath();c.clip();
    center(c,pin,x,y,w);
   }else{
    const y=chin-(crown*.24);
    center(c,pin,mid,y,56)
   }
   c.restore()
 }
 c.restore()
}
// neck centre, belt height, width scale, hand x offsets, hand height in atlas coordinates
const metrics=[
 [164,144,.659,95,92,305],[512,143,.65,91,90,303],[859,143,.65,90,88,304],
 [164,911,.657,91,89,1080],[512,911,.66,90,89,1080],[860,912,.66,90,90,1080],
 [174,171,.573,94,92,312],[515,169,.583,95,91,310],[854,173,.582,94,93,313],
 [174,914,.565,95,95,1061],[513,919,.605,96,93,1060],[853,918,.61,94,93,1062],
 [170,181,.64,89,90,307],[511,163,.662,96,93,303],[864,166,.662,86,85,314],
 [170,929,.668,94,94,1065],[500,936,.665,95,96,1065],[836,920,.64,92,90,1066]
];
function clothes(c,o,get){
 const y0=figure.neckTop,wy=figure.waist;
 let lx,rx,hy;
 if(o.dress>=0){
  const im=get('dress'),[x,y]=wardrobe.dress[o.dress].parts[0].source;
  const [axis,cut,s,l,r,a]=metrics[gowns[o.dress]],top=cut-y,bot=im.height-top,w=im.width*s,left=mid-(axis-x)*s;
  c.drawImage(im,0,0,im.width,top+1,left,y0,w,wy-y0+1);
  c.drawImage(im,0,top,im.width,bot,left,wy,w,ground-wy);
  lx=mid-l*s;rx=mid+r*s;hy=wy+(a-cut)/bot*(ground-wy)
 }else{
  const i=o.top,im=get('top'),[x]=wardrobe.top[i].parts[0].source;
  const axis=topAxes[i%4],s=.546,h=i<4?202:207;
  const bottom=o.pants>=0?'pants':'skirt',n=o[bottom];
  const skirt=get(bottom),[sx]=wardrobe[bottom][n].parts[0].source;
  const waist=bottom==='pants'?[202,602,990][n]:[135,390,636,889,201,601,989][n];
  const sw=bottom==='pants'?[.54,.55,.54][n]:[.612,.61,.61,.61,.566,.56,.56][n];
  const bottomY=[231,243,239,231,234,239,239,237][i];
  const topX=mid-(axis-x)*s;
  // Keep the hem under the waistband while the two sleeves stay above the skirt.
  c.drawImage(im,topX,y0,im.width*s,h);
  c.drawImage(skirt,mid-(waist-sx)*sw,bottomY,skirt.width*sw,ground-bottomY);
  c.save();c.beginPath();c.rect(mid-117,wy-16,79,135);c.rect(mid+38,wy-16,79,135);c.clip();
  c.drawImage(im,topX,y0,im.width*s,h);c.restore();
  lx=mid-60;rx=mid+60;hy=y0+h-17
 }
 const neck=get('necklace');
 if(neck){
  // Tuck the ends under the collar and widen the lower arc across the garment.
  c.save();
  const v=.366,neckY=chinFor(o)+5;
  for(let j=0;j<18;j++){
   const width=15+Math.min(1,j/9)*21;
   const sy=neck.height*(v+(1-v)*j/18);
   c.drawImage(neck,0,sy,neck.width,neck.height*(1-v)/18,mid-width/2,neckY+1.57*j,width,1.74)
  }
  c.restore()
 }
 const detail=get('pendant');if(detail)center(c,detail,mid+18,wy+30,64*detail.width/detail.height,64);
 const lamp=get('lantern');
 if(lamp){c.save();c.translate(lx,hy);c.rotate(.09);center(c,lamp,0,38,83*lamp.width/lamp.height,83);c.restore()}
 const fan=get('fan');
 if(fan){c.save();c.translate(rx,hy);c.rotate(.58);center(c,fan,0,-26,61,103);c.restore()}
}

function doll(c,o){
 // Preserve foot contact while using the empty space above the crown.
 c.save();c.translate(mid,ground);c.scale(figure.frameScale,figure.frameScale);c.translate(-mid,-ground);
 const get=k=>sprite(k,o[k],o.tones[k]||0);
 const silk=get('silk');
 if(silk)center(c,silk,mid,324,339,345);
 shadow(c,mid,ground-6,110,15,.36);
 clothes(c,o,get);
 head(c,o,get);
 const friend=get('pet');
 if(friend){
  const [w,h]=[[82,94],[144,160],[92,100],[102,101],[145,154],[98,104],[111,141],[138,148],[102,83]][o.pet];
  const s=Math.min(w/friend.width,h/friend.height),x=mid+(w>120?116:104),y=582;
  shadow(c,x,y-5,w*.61,8,.38);
  center(c,friend,x,y-friend.height*s/2,friend.width*s,friend.height*s)
 }
 const bird=get('bird');
 if(bird)contain(c,bird,mid-106,166,92,98);
 c.restore()
}
function picture(o,w=1200,h=1600){
 const el=canvasOf(w,h),c=el.getContext('2d');
 c.imageSmoothingQuality='high';paintBG(c,sprite('background',o.background),0,0,w,h);
 c.translate(w/2,h*.015);c.scale(h*.966/600,h*.966/600);c.translate(-mid,0);
 doll(c,o);return el
}
function mini(c,k,i,scale=.93){
 const {width:w,height:h}=c.canvas;
 if(k==='sets'){const t=picture(sets[i].outfit,w,h);c.drawImage(t,0,0);return}
 const im=sprite(k,i);
 if(k==='background'){paintBG(c,im,0,0,w,h);return}
 contain(c,im,w/2,h/2,w*scale,h*scale)
}
