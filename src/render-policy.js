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
 const api={clamp,wrap,lod,project,foot,leg,longitudinal,roll,steer,tau,takeRoute,filmRoute,filmPose,renderRatio,MissionManager,chapterSteps,jobPickup,jobWork,jobDrive,jobTarget,jobReady};if(typeof module==='object'&&module.exports)module.exports=api;else root.TGHRenderPolicy43=Object.freeze(api);
})(typeof globalThis==='object'?globalThis:this);
