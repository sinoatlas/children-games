import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { categories, items, WIDTH, HEIGHT } from '../src/catalog.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const network='https://vignette.wikia.nocookie.net/book-of-heroes-and-villains/images/e/ea/Queen_Elsa.png/revision/latest?cb=20200125184237';
const files=['mother.png','backgrounds-atlas.png','jewelry-atlas.png','props-atlas.png','dresses-atlas.png','separates-atlas.png','outer-atlas.png','hair-atlas.png'];
const assets=[];
for(const name of files){const data=await readFile(resolve(root,'assets',name));assets.push({file:`assets/${name}`,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex'),source:name==='mother.png'?network:'Built-in ImageGen; actual prompts saved in image-prompts.json'});}
const manifest={schema_version:1,canvas:{width:WIDTH,height:HEIGHT},assets,categories:categories.map(c=>({id:c.id,count:items.filter(i=>i.category===c.id).length})),item_count:items.length,items:items.map(({id,category,parts})=>({id,category,parts}))};
await writeFile(resolve(root,'references/asset-layout.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`Recorded ${assets.length} source images, ${categories.length} categories and ${items.length} items`);
