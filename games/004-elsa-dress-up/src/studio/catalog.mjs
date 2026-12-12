// 素材图集中的像素框。坐标均从左上角量起，不按平均行高切图。
export const rects = {
  "places.png":[[3,3,506,506],[515,3,506,506],[1027,3,506,506],[3,515,506,506],[515,515,506,506]],
  "silk.png":[[0,38,619,1187],[620,36,634,1189]],
  "dresses-atlas.png": [[19,9,376,376],[425,8,355,378],[810,9,363,376],[1200,8,368,378],[1595,9,367,375],[12,404,385,378],[397,404,391,379],[806,404,372,378],[1193,404,384,378],[1589,404,381,378]],
  "gown.png": [[2,7,380,486],[388,15,379,479],[774,5,375,489],[1157,11,374,484],[3,512,380,501],[388,522,378,495],[770,522,382,493],[1152,512,381,502]],
  "hair-atlas.png": [[117,12,221,428],[556,19,218,308],[974,13,269,424],[1394,9,311,427],[77,456,287,417],[558,458,214,421],[999,458,220,302],[1383,450,270,429]],
  "jewelry-atlas.png": [[33,26,259,222],[334,41,277,196],[650,48,268,196],[955,57,289,182],[27,348,280,186],[339,340,281,190],[670,381,238,150],[956,350,294,185],[39,615,247,281],[351,618,249,261],[653,621,259,205],[967,619,255,260],[26,980,275,203],[345,943,258,259]],
  "outer-atlas.png": [[46,22,464,468],[533,68,473,316],[1025,21,471,472],[44,591,453,380],[521,523,481,470],[1035,523,448,473]],
  "props-atlas.png": [[36,18,247,269],[351,19,244,266],[662,22,245,264],[964,19,269,266],[92,320,135,295],[392,320,164,294],[689,334,191,279],[1024,320,165,294],[90,634,144,297],[394,634,153,297],[656,649,256,263],[972,647,255,265],[25,963,270,270],[338,962,267,271],[667,960,235,268],[955,975,286,254]],
  "separates-atlas.png": [[62,11,171,232],[299,27,255,199],[574,25,265,207],[857,21,256,196],[20,268,251,235],[341,271,159,231],[562,273,268,233],[854,271,250,233],[17,538,251,236],[287,541,267,226],[566,538,270,233],[849,539,266,235],[90,796,109,318],[309,826,227,227],[638,799,125,314],[887,798,173,315],[48,1139,189,253],[305,1176,218,206],[589,1195,214,182],[885,1139,175,256]],
  "pet.png": [[49,6,391,479],[565,48,399,428],[1078,1,413,488],[74,500,348,504],[531,500,423,502],[1087,532,373,470]],
  "wing.png": [[16,4,739,250],[792,5,721,249],[9,257,751,250],[776,258,753,240],[12,513,745,229],[783,501,739,249],[11,752,747,267],[777,752,751,267]],
  "reference.jpg": [[128,8,86,181]],
  "bg.png": [[0,0,1254,1254]],
  "backgrounds-atlas.png": [[3,3,506,506],[515,3,506,506],[1027,3,506,506],[3,515,506,506],[515,515,506,506],[1027,515,506,506]],
};
const shelf = {
 dress:['连衣裙','冰晶之心 桃花朵朵 蝶影轻纱 月光星河 金色玫瑰 翡翠森林 冬日红绒 人鱼之歌 彩虹花瓣 银雪舞会 暮蓝星海 晨露珍珠 春日雏菊 玫瑰缎带 极光水晶 桃花锦绣 莓果甜心 青花瓷语'],
 outer:['披风','飞雪轻纱 雪绒斗篷 落樱花雨 蝶翼披肩 流星夜幕 绿野花藤'],
 hair:['发型','冰雪侧辫 典雅盘发 柔顺长发 浪漫卷发 花冠编发 俏皮双辫 花环盘发 高马尾 蓬松编发'],
 headwear:['头饰','水晶冠 雪花皇冠 珍珠发箍 樱花花环 紫蝶花冠 金星王冠 蓝色丝结 银叶发带'],
 top:['上衣','冰晶上衣 奶油泡袖 樱花小衫 紫蝶短衫 星星衬衣 雏菊背心'],
 skirt:['半裙','冰蓝纱裙 珍珠百褶 樱花花瓣 紫蝶蓬裙 金星缎裙 薄荷蕾丝'],
 pants:['裤子','冰蓝长裤 珍珠短裤 紫晶灯笼裤 绿野长裤'],
 shoes:['鞋子','冰晶舞鞋 珍珠鞋 蝴蝶缎鞋 紫晶小鞋 白雪短靴 雪花绒鞋'],
 necklace:['项链','雪花吊坠 蓝水晶 珍珠链 蝴蝶坠 紫晶颈链 金星项链'],
 gloves:['手套','冰蓝长纱 珍珠蕾丝 樱粉短缎 紫晶长纱'],
 bag:['手包','冰晶手包 珍珠小包 樱花小包 紫缎雪花'],
 wand:['魔法杖','冰霜之杖 紫星之杖 蝶梦之杖 金色流星 纯白花语 海洋之心'],
 wing:['翅膀','冰晶之翼 蔷薇蝶翼 天鹅羽翼 月夜星辰 薄荷蜻蜓 凤凰之羽 紫蝶星光 彩虹精灵'],
 pet:['伙伴','小雪狐 垂耳兔 紫晶龙 梅花鹿 星星猫 小企鹅'],
 background:['背景','极光雪境 落日城堡 水晶冰宫 春日花园 星月露台 缤纷花田 静谧湖畔 海底宫殿 梅林灯会 流金舞厅 萤火森林 糖果乐园']
};
export const categories=Object.entries(shelf).map(([id,[name,list]])=>({id,name,count:list.split(' ').length}));
export const gowns=[18,19,3,12,11,15,10,13,5,1,4,6,7,8,9,14,16,17];
const slots={
  dress:['dresses-atlas',0],outer:['outer-atlas',0],hair:['hair-atlas',0],headwear:['jewelry-atlas',0],
  necklace:['jewelry-atlas',8],top:['separates-atlas',0],skirt:['separates-atlas',6],pants:['separates-atlas',12],
  gloves:['separates-atlas',16],bag:['props-atlas',0],wand:['props-atlas',4],shoes:['props-atlas',10],
  pet:['pet',0],wing:['wing',0],background:['backgrounds-atlas',-1]
};
export const items=categories.flatMap(({id:category})=>shelf[category][1].split(' ').map((name,i)=>{
 let [sheet,offset]=slots[category],n=i+offset;
 if(category==='dress'){n=gowns[i]; if(n>=18){sheet='silk';n-=18}else if(n>=10){sheet='gown';n-=10}}
 if(category==='hair' && i===8)n=0;
 if(category==='hair' && !i){sheet='reference';n=0}
 if(category==='background' && !i){sheet='bg';n=0}
 if(category==='background' && i>=7){sheet='places';n=i-7}
 const asset=sheet+(sheet==='reference'?'.jpg':'.png');
 return {category,id:category+'-'+i,i,name,parts:[{asset,source:rects[asset][n]}]};
}));
export const wardrobe=Object.fromEntries(categories.map(({id})=>[id,items.filter(it=>it.category===id)]));
export const optional=['outer','wing','headwear','bag','necklace','gloves','wand','pet'];
export const initial={dress:0,hair:0,headwear:0,necklace:0,outer:0,top:0,skirt:0,pants:-1,shoes:0,gloves:0,bag:-1,wand:-1,wing:-1,background:0,pet:0,tones:{}};
const look=(name,patch)=>({name,...{outfit:{...initial,headwear:-1,necklace:-1,outer:-1,gloves:-1,pet:-1,...patch}}});
export const sets=[
 look('冰雪女王',initial),
 look('春樱花语',{dress:1,hair:4,headwear:3,pet:1,shoes:2,necklace:3,background:3}),
 look('星月魔法',{dress:3,hair:1,headwear:5,wand:3,necklace:5,background:4,wing:3}),
 look('雪夜来信',{dress:6,outer:1,hair:7,shoes:4,pet:5,background:1}),
 look('湖畔精灵',{dress:5,wing:4,hair:2,headwear:7,pet:3,background:6}),
 look('紫蝶之梦',{dress:2,hair:3,headwear:4,wand:2,shoes:3,wing:6,background:5}),
 look('盛夏野餐',{dress:-1,hair:5,headwear:6,top:1,skirt:2,bag:2,shoes:2,pet:4,background:5}),
 look('星际旅行',{dress:-1,hair:7,top:4,skirt:-1,pants:2,wand:1,shoes:3,pet:2,background:4}),
 look('青花舞会',{dress:17,hair:6,necklace:2,gloves:1,headwear:1,shoes:1,background:2}),
 look('珍珠海湾',{dress:7,hair:3,headwear:2,necklace:2,wand:5,background:7,tones:{hair:5}}),
 look('灯火迎春',{dress:15,hair:1,headwear:3,bag:2,pet:1,shoes:2,tones:{hair:7},background:8}),
 look('糖果假日',{dress:-1,top:3,hair:5,skirt:3,bag:3,headwear:6,pet:4,shoes:3,tones:{hair:2},background:11})
];
export const groups=[
 ['礼服','dress',1,'dress','outer','sets'],
 ['发型','hair',3,'hair','headwear'],
 ['衣裤','top',3,'top','skirt','pants','shoes'],
 ['配饰','headwear',5,'headwear','necklace','gloves','bag'],
 ['魔法','wand',1,'wing','wand'],
 ['伙伴','pet',0,'pet'],
 ['背景','background',3,'background']
];
