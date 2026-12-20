// Cloudflare Worker: serves the LS app (assets.js) and syncs state per token via KV (binding LS_KV).
//  u:<token> = progress (small, merged every sync)      b:<token> = card banks (large, only touched when banks change)
import {ASSETS} from './assets.js';
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,PUT,OPTIONS'};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...CORS,'content-type':'application/json'}});
export default{async fetch(req,env){
 if(req.method==='GET'&&!req.headers.get('authorization')){const p=new URL(req.url).pathname.replace(/^\//,'')||'index.html';const a=ASSETS[p];if(!a)return new Response('Not found',{status:404});const body=a.x?Uint8Array.from(atob(a.b),c=>c.charCodeAt(0)):a.b;return new Response(body,{headers:{'content-type':a.t,'cache-control':a.x?'public, max-age=31536000, immutable':'no-cache'}})}
 if(req.method==='OPTIONS')return new Response(null,{headers:CORS});
 const tok=(req.headers.get('authorization')||'').replace(/^Bearer /,'');
 if(tok.length<8)return J({error:'token too short (min 8 chars)'},401);
 const key='u:'+tok,bkey='b:'+tok,put=(k,v)=>env.LS_KV.put(k,v);
 let cur=JSON.parse(await env.LS_KV.get(key)||'null')||{cards:{},log:[],days:{},mix:{},cp:{},xp:0,set:{},setT:0,bv:0};
 const before=JSON.stringify(cur);
 if(cur.custom){ // migrate old single-blob format
  const old=JSON.parse(await env.LS_KV.get(bkey)||'null')||{custom:[],deleted:{},bv:0};
  const mb=mergeBanks(old,{custom:cur.custom,deleted:cur.deleted||{}});mb.bv=Date.now();await put(bkey,JSON.stringify(mb));cur.bv=mb.bv;delete cur.custom;delete cur.deleted}
 const respond=async(m,cbv)=>{let body=JSON.stringify(m);if(cbv!==m.bv){const raw=(await env.LS_KV.get(bkey))||'null';body=body.slice(0,-1)+',"banks":'+raw+'}'}return new Response(body,{headers:{...CORS,'content-type':'application/json'}})};
 if(req.method==='GET'){return respond(cur,-1)}
 if(req.method==='PUT'){const inc=await req.json();const m=merge(cur,inc);m.bv=cur.bv||0;
  if(inc.custom!==undefined){const bk=JSON.parse(await env.LS_KV.get(bkey)||'null')||{custom:[],deleted:{},bv:0};
   const mb=mergeBanks(bk,{custom:inc.custom,deleted:inc.deleted||{}});
   if(JSON.stringify(mb.custom)!==JSON.stringify(bk.custom)||JSON.stringify(mb.deleted)!==JSON.stringify(bk.deleted)){mb.bv=Date.now();await put(bkey,JSON.stringify(mb));m.bv=mb.bv}else m.bv=bk.bv||m.bv}
  const out=JSON.stringify(m);if(out!==before)await put(key,out);
  return respond(m,inc.bv)}
 return J({error:'method'},405)}};
function merge(a,b){const o={cards:{...a.cards},days:{},mix:{},cp:{...a.cp,...b.cp}};
 for(const id in b.cards||{}){const x=o.cards[id],y=b.cards[id];if(!x||(y.t||0)>(x.t||0))o.cards[id]=y}
 for(const id in o.cards){const s=o.cards[id];if(!s.r&&!s.star&&!s.n)delete o.cards[id]}
 const seen=new Set(),log=[];for(const l of[...(a.log||[]),...(b.log||[])]){const k=l.id+'@'+l.t;if(!seen.has(k)){seen.add(k);log.push(l)}}
 o.log=log.sort((p,q)=>p.t-q.t).slice(-4000);
 for(const k of new Set([...Object.keys(a.days||{}),...Object.keys(b.days||{})])){const x=a.days?.[k]||{xp:0,n:0},y=b.days?.[k]||{xp:0,n:0};o.days[k]=y.xp>=x.xp?y:x}
 for(const k of new Set([...Object.keys(a.mix||{}),...Object.keys(b.mix||{})]))o.mix[k]=Math.max(a.mix?.[k]||0,b.mix?.[k]||0);
 o.xp=Math.max(a.xp||0,b.xp||0);o.set=(b.setT||0)>=(a.setT||0)?(b.set||a.set):a.set;o.setT=Math.max(a.setT||0,b.setT||0);return o}
function mergeBanks(a,b){const deleted={...(a.deleted||{}),...(b.deleted||{})},cu=new Map();
 for(const c of[...(a.custom||[]),...(b.custom||[])]){const p=cu.get(c.id);if(!p||(c.u||0)>=(p.u||0))cu.set(c.id,c)}
 return{custom:[...cu.values()].filter(c=>!(deleted[c.id]>(c.u||0))),deleted}}
