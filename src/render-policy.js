/* TGH 43 — pure rendering policies, shared by the runtime and tests. */
(function(root){'use strict';
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const tau=Math.PI*2;
 function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
 function lod(old,px,thresholds,h=.12){let n=clamp(Number.isInteger(old)?old:thresholds.length,0,thresholds.length);px=Math.max(0,Number.isFinite(px)?px:0);while(n>0&&px>=thresholds[n-1]*(1+h))n--;while(n<thresholds.length&&px<thresholds[n]*(1-h))n++;return n;}
 // View space depth, not the distance to the player. Keep a small conservative screen margin.
 function project(m,projX,projY,heightPx,x,y,z,worldHeight,out={},radius=worldHeight*.72){const vx=m[0]*x+m[4]*y+m[8]*z+m[12],vy=m[1]*x+m[5]*y+m[9]*z+m[13],depth=-(m[2]*x+m[6]*y+m[10]*z+m[14]);const d=Math.max(.15,depth);out.depth=depth;out.pixels=depth+radius<=0?0:heightPx*.5*projY*worldHeight/d;out.visible=depth+radius>.15&&Math.abs(vx*projX)<=d*1.12+radius*Math.abs(projX)&&Math.abs(vy*projY)<=d*1.12+radius*Math.abs(projY);return out;}
 function foot(c,stride,run){c=((c%1)+1)%1;const stance=.64-.17*clamp(run,0,1);if(c<stance)return (c-stance*.5)*stride;const t=(c-stance)/(1-stance),s=t*t*(3-2*t);return (stance*.5-stance*s)*stride;}
 function leg(hipY,footY,footZ,out){const L=.39,M=.37,dy=hipY-footY,r=clamp(Math.hypot(dy,footZ),.08,L+M-.0001),a=Math.atan2(-footZ,dy),off=Math.acos(clamp((L*L+r*r-M*M)/(2*L*r),-1,1)),inner=Math.acos(clamp((M*M+r*r-L*L)/(2*M*r),-1,1));const h=a+off,k=a-inner,ky=hipY-L*Math.cos(h),kz=-L*Math.sin(h);out[0]=h;out[1]=k;out[2]=ky;out[3]=kz;out[4]=ky-M*Math.cos(k);out[5]=kz-M*Math.sin(k);return out;}
 function longitudinal(dx,dz,heading){return -(dx*Math.sin(heading)+dz*Math.cos(heading));}
 function roll(angle,travel,radius){return wrap(angle-travel/Math.max(.01,radius));}
 function steer(a,b){return clamp(wrap(a-b)*8,-.4,.4);}
 // A stored reference survives index shifts when stale entries are removed.
 function takeRoute(queue,score){let best=null,bd=Infinity;for(let i=queue.length-1;i>=0;i--){const a=queue[i];if(!a?.l||a.serial!==a.l.serial||!a.l.queued||!a.l.goal){queue.splice(i,1);continue;}const d=score(a);if(Number.isFinite(d)&&d<bd){bd=d;best=a;}}if(!best)return null;const i=queue.indexOf(best);return i<0?null:queue.splice(i,1)[0];}
 function filmRoute(q,turn){const radius=12;if(!turn)return {x:8,z:125-q*105,a:0};const d=q*90-32;if(d<0)return {x:8,z:12-d,a:0};if(d<radius*Math.PI/2){const a=d/radius;return {x:20-radius*Math.cos(a),z:12-radius*Math.sin(a),a:-a};}return {x:20+d-radius*Math.PI/2,z:0,a:-Math.PI/2};}
 // Reverse progress, not just the mesh, for cars approaching from the opposite direction.
 function filmPose(progress,turn,offset=0,lateral=0,oncoming=false){const p=filmRoute((oncoming?-progress:progress)+offset,turn);return {x:p.x+lateral*Math.cos(p.a),z:p.z-lateral*Math.sin(p.a),a:wrap(p.a+(oncoming?Math.PI:0))};}
 // Bound device-pixel cost in Auto; preserve explicit High quality and compatibility mode.
 function renderRatio(dpr,scale,safe,mode){const cap=safe?1:mode==='High'?2:1.25;return clamp(Math.min(Math.max(1,dpr||1),cap)*scale,.7,cap);}

 const chapterSteps=[['drive','meet','escape','drive'],['drive','escape','meet'],['meet','wait','drive'],['drive','meet','escape','drive'],['drive','meet','wait'],['drive','meet','drive','wait'],['drive','meet','escape','drive'],['drive','escape','meet'],['meet','drive','wait','meet'],['drive','meet','escape','meet']];
 class MissionManager{
  constructor(){this.step=0;this.work=0;this.elapsed=0;this.failures=0;}
  goal(chapter){return chapterSteps[chapter]?.[this.step]||null;}
  restore(chapter,step){this.step=clamp(Number.isInteger(step)?step:0,0,Math.max(0,(chapterSteps[chapter]?.length||1)-1));this.work=this.elapsed=0;}
  reset(){this.step=this.work=this.elapsed=0;}
  fail(){this.failures++;this.reset();}
  tick(chapter,dt,o){const goal=this.goal(chapter);if(!goal||dt<=0)return 'none';this.elapsed+=dt;
   if(goal==='escape'&&this.elapsed>240)return 'failed';
   const good=goal==='drive'?o.near&&o.driving:goal==='meet'||goal==='wait'?o.near&&o.walking:goal==='escape'?o.pursuitStarted&&o.wanted===0:false;
   if(goal==='wait'){this.work=good?this.work+dt:0;if(this.work<4)return 'none';}else if(!good)return 'none';
   this.step++;this.work=this.elapsed=0;if(!this.goal(chapter)){this.reset();return 'complete';}return 'checkpoint';
  }
 }

 const jobPickup=type=>[0,4,5].includes(type);
 const jobWork=type=>[2,3,7].includes(type);
 const jobDrive=type=>[4,5].includes(type);
 const jobTarget=j=>j.stage===0?j.from:j.type===5&&j.stage===1?j.via:j.to;
 function jobReady(j){return !!j&&j.stage===(j.type===5?2:1)&&(!jobWork(j.type)||j.work>=12)&&(j.type!==6||j.shopping===true)&&(!jobDrive(j.type)||j.distance>=50);}

 const prices47=Object.freeze({fuel:2,repair:350,respray:500,vehicles:Object.freeze([8500,2200,4200,6800,15000,3900]),chapter:Object.freeze([650,900,1200,1800,2200,3500,40000,5000,7500,100000])});
 function transact47(state,balance,amount,category,key=''){
  if(!Number.isFinite(balance)||!Number.isFinite(amount)||Math.abs(amount)>1e9||balance<0)return null;
  const cents=Math.round(amount*100),next=Math.round(balance*100)+cents;if(next<0||!Number.isSafeInteger(next))return null;
  if(key&&state.receipts.includes(key))return null;
  if(key){state.receipts.push(key);if(state.receipts.length>256)state.receipts.shift();}
  if(category!=='bank'){if(cents>0)state.earned=Math.round(state.earned*100+cents)/100;else state.spent=Math.round(state.spent*100-cents)/100;}
  return next/100;
 }
 function transfer48(source,target,index,limit=999){if(!Number.isInteger(index)||index<1||index>3||!Number.isInteger(source[index])||!Number.isInteger(target[index])||source[index]<=0||target[index]>=limit)return false;source[index]--;target[index]++;return true;}
 function propertyPrice48(kind,index){const n=Math.max(0,Math.floor(index)||0);return kind==='garage'?{buy:4500+n*1500,rent:90,parking:2}:{buy:6500+(n%8)*1250,rent:120+(n%4)*30,parking:1};}
 function limbAngle48(k,angle){return k===8||k===9||k===11||k===12||k===13?angle:-angle;}
 function gait48(distance,dt,scale=1){const speed=dt>0?Math.max(0,distance)/dt:0,run=speed>2.65,stride=(run?1.38:.92)*Math.max(.5,scale);return {speed,run,stride,phase:Math.max(0,distance)/stride*tau,amount:clamp(speed/.8,0,1)};}

 function appraisal49(base,health,fuel,capacity,stolen=false){if(!Number.isFinite(base)||base<=0)return 0;return Math.floor(base*(.36+.19*clamp(health/100,0,1)+.025*clamp(fuel/Math.max(1,capacity),0,1))*(stolen?.7:1));}
 function vehiclePosition49(v){return v&&[v.x,v.z,v.y,v.a].every(Number.isFinite)&&Math.abs(v.x)<=1800&&v.z>=-1800&&v.z<=2200&&v.y>=-20&&v.y<=30?{x:v.x,z:v.z,y:v.y,a:wrap(v.a)}:null;}
 function interactionChoice50(candidates){let best=null;for(const c of candidates)if(c&&c.enabled!==false&&Number.isFinite(c.score)&&(!best||c.score<best.score))best=c;return best;}

 function edgePaths52(coords,widths){const paths=[];for(let i=0;i<coords.length;i++){const c=coords[i],h=widths[i]/2;for(const end of [-1,1])for(const side of [-1,1])paths.push({axis:1,c,side,end,edge:c+side*h,walk:c+side*(h+3),a:end*482,b:end*550});for(const side of [-1,1])paths.push({axis:0,c,side,end:-1,edge:c+side*h,walk:c+side*(h+3),a:-482,b:-550});}return paths;}
 function doorMotion52(t,target,dt){return t+Math.sign(target-t)*Math.min(Math.max(0,dt)*3.2,Math.abs(target-t));}
 const api={clamp,wrap,lod,project,foot,leg,longitudinal,roll,steer,tau,takeRoute,filmRoute,filmPose,renderRatio,MissionManager,chapterSteps,jobPickup,jobWork,jobDrive,jobTarget,jobReady,prices47,transact47,transfer48,propertyPrice48,limbAngle48,gait48,appraisal49,vehiclePosition49,interactionChoice50,edgePaths52,doorMotion52};if(typeof module==='object'&&module.exports)module.exports=api;else root.TGHRenderPolicy43=Object.freeze(api);
})(typeof globalThis==='object'?globalThis:this);
