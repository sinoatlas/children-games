import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const load = async () => {
  assert.ok(existsSync(new URL('../state.mjs', import.meta.url)), 'Wardrobe state logic is missing');
  return import('../state.mjs');
};

test('switching from a dress to separates restores the last complete separates outfit', async () => {
  const { createState, selectItem, clearItem } = await load();
  let s = selectItem(createState(), 'top-03');
  s = selectItem(s, 'pants-02');
  s = selectItem(s, 'dress-05');
  assert.equal(s.outfit.dress, 'dress-05');
  s = clearItem(s, 'dress');
  assert.equal(s.outfit.top, 'top-03');
  assert.equal(s.outfit.pants, 'pants-02');
  assert.equal(s.outfit.skirt, null);
  s = selectItem(selectItem(s, 'dress-06'), 'skirt-04');
  assert.equal(s.outfit.dress, null);
  assert.equal(s.outfit.top, 'top-03');
  assert.equal(s.outfit.skirt, 'skirt-04');
  assert.equal(s.outfit.pants, null);
});

test('undo restores an entire automatic outfit change and does not mutate earlier state', async () => {
  const { createState, selectItem, undo } = await load();
  const original = createState();
  const first = selectItem(original, 'bag-02');
  const second = selectItem(first, 'pants-04');
  assert.equal(original.outfit.bag, null);
  assert.deepEqual(undo(second).outfit, first.outfit);
  assert.equal(second.outfit.pants, 'pants-04');
  assert.equal(undo(createState()).history.length, 0);
});

test('undo history is bounded at 30 complete operations', async () => {
  const { createState, selectItem, undo } = await load();
  let s = createState();
  for (let i = 0; i < 60; i++) s = selectItem(s, `dress-${String(i % 10 + 1).padStart(2, '0')}`);
  assert.equal(s.history.length, 30);
  for (let i = 0; i < 30; i++) s = undo(s);
  assert.equal(s.history.length, 0);
  assert.ok(s.outfit.dress);
});

test('all six presets preserve complete outfits and can be undone', async () => {
  const { createState, applyPreset, undo } = await load();
  const { presets } = await import('../catalog.mjs');
  for (const p of presets) {
    const initial = createState();
    const s = applyPreset(initial, p.id);
    assert.ok(s.outfit.hair && s.outfit.background);
    assert.ok(s.outfit.dress || (s.outfit.top && (s.outfit.skirt || s.outfit.pants)));
    assert.deepEqual(undo(s).outfit, initial.outfit);
  }
});

test('malformed, old-version and unknown-item storage restores a playable complete outfit', async () => {
  const { createState, restore, serialize } = await load();
  for (const text of ['not json', 'null', '[]', '{"version":99}', '{"version":1,"outfit":{"dress":"unknown","hair":"evil"}}']) {
    const s = restore(text);
    assert.ok(s.outfit.hair && s.outfit.background && (s.outfit.dress || (s.outfit.top && (s.outfit.skirt || s.outfit.pants))));
    assert.equal(s.outfit.hair, createState().outfit.hair);
  }
  const s = createState(); s.muted = true;
  assert.equal(restore(serialize(s)).muted, true);
});

test('favorites store descriptions only, avoid duplicates and stop at twelve', async () => {
  const { createState, selectItem, saveFavorite, deleteFavorite, serialize, restore } = await load();
  let s = saveFavorite(createState());
  assert.equal(saveFavorite(s).favorites.length, 1);
  for (let i = 0; i < 13; i++) s = saveFavorite(selectItem(selectItem(s, `dress-${String(i % 10 + 1).padStart(2, '0')}`), `headwear-${String(i % 8 + 1).padStart(2, '0')}`));
  assert.equal(s.favorites.length, 12);
  assert.ok(serialize(s).length < 20000);
  assert.equal(restore(serialize(s)).favorites.length, 12);
  s = deleteFavorite(s, s.favorites[0].id);
  assert.equal(s.favorites.length, 11);
});

test('unknown selections are harmless and essential coverage cannot be cleared', async () => {
  const { createState, selectItem, clearItem } = await load();
  const initial = createState();
  assert.deepEqual(selectItem(initial, 'made-up'), initial);
  const separates = clearItem(initial, 'dress');
  assert.ok(clearItem(separates, 'top').outfit.top);
  assert.ok(clearItem(separates, 'skirt').outfit.skirt || clearItem(separates, 'skirt').outfit.pants);
  assert.ok(clearItem(initial, 'hair').outfit.hair);
});
