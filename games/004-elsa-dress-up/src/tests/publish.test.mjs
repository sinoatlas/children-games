import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function pythonCheck(body) {
  const script = fileURLToPath(new URL('../../tools/publish.py', import.meta.url));
  const result = spawnSync('python', ['-c', `import importlib.util\ns=importlib.util.spec_from_file_location('publisher',${JSON.stringify(script)});m=importlib.util.module_from_spec(s);s.loader.exec_module(m)\n${body}`], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}

test('browser acceptance becomes stale when a non-HTML resource changes', () => {
  pythonCheck(`manifest={'index.html':{'bytes':2,'sha256':'same-html'},'src/catalog.mjs':{'bytes':5,'sha256':'catalog-one'}}\nqa={'pass':True,'manifestSha256':m.manifest_fingerprint(manifest)}\nm.verify_browser_acceptance(qa,manifest)\nmanifest['src/catalog.mjs']['sha256']='catalog-two'\ntry:m.verify_browser_acceptance(qa,manifest)\nexcept ValueError:pass\nelse:raise AssertionError('stale browser acceptance was accepted')`);
});

test('failed public verification invokes rollback while a passing check preserves deployment', () => {
  pythonCheck(`events=[]\ndef fail():\n events.append('verify');raise ValueError('public mismatch')\ndef rollback():events.append('rollback')\ntry:m.verify_public_with_rollback(fail,rollback)\nexcept RuntimeError:pass\nelse:raise AssertionError('verification failure was hidden')\nassert events==['verify','rollback'],events\nevents.clear()\nassert m.verify_public_with_rollback(lambda:'passed',rollback)=='passed'\nassert events==[]`);
});

test('publisher rejects changed assets and traversal paths before contacting a server', () => {
  const script = fileURLToPath(new URL('../../tools/publish.py', import.meta.url));
  const python = `import importlib.util,tempfile,pathlib,hashlib\ns=importlib.util.spec_from_file_location('publisher',${JSON.stringify(script)});m=importlib.util.module_from_spec(s);s.loader.exec_module(m)\nwith tempfile.TemporaryDirectory() as d:\n p=pathlib.Path(d);(p/'index.html').write_bytes(b'ok');good={'index.html':{'bytes':2,'sha256':hashlib.sha256(b'ok').hexdigest()}};m.validate_manifest(p,good)\n for bad in [{'index.html':{'bytes':2,'sha256':'changed'}},{'index.html':good['index.html'],'../outside':good['index.html']}]:\n  try:m.validate_manifest(p,bad)\n  except (ValueError,FileNotFoundError):pass\n  else:raise AssertionError('unsafe build accepted')\nprint('publisher checks passed')`;
  const result = spawnSync('python', ['-c', python], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /publisher checks passed/);
});
