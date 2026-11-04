"""Publish this game's verified static files through the existing Tencent TAT profile."""
from __future__ import annotations
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
import hashlib
import importlib.util
import json
import os
from pathlib import Path, PurePosixPath
import sys
import time
import urllib.request
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://youyoustar.cn/prince/'
INSTANCE, REGION = 'lhins-2kfadv5a', 'ap-shanghai'

def digest(data): return hashlib.sha256(data).hexdigest()
def quote(value): return "'" + str(value).replace("'", "''") + "'"

def manifest_fingerprint(manifest):
    return digest(json.dumps(manifest,sort_keys=True,separators=(',',':')).encode())

def verify_browser_acceptance(acceptance,manifest):
    if not acceptance.get('pass') or acceptance.get('manifestSha256') != manifest_fingerprint(manifest):
        raise ValueError('Local browser acceptance is missing or stale')

def verify_public_with_rollback(verify,rollback):
    try:
        return verify()
    except Exception as error:
        try:
            rollback()
        except Exception as rollback_error:
            raise RuntimeError('Public verification failed and rollback failed') from rollback_error
        raise RuntimeError('Public verification failed; deployment rolled back') from error

def validate_manifest(site, manifest):
    if 'index.html' not in manifest: raise ValueError('Missing index.html')
    for name, record in manifest.items():
        relative = PurePosixPath(name)
        if relative.is_absolute() or '..' in relative.parts or '\\' in name: raise ValueError('Unsafe manifest path')
        file = (site / name).resolve()
        if not file.is_relative_to(site.resolve()) or file.is_symlink(): raise ValueError('Unsafe source file')
        data = file.read_bytes()
        if digest(data) != record['sha256'] or len(data) != record['bytes']: raise ValueError('Build changed: ' + name)
    actual = {p.relative_to(site).as_posix() for p in site.rglob('*') if p.is_file()}
    if actual != set(manifest): raise ValueError('Unexpected static files')

def load_tcapi():
    base = Path(os.environ.get('TC_SKILL_DIR', r'C:\Users\123\.agents\skills\tencentcloud-deploy-web\scripts'))
    spec = importlib.util.spec_from_file_location('tcapi', base / 'tcapi.py')
    module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
    return module

def run_ps(tcapi, command, timeout=300):
    invocation = tcapi.call('tat','RunCommand',{'InstanceIds':[INSTANCE],'CommandType':'POWERSHELL','Content':base64.b64encode(command.encode()).decode(),'Timeout':timeout},region=REGION,timeout=90)['InvocationId']
    deadline = time.monotonic() + timeout + 30
    while time.monotonic() < deadline:
        time.sleep(1.5)
        response = tcapi.call('tat','DescribeInvocationTasks',{'Filters':[{'Name':'invocation-id','Values':[invocation]}],'HideOutput':False},region=REGION,timeout=60)
        tasks = response.get('InvocationTaskSet',[])
        if not tasks or tasks[0]['TaskStatus'] in ('PENDING','DELIVERING','RUNNING'): continue
        task = tasks[0]; result = task.get('TaskResult',{})
        output = base64.b64decode(result.get('Output','')).decode('utf-8-sig','replace').strip()
        if task['TaskStatus'] != 'SUCCESS' or result.get('ExitCode') != 0: raise RuntimeError(output)
        return output
    raise TimeoutError('TAT invocation timed out: ' + invocation)

def main():
    parser = argparse.ArgumentParser(); parser.add_argument('--publish',action='store_true'); args = parser.parse_args()
    if not args.publish: parser.error('--publish requires a verified build and local browser acceptance')
    site = ROOT / 'tmp/site'; manifest = json.loads((ROOT/'tmp/manifest.json').read_text(encoding='utf-8'))
    validate_manifest(site,manifest)
    acceptance = json.loads((ROOT/'tmp/qa/local-browser.json').read_text(encoding='utf-8'))
    verify_browser_acceptance(acceptance,manifest)
    today = datetime.now(timezone(timedelta(hours=8))).strftime('%Y%m%d')
    out = ROOT / 'tmp' / ('deployment-' + today); out.mkdir(parents=True,exist_ok=True)
    archive = out/'release.zip'
    with ZipFile(archive,'w',ZIP_DEFLATED) as package:
        for name in manifest: package.write(site/name,'site/'+name)
        package.writestr('manifest.json',json.dumps(manifest))
    payload = archive.read_bytes(); archive_hash = digest(payload); release = today + '-' + archive_hash[:12]
    remote = 'C:\\var\\prince-publish\\' + release
    script = (ROOT/'tools/deploy-prince.ps1').read_text(encoding='utf-8')
    tcapi = load_tcapi()
    def mode(name, parts=0): return run_ps(tcapi, '& {\n' + script + '\n} -Mode ' + quote(name) + ' -Release ' + quote(release) + ' -ArchiveHash ' + quote(archive_hash) + ' -Parts ' + str(parts))
    baseline = json.loads(mode('Inspect')); (out/'server-before.json').write_text(json.dumps(baseline,indent=2),encoding='utf-8')
    parts = [payload[i:i+24000] for i in range(0,len(payload),24000)]
    print(json.dumps({'release':release,'files':len(manifest),'archiveBytes':len(payload),'parts':len(parts)}),flush=True)
    def upload(index, data):
        command = "$ErrorActionPreference='Stop'; [IO.File]::WriteAllBytes(" + quote(remote + f'\\part-{index:04}') + ",[Convert]::FromBase64String('" + base64.b64encode(data).decode() + "')); 'ok'"
        for attempt in range(5):
            try: run_ps(tcapi,command,120); return
            except (TimeoutError,tcapi.TcError):
                if attempt == 4: raise
                time.sleep(2*(attempt+1))
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(upload,index,data) for index,data in enumerate(parts)]
        for count,future in enumerate(as_completed(futures),1):
            future.result()
            if count % 25 == 0 or count == len(parts): print(json.dumps({'uploaded':count,'total':len(parts)}),flush=True)
    server = json.loads(mode('Activate',len(parts))); (out/'server-deployment.json').write_text(json.dumps(server,indent=2),encoding='utf-8'); print(json.dumps(server),flush=True)
    def verify(name):
        for attempt in range(3):
            try:
                request = urllib.request.Request(URL + name + '?verify=' + release,headers={'Cache-Control':'no-cache'})
                with urllib.request.urlopen(request,timeout=45) as response:
                    data = response.read()
                    if response.status != 200 or digest(data) != manifest[name]['sha256']: raise ValueError('Public file mismatch: ' + name)
                return name
            except Exception:
                if attempt == 2: raise
                time.sleep(1)
    def verify_public():
        with ThreadPoolExecutor(max_workers=2) as pool: verified = list(pool.map(verify,manifest))
        for address in ('https://youyoustar.cn/prince',URL):
            with urllib.request.urlopen(address,timeout=45) as response:
                if response.geturl() != URL or digest(response.read()) != manifest['index.html']['sha256']: raise ValueError('Public entry mismatch')
        return verified
    def rollback():
        result=json.loads(mode('Rollback')); (out/'rollback.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    verified=verify_public_with_rollback(verify_public,rollback)
    result = {**server,'external_verified':True,'http_verified_files':len(verified),'archive_sha256':archive_hash,'local_browser_verified':True,'online_browser_verified':False}
    (out/'deployment.json').write_text(json.dumps(result,indent=2),encoding='utf-8'); print(json.dumps(result),flush=True)

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8',errors='replace'); main()
