"""Check actual HTML shell and automatic startup failure handling, not gameplay."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, os, re, subprocess, tempfile
html=Path(sys.argv[1]).read_text()
assert html.rstrip().endswith('</html>')
with tempfile.TemporaryDirectory() as tmp:
 for i,m in enumerate(re.finditer(r'<script(?:\s[^>]*)?>(.*?)</script>',html,re.S)):
  if 'type="application/json"' in m.group(0).split('>',1)[0]:continue
  f=Path(tmp)/f'{i}.js';f.write_text(m.group(1));subprocess.run(['node','--check',str(f)],check=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 report={}
 for enabled in (False,True):
  ctx=b.new_context(java_script_enabled=enabled,viewport={'width':960,'height':540});page=ctx.new_page();page.route('**/*',lambda r:r.abort());errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded',timeout=45000)
  assert page.locator('#boot42').is_visible()
  if enabled:
   assert page.evaluate('window.__tghEarlyBootReady') is True
   page.wait_for_function("window.TGHOpenRepair?.stage==='error'",timeout=45000)
   assert 'Three.js r160' in page.locator('#bootDetail38').text_content()
   assert not errors
  report['javascript_'+str(enabled).lower()]={'bootVisible':True,'label':page.locator('#bootLabel42').text_content(),'message':page.locator('#bootDetail38').text_content(),'errors':errors}
  ctx.close()
 b.close()
 report['fullWebGL']='NOT VERIFIED';print(json.dumps(report,ensure_ascii=False,indent=2))
