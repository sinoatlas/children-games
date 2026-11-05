export const VERSION = '1.0.1';
export const WIDTH = 1024;
export const HEIGHT = 1536;
export const categories = [
  { id: 'hair', name: '头发', icon: 'hair' }, { id: 'headwear', name: '头饰', icon: 'crown', removable: true },
  { id: 'top', name: '上衣', icon: 'top' }, { id: 'dress', name: '长裙', icon: 'dress', removable: true },
  { id: 'skirt', name: '短裙', icon: 'skirt' }, { id: 'outer', name: '罩衣', icon: 'cape', removable: true },
  { id: 'gloves', name: '手套', icon: 'glove', removable: true }, { id: 'necklace', name: '项链', icon: 'necklace', removable: true },
  { id: 'bag', name: '手提包', icon: 'bag', removable: true }, { id: 'wand', name: '魔法杖', icon: 'wand', removable: true },
  { id: 'shoes', name: '鞋子', icon: 'shoe' }, { id: 'pants', name: '裤子', icon: 'pants' },
  { id: 'background', name: '背景', icon: 'landscape' },
];

const names = {
  hair: ['冰雪侧辫', '优雅盘发', '柔顺长发', '波浪长发', '半扎公主发', '双束编辫', '花环编发', '俏皮马尾'],
  headwear: ['水晶冰冠', '银色雪花冠', '珍珠发箍', '樱花花冠', '蝴蝶王冠', '金色星冠', '蓝缎蝴蝶结', '银叶发箍'],
  top: ['冰晶小上衣', '珍珠泡泡袖', '樱花小衫', '紫蝶短上衣', '星光小披领', '薄荷绣花衫'],
  dress: ['经典冰蓝裙', '白雪水晶裙', '樱花蓬蓬裙', '紫蝶纱裙', '星河长裙', '彩虹花瓣裙', '珍珠舞会裙', '湖光绣花裙', '玫瑰缎面裙', '极光冰晶裙'],
  skirt: ['冰蓝纱短裙', '珍珠百褶裙', '樱花花瓣裙', '紫蝶蓬裙', '金星缎裙', '薄荷蕾丝裙'],
  outer: ['雪花透明披风', '白雪短斗篷', '樱花纱罩衣', '紫蝶轻披肩', '星空长披风', '湖光绣花罩衣'],
  gloves: ['冰蓝长手套', '白色蕾丝手套', '樱粉短手套', '紫晶长手套'],
  necklace: ['雪花项链', '水滴项链', '珍珠项链', '蝴蝶项链', '紫晶颈链', '星星项链'],
  bag: ['冰晶手提包', '珍珠小包', '花朵小包', '紫缎雪花包'],
  wand: ['冰雪魔法杖', '紫星魔法杖', '蝴蝶魔法杖', '金星魔法杖', '晶花魔法杖', '水滴魔法杖'],
  shoes: ['冰晶公主鞋', '珍珠芭蕾鞋', '粉缎蝴蝶鞋', '紫晶公主鞋', '白雪短靴', '雪花绒鞋'],
  pants: ['冰蓝长裤', '白雪短裤', '紫晶灯笼裤', '薄荷绣花裤'],
  background: ['冰雪城堡', '水晶冰宫', '春日花园', '星空露台', '缤纷花田', '静谧湖畔'],
};

