"""Validate paper/web games, complete download packages and file hashes."""
from pathlib import Path
from zipfile import ZipFile
import argparse
import hashlib
import json
import re
import shutil
import subprocess
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parents[1]
EXCLUDED_DIRECTORIES={'.git','__pycache__','.cache','.pytest_cache','cache','tmp','temp','node_modules','.venv','venv'}
EXCLUDED_FILES={'.DS_Store','Thumbs.db'}

def require(condition,message):
    if not condition:raise SystemExit(message)

def inside(relative):
    path=(ROOT/relative).resolve()
    require(path.is_relative_to(ROOT),'Path outside repository: '+str(relative))
    return path

def game_file(game,relative):
    path=(game/relative).resolve()
    require(path.is_relative_to(game),'Invalid file path: '+str(relative))
    return path

def delivery_files(directory):
    """Files intended for a kit; build previews and caches are never deliverables."""
    return [p for p in sorted(directory.rglob('*')) if p.is_file()
            and not any(part in EXCLUDED_DIRECTORIES for part in p.relative_to(directory).parts[:-1])
            and p.name not in EXCLUDED_FILES and p.suffix not in {'.pyc','.pyo'}]

def pdf_pages(game,meta,kinds):
    total=0
    for kind in kinds:
        pages=PdfReader(game/meta['files'][kind]).pages
        require(len(pages)==meta['pdf_pages'][kind],'PDF page mismatch: '+meta['id']+' '+kind)
        require(all(p.extract_text() for p in pages),'PDF lacks expected text: '+meta['id'])
        total+=len(pages)
    return total

def check_music_rush(game,meta):
    gid=meta['id']
    stats=meta['web']
    def raw(key):
        return game_file(game,meta['files'][key]).read_bytes()
    entry=raw('web_entry')
    require(stats.get('offline') and b'<canvas' in entry and b'<script src=' not in entry
            and b'/*CODE*/' not in entry and entry.count(b'data:image/webp;base64,')==4,
            'Invalid offline music game: '+gid)
    require(hashlib.sha256(entry).hexdigest()==stats['entry_sha256'],'Stale HTML: '+gid)
    manifest=json.loads(raw('manifest'))
    require(hashlib.sha256(raw('rules')).hexdigest()==manifest['rules_sha256'],'Stale rules: '+gid)
    assets=manifest['assets']
    require([a['file'] for a in assets]==meta['assets'] and len(set(meta['assets']))==len(assets),
            'Music game manifest mismatch: '+gid)
    for asset in assets:
        data=game_file(game,asset['file']).read_bytes()
        require(hashlib.sha256(data).hexdigest()==asset['sha256'],'Stale asset: '+asset['file'])
    rules=json.loads(raw('rules'))
    phrases=rules['phrases']
    count=sum(map(len,phrases))
    require(stats['seconds']==rules['seconds']==60 and stats['scoring']=='continuous'
            and all(len(p)==len(rules['beats']) for p in phrases)
            and all(0<=i<count for i in rules['trickSlots'])
            and all(0<=i<len(rules['beats']) for i in rules['noteSlots'])
            and rules['points']['note']>rules['points']['star']>0>rules['points']['trick'],
            'Music game timing or score mismatch: '+gid)
    for name in ('drivers','rides'):
        choices=rules[name]
        require(choices==stats[name] and len(set(choices))==len(choices)==4
                and all(c.encode() in entry for c in choices),'Music game options mismatch: '+name)
    speeds=rules['speeds']
    require(speeds==stats['speeds'] and len(speeds)==3 and 0<speeds[0]<speeds[1]<speeds[2],
            'Music game gears mismatch: '+gid)
    return pdf_pages(game,meta,meta.get('pdf_pages',{}))

