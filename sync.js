/* ===== multi-device sync (token + Worker URL). Same merge rules as worker/worker.js ===== */
function mergeState(a,b){const o={cards:{...a.cards},days:{},mix:{},cp:{...a.cp,...b.cp},deleted:{...(a.deleted||{}),...(b.deleted||{})}};
 for(const id in b.cards||{}){const x=o.cards[id],y=b.cards[id];if(!x||(y.t||0)>(x.t||0))o.cards[id]=y}
 const seen=new Set(),log=[];for(const l of[...(a.log||[]),...(b.log||[])]){const k=l.id+'@'+l.t;if(!seen.has(k)){seen.add(k);log.push(l)}}
 o.log=log.sort((p,q)=>p.t-q.t).slice(-4000);
 for(const k of new Set([...Object.keys(a.days||{}),...Object.keys(b.days||{})])){const x=a.days?.[k]||{xp:0,n:0},y=b.days?.[k]||{xp:0,n:0};o.days[k]=y.xp>=x.xp?y:x}
 for(const k of new Set([...Object.keys(a.mix||{}),...Object.keys(b.mix||{})]))o.mix[k]=Math.max(a.mix?.[k]||0,b.mix?.[k]||0);
 const cu=new Map();for(const c of[...(a.custom||[]),...(b.custom||[])]){const p=cu.get(c.id);if(!p||(c.u||0)>=(p.u||0))cu.set(c.id,c)}
 o.custom=[...cu.values()].filter(c=>!(o.deleted[c.id]>(c.u||0)));o.xp=Math.max(a.xp||0,b.xp||0);
 o.set=(b.setT||0)>(a.setT||0)?b.set:a.set;o.setT=Math.max(a.setT||0,b.setT||0);return o}
const snap=()=>({cards:DB.cards,log:DB.log,days:DB.days,mix:DB.mix,cp:DB.cp,custom:DB.custom,deleted:DB.deleted||{},xp:DB.xp,set:DB.set,setT:DB.setT||0});
let syncT,syncing=false;
function syncSoon(){clearTimeout(syncT);if(SET().token&&SET().syncUrl)syncT=setTimeout(()=>syncNow(true),30000)}
async function syncNow(quiet){const S=SET();if(!S.token||!S.syncUrl){if(!quiet)toast('Add a sync URL and token first');return false}
 if(syncing)return;syncing=true;SYNC.state='syncing';paintSync();
 try{const u=S.syncUrl.replace(/\/$/,'');const r=await fetch(u,{method:'PUT',headers:{authorization:'Bearer '+S.token,'content-type':'application/json'},body:JSON.stringify(snap())});
  if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||r.status);
  const m=mergeState(snap(),await r.json());const keepSet=SET().token,keepUrl=SET().syncUrl;
  Object.assign(DB,{cards:m.cards,log:m.log,days:m.days,mix:m.mix,cp:m.cp,custom:m.custom,deleted:m.deleted,xp:m.xp,setT:m.setT});
  DB.set=merge(DEF,m.set);DB.set.token=keepSet;DB.set.syncUrl=keepUrl;
  if(!(await persist()))throw new Error('Synced, but this browser won’t let LS save data ('+STORE_ERR+'). Use a normal (non-private) Safari tab or the installed app.');SYNC.state='ok';SYNC.at=Date.now();SYNC.err='';if(!quiet)toast('Synced ✓');
  applyTheme();if(window.go&&!window.LOCK)go();return true}
 catch(e){SYNC.state='err';SYNC.err=String(e.message||e);if(/quota/i.test(SYNC.err))SYNC.err='This browser blocked saving ('+SYNC.err+'). Private browsing or blocked site data? Open LS in a normal Safari tab or the installed app.';if(!quiet)toast('Sync failed: '+SYNC.err,3500);return false}
 finally{syncing=false;paintSync()}}
const SYNC={state:'idle',at:0,err:''};
function paintSync(){const e=$('#syncpill');if(!e)return;const S=SET();
 e.className='pill sync'+(SYNC.state==='ok'?' on':'');
 e.textContent=!S.token||!S.syncUrl?'Sync off · this device only':SYNC.state==='syncing'?'Syncing…':SYNC.state==='err'?'Sync error · tap to retry':'Synced '+(SYNC.at?new Date(SYNC.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'')}
setInterval(()=>syncNow(true),5*MIN);addEventListener('visibilitychange',()=>{if(document.hidden)syncNow(true)});
addEventListener('pagehide',()=>syncNow(true));
