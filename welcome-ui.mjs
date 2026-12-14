import {verifyWelcome,nonce,isGoogleOrigin,fromFrame,OFFICIAL_ORIGIN,PAGE} from './welcome-core.mjs';
import {publicJwk} from './welcome-config.mjs';
const frame=document.getElementById('f'),panel=document.getElementById('sw-welcome'),title=document.getElementById('sw-name'),enter=document.getElementById('sw-enter');
const bar=document.getElementById('barra');
let generation=0,pending=null,key=null,expiryTimer=null,ready=false,entered=false;
function modal(active){frame.inert=active;bar.inert=active;panel.hidden=!active;}
function clear(reset=false){generation++;pending=null;clearTimeout(expiryTimer);modal(false);title.textContent='';if(reset)entered=false;}
window.addEventListener('starward-page-changing',()=>clear(true));
frame.addEventListener('load',()=>clear(true));
window.addEventListener('pagehide',()=>clear(true));
window.addEventListener('pageshow',e=>{if(e.persisted)clear(true);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear(true);});
enter.addEventListener('click',()=>{entered=true;clear();frame.focus();});
if(publicJwk&&location.origin===OFFICIAL_ORIGIN){try{key=await crypto.subtle.importKey('jwk',publicJwk,{name:'Ed25519'},false,['verify']);ready=true;}catch{ready=false;}}
window.addEventListener('message',async e=>{
 if(!ready||entered||!isGoogleOrigin(e.origin)||!fromFrame(e.source,frame)||!e.data||typeof e.data!=='object')return;
 const page=frame.getAttribute('src');if(!PAGE.test(page||''))return;
 if(e.data.type==='starward.identity.ready.v1'){
   if(document.hidden||!panel.hidden)return;
   if(pending&&Date.now()<=pending.deadline)return;
   clear();const request={nonce:nonce(),page,audience:OFFICIAL_ORIGIN};
   pending={request,source:e.source,origin:e.origin,generation,deadline:Date.now()+60000};
   e.source.postMessage({type:'starward.identity.challenge.v1',...request},e.origin);return;
 }
 if(e.data.type!=='starward.identity.proof.v1'||!pending||e.source!==pending.source||e.origin!==pending.origin||Date.now()>pending.deadline)return;
 const p=pending;pending=null;
 const identity=await verifyWelcome(e.data,p.request,key);
 if(!identity||identity.expires*1000<=Date.now()||generation!==p.generation||frame.getAttribute('src')!==p.request.page||document.hidden||entered)return;
 title.textContent='Ciao '+identity.name+'.';modal(true);enter.focus();
 expiryTimer=setTimeout(clear,Math.max(0,identity.expires*1000-Date.now()));
});