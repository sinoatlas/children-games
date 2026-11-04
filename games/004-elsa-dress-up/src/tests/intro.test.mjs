import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const load = async () => { assert.ok(existsSync(new URL('../intro.mjs', import.meta.url)), 'Dedication animation is missing'); return import('../intro.mjs'); };

test('opening slowly types the exact dedication and eventually enables entry', async () => {
  const { DEDICATION, dedicationFrame } = await load();
  assert.equal(DEDICATION, '献给尤子青的游戏，愿你像艾莎公主一样勇敢，美丽~');
  assert.equal(dedicationFrame(0).text, '');
  assert.ok(dedicationFrame(2500).text.length > 0 && dedicationFrame(2500).text.length < DEDICATION.length);
  assert.equal(dedicationFrame(20000).text, DEDICATION);
  assert.equal(dedicationFrame(20000).finished, true);
});

test('reduced motion immediately shows the complete dedication', async () => {
  const { DEDICATION, dedicationFrame } = await load();
  assert.deepEqual(dedicationFrame(0, true), { text: DEDICATION, finished: true });
});