def check_bunny_stack(game,meta):
    gid=meta['id']
    stats=meta['web']
    def raw(key):
        return game_file(game,meta['files'][key]).read_bytes()
    entry=raw('web_entry')
    require(stats.get('offline') and b'<canvas' in entry and b'<script src=' not in entry
            and b'const MEDIA=' in entry and b'data:font/woff;base64,' in entry,
            'Invalid offline stacking game: '+gid)
    require(hashlib.sha256(entry).hexdigest()==stats['entry_sha256'],'Stale HTML: '+gid)
    manifest=json.loads(raw('manifest'))
    require(hashlib.sha256(raw('rules')).hexdigest()==manifest['rules_sha256'],'Stale rules: '+gid)
    assets=manifest['assets']
    require([a['file'] for a in assets]==meta['assets'] and len(set(meta['assets']))==len(assets),
            'Stacking game manifest mismatch: '+gid)
    for asset in assets:
        data=game_file(game,asset['file']).read_bytes()
        require(hashlib.sha256(data).hexdigest()==asset['sha256'],'Stale asset: '+asset['file'])
    rules=json.loads(raw('rules'))
    places=rules['places']
    require(rules['title']==meta['title'] and rules['goals']==stats['goals']==[6,8,12]
            and len(rules['song'])==12 and all(re.fullmatch('[1-6-]{4}',bar) for bar in rules['song'])
            and raw('music').startswith(b'RIFF')
            and rules['lives']==stats['lives']==3 and len(places)==3
            and rules['flavors']==stats['flavors'] and len(set(rules['flavors']))==6
            and [s['name'] for s in places]==stats['places']
            and all(len(s['set'])==len(rules['flavors']) and s['name'].encode() in entry for s in places)
            and {i for s in places for i in s['set']}==set(range(6)),'Stacking game rules mismatch: '+gid)
    media=json.JSONDecoder().raw_decode(entry.split(b'const MEDIA=',1)[1].decode())[0]
    keys={f'bun{i}' for i in range(6)}|{f'{k}{i}' for k in ('wide','tall') for i in range(3)}
    require(set(media)==keys|{'cone'} and list(media)==manifest['keys']
            and all(media[k].startswith('data:image/webp;base64,') for k in keys)
            and media['cone'].startswith('data:image/png;base64,'),'Missing embedded art: '+gid)
    return pdf_pages(game,meta,meta.get('pdf_pages',{}))

def check_poem_quest(game,meta):
    gid=meta['id']
    stats=meta['web']
    def raw(key):
        return game_file(game,meta['files'][key]).read_bytes()
    entry=raw('web_entry')
    require(stats.get('offline') and b'<canvas' in entry and b'<script src=' not in entry
            and b'data:font/woff;base64,' in entry and b'const MEDIA=' in entry
            and hashlib.sha256(entry).hexdigest()==stats['entry_sha256'],'Stale poem game: '+gid)
    rules=json.loads(raw('rules'))
    cues=json.loads(raw('voice'))
    manifest=json.loads(raw('manifest'))
    require([a['file'] for a in manifest['assets']]==meta['assets'] and
            len(meta['assets'])==len(set(meta['assets'])),'Poem assets mismatch: '+gid)
    for item in manifest['assets']:
        require(hashlib.sha256(game_file(game,item['file']).read_bytes()).hexdigest()==item['sha256'],
                'Stale asset: '+item['file'])
    for file,digest in manifest['sources'].items():
        require(hashlib.sha256(game_file(game,file).read_text(encoding='utf8').encode()).hexdigest()==digest,
                'Rebuild poem game after changing '+file)
    media=json.JSONDecoder().raw_decode(entry.split(b'const MEDIA=',1)[1].decode())[0]
    require(list(media)==manifest['keys'] and stats['modes']==len(rules['modes'])==3 and
            stats['horses']==len(rules['horses'])==2 and rules['title']==meta['title'] and
            stats['verses']==len(rules['markets'])==len(rules['goods'])==4,'Poem metadata mismatch: '+gid)
    for i,(market,goods) in enumerate(zip(rules['markets'],rules['goods'])):
        line=market+'买'+goods
        require(cues['p'+str(i)]==line+'。' and cues['q'+str(i)]==line[:3]+'……' and
                line.encode() in entry and rules['assets'][i] in media,'Poem cue mismatch: '+line)
    require(all(media.get(k,'').startswith('data:audio/mpeg;base64,') and
                'assets/voice/'+k+'.mp3' in meta['assets'] for k in cues),'Missing narration: '+gid)
    return pdf_pages(game,meta,meta.get('pdf_pages',{}))

