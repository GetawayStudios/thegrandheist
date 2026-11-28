#!/usr/bin/env python3
"""Verify historical HTML sources, including wrapped/compressed asset packs."""
import base64,gzip,hashlib,json,re,subprocess,tempfile,zlib,sys
from pathlib import Path
names=['TGH_I_V30_9.html','TGH_I_V30_10.html','TGH_I_V30_11.html','TGH_I_V30_11_full.html','TGH_I_V30_11_NAPRAWIONA.html','TGH_LIGHT.html','TGH_AUTO.html']
def audit(p):
    raw=p.read_bytes();s=raw.decode(); scripts=0;pack_count=0;errors=[];wrapped=False
    def parse(s):return list(re.finditer(r'<script\b([^>]*)>(.*?)</script>',s,re.S|re.I))
    def syntax(ms):
        nonlocal scripts
        for m in ms:
            if 'type=' in m[1] or 'src=' in m[1]:continue
            with tempfile.NamedTemporaryFile(suffix='.js') as f:
                f.write(m[2].encode());f.flush();r=subprocess.run(['node','--check',f.name],capture_output=True,text=True);scripts+=1
                if r.returncode:errors.append(r.stderr[:800])
    ms=parse(s);syntax(ms)
    outer=next((m for m in ms if 'id="packed"' in m[1]),None)
    if outer:
        s=gzip.decompress(base64.b64decode(outer[2])).decode();ms=parse(s);syntax(ms);wrapped=True
    manifest=next((m for m in ms if 'id="world37-manifest"' in m[1]),None)
    if manifest:
        d=json.loads(manifest[2]);blocks={int(re.search(r'id="world37-(\d+)"',m[1])[1]):m for m in ms if re.search(r'id="world37-(\d+)"',m[1])}
        for i,(k,v) in enumerate(d['assets'].items()):
            m=blocks[i];b=gzip.decompress(base64.b64decode(m[2])) if 'gzip-base64' in m[1] else m[2].encode();json.loads(b)
            if len(b)!=v['bytes'] or hashlib.sha256(b).hexdigest()!=v['sha256'] or f'{zlib.crc32(b):08x}'!=v['crc32']:errors.append(k)
            else:pack_count+=1
    else:errors.append('No asset manifest')
    return dict(file=p.name,bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),wrapped=wrapped,syntaxScripts=scripts,verifiedPacks=pack_count,errors=errors,fullWebGL='not tested')
if __name__=='__main__':
    root=Path(sys.argv[1]);out=[]
    for n in names:
        try:out.append(audit(root/n))
        except Exception as e:out.append(dict(file=n,errors=[str(e)]))
    print(json.dumps(out,indent=2,ensure_ascii=False));sys.exit(any(x['errors'] for x in out))
