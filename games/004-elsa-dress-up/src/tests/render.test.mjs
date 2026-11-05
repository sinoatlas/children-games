import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const load = async () => { assert.ok(existsSync(new URL('../render.mjs', import.meta.url)), 'Scene renderer is missing'); return import('../render.mjs'); };

test('a long dress hides separates and draws over shoes while grip fingers draw over props', async () => {
  const { collectParts } = await load();
  const { defaultOutfit } = await import('../catalog.mjs');
  const parts = collectParts({ ...defaultOutfit, bag: 'bag-01' });
  assert.ok(!parts.some(p => p.itemId === 'top-01' || p.itemId === 'skirt-01'));
  assert.ok(parts.findIndex(p => p.itemId === 'shoes-01') < parts.findIndex(p => p.itemId === 'dress-01'));
  assert.ok(parts.findIndex(p => p.role === 'grip') > parts.findIndex(p => p.itemId === 'bag-01'));
  assert.ok(parts.every((p, i) => i === 0 || p.z >= parts[i - 1].z));
});

test('source images resolve under the game subpath rather than the website root', async () => {
  const { resolveAsset } = await load();
  assert.equal(resolveAsset('mother.png', 'https://youyoustar.cn/prince/src/render.mjs'), 'https://youyoustar.cn/prince/assets/mother.png');
  assert.equal(resolveAsset('mother.png', 'http://localhost:5181/prince/src/render.mjs'), 'http://localhost:5181/prince/assets/mother.png');
});

test('a late earlier load cannot replace a newer selection', async () => {
  const { createLatestLoader } = await load();
  let finishOld;
  const displayed = [];
  const select = createLatestLoader(value => value === 'old' ? new Promise(resolve => { finishOld = resolve; }) : Promise.resolve(value));
  const old = select('old', value => displayed.push(value));
  await select('new', value => displayed.push(value));
  finishOld('old'); await old;
  assert.deepEqual(displayed, ['new']);
});

test('failed image loading leaves the previous scene intact and permits retry', async () => {
  const { createLatestLoader } = await load();
  let visible = 'previous'; let errors = 0;
  const select = createLatestLoader(value => value === 'bad' ? Promise.reject(new Error('offline')) : Promise.resolve(value));
  assert.equal(await select('bad', value => { visible = value; }, () => errors++), false);
  assert.equal(visible, 'previous'); assert.equal(errors, 1);
  assert.equal(await select('recovered', value => { visible = value; }), true);
  assert.equal(visible, 'recovered');
});

test('updo back hair stays behind the neck while front hair stays above clothing', async () => {
 const { collectParts } = await load(); const { defaultOutfit } = await import('../catalog.mjs');
 for (const hair of ['hair-02','hair-07']) { const parts = collectParts({...defaultOutfit,hair}); const layers=parts.filter(p=>p.itemId===hair); assert.equal(layers.length,2); assert.ok(layers[0].z < parts.find(p=>p.role==='neckline').z); assert.ok(layers[1].z > parts.find(p=>p.itemId==='dress-01').z); assert.equal(layers[1].region,'hairFront'); }
});
