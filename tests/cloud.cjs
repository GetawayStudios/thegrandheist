'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const game=fs.readFileSync(require('node:path').join(__dirname,'../src/game.js'),'utf8');
const code=game.slice(game.indexOf('const cloud51='),game.indexOf('const err=document.getElementById'));
assert.ok(code.includes('async function syncCloud51'));
const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
const run=new Function('location','localStorage','Blob','refreshAccount48','assert','return (async()=>{'+code.replace('await accountBoot51();',"cloud51.user={id:'a',email:'a@example.com'};")+`
 const a=accountKeys51('a'),b=accountKeys51('b'),guest=accountKeys51(null);assert.notEqual(a.save,b.save);assert.notEqual(a.save,guest.save);assert.notEqual(a.story,b.story);assert.notEqual(a.inventory,b.inventory);
 const payload={format:'TGH-save',version:1,data:{x:1,z:2,heading:0,speed:0,world97:{schema:1,player:{progress:4,inventory:[1,2,3,4]}}},legacy:{progress:4,inventory:[1,2,3,4]}};
 assert.ok(validCloud51(payload));assert.ok(!validCloud51({...payload,version:2}));assert.ok(!validCloud51({...payload,data:{...payload.data,world97:{schema:999}}}));
 installSave51(a,payload);assert.equal(JSON.parse(localStorage.getItem(a.save)).world97.player.progress,4);assert.equal(localStorage.getItem(a.story),'4');assert.equal(localStorage.getItem(b.save),null);assert.equal(localStorage.getItem(guest.save),null);
 let writes=0,mode='insert',filters=[];cloud51.client={from(name){assert.equal(name,'tgh_game_saves');return {insert(row){assert.equal(row.user_id,'a');assert.equal(row.save_data.data.x,1);writes++;return {select(){return {single:async()=>({data:{updated_at:'v1'}})}}};},update(row){assert.equal(row.user_id,'a');writes++;const q={eq(k,v){filters.push([k,v]);return q;},select(){return {maybeSingle:async()=>({data:mode==='conflict'?null:{updated_at:'v2'}})}}};return q;}}}};
 markCloud51();assert.equal(await syncCloud51(),true);assert.equal(cloud51.base,'v1');assert.equal(cloudMeta51(a).dirty,false);assert.equal(writes,1);
 markCloud51();mode='conflict';assert.equal(await syncCloud51(),false);assert.equal(cloud51.blocked,true);assert.deepEqual(filters,[['user_id','a'],['updated_at','v1']]);assert.equal(cloudMeta51(a).dirty,true);assert.equal(await syncCloud51(),false);assert.equal(writes,2);
})()`);
run({protocol:'https:'},storage,Blob,()=>{},assert).then(()=>console.log('Cloud save: isolation, validation, restore, insert and conflict tests passed')).catch(e=>{console.error(e);process.exitCode=1;});
