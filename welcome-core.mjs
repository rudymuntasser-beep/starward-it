// Verify identity assertions issued by the existing authenticated STARWARD service.
const B64=/^[A-Za-z0-9_-]+$/;
export const OFFICIAL_ORIGIN='https://starward.it';
export const ISSUER='STARWARD';
export const PAGE=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
export function isGoogleOrigin(o){try{const u=new URL(o);return u.protocol==='https:'&&u.port===''&&u.origin===o&&(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com'));}catch{return false;}}
function bytes(s){if(typeof s!=='string'||!B64.test(s)||s.length>8192)throw Error('encoding');let x=s.replace(/-/g,'+').replace(/_/g,'/');return Uint8Array.from(atob(x+'='.repeat((4-x.length%4)%4)),c=>c.charCodeAt(0));}
export function nonce(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');}
export function fromFrame(source,frame){try{for(let w=source,i=0;w&&i<12;i++){if(w===frame.contentWindow)return true;let p=w.parent;if(!p||p===w)return false;w=p;}return false;}catch{return false;}}
export async function verifyWelcome(proof,expected,key,now=Math.floor(Date.now()/1000)){
 try{
 if(!key||!expected||!PAGE.test(expected.page)||!expected.nonce||expected.audience!==OFFICIAL_ORIGIN)return null;
 if(!proof||typeof proof.payload!=='string'||typeof proof.signature!=='string')return null;
 const body=bytes(proof.payload),signature=bytes(proof.signature);
 if(!proof.delegation)return null;
 const db=bytes(proof.delegation.payload),ds=bytes(proof.delegation.signature);
 if(ds.length!==64||!await crypto.subtle.verify('Ed25519',key,ds,db))return null;
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(db));
 if(d.iss!==ISSUER||d.typ!=='starward.identity.delegation.v1'||d.authorized!==true||!Number.isSafeInteger(d.iat)||!Number.isSafeInteger(d.exp)||d.iat>now+5||d.exp<=now||d.exp<=d.iat||d.exp-d.iat>30*86400||bytes(d.page_key).length!==32)return null;
 const pageKey=await crypto.subtle.importKey('jwk',{kty:'OKP',crv:'Ed25519',x:d.page_key},{name:'Ed25519'},false,['verify']);
 if(signature.length!==64||!await crypto.subtle.verify('Ed25519',pageKey,signature,body))return null;
 const a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(body));
 if(a.iss!==ISSUER||a.aud!==expected.audience||a.nonce!==expected.nonce||a.page!==expected.page||a.authenticated!==true||a.authorized!==true)return null;
 if(!Number.isSafeInteger(a.iat)||!Number.isSafeInteger(a.exp)||a.iat>now+5||a.iat<now-60||a.exp<=now||a.exp-a.iat>60||a.exp<=a.iat)return null;
 if(typeof a.given_name!=='string'||a.given_name!==d.given_name)return null;
 const name=a.given_name.trim().normalize('NFC');
 if(name.length<1||name.length>80||!/[\p{L}]/u.test(name)||!/^[-\p{L}\p{M} .’']+$/u.test(name))return null;
 return {name,expires:Math.min(a.exp,d.exp)};
 }catch{return null;}
}