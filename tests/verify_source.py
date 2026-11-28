#!/usr/bin/env python3
from pathlib import Path
import re, json, hashlib, gzip, subprocess, sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from build import ROOT,check_assets
m,packs=check_assets();count=0
for p in list((ROOT/'src').glob('*.js'))+list((ROOT/'vendor').glob('*.js')):
    subprocess.run(['node','--check',str(p)],check=True);count+=1
s=(ROOT/'src/game.js').read_text();startup=(ROOT/'src/startup.js').read_text();shell=(ROOT/'src/shell.html').read_text()
assert 'id="safeStart42" type="checkbox">' in shell and "b.skip=()=>false" in (ROOT/'src/boot.js').read_text() and 'id="skipIntro38"' not in shell and 'skipFilm38' not in s
assert 'soundNotice44' not in s and 'body.cinematic > :not(#cinema)' in shell
assert 'if(p.env&&!safeStart42)' in s and 'if(safeStart42)return m;m.normalMap=' in s
assert 'renderer.shadowMap.enabled=!safeStart42' in s and "if(!safeStart42){seaShader55" in s
assert 'screen43(e.cx78' in s and 'rp43.lod(e.distanceLod78' in s and 'npcById75.set(id,e)' in s and 'Object.defineProperty(p,\'npcId75\'' in s
assert 'window.TGHRelease43=' in s and 'view43.rendered++;' in s and 'view43.introRendered++;' in s
assert 'new THREE.CubeCamera' not in s and 'new THREE.WebGLCubeRenderTarget' not in s
assert 'const coconutPool42=Array.from' in s and 'function spawnCoconut42()' in s
assert 'render-policy.js' in shell and 'three@0.160.0' in startup
assert 'await tghPaintFirst()' in s and 'tghReadPack(' in s
assert 'if(!renderer.shadowMap.enabled)' in s and 'light41.anchor.distanceToSquared(p)>32**2' in s
assert len(re.findall(r'const PBR_PROFILES40=',s))==1
print(json.dumps({'scriptsSyntaxChecked':count,'assetPacksVerified':len(packs),'assetBytes':sum(v['bytes'] for v in m['assets'].values()),'sourceAssertions':15,'releaseStatus':'not a browser launch test'}))
