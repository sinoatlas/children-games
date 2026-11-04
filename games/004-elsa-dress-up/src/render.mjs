import { HEIGHT, WIDTH, itemById, VERSION } from './catalog.mjs';
const resourceVersion = new URL(import.meta.url).searchParams.get('v') || VERSION;

export function resolveAsset(name, moduleURL = import.meta.url) {
  return new URL(`../assets/${name}`, moduleURL).href;
}

const imageCache = new Map();
const overlayCache = new WeakMap();

function overlayTexture(image, region) {
  if (!['hands', 'grip', 'classicHair', 'face'].includes(region)) return image;
  const key = region === 'grip' ? 'hands' : region;
  if (!overlayCache.has(image)) overlayCache.set(image, new Map());
  const cache = overlayCache.get(image);
  if (!cache.has(key)) {
    const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
      if (['classicHair', 'face'].includes(key) && y < 245) continue;
      const i = (y * canvas.width + x) * 4;
      const r = pixels.data[i], g = pixels.data[i + 1], b = pixels.data[i + 2];
      const keep = ['hands', 'face'].includes(key) ? r > b + 4 && r > g + 7 : r + 8 >= b && g + 12 >= b;
      if (!keep) pixels.data[i + 3] = 0;
    }
    ctx.putImageData(pixels, 0, 0); cache.set(key, canvas);
  }
  return cache.get(key);
}
export function loadImage(name) {
  if (!imageCache.has(name)) {
    const promise = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = async () => { try { if (image.decode) await image.decode(); resolve(image); } catch (error) { reject(error); } };
      image.onerror = () => reject(new Error(`Could not load ${name}`));
      image.src = `${resolveAsset(name)}?v=${resourceVersion}`;
    }).catch(error => { imageCache.delete(name); throw error; });
    imageCache.set(name, promise);
  }
  return imageCache.get(name);
}

const body = (region, z, filter) => ({ asset: 'mother.png', source: [0, 0, 1, 1], destination: [95, 64, 667, 1376], normalized: true, z, role: 'body', region, filter });
export function collectParts(outfit) {
  const parts = [{ role: 'shadow', z: 10 }, body('foundation', 30, 'saturate(.12) brightness(1.65)'), body('face', 31), body('hands', 32)];
  if (!outfit.dress && (outfit.skirt || outfit.pants === 'pants-02')) parts.push({ role: 'legs', z: 30 });
  for (const [category, id] of Object.entries(outfit)) {
    if (outfit.dress && ['top', 'skirt', 'pants'].includes(category)) continue;
    const item = itemById[id];
    if (!item) continue;
    for (const part of item.parts) parts.push({ ...part, itemId: id });
  }
  if (outfit.bag || outfit.wand) {
    const gloves = itemById[outfit.gloves];
    if (gloves) for (const part of gloves.parts) parts.push({ ...part, z: 88, role: 'grip', region: 'grip' });
    else parts.push({ ...body('hands', 88), role: 'grip', region: 'grip' });
  }
  return parts.sort((a, b) => a.z - b.z);
}

export async function loadOutfit(outfit) {
  const names = [...new Set(collectParts(outfit).map(p => p.asset).filter(Boolean))];
  return new Map(await Promise.all(names.map(async name => [name, await loadImage(name)])));
}

export function createLatestLoader(load) {
  let generation = 0;
  return async (value, commit, onError = () => {}) => {
    const mine = ++generation;
    try {
      const assets = await load(value);
      if (mine !== generation) return false;
      commit(value, assets);
      return true;
    } catch (error) {
      if (mine === generation) onError(error);
      return false;
    }
  };
}

function sourceRect(part, image) {
  const [x, y, w, h] = part.source;
  return part.normalized ? [x * image.width, y * image.height, w * image.width, h * image.height] : [x, y, w, h];
}

function clipRegion(ctx, region) {
  if (region === 'collar') { ctx.beginPath(); ctx.moveTo(340,385); ctx.quadraticCurveTo(390,330,460,340); ctx.lineTo(475,355); ctx.quadraticCurveTo(512,390,549,355); ctx.lineTo(564,340); ctx.quadraticCurveTo(634,330,684,385); ctx.lineTo(660,418); ctx.quadraticCurveTo(615,381,560,392); ctx.quadraticCurveTo(512,426,464,392); ctx.quadraticCurveTo(408,381,364,418); ctx.closePath(); ctx.clip(); }
  const point = (x, y) => [95 + x * 667 / 702, 64 + y * 1376 / 1448];
  const polygon = points => { ctx.moveTo(...point(...points[0])); for (const p of points.slice(1)) ctx.lineTo(...point(...p)); ctx.closePath(); };
  if (region === 'face') { ctx.beginPath(); const [x, y] = point(433, 166); ctx.ellipse(x, y, 83 * 667 / 702, 98 * 1376 / 1448, 0, 0, Math.PI * 2); polygon([[399,230],[467,230],[470,310],[496,352],[363,352],[403,305]]); ctx.clip(); }
  if (region === 'foundation') { ctx.beginPath(); polygon([[307,291],[355,313],[335,503],[305,696],[276,706],[285,561],[296,409]]); polygon([[516,302],[558,304],[576,524],[557,685],[529,701],[517,549]]); ctx.clip(); }
  if (region === 'hands' || region === 'grip') { ctx.beginPath(); polygon([[276,671],[312,684],[310,726],[298,765],[281,759],[272,712]]); polygon([[515,665],[553,674],[548,725],[514,790],[499,778],[514,728],[502,711]]); ctx.clip(); }
  if (region === 'classicHair') { ctx.beginPath(); const [x, y] = point(433, 143); ctx.ellipse(x, y, 110 * 667 / 702, 145 * 1376 / 1448, 0, 0, Math.PI * 2); polygon([[489,198],[524,221],[521,276],[509,318],[511,350],[501,383],[503,407],[485,450],[479,489],[465,479],[469,438],[459,409],[466,374],[461,337],[475,292],[475,247]]); ctx.clip(); }
}

