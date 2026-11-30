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
for(let chapter=0;chapter<p.chapterSteps.length;chapter++){const m=new p.MissionManager();for(const kind of p.chapterSteps[chapter]){ok(m.goal(chapter)===kind);ok(m.tick(chapter,.1,{near:false,walking:false,driving:false,wanted:2,pursuitStarted:false})==='none');const o={near:true,walking:kind!=='drive',driving:kind==='drive',wanted:0,pursuitStarted:true,confirmed:true};const r=m.tick(chapter,kind==='wait'?4:1,o);ok(r==='checkpoint'||r==='complete');if(r==='complete')ok(m.step===0);}m.restore(chapter,1);ok(m.step===1);m.fail();ok(m.step===0&&m.failures===1);}
const retry=new p.MissionManager();retry.restore(0,2);ok(retry.tick(0,241,{wanted:2})==='failed');ok(p.campaign54.length===55);ok(new Set(p.campaign54.map(m=>m.id)).size===55);ok(p.legacyProgress54(10)===55);for(let i=0;i<10;i++){ok(p.campaign54[p.legacyProgress54(i)].legacy===i);ok(p.campaign54[p.legacyProgress54(i)].id==='chapter:'+i);}const evidence=new p.MissionManager();ok(evidence.goal(1)==='collect');ok(evidence.tick(1,1,{near:true,walking:true,wanted:0,confirmed:false})==='none');ok(evidence.tick(1,1,{near:true,walking:true,wanted:0,confirmed:true})==='checkpoint');
ok(!p.jobReady({type:6,stage:1,shopping:false}));ok(p.jobReady({type:6,stage:1,shopping:true}));ok(!p.jobReady({type:4,stage:1,distance:49}));ok(p.jobReady({type:4,stage:1,distance:50}));ok(p.jobTarget({type:5,stage:1,from:'a',via:'b',to:'c'})==='b');ok(!p.jobReady({type:5,stage:1,distance:100}));ok(p.jobReady({type:5,stage:2,distance:100}));ok(!p.jobReady({type:7,stage:1,work:11}));ok(p.jobReady({type:7,stage:1,work:12}));
const economy={receipts:[],earned:0,spent:0};near(p.transact47(economy,100,-25.15,'food'),74.85);near(economy.spent,25.15);ok(p.transact47(economy,10,-11,'food')===null);near(p.transact47(economy,10,50,'job','job:1'),60);ok(p.transact47(economy,60,50,'job','job:1')===null);near(economy.earned,50);near(p.transact47(economy,60,-10,'bank'),50);near(economy.spent,25.15);
const inv=[1,3,0,1],locker=[0,0,0,0];ok(p.transfer48(inv,locker,1));ok(inv[1]===2&&locker[1]===1);ok(!p.transfer48(inv,locker,0));ok(p.transfer48(locker,inv,1));ok(inv[1]===3&&locker[1]===0);ok(!p.transfer48(locker,inv,1));near(p.limbAngle48(8,.4),.4);near(p.gait48(.92,.5).phase,Math.PI*2);near(p.gait48(0,.1).amount,0);
ok(p.propertyPrice48('garage',0).parking===2);ok(p.propertyPrice48('home',1).buy>p.propertyPrice48('home',0).buy);for(const k of [8,9,11,12])near(p.limbAngle48(k,.5),.5);near(p.limbAngle48(3,.5),-.5);ok(p.appraisal49(8500,100,60,60)>p.appraisal49(8500,30,10,60));ok(p.appraisal49(8500,100,60,60,true)<p.appraisal49(8500,100,60,60));ok(p.appraisal49(8500,100,60,60)<8500);ok(p.vehiclePosition49({x:5,z:8,y:.14,a:0}).x===5);ok(p.vehiclePosition49({x:Infinity,z:8,y:.14,a:0})===null);ok(p.interactionChoice50([{score:2},{score:1,enabled:false},{score:1.5}]).score===1.5);const edge52=p.edgePaths52([-450,-300,-150,0,150,300,450],[34,24,15,44,24,15,34]);ok(edge52.length===42);for(const q of edge52){near(Math.abs(q.walk-q.edge),3);ok(Math.abs(q.a)>=482&&Math.abs(q.b)<=550);ok(q.axis===1||q.end===-1);}near(p.doorMotion52(0,1,.1),.32);near(p.doorMotion52(.95,1,.1),1);near(p.doorMotion52(.1,0,.1),0);
 // PROMPT 52: run the actual procedural pose and movement code in isolation.
 {
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const src=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
  function section(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);ok(start>=0&&end>start,'missing animation section');return src.slice(start,end);}
  const mesh=()=>({position:{x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}},rotation:{x:0}});
  const heroMeshes=new Map(Array.from({length:12},(_,i)=>[16+i,mesh()]));
  const frames=[],hero={position:{x:0,y:.14,z:0}};
  const ctx=vm.createContext({rp43:p,legScratch43:new Float64Array(6),hero,heroMeshes,heroHeading:0,jump:0,walkPhase:0,heroGait:0,heroRun52:0,groundY:()=>.14,poseHero:(phase,amount,run,feet)=>frames.push({phase,amount,run,feet:feet&&feet.map(f=>({...f}))})});
  vm.runInContext(section('function personPose(', 'shapes74.push(ellipsoid);')+section('const heroFeet52=', 'function poseHero('),ctx);
  const style={skin:1,color:2,pants:3,hair:4,trim:5,longSleeve:true};
  function render(run,feet){const result=new Map();ctx.personPose((k,n,x,y,z,sx,sy,sz,rx)=>result.set(k*2+n,[x,y,z,sx,sy,sz,rx]),style,.5,1,run,feet);return result;}
  const a=render(.49),b=render(.51);
  for(const [k,v] of a){ok(v.every(Number.isFinite));ok(b.get(k).every(Number.isFinite));ok(v.every((x,i)=>Math.abs(x-b.get(k)[i])<.05),'walk/run continuity');}
  const targets=[{y:.17,z:.21},{y:.21,z:-.24}],pose=render(.5,targets);
  for(let i=0;i<2;i++){near(pose.get(20+i)[1],targets[i].y-.055,.002);near(pose.get(20+i)[2],targets[i].z-.064,.002);}
  let planted=0,previous=null;
  for(let i=0;i<180;i++){hero.position.z-=2.1/60;ctx.heroLocomotion52(1/60,2.1/60);const f=frames.at(-1);if(previous)for(let k=0;k<2;k++){const a=previous.feet[k],b=f.feet[k];if(a.plant&&b.plant&&a.wz===b.wz){near(hero.position.z+b.z,b.wz,.002);planted++;}}previous=f;}
  ok(planted>50,'stance foot locks tested');ok(frames.at(-1).run<.02);
  for(let i=0;i<60;i++){hero.position.z-=6.5/60;ctx.heroLocomotion52(1/60,6.5/60);}ok(frames.at(-1).run>.98);
  for(let i=0;i<90;i++)ctx.heroLocomotion52(1/60,0);ok(frames.at(-1).amount<.002);
  for(const ankle of [.42,.51,.66]){ctx.heroSeatPose52(1,0,ankle);for(let n=0;n<2;n++){const foot=heroMeshes.get(20+n);near(foot.position.y,ankle-.055,.002);ok(Number.isFinite(heroMeshes.get(16+n).rotation.x));}}
  ctx.heroSeatPose52(0);near(heroMeshes.get(20).position.y,.066,.002);
  // A collision rectangle models the vehicle. Approach must route around it.
  ctx.walkBlocked=(x,z)=>Math.abs(x)<1.67&&Math.abs(z)<2.66;
  vm.runInContext(section('function entryPath52(', 'function updateEntry('),ctx);
  const route=ctx.entryPath52({x:0,z:0,a:0,start:{x:2.05,z:0}},-2.05,0);
  ok(route&&route.pts.length>2);ok(route.length>4.1);
  ctx.walkBlocked=()=>true;ok(ctx.entryPath52({x:0,z:0,a:0,start:{x:2.05,z:0}},-2.05,0)===null);
 }
 
 // PROMPT 53: test the actual release-braking, roadside layout and welcome reset helpers.
 {
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const source=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
  function section(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);ok(start>=0&&end>start,'missing helper');return source.slice(start,end);}
  const help52={textContent:'Welcome to the city',style:{display:'block'}};
  const ctx=vm.createContext({rp43:p,help52,helpTime52:16,storyClock56:5,storyLast56:'Welcome',helpPinned52:true});
  vm.runInContext(section('function clamp95(', 'function turn95(')+section('function edgePaths53(', '// Shallow facade overlays')+section('function clearWelcome53(', "document.addEventListener('keydown',e=>{if(e.code==='KeyH'"),ctx);
  const car={grip:1.04,brake:11.2,drive:'RWD',power:340,mass:1420};
  for(const initial of [2,10,30,60,-10])for(const wet of [0,.8]){let speed=initial;const old=Math.max(.15+Math.abs(initial)*.023+initial*initial*.0007,Math.max(5.2,car.brake*ctx.grip95(car,wet)*1.18));const next=ctx.longitudinal95(car,speed,.05,false,false,false,false,false,wet,270,100);ok(Math.abs(next)<=Math.max(0,Math.abs(initial)-old*.05)+1e-8,'stronger release braking');for(let i=0;i<200;i++){const n=ctx.longitudinal95(car,speed,.05,false,false,false,false,false,wet,270,100);ok(Math.abs(n)<=Math.abs(speed)+1e-8);ok(n===0||Math.sign(n)===Math.sign(speed));speed=n;}near(speed,0);}
  ok(ctx.longitudinal95(car,0,.05,true,false,false,false,false,0,270,100)>0);
  ok(ctx.longitudinal95(car,0,.05,false,true,false,false,false,0,270,100)<0);
  const paths=ctx.edgePaths53([-450,-300,-150,0,150,300,450],[34,24,15,44,24,15,34]);ok(paths.length===54);ok(paths.some(q=>q.axis===0&&q.end===1));ok(!paths.some(q=>q.axis===0&&q.end===1&&q.c===0));for(const q of paths){ok(Math.abs(q.b)<=590);ok(Math.abs(q.walk-q.edge)===3);const full=ctx.edgeRuns53(q,()=>true);ok(full.length===1);near(full[0].a,q.a);near(full[0].b,q.b);}
  const runs=ctx.edgeRuns53({a:482,b:590,end:1},u=>u<515||u>540);ok(runs.length===2);ok(runs[0].b<=520&&runs[1].a>=535);
  ctx.clearWelcome53();near(ctx.helpTime52,0);near(ctx.storyClock56,0);ok(ctx.storyLast56==='');ok(!ctx.helpPinned52);ok(help52.textContent===''&&help52.style.display==='none');
  ok(source.includes('preserve=preserve===true;clearWelcome53();'));ok(source.includes('if(busted)return;busted=true;clearWelcome53();'));
 }
 
 // PROMPT 54: real dialogue functions with a small DOM double.
 {
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const source=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8'),shell=fs.readFileSync(path.join(__dirname,'../src/shell.html'),'utf8');
  function section(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);ok(start>=0&&end>start);return source.slice(start,end);}
  const el=()=>({style:{},children:[],textContent:'',append(...children){this.children.push(...children)},replaceChildren(...children){this.children=children}});
  const sub=el(),ctx=vm.createContext({sub,lines:[],lineTime:0,paused:false,exited:false,busted:false,cinemaActive:false,inventoryOpen:false,cafeNear:false,document:{createElement:el,createTextNode:data=>({data})}});
  vm.runInContext(section("let revealWords=", "const MissionManager=")+section("function actionKey54(", "function instructionTick54("),ctx);
  const leo=ctx.speaker54('Player'),mia=ctx.speaker54('Mia'),clerk=ctx.speaker54('Clerk');ok(leo.name==='Leo'&&clerk.name==='Nora');ok(new Set([leo.color,mia.color,clerk.color]).size===3);ok(ctx.speaker54('Mia').color===mia.color);ok(ctx.dialogueDuration54('012345678901234567')>=4);
  ctx.speak([['Mia','Hello from San Corazon.'],['Leo','Hello.']]);ok(sub.children[0].textContent==='Mia: ');ok(sub.children[1].style.color==='#ffffff');ok(sub.children[1].children[0].data==='');ctx.dialogueTick54(.5);ok(sub.children[1].children[0].data==='Hello ');ctx.paused=true;ctx.dialogueTick54(2);ok(sub.children[1].children[0].data==='Hello ');ctx.paused=false;
  ctx.speak([['Clerk','Welcome.']]);ok(ctx.lines.length===2);ctx.dialogueTick54(20);ok(sub.children[0].textContent==='Leo: ');ctx.dialogueTick54(20);ok(sub.children[0].textContent==='Nora: ');ctx.dialogueTick54(20);ok(sub.children.length===0);
  for(const type of ['missionTalk54','public','equipment','cafeOrder','market'])ok(ctx.actionKey54(type)==='B');for(const type of ['door','vehicle','fixture','stand'])ok(ctx.actionKey54(type)==='E');ok(ctx.actionLabel54({type:'public',label:'Talk'})==='B — Talk');
  ok(shell.includes('.legacyInstruction54{display:none!important}'));ok(shell.includes('#instructionHUD54'));ok(shell.includes('#storySubtitle .dialogueText54{color:#fff'));ok(shell.includes('#storySubtitle:not(:empty){padding:0;border:0;border-radius:0;background:transparent'));
 }
 

 // Hospital update 02: actual removal code; unchanged service base and stable legacy IDs.
 {
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const source=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
  function section(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);ok(start>=0&&end>start);return source.slice(start,end);}
  const old={x:-295,z:-160,w:20,d:22},future={x:525,z:500,w:35,d:40},fire={x:305,z:150,w:20,d:30},medical={label:'MEDICAL CENTER'},buildings=[future,old,fire];
  let removed=0;const part=()=>({removeFromParent(){removed++;}});
  const ctx=vm.createContext({buildings,serviceAnchor84:(x,z,parking)=>({x,z,parking})});
  vm.runInContext(section('const hospitalSite55=', 'const buildingLookup31=')+section('function demolishHospital56()', 'demolishHospital56();')+section('function serviceBase55(', 'function serviceStart84(')+section('function publicKind89(', 'function publicPlan89('),ctx);
  ctx.old=old;ctx.future=future;ctx.fire=fire;ctx.parts=[part(),part()];ctx.other=[part()];
  vm.runInContext('buildingMeshes56.set(old,parts);buildingMeshes56.set(future,other);buildingMeshes56.set(fire,other);demolishHospital56();',ctx);
  ok(removed===2);ok(vm.runInContext('removedHospital56.building===old',ctx));ok(vm.runInContext('removedHospital56.removedParts===2',ctx));
  vm.runInContext('removedHospital56.index=buildings.indexOf(old);buildings.splice(removedHospital56.index,1)',ctx);
  ok(buildings.length===2);ok(buildings[0]===future&&buildings[1]===fire);ok(ctx.legacyBuildingIndex56(0)===0);ok(ctx.legacyBuildingIndex56(1)===2);ok(ctx.legacyBuildingIndex56(2)===3);
  ok(ctx.hospitalParcel56(-295,-160));ok(!ctx.hospitalParcel56(525,500));ok(!ctx.publicKind89(old));ok(ctx.publicKind89(medical)==='hospital');ok(!ctx.publicKind89(future));
  const home=vm.runInContext('serviceHome',ctx);near(home.ambulance.x,-300);near(home.ambulance.z,-150);ok(ctx.serviceBase55('ambulance').parking);ok(ctx.serviceBase55('unknown')===null);near(ctx.serviceHomePoint55('fire').x,300);near(ctx.serviceHomePoint55('police').z,300);
  home.ambulance={x:525,z:500};near(ctx.serviceBase55('ambulance').x,525);near(ctx.serviceBase55('ambulance').z,500);ok(vm.runInContext('removedHospital56.building===old',ctx));ok(!ctx.publicKind89(future));
  ok(source.includes('a.route=serviceRoute84(a.g.position,a.home)'));ok(source.includes("const h=serviceBase55(q.kind)"));ok(!source.includes("facility('ambulance',"));ok(source.indexOf('demolishHospital56();')<source.indexOf('// Batch static primitive geometry'));
 }
 
 // Hospital update 03: test actual parcel planner, surface union, ramps and access sweeps.
 {
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const source=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8'),start=source.indexOf('function campusRect57('),end=source.indexOf('function mountCampus57(',start);ok(start>=0&&end>start);
  const c=vm.createContext({});vm.runInContext(source.slice(start,end),c);
  const coords=[-450,-300,-150,0,150,300,450],widths=[34,24,15,44,24,15,34],land=(x,z)=>Math.abs(x)<595&&z> -595&&z< -475,clear=()=>true;
  const site=c.chooseCampus57(coords,widths,clear,land,[]);ok(site!==null);near(site.x,225);near(site.z,-524);near(site.pad.w,96);near(site.pad.d,86);
  ok(site.streetPublic.x===150&&site.streetAmbulance.x===300);ok(site.streetAmbulance.z>=-560);ok(site.parking.length===2);ok(site.parking[0].kind==='patients'&&site.parking[1].kind==='staff');
  ok(c.chooseCampus57(coords,widths,()=>false,land,[])===null);ok(c.chooseCampus57(coords,widths,clear,()=>false,[])===null);
  const next=c.chooseCampus57(coords,widths,clear,land,[{x:site.x,z:site.z}]);ok(next&&next.x!==site.x);
  const alternate=c.chooseCampus57(coords,widths,r=>r.x<0,land,[]);ok(alternate&&alternate.x<0);
  near(c.campusHeight57(site,site.foundation.x,site.foundation.z),.22);near(c.campusHeight57(site,site.publicTarget.x,site.publicTarget.z),.16);near(c.campusHeight57(site,site.pedestrian.x,site.pedestrian.z),.36);ok(c.campusHeight57(site,0,0)===null);
  const edge=site.publicDrive.x-site.publicDrive.w/2;near(c.campusDriveY57(site,edge,site.streetPublic.z),.16);near(c.campusDriveY57(site,edge+3,site.streetPublic.z),.39);near(c.campusDriveY57(site,edge+10,site.streetPublic.z),.16);
  const pieces=c.campusUnion57([{x:0,z:0,w:4,d:4},{x:2,z:0,w:4,d:4}]);near(pieces.reduce((n,r)=>n+r.w*r.d,0),24);
  for(const a of site.drives)ok(c.campusUnion57(site.drives).some(b=>c.campusContains57(b,a.x,a.z)));
  ok(c.campusSweep57(site.streetPublic,site.publicTarget,()=>true));ok(!c.campusSweep57(site.streetPublic,site.publicTarget,x=>x<180||x>186));
  ok(source.indexOf('mountCampus57();')<source.indexOf('navPaintCoast80();lifeInit79();'));ok(source.includes("dispatch:Object.freeze({x:-300,z:-150})"));
 }
 
 // Hospital update 04 — geometry plan, entry positions and protected routes.
 {
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const source=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
  function section(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);ok(start>=0&&end>start);return source.slice(start,end);}
  const c=vm.createContext({});vm.runInContext(section('function campusRect57(', 'function mountCampus57(')+section('function hospitalLayout58(', 'function mountHospital58('),c);
  for(const x of [-375,-225,-75,75,225,375]){
   const site=c.campusLayout57(x-75,x+75,12,12,-524),p=c.hospitalLayout58(site);
   ok(p.blocks.length===3&&p.canopies.length===2&&p.entrances.length===4);ok(c.hospitalPlanValid58(site,p,()=>true));
   ok(!c.hospitalPlanValid58(site,p,r=>r.id!=='main'));
   ok(p.blocks.every(b=>b.w>0&&b.d>0&&b.h>0));
   ok(p.blocks[1].h>p.blocks[0].h);
   const clear=(x,z)=>![...p.blocks,...p.supports].some(b=>Math.abs(x-b.x)<b.w/2+2.32&&Math.abs(z-b.z)<b.d/2+1.16);
   ok(c.campusSweep57(site.streetPublic,site.publicTarget,clear));ok(c.campusSweep57(site.streetAmbulance,site.ambulanceTarget,clear));
   ok(p.entrances.every(e=>p.blocks.some(b=>Math.abs(e.x-b.x)<=b.w/2&&Math.abs(e.z-b.z-e.side*b.d/2)<.01)));
  }
  ok(source.includes('mountHospital58(campusSite57);\nnavPaintCoast80();lifeInit79();'));ok(source.includes('const sectors=mountLateSectors57(scene,rootMeshes)'));
 }
 
 // Hospital 05: use exact shell-cut and door geometry from the game.
 {
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const source=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
  function section(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);ok(start>=0&&end>start);return source.slice(start,end);}
  const c=vm.createContext({});vm.runInContext(section('function campusRect57(', 'function mountCampus57(')+section('function hospitalLayout58(', 'function mountHospital58(')+section('function hospitalPortalReady59(', 'function hospitalExit59('),c);
  const site=c.campusLayout57(150,300,12,7.5,-524),plan=c.hospitalLayout58(site);
  const parts=plan.blocks.flatMap(b=>c.hospitalVestibules59(plan,b));
  const wall=(x,z)=>parts.some(b=>Math.abs(x-b.x)<b.w/2+.32&&Math.abs(z-b.z)<b.d/2+.32);
  for(const e of plan.entrances){
   const entry=c.hospitalEntryPoint59(e);ok(!wall(entry.x,entry.z));ok(wall(e.x,e.z-e.side*(e.depth+.5)));
   ok(wall(e.x+e.w/2+.4,e.z-e.side*1.5));
   e.open=0;ok(c.hospitalDoorGap59(e,e.x,e.z));e.open=1;ok(!c.hospitalDoorGap59(e,e.x,e.z));ok(c.hospitalDoorGap59(e,e.x+e.w/2-.15,e.z));
   e.open=.1;ok(c.hospitalDoorGap59(e,e.x+e.w/4,e.z));
   e.leaves=[{position:{x:0}},{position:{x:0}}];e.open=0;c.hospitalDoorPose59(e);near(e.leaves[0].position.x,e.x-e.w/4);e.open=1;c.hospitalDoorPose59(e);near(e.leaves[1].position.x,e.x+e.w*.75);
   const r={hospital59:e,entry};ok(c.hospitalPortalReady59(r,{...entry,y:.22}));ok(!c.hospitalPortalReady59(r,{x:e.x,z:e.z+e.side,y:.36}));ok(!c.hospitalPortalReady59(r,{...entry,y:3}));
  }
  ok(source.includes("registerHospitalEntrances59(interiorManager)"));ok(source.includes("hospitalVehicleBlocked59(x,z,angle)"));ok(source.includes("hospitalExteriorDoorBlocked59(x,z)"));
 }
 console.log(JSON.stringify({assertions:n,maxFootTargetDeviationMeters:maxFoot,mode:'pure numeric tests; no GPU or visual validation'}));
