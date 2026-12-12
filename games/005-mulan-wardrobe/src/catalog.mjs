// Bounds in original atlas pixels, right and bottom are exclusive.
export const rects={
 'robes.png':[[0,6,332,750],[345,5,677,749],[687,5,1024,749],[0,774,330,1534],[334,774,683,1535],[689,774,1024,1534]],
 'rides.png':[[1,8,329,718],[313,8,702,718],[698,8,1022,718],[0,753,345,1496],[347,753,682,1497],[653,753,1021,1497]],
 'festival.png':[[28,17,308,723],[308,17,703,723],[686,17,1024,723],[0,767,351,1516],[388,767,612,1515],[617,767,1024,1515]],
 'faces.png':[[15,0,436,463],[445,63,826,398],[888,0,1230,411],[0,435,402,768],[450,422,801,896],[845,432,1263,790],[30,836,378,1224],[477,834,812,1246],[942,793,1225,1226]],
 'pieces.png':[[8,37,258,403],[261,37,515,403],[515,37,759,403],[761,37,1017,403],[9,465,261,850],[262,465,514,850],[515,465,758,850],[758,465,1024,850],[0,889,256,1498],[256,889,514,1498],[514,889,757,1498],[757,889,1024,1498]],
 'lower.png':[[4,7,393,634],[395,7,785,634],[786,7,1197,634],[9,652,398,1298],[410,651,783,1298],[817,652,1170,1299]],
 'charms.png':[[50,0,334,294],[343,10,625,293],[642,1,930,280],[973,1,1227,292],[10,299,314,525],[323,302,621,521],[629,303,938,523],[941,289,1251,525],[51,547,256,805],[355,547,571,812],[667,539,898,808],[989,539,1213,808],[73,818,250,1249],[397,815,542,1250],[661,817,902,1250],[993,816,1209,1249]],
 'adorn.png':[[47,0,281,391],[351,1,588,392],[663,2,900,392],[976,3,1212,391],[47,393,271,729],[340,392,596,729],[662,392,907,729],[971,392,1216,729],[38,731,276,976],[350,730,585,976],[659,730,908,973],[973,729,1212,971],[13,991,290,1240],[308,978,617,1254],[657,984,946,1241],[998,987,1227,1219]],
 'pals.png':[[56,6,351,397],[429,2,836,398],[896,25,1227,398],[23,420,395,792],[440,417,837,802],[891,416,1228,799],[47,796,337,1240],[374,815,829,1246],[837,819,1234,1230]],
 'silks.png':[[1,15,512,503],[512,15,1022,503],[3,527,512,1016],[512,527,1024,1014],[1,1039,512,1526],[512,1039,1024,1526]],
 'courtyard.png':[[0,0,1536,1024]],
 'places.png':[[0,0,625,625],[630,0,1254,625],[0,630,625,1254],[630,630,1254,1254]],
 'scenery.png':[[0,0,625,625],[630,0,1254,625],[0,630,625,1254],[630,630,1254,1254]]
};
export const shelf={
 dress:['衣裙','丹凤朝阳 桃花春信 赤焰银甲 竹影清风 雪岭飞霜 紫藤花语 金桂满枝 碧荷仙子 红梅映雪 星月流光 青岚猎装 兰溪织锦 紫霞金甲 飞天绮梦 枫林秋骑 逐风少年 玄夜流云 锦绣华年'],
 hair:['发式','飒爽马尾 双丸子 云鬓盘花 俏短发 松松侧辫 双环飞燕 低盘云髻 邻家双辫 高束发髻'],
 headwear:['头饰','丹霞花簪 玉兰花簪 碧蝶金钗 紫藤步摇 金凤流苏 碧玉莲冠 星月银冠 朝阳金冠'],
 top:['上衣','春山花信 丹凤护肩 迎春小衫 青花短衫 青竹衣 紫月衣 远行短袄 瑞雪绒衣'],
 skirt:['长裙','桃红牡丹 凤舞长裙 青竹长裙 星月映莲 丁香花影 金盏花田 松间百合'],
 pants:['骑装','赤霞骑装 蓝羽骑装 秋野骑装'],
 ear:['耳坠','红宝石 碧玉珠 小花坠 蓝水滴'],
 necklace:['璎珞','金镶红玉 翡翠珠链 银蓝星芒 桃花珠链'],
 pendant:['腰佩','如意结 青玉环 紫香囊 蓝锦囊'],
 silk:['披帛','火凤飞绫 粉蝶花语 碧水芙蓉 星夜紫绫 云海白纱 金色流霞'],
 fan:['团扇','金凤团扇 梅花团扇 双蝶团扇 月牙团扇'],
 lantern:['花灯','大红灯笼 莲花灯 六角宫灯 小兔灯'],
 pet:['伙伴','铃铛兔 小枣马 竹叶熊猫 小红狐 小白马 团团狗 梅花鹿 丹顶鹤 绣球猫'],
 bird:['飞鸟','春燕 金凤凰 白鹤 黄鹂'],
 background:['风景','木兰庭院 上元灯市 翠竹幽径 关山晓色 雪中梅园 云下草原 荷塘月色 牡丹宫苑 杏花人家']
};
export const gowns=[0,1,6,2,7,3,4,13,14,5,8,12,9,15,10,16,11,17];
const indexMap={
 dress:['robes',0],hair:['faces',0],headwear:['charms',0],top:['pieces',0],skirt:['pieces',8],pants:['lower',3],ear:['charms',8],necklace:['adorn',8],pendant:['charms',12],silk:['silks',0],fan:['adorn',0],lantern:['adorn',4],pet:['pals',0],bird:['adorn',12],background:['courtyard',0]
};
export const categories=Object.entries(shelf).map(([id,[name,names]])=>({id,name,count:names.split(' ').length}));
export const items=categories.flatMap(({id:category})=>shelf[category][1].split(' ').map((name,i)=>{
 let [atlas,offset]=indexMap[category],n=i+offset;
 if(category==='dress'){atlas=['robes','rides','festival'][Math.floor(gowns[i]/6)];n=gowns[i]%6}
 if(category==='skirt'&&i>=4){atlas='lower';n=i-4}
 if(category==='background'&&i>0){atlas=i<5?'places':'scenery';n=(i-1)%4}
 const asset=atlas+'.png';
 return {category,id:category+'-'+i,i,name,parts:[{asset,source:rects[asset][n]}]};
}));
export const wardrobe=Object.fromEntries(categories.map(({id})=>[id,items.filter(it=>it.category===id)]));
export const groups=[
 ['衣裳','dress',0,'dress','silk','sets'],
 ['梳妆','hair',0,'hair','headwear'],
 ['分装','top',4,'top','skirt','pants'],
 ['首饰','headwear',4,'ear','necklace','pendant'],
 ['手持','lantern',1,'fan','lantern'],
 ['伙伴','pet',1,'pet','bird'],
 ['风景','background',1,'background']
];
export const optional=['headwear','ear','necklace','pendant','silk','fan','lantern','pet','bird'];
export const initial={dress:0,hair:0,headwear:0,ear:0,necklace:-1,pendant:-1,top:0,skirt:0,pants:-1,silk:-1,fan:-1,lantern:-1,background:0,pet:0,bird:-1,tones:{}};
const look=(name,patch)=>({name,outfit:{...initial,headwear:-1,ear:-1,pet:-1,...patch}});
export const sets=[
 look('木兰初妆',initial),
 look('春日花信',{dress:1,hair:4,headwear:1,ear:2,fan:1,pet:0,background:8}),
 look('关山飞骑',{dress:2,hair:0,headwear:4,pet:1,background:3,bird:0}),
 look('竹里听风',{dress:3,hair:6,headwear:2,ear:1,fan:2,pet:2,background:2}),
 look('踏雪寻梅',{dress:8,hair:5,headwear:0,pet:4,background:4}),
 look('月夜飞仙',{dress:9,hair:2,headwear:6,ear:3,fan:3,silk:3,background:6}),
 look('灯火团圆',{dress:17,hair:1,headwear:4,lantern:3,pet:8,background:1}),
 look('碧水芙蓉',{dress:7,hair:7,headwear:5,lantern:1,silk:1,background:6,pet:7}),
 look('草原长风',{dress:-1,top:1,skirt:-1,pants:0,hair:8,pet:1,bird:0,background:5}),
 look('织锦人家',{dress:11,hair:4,headwear:1,background:8,pet:5,pendant:1}),
 look('飞天花雨',{dress:13,hair:2,headwear:7,silk:5,background:7,bird:1}),
 look('杏花小雨',{dress:-1,top:4,skirt:6,hair:6,headwear:2,necklace:1,bird:3,background:2,pet:6})
];

// Source coordinates are independent of the camera. The jaw rests lower on open collars.
// Values follow the display order in shelf, not the order in the sprite sheets.
export const figure={
 width:460,height:600,headScale:.84,neckTop:129,waist:242,feet:578,frameScale:1.035,
 collarScale:{dress:.90,top:.86},
 chinY:{
  dress:[143,141,141,141,141,141,143,142,140,141,141,142,142,140,141,141,141,143],
  top:[138,136,139,136,137,137,137,137]
 }
};
