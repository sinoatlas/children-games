// Visual review for standalone dress-up games. Requires Node, Playwright and Chromium.
// Usage: node scripts/preview_dressup.cjs 005-mulan-wardrobe
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function main(id) {
  const root = path.resolve(__dirname, '..');
  const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
  const entry = read(path.join(root, 'catalog.json')).games.find(g => g.id === id && g.type === 'web');
  if (!entry) throw new Error('Pass a registered web game ID, e.g. 005-mulan-wardrobe');
  const game = path.join(root, entry.path);
  const meta = read(path.join(game, 'game.json'));
  const out = path.join(game, 'tmp', 'fit-review', meta.version);
  fs.mkdirSync(out, {recursive:true});
  const browser = await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p = await browser.newPage({viewport:{width:1440, height:900}, reducedMotion:'reduce'});
    await p.route(/^https?:/, route => route.abort());
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(pathToFileURL(path.join(game,meta.files.web_entry)).href);
    await p.waitForSelector('body.ready', {timeout:20000});
    // Adapt this function for games using different category IDs or a different renderer.
    const index = await p.evaluate(() => {
      const groups = {full:[], collars:[], hair:[], sets:[]};
      const neutral = structuredClone(initial);
      for (const k of optional) neutral[k] = -1;
      neutral.tones = {};
      for (const key of ['dress','top']) {
        for (const [i,item] of wardrobe[key].entries()) {
          const outfit = pick(neutral,key,i);
          const sample = {label:item.name,outfit};
          groups.full.push(sample);
          groups.collars.push(sample);
        }
      }
      for (const [i,item] of wardrobe.hair.entries()) {
        groups.hair.push({label:item.name,outfit:pick(neutral,'hair',i)});
      }
      groups.sets = sets.map(s => ({label:s.name,outfit:s.outfit}));
      return groups;
    });
    const counts = {};
    for (const [kind,items] of Object.entries(index)) {
      const close = kind==='hair' || kind==='collars';
      const cols = close ? 4 : 5, rows = close ? 4 : 3;
      const capacity = cols*rows;
      for (let start=0;start<items.length;start+=capacity) {
        const data = await p.evaluate(({batch,cols,close,start}) => {
          const cellW = close ? 308 : 255;
          const cellH = close ? 310 : 340;
          const stride = cellH+37;
          const canvas = document.createElement('canvas');
          canvas.width = cellW*Math.min(cols,batch.length);
          canvas.height = stride*Math.ceil(batch.length/cols);
          const c = canvas.getContext('2d');
          c.imageSmoothingQuality = 'high';
          c.fillStyle = '#fbf6ec';
          c.fillRect(0,0,canvas.width,canvas.height);
          batch.forEach(({outfit,label},i) => {
            const x=i%cols*cellW,y=Math.floor(i/cols)*stride;
            const art=picture(outfit,600,800);
            if (close) c.drawImage(art,146,0,308,310,x,y,cellW,cellH);
            else c.drawImage(art,x,y,cellW,cellH);
            c.fillStyle='#4d382d';
            c.font='bold 17px "Microsoft YaHei", "PingFang SC", sans-serif';
            c.textAlign='center';
            c.fillText((i+start+1)+'  '+label,x+cellW/2,y+cellH+24,cellW-8);
          });
          return canvas.toDataURL('image/jpeg',.95).split(',')[1];
        }, {batch:items.slice(start,start+capacity),cols,close,start});
        const name = kind+'-'+(1+start/capacity)+'.jpg';
        fs.writeFileSync(path.join(out,name),Buffer.from(data,'base64'));
      }
      counts[kind]=items.length;
    }
    if (errors.length) throw new Error(errors.join(' / '));
    fs.writeFileSync(path.join(out,'index.json'), JSON.stringify({id,version:meta.version,counts},null,2)+'\n');
    console.log(out,counts);
  } finally {
    await browser.close();
  }
}
main(process.argv[2]).catch(e=>{console.error(e.message);process.exitCode=1});