export function drawPart(ctx, part, image) {
  if (part.asset === 'mother.png') image = overlayTexture(image, part.region);
  let [sx, sy, sw, sh] = sourceRect(part, image);
  const [dx, dy, dw, dh] = part.destination;
  if (part.cover) {
    const ratio = dw / dh;
    if (sw / sh > ratio) { const next = sh * ratio; sx += (sw - next) / 2; sw = next; }
    else { const next = sw / ratio; sy += (sh - next) / 2; sh = next; }
  }
  ctx.save();
  if (part.region) clipRegion(ctx, part.region);
  if (part.opacity !== undefined) ctx.globalAlpha = part.opacity;
  if (part.filter) ctx.filter = part.filter;
  if (part.rotation) { const [x, y] = part.pivot; ctx.translate(x, y); ctx.rotate(part.rotation * Math.PI / 180); ctx.translate(-x, -y); }
  if (part.flip) { ctx.translate(dx * 2 + dw, 0); ctx.scale(-1, 1); }
  if (part.upperScale) {
    const step = 2;
    for (let row = 0; row < sh; row += step) {
      const height = Math.min(step + .25, sh - row);
      const scale = 1 + (part.upperScale - 1) * Math.max(0, 1 - row / sh / .31);
      const width = dw * scale;
      const mapY = t => t <= part.waistSource ? t * part.waistTarget / part.waistSource : part.waistTarget + (t - part.waistSource) * (1 - part.waistTarget) / (1 - part.waistSource);
      const y = mapY(row / sh); const nextY = mapY((row + height) / sh);
      ctx.drawImage(image, sx, sy + row, sw, height, dx + (dw - width) / 2, dy + y * dh, width, (nextY - y) * dh + .15);
    }
  } else ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

export function drawScene(canvas, outfit, assets) {
  if (canvas.width !== WIDTH || canvas.height !== HEIGHT) { canvas.width = WIDTH; canvas.height = HEIGHT; }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  for (const part of collectParts(outfit)) {
    if (part.role === 'shadow') {
      ctx.save(); ctx.translate(512, 1434); ctx.scale(1, .18); ctx.fillStyle = 'rgba(67,70,112,.15)'; ctx.beginPath(); ctx.ellipse(0, 0, 130, 70, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else if (part.role === 'legs') {
      for (const x of [468, 568]) {
        ctx.save(); ctx.beginPath(); ctx.moveTo(x - 31, 948); ctx.bezierCurveTo(x - 38, 1060, x - 29, 1160, x - 24, 1240); ctx.bezierCurveTo(x - 21, 1320, x - 17, 1375, x - 14, 1433); ctx.lineTo(x + 14, 1433); ctx.bezierCurveTo(x + 17, 1375, x + 24, 1300, x + 27, 1240); ctx.bezierCurveTo(x + 33, 1150, x + 31, 1060, x + 31, 948); ctx.closePath();
        const skin = ctx.createLinearGradient(x - 36, 0, x + 36, 0); skin.addColorStop(0, '#cba5aa'); skin.addColorStop(.28, '#ecd0cf'); skin.addColorStop(.58, '#f5dedd'); skin.addColorStop(1, '#d3b0b3'); ctx.fillStyle = skin; ctx.fill(); ctx.restore();
      }
    } else if (assets.has(part.asset)) drawPart(ctx, part, assets.get(part.asset));
  }
}

export async function drawThumbnail(canvas, item) {
  const part = item.parts[0];
  const image = await loadImage(part.asset);
  const ctx = canvas.getContext('2d');
  const [sx, sy, sw, sh] = part.thumbnail || sourceRect(part, image);
  const gap = item.category === 'background' ? 0 : 5;
  const scale = Math.min((canvas.width - gap * 2) / sw, (canvas.height - gap * 2) / sh);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, sx, sy, sw, sh, (canvas.width - sw * scale) / 2, (canvas.height - sh * scale) / 2, sw * scale, sh * scale);
}

export async function exportScene(outfit) {
  const assets = await loadOutfit(outfit);
  const canvas = document.createElement('canvas');
  drawScene(canvas, outfit, assets);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export failed')), 'image/png'));
}
