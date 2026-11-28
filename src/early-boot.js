/* Startup errors before the game is parsed. No start button, no external dependency. */
(function(){
 const show=(message)=>{const label=document.getElementById('bootLabel42'),detail=document.getElementById('bootDetail38');if(label&&detail){label.textContent='Błąd uruchomienia';detail.textContent=String(message);const help=document.getElementById('bootHelp42');if(help)help.open=true;}};
 window.addEventListener('error',e=>{if(e.error&&!window.TGHStartup42)show(e.error.message||e.error);});
 window.addEventListener('unhandledrejection',e=>{if(!window.TGHStartup42)show(e.reason?.message||e.reason);});
 const detail=document.getElementById('bootDetail38');if(detail)detail.textContent='JavaScript działa. Oczekiwanie na wczytanie zasobów…';
 window.__tghEarlyBootReady=true;
})();
