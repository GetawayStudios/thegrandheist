#!/usr/bin/env python3
"""Compile a self-contained HTML. Release build fails if pinned Three.js is absent."""
from pathlib import Path
import argparse, base64, gzip, hashlib, json, re, zlib, sys
ROOT=Path(__file__).resolve().parents[1]

def check_assets():
    m=json.loads((ROOT/'world/manifest.json').read_text('utf-8'))
    assert m['schema']==1 and m['release']=='30.13' and len(m['assets'])==52
    packs=[]
    for i,(k,v) in enumerate(m['assets'].items()):
        path=ROOT/'world'/f'{i:03}.json.gz'; packed=path.read_bytes(); raw=gzip.decompress(packed)
        assert len(raw)==v['bytes'] and hashlib.sha256(raw).hexdigest()==v['sha256'] and f'{zlib.crc32(raw):08x}'==v['crc32'],k
        json.loads(raw);packs.append((k,packed))
    return m,packs

def script(text):
    if re.search(r'</script',text,re.I): raise ValueError('Unsafe closing script token in embedded JS')
    return '<script>\n'+text+'\n</script>'

def build(output, diagnostic=False, online=False):
    m,packs=check_assets();shell=(ROOT/'src/shell.html').read_text('utf-8')
    data='\n'.join(f'<script type="application/json" id="world37-{i}" data-encoding="gzip-base64">{base64.b64encode(packed).decode("ascii")}</script>' for i,(_,packed) in enumerate(packs))
    data+='\n<script type="application/json" id="world37-manifest">'+json.dumps(m,ensure_ascii=False,separators=(',',':'))+'</script>'
    replace={'world':data}
    for filename in ['early-boot.js','boot.js','pack-reader.js','startup.js','render-policy.js','game.js']:
        replace[filename]=script((ROOT/'src'/filename).read_text('utf-8'))
    replace['pako-inflate.js']=script((ROOT/'vendor/pako-inflate.js').read_text('utf-8'))
    lib=ROOT/'node_modules/three/build/three.min.js';pkg=ROOT/'node_modules/three/package.json'
    if diagnostic:
        replace['three']='<!-- diagnostic build: engine deliberately absent; never publish -->'
    elif online:
        replace['three']='<!-- Online candidate: Three.js r160 is loaded automatically by startup.js. Not an offline release. -->'
    else:
        pinned=ROOT/'vendor/three.min.js'; pinned_license=ROOT/'vendor/three.LICENSE'
        if pinned.is_file():
            raw=pinned.read_bytes(); blob=hashlib.sha1(b'blob '+str(len(raw)).encode('ascii')+b'\0'+raw).hexdigest()
            if blob!='0c2f4ba351000d47f413873d8bb9c1a2f18cb37a': raise SystemExit('Vendored Three.js r160 integrity check failed. No release produced.')
            js=raw.decode('utf-8'); license_text=pinned_license.read_text('utf-8')
        else:
            if not (lib.is_file() and pkg.is_file()): raise SystemExit('Missing pinned Three.js r160. Use the complete source or install dependencies. No release produced.')
            assert json.loads(pkg.read_text())['version']=='0.160.0','Unexpected engine version'
            js=lib.read_text('utf-8'); license_text=(lib.parent.parent/'LICENSE').read_text('utf-8')
        assert len(js)>400_000 and 'Three.js Authors' in js,'Unexpected engine contents'
        assert 'MIT License' in license_text and '*/' not in license_text
        replace['three']=script('/*\n'+license_text+'\n*/\n'+js)
    for k,v in replace.items():
        marker='<!--TGH:'+k+'-->';assert shell.count(marker)==1,k;shell=shell.replace(marker,v,1)
    assert '<!--TGH:' not in shell and shell.rstrip().endswith('</html>')
    output=Path(output);output.parent.mkdir(parents=True,exist_ok=True);output.write_text(shell,'utf-8')
    print(json.dumps({'file':str(output),'bytes':output.stat().st_size,'sha256':hashlib.sha256(output.read_bytes()).hexdigest(),'assets':len(packs),'diagnostic':diagnostic,'online':online},ensure_ascii=False))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--output',default=str(ROOT/'build/index.html'));p.add_argument('--verify-only',action='store_true');p.add_argument('--diagnostic',action='store_true');p.add_argument('--online',action='store_true',help='Candidate with CDN fallback; not a tested release');a=p.parse_args();assert not(a.diagnostic and a.online)
    if a.verify_only: print('Verified',len(check_assets()[1]),'asset packs')
    else: build(a.output,a.diagnostic,a.online)