def check_poem_journey(game,meta):
    """Validate the eight story chapters and both standalone files."""
    import base64
    gid=meta['id']
    stats=meta['web']
    def raw(key):
        return game_file(game,meta['files'][key]).read_bytes()
    entry=raw('web_entry')
    require(stats.get('offline') and b'<canvas' in entry and b'<script src=' not in entry
            and b'data:font/woff;base64,' in entry and b'const MEDIA=' in entry
            and hashlib.sha256(entry).hexdigest()==stats['entry_sha256'],'Rebuild full poem: '+gid)
    require(hashlib.sha256(raw('legacy')).hexdigest()==stats['legacy_sha256'],'Original game changed: '+gid)
    manifest=json.loads(raw('manifest'))
    require([a['file'] for a in manifest['assets']]==meta['assets'] and
            len(meta['assets'])==len(set(meta['assets'])),'Poem assets mismatch: '+gid)
    for item in manifest['assets']:
        require(hashlib.sha256(game_file(game,item['file']).read_bytes()).hexdigest()==item['sha256'],
                'Stale asset: '+item['file'])
    for file,digest in manifest['sources'].items():
        require(hashlib.sha256(game_file(game,file).read_text(encoding='utf8').encode()).hexdigest()==digest,
                'Rebuild poem game after changing '+file)
    chapters=json.loads(raw('chapters'))
    reading=json.loads(raw('reading'))
    media=json.JSONDecoder().raw_decode(entry.split(b'const MEDIA=',1)[1].decode())[0]
    require(list(media)==manifest['keys'] and len(chapters)==stats['chapters']==8 and
            all(len(c['tasks'])==2 and c['bg'] in media for c in chapters),'Poem chapters mismatch')
    lines=[key for chapter in chapters for key in chapter['lines']]
    tasks=[t['id'] for c in chapters for t in c['tasks']]
    poem=''.join(reading[l] for l in lines)
    require(lines==[f'line{i:02d}' for i in range(33)] and len(lines)==stats['verses'] and
            hashlib.sha256(poem.encode()).hexdigest()==stats['poem_sha256'],'Poem text mismatch')
    require(len(tasks)==len(set(tasks))==stats['activities']==16 and
            all(t+'Hint' in reading for t in tasks) and all(0<=t['line']<len(c['lines']) for c in chapters for t in c['tasks']),
            'Activity list mismatch')
    require(json.JSONDecoder().raw_decode(entry.split(b'const CHAPTERS=',1)[1].decode())[0]==chapters,
            'Stale chapter data')
    for folder,cues in [('reading',reading),('voice',json.loads(raw('voice')))]:
        for key,cue in cues.items():
            src='assets/'+folder+'/'+key+'.mp3'
            require(src in meta['assets'] and cue.encode() in entry and
                    media.get(key,'').startswith('data:audio/mpeg;base64,') and
                    base64.b64decode(media[key].split(',',1)[1])==game_file(game,src).read_bytes(),
                    'Missing poem audio: '+key)
    return pdf_pages(game,meta,meta.get('pdf_pages',{}))


