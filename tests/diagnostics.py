from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,hashlib,time,os,subprocess,tempfile
root=Path(__file__).resolve().parents[1]
tmp=tempfile.TemporaryDirectory()
output=Path(tmp.name)/"diagnostic.html"
subprocess.run(["python3",str(root/"tools/build.py"),"--diagnostic","--output",str(output)],check=True)
html=output.read_text();manifest=json.loads((root/'world/manifest.json').read_text());result={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required'])
 page=b.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.route('**/*',lambda r:r.abort())
 t=time.monotonic();page.set_content(html,wait_until='domcontentloaded',timeout=30000);page.wait_for_function("window.TGHOpenRepair?.stage==='error'",timeout=45000)
 result['missing_engine']={'visible_boot':page.locator('#boot42').is_visible(),'label':page.locator('#bootLabel42').text_content(),'message':page.locator('#bootDetail38').text_content(),'seconds':round(time.monotonic()-t,3),'safe_checked':page.locator('#safeStart42').is_checked(),'skip_intro_checked':page.locator('#skipIntro38').is_checked(),'page_errors':errs[:],'webgl2':page.evaluate("!!document.createElement('canvas').getContext('webgl2')")}
 assert result['missing_engine']['visible_boot'] and not errs and not result['missing_engine']['safe_checked'] and not result['missing_engine']['skip_intro_checked']
 for mode in ['native','pako']:
  if mode=='pako':page.evaluate('window.DecompressionStream=undefined')
  t=time.monotonic();values=page.evaluate('''async()=>{const out=[];for(let i=0;i<52;i++)out.push(await tghReadPack(document.getElementById('world37-'+i)));return out;}''')
  for v,m in zip(values,manifest['assets'].values()):assert len(v.encode())==m['bytes'] and hashlib.sha256(v.encode()).hexdigest()==m['sha256']
  result[mode]={'packs':len(values),'seconds':round(time.monotonic()-t,3)}
 print(json.dumps(result,ensure_ascii=False),flush=True);page.close()
 # Fault injection is intentionally distinct from the real browser gate.
 page=b.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 def handle(r):
  if 'three' in r.request.url:r.fulfill(status=200,content_type='application/javascript',body="window.THREE={REVISION:'160',WebGLRenderer:class {constructor(){throw Error('test WebGL unavailable');}}};")
  else:r.abort()
 page.route('**/*',handle);page.set_content(html,wait_until='domcontentloaded',timeout=30000);page.wait_for_function("window.TGHOpenRepair?.stage==='error'",timeout=45000)
 result['injected_webgl_failure']={'visible_boot':page.locator('#boot42').is_visible(),'message':page.locator('#bootDetail38').text_content(),'page_errors':errs[:]};assert 'test WebGL unavailable' in result['injected_webgl_failure']['message'] and not errs
 b.close()
 result['full_release_test']='NOT RUN — missing Three.js and no WebGL context';(root/'reports/local-browser-diagnostics.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print('DIAGNOSTICS PASSED',flush=True)
