import { cp, mkdir, mkdtemp, readdir, readFile, writeFile, rm, rename, realpath } from 'node:fs/promises';
import { resolve, dirname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const sha = data => createHash('sha256').update(data).digest('hex');
async function filesBelow(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) throw new Error('Build source cannot contain symlinks');
    if (entry.isDirectory()) files.push(...await filesBelow(resolve(directory, entry.name), prefix + entry.name + '/'));
    else if (entry.isFile()) files.push(prefix + entry.name);
  }
  return files.sort();
}

export async function buildSite(gameRoot) {
  const root = await realpath(resolve(gameRoot));
  const sourceNames = (await readdir(resolve(root, 'src'))).filter(name => /\.(mjs|css)$/.test(name));
  const assets = await filesBelow(resolve(root, 'assets'));
  const inputs = ['src/index.html', ...sourceNames.map(name => 'src/' + name), ...assets.map(name => 'assets/' + name)].sort();
  const sourceHash = createHash('sha256');
  sourceHash.update(await readFile(fileURLToPath(import.meta.url)));
  for (const name of inputs) { sourceHash.update(name); sourceHash.update(await readFile(resolve(root, name))); }
  const revision = sourceHash.digest('hex').slice(0, 16);
  const temporary = resolve(root, 'tmp'); await mkdir(temporary, { recursive: true });
  if (!(await realpath(temporary)).startsWith(root + sep)) throw new Error('Build output is outside game workspace');
  const fresh = await mkdtemp(resolve(temporary, 'site-build-')); await mkdir(resolve(fresh, 'src'));
  const versionModules = text => text.replace(/(['"])(\.\/[^'"?]+\.mjs)(?:\?[^'"]*)?\1/g, (_, quote, path) => `${quote}${path.replace(/\.mjs$/, '.js')}?v=${revision}${quote}`);
  for (const name of sourceNames) {
    let text = await readFile(resolve(root, 'src', name), 'utf8');
    if (name.endsWith('.mjs')) text = versionModules(text);
    if (name.endsWith('.css')) text = text.replace(/url\((['"]?)(\.\.\/assets\/[^'"?)]+)(?:\?[^'")]+)?\1\)/g, (_, quote, path) => `url(${quote}${path}?v=${revision}${quote})`);
    await writeFile(resolve(fresh, 'src', name.replace(/\.mjs$/, '.js')), text);
  }
  let html = await readFile(resolve(root, 'src/index.html'), 'utf8');
  html = html.replace(/(\.\/src\/[^'"?]+\.(?:mjs|css))(?:\?[^'"]*)?/g, (_, path) => `${path.replace(/\.mjs$/, '.js')}?v=${revision}`);
  await writeFile(resolve(fresh, 'index.html'), html);
  await cp(resolve(root, 'assets'), resolve(fresh, 'assets'), { recursive: true });
  const out = resolve(temporary, 'site');
  if (!out.startsWith(temporary + sep)) throw new Error('Unsafe build replacement');
  await rm(out, { recursive: true, force: true }); await rename(fresh, out);
  const manifest = {};
  for (const name of await filesBelow(out)) { const data = await readFile(resolve(out, name)); manifest[name] = { bytes: data.length, sha256: sha(data) }; }
  const manifestSha256 = sha(JSON.stringify(manifest));
  await writeFile(resolve(temporary, 'manifest.json'), JSON.stringify(manifest, null, 2));
  await writeFile(resolve(temporary, 'build-info.json'), JSON.stringify({ revision, manifestSha256 }, null, 2));
  return { out, manifest, revision, manifestSha256 };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = await buildSite(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
  process.stdout.write(`Built ${Object.keys(result.manifest).length} static files, revision ${result.revision}\n`);
}
