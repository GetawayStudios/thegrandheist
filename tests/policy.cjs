const assert=require('node:assert/strict');const p=require('../src/render-policy.js');let n=0;
function ok(v,msg){assert.ok(v,msg);n++}function near(a,b,t=1e-8){ok(Math.abs(a-b)<t,`${a} != ${b}`)}
const m=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const th=[44,13,5,2];for(let z=1;z<=1000;z++){const s=p.project(m,1,1.3,720,0,0,-z,1.85);ok(s.visible);near(s.pixels,720*.5*1.3*1.85/z);const a=p.lod(4,s.pixels,th);ok(a>=0&&a<=4);if(z>1)ok(s.pixels<p.project(m,1,1.3,720,0,0,-z+1,1.85).pixels);}
ok(!p.project(m,1,1,720,100,0,-5,2).visible);ok(!p.project(m,1,1,720,0,0,10,2).visible);ok(p.project(m,1,1,720,6,0,-5,2,{},3.2).visible);
ok(p.project(m,1,2,1080,0,0,-30,2).pixels>p.project(m,1,1,720,0,0,-30,2).pixels);
for(let i=0;i<4;i++){ok(p.lod(i,th[i],th)===i);ok(p.lod(i+1,th[i],th)===i+1);ok(p.lod(i,th[i]*.80,th)>=i+1);ok(p.lod(i+1,th[i]*1.20,th)<=i);}
const o=new Float64Array(6);let maxFoot=0;for(let i=0;i<=100;i++){for(let run of [0,.5,1]){for(let a of [0,.25,.5,.75,1]){const phase=i/100,stance=.64-.17*run,hip=.881-.055*a+.013*Math.cos(phase*Math.PI*4)*a,fy=.121+(phase>stance?Math.sin(Math.PI*(phase-stance)/(1-stance))*(.12+.12*run)*a:0),fz=p.foot(phase,.92+.53*run,run)*a;const [h,k,ky,kz,ay,az]=p.leg(hip,fy,fz,o);ok([h,k,ky,kz,ay,az].every(Number.isFinite));near(Math.hypot(hip-ky,kz),.39);near(Math.hypot(ky-ay,kz-az),.37);maxFoot=Math.max(maxFoot,Math.hypot(ay-fy,az-fz));ok(ay>=.05);}}}
near(p.longitudinal(0,-2,0),2);near(p.longitudinal(0,2,0),-2);near(p.longitudinal(3,0,0),0);near(p.longitudinal(-2,0,Math.PI/2),2);near(p.roll(0,.49,.49),-1);near(p.roll(0,-.49,.49),1);near(p.roll(0,0,.49),0);near(p.steer(0,0),0);ok(Math.abs(p.steer(-Math.PI+.02,Math.PI-.02))<.4);for(let i=-1000;i<=1000;i++)ok(Math.abs(p.roll(i,i*.1,.43))<=Math.PI+1e-10);
// Removing lower-index stale requests must not invalidate the selected entry.
const live=(id,score)=>({l:{id,serial:1,queued:true,goal:{node:1}},serial:1,score});
const stale=()=>({l:{serial:2,queued:false,goal:{node:1}},serial:1,score:0});
for(let i=0;i<100;i++){const a=live('a',1),b=live('b',2),q=[...Array.from({length:i},stale),b,undefined,a];ok(p.takeRoute(q,x=>x.score)===a);ok(q.length===1&&q[0]===b);ok(p.takeRoute(q,x=>x.score)===b);ok(p.takeRoute(q,x=>x.score)===null);}
// Cinematic vehicles: an oncoming car must both travel and face in the opposite direction.
for(const [offset,lateral] of [[1.08,-16],[1.19,-16],[1.36,-11]]){
 for(let i=0;i<100;i++){const u=i/100,a=p.filmPose(u,false,offset,lateral,true),b=p.filmPose(u+.01,false,offset,lateral,true),hero=p.filmPose(u,false);
  ok(b.z>a.z,'oncoming traffic must move toward +Z');ok(a.x<0&&hero.x>0,'opposite traffic lanes');
  near(p.longitudinal(b.x-a.x,b.z-a.z,a.a),Math.hypot(b.x-a.x,b.z-a.z));near(Math.cos(a.a-hero.a),-1);
 }
}
for(const turn of [false,true])for(let i=0;i<100;i++){const u=i/100,a=p.filmPose(u,turn),b=p.filmPose(u+.00001,turn);ok(p.longitudinal(b.x-a.x,b.z-a.z,a.a)>0,'chase vehicles move nose-first');}
const collision=p.filmPose(.48,false,.96,-2.4,true),heroImpact=p.filmPose(.48,false);near(collision.z,heroImpact.z);ok(collision.x<heroImpact.x);
near(p.renderRatio(1,.7,false,'Auto'),.7);near(p.renderRatio(3,.85,false,'Auto'),1.0625);near(p.renderRatio(3,1,false,'High'),2);near(p.renderRatio(3,.85,true,'Auto'),.85);near(p.renderRatio(1,1,false,'Auto'),1);
for(let chapter=0;chapter<p.chapterSteps.length;chapter++){const m=new p.MissionManager();for(const kind of p.chapterSteps[chapter]){ok(m.goal(chapter)===kind);ok(m.tick(chapter,.1,{near:false,walking:false,driving:false,wanted:2,pursuitStarted:false})==='none');const o={near:true,walking:kind!=='drive',driving:kind==='drive',wanted:0,pursuitStarted:true};const r=m.tick(chapter,kind==='wait'?4:1,o);ok(r==='checkpoint'||r==='complete');if(r==='complete')ok(m.step===0);}m.restore(chapter,1);ok(m.step===1);m.fail();ok(m.step===0&&m.failures===1);}
const retry=new p.MissionManager();retry.restore(0,2);ok(retry.tick(0,241,{wanted:2})==='failed');
ok(!p.jobReady({type:6,stage:1,shopping:false}));ok(p.jobReady({type:6,stage:1,shopping:true}));ok(!p.jobReady({type:4,stage:1,distance:49}));ok(p.jobReady({type:4,stage:1,distance:50}));ok(p.jobTarget({type:5,stage:1,from:'a',via:'b',to:'c'})==='b');ok(!p.jobReady({type:5,stage:1,distance:100}));ok(p.jobReady({type:5,stage:2,distance:100}));ok(!p.jobReady({type:7,stage:1,work:11}));ok(p.jobReady({type:7,stage:1,work:12}));
const economy={receipts:[],earned:0,spent:0};near(p.transact47(economy,100,-25.15,'food'),74.85);near(economy.spent,25.15);ok(p.transact47(economy,10,-11,'food')===null);near(p.transact47(economy,10,50,'job','job:1'),60);ok(p.transact47(economy,60,50,'job','job:1')===null);near(economy.earned,50);near(p.transact47(economy,60,-10,'bank'),50);near(economy.spent,25.15);
const inv=[1,3,0,1],locker=[0,0,0,0];ok(p.transfer48(inv,locker,1));ok(inv[1]===2&&locker[1]===1);ok(!p.transfer48(inv,locker,0));ok(p.transfer48(locker,inv,1));ok(inv[1]===3&&locker[1]===0);ok(!p.transfer48(locker,inv,1));near(p.limbAngle48(8,.4),.4);near(p.gait48(.92,.5).phase,Math.PI*2);near(p.gait48(0,.1).amount,0);
ok(p.propertyPrice48('garage',0).parking===2);ok(p.propertyPrice48('home',1).buy>p.propertyPrice48('home',0).buy);for(const k of [8,9,11,12])near(p.limbAngle48(k,.5),.5);near(p.limbAngle48(3,.5),-.5);ok(p.appraisal49(8500,100,60,60)>p.appraisal49(8500,30,10,60));ok(p.appraisal49(8500,100,60,60,true)<p.appraisal49(8500,100,60,60));ok(p.appraisal49(8500,100,60,60)<8500);ok(p.vehiclePosition49({x:5,z:8,y:.14,a:0}).x===5);ok(p.vehiclePosition49({x:Infinity,z:8,y:.14,a:0})===null);ok(p.interactionChoice50([{score:2},{score:1,enabled:false},{score:1.5}]).score===1.5);console.log(JSON.stringify({assertions:n,maxFootTargetDeviationMeters:maxFoot,mode:'pure numeric tests; no GPU or visual validation'}));