def check_web(game,meta):
    if meta.get('web',{}).get('kind')=='poem-journey':
        return check_poem_journey(game,meta)
    if meta.get('web',{}).get('kind')=='poem-quest':
        return check_poem_quest(game,meta)
    if meta.get('web',{}).get('kind')=='bunny-stack':
        return check_bunny_stack(game,meta)
    if meta.get('web',{}).get('kind')=='music-rush':
        return check_music_rush(game,meta)
    gid=meta['id']
    for key in ['web_entry','wardrobe','asset_layout']:
        require(key in meta['files'],'Missing web metadata field: '+key)
    require('web' in meta,'Missing web metadata: '+gid)
    entry=game_file(game,meta['files']['web_entry'])
    require('<html' in entry.read_text(encoding='utf-8').lower(),'Invalid web entry: '+gid)
    node=shutil.which('node')
    require(node is not None,'Node.js is required to validate a web wardrobe')
    exporter=('const m=await import(process.argv[1]);'
              'process.stdout.write(JSON.stringify({categories:m.categories,items:m.items}));')
    try:
        result=subprocess.run([node,'--input-type=module','-e',exporter,
                               game_file(game,meta['files']['wardrobe']).as_uri()],
                              capture_output=True,text=True,encoding='utf-8',timeout=20)
    except subprocess.TimeoutExpired:
        raise SystemExit('Web wardrobe import timed out: '+gid)
    require(result.returncode==0,'Cannot read web wardrobe: '+gid+' '+result.stderr.strip())
    try:
        wardrobe=json.loads(result.stdout)
    except json.JSONDecodeError:
        raise SystemExit('Invalid web wardrobe exports: '+gid)
    categories=wardrobe.get('categories');items=wardrobe.get('items')
    require(isinstance(categories,list) and isinstance(items,list),'Invalid web wardrobe exports: '+gid)
    category_ids=[c['id'] for c in categories]
    require(len(category_ids)==len(set(category_ids)),'Duplicate web category IDs: '+gid)
    item_ids=[item['id'] for item in items]
    require(len(item_ids)==len(set(item_ids)),'Duplicate web item IDs: '+gid)
    counts=dict.fromkeys(category_ids,0)
    declared_assets=set(meta.get('assets',[]))
    require(declared_assets,'Missing web assets: '+gid)
    require(len(declared_assets)==len(meta['assets']),'Duplicate web asset paths: '+gid)
    for item in items:
        require(item['category'] in counts,'Unknown web item category: '+gid+' '+item['id'])
        counts[item['category']]+=1
        require(isinstance(item.get('parts'),list) and item['parts'],'Missing web item parts: '+gid+' '+item['id'])
        for part in item['parts']:
            asset=part.get('asset')
            require(isinstance(asset,str) and asset,'Missing web item asset: '+gid+' '+item['id'])
            relative='assets/'+asset
            require(relative in declared_assets,'Undeclared web asset: '+gid+' '+relative)
            require(game_file(game,relative).is_file(),'Missing asset: '+relative)
    stats=meta['web']
    require(len(categories)==stats['category_count'],'Web category count mismatch: '+gid)
    require(len(items)==stats['item_count'],'Web item count mismatch: '+gid)
    require(counts==stats['category_counts'],'Web category counts mismatch: '+gid)
    backgrounds=counts.get('background',0)
    require(backgrounds==stats['background_count'],'Web background count mismatch: '+gid)
    require(len(items)-backgrounds==stats['character_item_count'],'Web character item count mismatch: '+gid)
    layout=json.loads(game_file(game,meta['files']['asset_layout']).read_text(encoding='utf-8'))
    layout_assets=layout.get('assets',[])
    layout_paths=[asset['file'] for asset in layout_assets]
    require(len(layout_paths)==len(set(layout_paths)) and set(layout_paths)==declared_assets,
            'Asset layout files mismatch: '+gid)
    layout_categories=layout.get('categories',[])
    layout_counts={category['id']:category['count'] for category in layout_categories}
    require(len(layout_categories)==len(layout_counts) and layout_counts==counts,
            'Asset layout category counts mismatch: '+gid)
    require(layout.get('item_count')==len(items),'Asset layout item count mismatch: '+gid)
    canvas=layout.get('canvas',{})
    require(all(isinstance(canvas.get(dimension),int) and canvas[dimension]>0 for dimension in ['width','height']),
            'Invalid asset layout canvas: '+gid)
    for asset in layout_assets:
        path=game_file(game,asset['file'])
        require(path.is_file(),'Missing asset: '+asset['file'])
        if 'sha256' in asset:
            require(hashlib.sha256(path.read_bytes()).hexdigest()==asset['sha256'],
                    'Asset layout hash mismatch: '+gid+' '+asset['file'])
    return pdf_pages(game,meta,meta.get('pdf_pages',{}))

