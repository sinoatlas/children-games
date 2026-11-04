import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, access, rm } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';

test('a build versions the entire dependency graph and discards deleted output files', async () => {
  const module = await import('../../tools/build.mjs');
  assert.equal(typeof module.buildSite, 'function', 'Build needs an isolated callable entry');
  const root = await mkdtemp(resolve(tmpdir(), 'elsa-build-test-'));
  assert.ok(root.startsWith(resolve(tmpdir()) + sep));
  try {
    await mkdir(resolve(root, 'src')); await mkdir(resolve(root, 'assets')); await mkdir(resolve(root, 'tmp/site/src'), { recursive: true });
    await writeFile(resolve(root, 'src/index.html'), '<html><link href="./src/styles.css?v=old"><script type="module" src="./src/app.mjs?v=old"></script></html>');
    await writeFile(resolve(root, 'src/app.mjs'), "import { value } from './catalog.mjs'; console.log(value);");
    await writeFile(resolve(root, 'src/catalog.mjs'), 'export const value = 1;');
    await writeFile(resolve(root, 'src/styles.css'), ".hero { background:url('../assets/bg.png'); }");
    await writeFile(resolve(root, 'assets/bg.png'), 'art-one');
    await writeFile(resolve(root, 'tmp/site/src/deleted.mjs'), 'obsolete');
    const first = await module.buildSite(root);
    assert.match(await readFile(resolve(first.out, 'src/app.js'), 'utf8'), new RegExp(`catalog\\.js\\?v=${first.revision}`));
    assert.match(await readFile(resolve(first.out, 'index.html'), 'utf8'), new RegExp(`styles\\.css\\?v=${first.revision}`));
    assert.match(await readFile(resolve(first.out, 'src/styles.css'), 'utf8'), new RegExp(`bg\\.png\\?v=${first.revision}`));
    await assert.rejects(access(resolve(first.out, 'src/deleted.mjs')));
    await writeFile(resolve(root, 'assets/bg.png'), 'art-two');
    const second = await module.buildSite(root);
    assert.notEqual(second.revision, first.revision);
    assert.notEqual(second.manifestSha256, first.manifestSha256);
    assert.notEqual(second.manifest['index.html'].sha256, first.manifest['index.html'].sha256);
  } finally { await rm(root, { recursive: true, force: true }); }
});
