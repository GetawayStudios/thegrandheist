/* Exact integrated hospital kernel: numeric collision, streaming, cabinet and lift regression. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../src/game.js'),'utf8');
const start=source.indexOf('// BEGIN HOSPITAL06 KERNEL'),end=source.indexOf('// END HOSPITAL06 KERNEL',start);assert(start>=0&&end>start);
const {Hospital,W,H,navClear}=vm.runInNewContext(source.slice(start,end)+';Hospital06Kernel',{});
let checks=0;const eq=(a,b,m)=>{assert.equal(a,b,m);checks++};const check=(v,m)=>{assert.ok(v,m);checks++};
function ticks(g,t){for(let i=0;i<Math.round(t/.05);i++){g.tick(.05);check(g.lastWork<=3,'build budget');}}
function at(g,x,z,a){Object.assign(g.p,{x,z,angle:a});ticks(g,2);}
let reached=0;
for(let f=0;f<3;f++){const g=new Hospital();g.level=g.cabinFloor=f;g.cache.clear();for(const r of g.map.rooms.values()){const q=g.ensure(r.id);q.parts=r.parts.slice();q.ready=q.open=true;}
 g.liftDoorOpen=true;const queue=[[30,15]],seen=new Set(['30:15']);for(let i=0;i<queue.length;i++){const [x,z]=queue[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=a+':'+b;if(a<0||b<0||a>=W||b>=H||seen.has(k)||g.blocked(a+.5,b+.5))continue;seen.add(k);queue.push([a,b]);}}
 eq(g.map.rooms.size,12);if(f===0){const r=g.map.rooms.get('registration'),l=g.map.rooms.get('lobby');eq((r.x2-r.x1+1)*(r.z2-r.z1+1),187);eq(r.door.width,4);check((l.x2-l.x1+1)*(l.z2-l.z1+1)>=350);}else check([...g.map.rooms.values()].every(r=>(r.x2-r.x1+1)*(r.z2-r.z1+1)>=120),'upper floor room too small');for(const r of g.map.rooms.values()){check(queue.some(([x,z])=>g.cell(x+.5,z+.5)===r.id),'unreachable '+r.id);reached++;for(const p of r.parts.filter(p=>p.kind==='cabinet')){check(queue.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<=2&&!(x===p.x&&z===p.z)),'unreachable cabinet '+p.id);if(g.locked(p))check(r.parts.some(q=>g.keyAvailable(q)),'missing key '+p.id);}}
 check(queue.some(([x,z])=>g.cell(x+.5,z+.5)==='cabin'),'unreachable cabin');for(const c of g.cameraFixtures())check(g.cell(c.x,c.z)!=='#'&&['hall','registration','lobby'].includes(g.cell(c.x,c.z)),c.id);const c=g.cameraFixtures()[0],a=g.cameraPose(c);g.time+=1;check(a!==g.cameraPose(c));}
const g=new Hospital();at(g,5,14,-Math.PI/2);check(g.cache.get('registration').ready);check(g.cache.get('registration').open);g.move(0,-2.5);check(g.roomAt(g.p.x,g.p.z)==='registration');
at(g,3.8,3.5,Math.PI);let p=g.aimedCabinet();check(p);eq(g.cash,0);g.interact();eq(g.cash,0);eq(g.wanted,0);check(g.actions(p).length===1);g.take();g.take();let cash=g.cash;check(cash>0&&cash<=1000);eq(g.take(),null);eq(g.actions(p)[0],'F — Close cabinet');g.interact();check(!g.drawer(p).open);
g.gameDay=2;const d=g.drawer(p);check(d.notes+d.coins>0&&d.notes+d.coins<=1000);check(d.notes+d.coins!==cash);at(g,5.5,3.5,0);p=g.aimedCabinet();check(g.locked(p));eq(g.interact(),null);at(g,3.8,5.5,Math.PI);check(g.take()?.key);at(g,5.5,3.5,0);check(g.interact()?.unlocking);ticks(g,2.4);check(!g.drawer(p).open);ticks(g,.15);check(g.drawer(p).open);
for(let day=3;day<=367;day++){g.gameDay=day;const d=g.drawer(p);check(d.notes+d.coins>0&&d.notes+d.coins<=1000);}
at(g,58.5,15.5,0);ticks(g,5);check(!g.cache.has('registration'),'old room retained');
for(const target of [1,2,0,2,1,0]){at(g,30.5,7.5,-Math.PI/2);check(g.callLift());g.move(0,-4);check(g.cabin,'cabin entry');check(g.selectFloor(target));eq(g.cache.size,0);eq(g.stats().activeFloors,0);eq(g.stats().cameras,0);const pos=g.p.z;eq(g.move(0,1),false);eq(g.p.z,pos);ticks(g,7.95);check(g.lift);ticks(g,.05);eq(g.level,target);eq(g.stats().activeFloors,1);check(g.liftDoorOpen);g.move(0,4);check(!g.cabin,'cabin exit');}

const population=new Hospital();Object.assign(population.p,{x:76.5,z:15.5,angle:0});
const identities=population.roster.map(n=>n.id),roles=new Set(population.roster.map(n=>n.role)),seats=new Set();
eq(roles.size,8);eq(identities.length,23);
for(const n of population.roster.filter(n=>n.seated)){const p=[...population.plans[n.floor].rooms.values()].flatMap(r=>r.parts).find(p=>p.id===n.seatId);check(p&&['seat','chair'].includes(p.kind),'seated NPC has no actual chair');check(!seats.has(n.seatId),'double booked seat');seats.add(n.seatId);eq(n.x,p.x+.5);eq(n.z,p.z+.5);}
let pairChecks=0,wallChecks=0,closingFrames=0;const moved=new Set();
for(let i=0;i<6400;i++){population.tick(.05);const lift=population.npcLift;if(lift?.phase==='close'){const passenger=population.roster.find(n=>n.id===lift.id);check(!passenger.inTransit,'passenger disappeared before doors closed');closingFrames++;}
 for(const n of population.roster){if(n.inTransit){check(population.lift?.npcId===n.id,'lost lift passenger');continue;}if(!n.seated){check(navClear(population.plans[n.floor],n.x,n.z,true),'NPC in wall or furniture: '+n.id);wallChecks++;}if(n.moving)moved.add(n.id);for(const m of population.roster){if(m.id<=n.id||m.inTransit||m.floor!==n.floor)continue;check(Math.hypot(n.x-m.x,n.z-m.z)>=.60,'NPC overlap '+n.id+':'+m.id);pairChecks++;}}
}
eq(population.roster.map(n=>n.id).join(','),identities.join(','),'NPC identity changed');check(population.npcArrivals>=2,'NPC elevator failed to carry staff between floors');check(population.npcVisits>=15,'NPC itineraries stalled');check(moved.size>=12,'too few moving NPCs');check(closingFrames>0,'elevator closing stage not exercised');
console.log(JSON.stringify({npcCount:identities.length,roles:roles.size,simulatedSeconds:320,roomVisits:population.npcVisits,npcLiftArrivals:population.npcArrivals,wallChecks,pairChecks,closingFrames}));

console.log(JSON.stringify({checks,roomsReached:reached,liftRides:6,scope:'numeric simulation from integrated game.js'}));
