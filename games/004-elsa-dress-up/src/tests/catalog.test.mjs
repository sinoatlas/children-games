import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const expected = { hair: 8, headwear: 8, top: 6, dress: 10, skirt: 6, outer: 6, gloves: 4, necklace: 6, bag: 4, wand: 6, shoes: 6, pants: 4, background: 6 };
const load = async () => {
  assert.ok(existsSync(new URL('../catalog.mjs', import.meta.url)), 'Wardrobe catalog is missing');
  return import('../catalog.mjs');
};

test('wardrobe offers exactly the 13 requested categories and 80 distinct items', async () => {
  const { categories, items } = await load();
  assert.deepEqual(Object.fromEntries(categories.map(c => [c.id, items.filter(i => i.category === c.id).length])), expected);
  assert.equal(items.length, 80);
  assert.equal(new Set(items.map(i => i.id)).size, 80);
});

test('every wearable and background resolves to a real source image with usable coordinates', async () => {
  const { items } = await load();
  for (const item of items) {
    assert.ok(item.name && item.parts.length > 0, item.id);
    for (const part of item.parts) {
      assert.ok(existsSync(new URL(`../../assets/${part.asset}`, import.meta.url)), `${item.id}: ${part.asset}`);
      assert.ok(part.source.length === 4 && part.source[2] > 0 && part.source[3] > 0, item.id);
      assert.ok(part.destination.length === 4 && part.destination[2] > 0 && part.destination[3] > 0, item.id);
      assert.ok(Number.isFinite(part.z), item.id);
    }
  }
});

test('six complete presets and the opening outfit reference existing wardrobe items', async () => {
  const { presets, defaultOutfit, itemById } = await load();
  assert.equal(presets.length, 6);
  for (const outfit of [defaultOutfit, ...presets.map(p => p.outfit)]) {
    for (const id of Object.values(outfit).filter(Boolean)) assert.ok(itemById[id], id);
    assert.ok(outfit.hair && outfit.background && (outfit.dress || (outfit.top && (outfit.skirt || outfit.pants))));
  }
});
