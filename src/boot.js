
/* V30.7 — Boot tracker and bounded background work, independent of Three.js. */
class BootProgress38 {
 constructor(now=()=>performance.now()){this.now=now;this.start=now();this.required=new Set();this.done=new Set();this.marks={};this.label='';this.ready=false;this.firstFrame=null;this.errors=[];}
 configure(ids){this.required=new Set(ids);}
 complete(id){if(this.required.has(id)&&!this.done.has(id)){this.done.add(id);this.marks[id]=this.now()-this.start;}return this.percent();}
 percent(){return this.required.size?Math.floor(100*this.done.size/this.required.size):0;}
 stats(){return {required:this.required.size,completed:this.done.size,percent:this.percent(),marks:{...this.marks},readyMs:this.readyMs??null,firstGameplayMs:this.firstFrame,errors:this.errors.slice()};}
}
class BackgroundQueue38 {
 constructor(now=()=>performance.now()){this.now=now;this.jobs=[];this.pending=null;this.finished=0;this.failed=0;this.last=-Infinity;this.maxSyncMs=0;}
 add(id,load,commit){this.jobs.push({id,load,commit,state:'queued'});}
 prioritize(ids){const set=new Set(ids);this.jobs.sort((a,b)=>Number(set.has(b.id))-Number(set.has(a.id)));}
 tick(frameMs=16.7){const t=this.now();if(t-this.last<80||frameMs>26&&t-this.last<500)return false;if(this.pending){const p=this.pending;if(p.state==='loading')return false;if(p.state==='loaded'){this.last=t;try{p.commit(p.value);p.state='ready';this.finished++;}catch(e){p.error=String(e);p.state='failed';this.failed++;}finally{p.value=null;this.pending=null;this.maxSyncMs=Math.max(this.maxSyncMs,this.now()-t);}return true;}this.pending=null;return false;}
  const p=this.jobs.find(j=>j.state==='queued');if(!p)return false;this.last=t;this.pending=p;p.state='loading';Promise.resolve().then(p.load).then(v=>{p.value=v;p.state='loaded';},e=>{p.error=String(e);p.state='failed';this.failed++;this.pending=null;});return true;}
 state(id){return this.jobs.find(j=>j.id===id)?.state||'missing';}
 stats(){return {total:this.jobs.length,ready:this.finished,failed:this.failed,queued:this.jobs.filter(j=>j.state==='queued').length,inflight:this.pending?.id||null,maxCommitMs:this.maxSyncMs};}
}

(()=>{const b=new BootProgress38();const $=id=>document.getElementById(id);let seen=false,repeat=false;try{seen=localStorage.getItem('tghIntroSeen38')==='1';repeat=!!localStorage.getItem('tghBoot38_last');}catch{}$('skipIntro38').checked=false;b.repeat=repeat;b.skip=()=>$('skipIntro38')?.checked===true;b.paint=(label)=>{if(label)b.label=label;const p=b.percent();$('bootBar42').value=p;$('bootPct42').textContent=p+'%';$('bootLabel42').textContent=b.label||'Ładowanie zasobów…';$('bootDetail38').textContent=b.done.size+' / '+b.required.size+' ukończonych etapów startowych';};b.finishIntro=()=>{try{localStorage.setItem('tghIntroSeen38','1');}catch{}};b.fail=message=>{b.errors.push(String(message));$('bootLabel42').textContent='Błąd uruchomienia';$('bootDetail38').textContent=String(message);let retry=$('retryBoot42');if(!retry){retry=document.createElement('button');retry.id='retryBoot42';retry.textContent='Spróbuj ponownie';retry.onclick=()=>location.reload();$('bootDetail38').after(retry);}};window.__tghBoot38=b;})();