const themes = ['冰雪', '水晶', '樱花', '蝴蝶', '星空', '彩虹'];
const frame = (asset, index, columns, rows, destination, z, extra = {}) => ({ asset, source: [index % columns / columns, Math.floor(index / columns) / rows, 1 / columns, 1 / rows], destination, normalized: true, z, ...extra });
// This painted sheet has different row heights. Calibrated crops keep the next
// garment's waistband out of each texture and line all bottoms up at the waist.
function separateFrame(index, destination, z) {
  const rows = [0, 260, 520, 785, 1125, 1402];
  const row = Math.floor(index / 4), column = index % 4;
  const top = [273, 271, 538, 541, 538, 539, 796, 826, 798, 798];
  const bottom = [506, 505, 774, 767, 771, 774, 1115, 1053, 1113, 1114];
  let x = Math.floor(column * 1122 / 4), y = rows[row];
  let width = Math.floor((column + 1) * 1122 / 4) - x, height = rows[row + 1] - y;
  if (index >= 6 && index < 16) { y = top[index - 6]; height = bottom[index - 6] - y; }
  if (index >= 12 && index < 16) { x += [90, 28, 77, 46][index - 12]; width = [109, 228, 125, 173][index - 12]; }
  return { asset: 'separates-atlas.png', source: [x, y, width, height], destination, normalized: false, z };
}
function partsFor(category, i) {
  if (category === 'background') return [frame('backgrounds-atlas.png', i, 3, 2, [0, 0, WIDTH, HEIGHT], 0, { cover: true })];
  if (category === 'headwear') return [frame('jewelry-atlas.png', i, 4, 4, [369, 48, 286, 154], 100)];
  if (category === 'necklace') return [frame('jewelry-atlas.png', i + 8, 4, 4, [430, 331, 164, 150], 76)];
  if (category === 'bag') return [frame('props-atlas.png', i, 4, 4, [287, 724, 180, 210], 82)];
  if (category === 'wand') return [frame('props-atlas.png', i + 4, 4, 4, [500, 420, 180, 410], 82, { rotation: 18, pivot: [590, 748] })];
  if (category === 'shoes') return [frame('props-atlas.png', i + 10, 4, 4, [389, 1330, 246, 190], 34)];
  if (category === 'hair') return i === 0 ? [{ asset: 'mother.png', source: [0, 0, 1, 1], normalized: true, destination: [95, 64, 667, 1376], z: 94, region: 'classicHair', thumbnail: [317, 0, 257, 485] }] : [frame('hair-atlas.png', i, 4, 2, [202, 163 - [81, 83, 77, 75, 85, 83, 87, 96][i] * 500 / 443.5, 620, 500], 28), frame('hair-atlas.png', i, 4, 2, [202, 163 - [81, 83, 77, 75, 85, 83, 87, 96][i] * 500 / 443.5, 620, 500], 94, { region: 'hairFront' })];
  if (category === 'dress') return [frame('dresses-atlas.png', i, 5, 2, [205, 339, 614, 1167], 60, { upperScale: 1.7, waistScale: 1.6, waistSource: .28, waistTarget: .232 })];
  if (category === 'top') return [separateFrame(i, [314, 340, 396, 305], 51)];
  if (category === 'skirt') return [separateFrame(i + 6, [272, 610, 480, 455], 60)];
  if (category === 'pants') { const width = [285, 300, 320, 416][i]; return [separateFrame(i + 12, [512 - width / 2, 610, width, i === 1 ? 440 : 820], 35)]; }
  if (category === 'gloves') { const left = separateFrame(i + 16, [338, i === 0 || i === 3 ? 530 : 660, 72, i === 0 || i === 3 ? 260 : 130], 80); const right = { ...left, source: [...left.source], destination: [579, left.destination[1] + 25, 72, left.destination[3]] }; left.source[2] /= 2; right.source[0] += right.source[2] / 2; right.source[2] /= 2; return [left, right]; }
  const capeRect = i === 1 ? [176, 290, 672, 510] : i === 3 ? [176, 260, 672, 600] : [176, 240, 672, 1150];
  return [frame('outer-atlas.png', i, 3, 2, capeRect, 18), frame('outer-atlas.png', i, 3, 2, capeRect, 70, { region: 'collar' })];
}

export const items = categories.flatMap(category => names[category.id].map((name, i) => ({ id: `${category.id}-${String(i + 1).padStart(2, '0')}`, category: category.id, name, theme: themes[i % 6], parts: partsFor(category.id, i) })));
export const itemById = Object.fromEntries(items.map(i => [i.id, i]));
export const defaultOutfit = Object.freeze({ hair: 'hair-01', headwear: 'headwear-01', top: 'top-01', dress: 'dress-01', skirt: 'skirt-01', pants: null, outer: 'outer-01', gloves: null, necklace: 'necklace-01', bag: null, wand: 'wand-01', shoes: 'shoes-01', background: 'background-01' });
const preset = (id, name, color, patch) => ({ id, name, color, outfit: { ...defaultOutfit, ...patch } });
export const presets = [
  preset('snow', '冰雪女王', '#8ddcf1', {}),
  preset('crystal', '水晶舞会', '#b3d6ee', { hair: 'hair-02', headwear: 'headwear-02', dress: 'dress-02', outer: 'outer-02', necklace: 'necklace-03', shoes: 'shoes-02', background: 'background-02', bag: 'bag-02', wand: null }),
  preset('blossom', '樱花花园', '#f1b5cd', { hair: 'hair-05', headwear: 'headwear-04', dress: 'dress-03', outer: 'outer-03', necklace: 'necklace-04', shoes: 'shoes-03', background: 'background-03', bag: 'bag-03', wand: 'wand-03' }),
  preset('butterfly', '蝴蝶仙境', '#c6b2ea', { hair: 'hair-04', headwear: 'headwear-05', dress: 'dress-04', outer: 'outer-04', necklace: 'necklace-05', shoes: 'shoes-04', background: 'background-05', bag: 'bag-04', wand: 'wand-02' }),
  preset('stars', '星空魔法', '#a3b7e9', { hair: 'hair-07', headwear: 'headwear-06', dress: 'dress-05', outer: 'outer-05', necklace: 'necklace-06', shoes: 'shoes-01', background: 'background-04', wand: 'wand-04' }),
  preset('picnic', '湖畔春游', '#abe0cc', { hair: 'hair-08', headwear: 'headwear-08', dress: null, top: 'top-06', skirt: null, pants: 'pants-04', outer: null, necklace: 'necklace-02', shoes: 'shoes-06', background: 'background-06', bag: 'bag-01', wand: null }),
];
