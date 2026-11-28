
/* TGH automatic startup: data-only, no button or audio permission gate. */
window.TGHOpenRepair={start:performance.now(),stage:'html',gzip:0,plain:0,fallback:0,unpackedBytes:0,engineReady:false};
function tghPaintFirst(){return new Promise(resolve=>{let done=false;const finish=()=>{if(!done){done=true;resolve();}};setTimeout(finish,120);requestAnimationFrame(()=>requestAnimationFrame(finish));});}
async function tghReadPack(el){if(!el)throw Error('Missing world asset');const state=window.TGHOpenRepair;if(el.dataset.encoding!=='gzip-base64'){state.plain++;return el.textContent;}const raw=atob(el.textContent),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);let text;
 if(typeof DecompressionStream==='function'){try{const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));text=await new Response(stream).text();}catch(e){state.fallback++;text=new TextDecoder().decode(window.pako.ungzip(bytes));}}
 else{state.fallback++;text=new TextDecoder().decode(window.pako.ungzip(bytes));}
 state.gzip++;state.unpackedBytes+=text.length;return text;}
(function(){const acquire=()=>{if(window.__tghEarlyAudio||window.__tghIntroAudioConsumed)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){const ac=window.__tghEarlyAudio=new AC();ac.resume().catch(()=>{});}}catch(e){console.warn('Audio:',e);}};window.addEventListener('pointerdown',acquire,{capture:true,once:true});window.addEventListener('keydown',acquire,{capture:true,once:true});})();
