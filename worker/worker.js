// Cloudflare Worker: stores one JSON blob per sync token in KV (binding: LS_KV).
// Deploy:  npx wrangler deploy   (see worker/README.md)
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,PUT,OPTIONS'};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...CORS,'content-type':'application/json'}});
import {ASSETS} from './assets.js';
export default{async fetch(req,env){
 if(req.method==='GET'&&!req.headers.get('authorization')){const p=new URL(req.url).pathname.replace(/^\//,'')||'index.html';const a=ASSETS[p];if(!a)return new Response('Not found',{status:404});const body=a.x?Uint8Array.from(atob(a.b),c=>c.charCodeAt(0)):a.b;return new Response(body,{headers:{'content-type':a.t,'cache-control':a.x?'public, max-age=31536000, immutable':'no-cache'}})}
 if(req.method==='OPTIONS')return new Response(null,{headers:CORS});
 const tok=(req.headers.get('authorization')||'').replace(/^Bearer /,'');
 if(tok.length<8)return J({error:'token too short (min 8 chars)'},401);
 const key='u:'+tok; const cur=JSON.parse(await env.LS_KV.get(key)||'null')||{cards:{},log:[],custom:[],deleted:{},set:{},days:{},mix:{},cp:{},xp:0};
 if(req.method==='GET')return J(cur);
 if(req.method==='PUT'){const inc=await req.json();const m=merge(cur,inc);const out=JSON.stringify(m);if(out!==JSON.stringify(cur))await env.LS_KV.put(key,out);return new Response(out,{headers:{...CORS,'content-type':'application/json'}})}
 return J({error:'method'},405)}};
// Merge is shared in spirit with the client (app side: mergeState in sync.js).
function merge(a,b){const o={cards:{...a.cards},days:{},mix:{},cp:{...a.cp,...b.cp},deleted:{...a.deleted,...b.deleted}};
 for(const id in b.cards||{}){const x=o.cards[id],y=b.cards[id];if(!x||(y.t||0)>(x.t||0))o.cards[id]=y}
 const seen=new Set(),log=[];for(const l of[...(a.log||[]),...(b.log||[])]){const k=l.id+'@'+l.t;if(!seen.has(k)){seen.add(k);log.push(l)}}
 o.log=log.sort((p,q)=>p.t-q.t).slice(-6000);
 for(const k of new Set([...Object.keys(a.days||{}),...Object.keys(b.days||{})])){const x=a.days?.[k]||{xp:0,n:0},y=b.days?.[k]||{xp:0,n:0};o.days[k]=y.xp>=x.xp?y:x}
 for(const k of new Set([...Object.keys(a.mix||{}),...Object.keys(b.mix||{})]))o.mix[k]=Math.max(a.mix?.[k]||0,b.mix?.[k]||0);
 const cu=new Map();for(const c of[...(a.custom||[]),...(b.custom||[])]){const p=cu.get(c.id);if(!p||(c.u||0)>=(p.u||0))cu.set(c.id,c)}
 o.custom=[...cu.values()].filter(c=>!(o.deleted[c.id]>(c.u||0)));
 o.xp=Math.max(a.xp||0,b.xp||0);o.set=(b.setT||0)>=(a.setT||0)?(b.set||a.set):a.set;o.setT=Math.max(a.setT||0,b.setT||0);return o}