def check_complete_zip(z,game,gid):
    local={gid+'/'+p.relative_to(game).as_posix():p for p in delivery_files(game)}
    names=[entry.filename for entry in z.infolist() if not entry.is_dir()]
    require(len(names)==len(set(names)),'Duplicate ZIP entries: '+gid)
    require(set(names)==set(local),'ZIP file list mismatch: '+gid)
    for name,path in local.items():
        require(z.read(name)==path.read_bytes(),'Stale ZIP content: '+gid+' '+path.relative_to(game).as_posix())

def check():
    index=json.loads((ROOT/'catalog.json').read_text(encoding='utf-8'))
    seen=set();total_pages=0;total_cards=0;web_games=0
    for entry in index['games']:
        gid=entry['id'];require(gid not in seen,'Duplicate game ID: '+gid);seen.add(gid)
        require(re.fullmatch(r'\d{3}-[a-z0-9-]+',gid) is not None,'Invalid game ID: '+gid)
        game=inside(entry['path']);require((game/'README.md').is_file(),'Missing game README')
        meta=json.loads((game/'game.json').read_text(encoding='utf-8'))
        require(meta['id']==gid and meta['version']==entry['version'],'Catalog metadata mismatch: '+gid)
        for key,relative in meta['files'].items():
            path=game_file(game,relative)
            require(path.is_file(),'Missing '+key+': '+str(path))
        for asset in meta.get('assets',[]):require(game_file(game,asset).is_file(),'Missing asset: '+asset)
        game_type=meta.get('type','paper')
        require(game_type in {'paper','web'},'Unknown game type: '+str(game_type))
        if game_type=='web':
            total_pages+=check_web(game,meta);web_games+=1
        else:
            total_pages+=pdf_pages(game,meta,['rulebook','materials'])
            require(all(1<=p<=meta['pdf_pages']['materials'] for p in meta['first_session_material_pages']),'Invalid first print pages')
            cards=json.loads((game/meta['files']['cards_data']).read_text(encoding='utf-8'))
            require(len(cards)==len({c['id'] for c in cards}),'Duplicate card IDs: '+gid);total_cards+=len(cards)
        archive=inside(entry['download']);require(archive.is_file(),'Missing ZIP: '+gid)
        with ZipFile(archive) as z:
            require(z.testzip() is None,'Corrupt ZIP: '+gid)
            if game_type=='web' or not meta.get('builder'):
                check_complete_zip(z,game,gid)
            else:
                config=meta['builder'];folder=config['working_directory_name']
                for original,relative in config['outputs'].items():
                    # Markdown line endings in old download kits may be CRLF.
                    bundled=z.read(folder+'/'+original);local=(game/relative).read_bytes()
                    if Path(relative).suffix in {'.md','.py','.json'}:
                        bundled=bundled.replace(b'\r\n',b'\n');local=local.replace(b'\r\n',b'\n')
                    require(bundled==local,'Stale ZIP content: '+gid+' '+original)
    directory_ids={p.name for p in (ROOT/'games').iterdir() if p.is_dir()}
    require(directory_ids==seen,'Unregistered game directory')
    print(f'Validated {len(seen)} games ({web_games} web games), {total_pages} PDF pages, {total_cards} unique cards and matching ZIPs')

def hashes(write=False):
    files=[p for p in delivery_files(ROOT) if p.name!='SHA256SUMS.txt']
    content='\n'.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(ROOT).as_posix() for p in files)+'\n'
    path=ROOT/'SHA256SUMS.txt'
    if write:path.write_text(content,encoding='utf-8',newline='\n');print('Updated SHA256SUMS.txt')
    elif path.exists():require(path.read_text(encoding='utf-8')==content,'File hashes changed; run check_library.py --write-hashes')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=ROOT,help='Repository or clean delivery snapshot to validate')
    parser.add_argument('--write-hashes',action='store_true',help='Update the selected root SHA256SUMS.txt after validation')
    args=parser.parse_args()
    ROOT=args.root.resolve()
    check();hashes(args.write_hashes)
