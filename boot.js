applyTheme();
if(!location.hash)location.hash='#/home';
(async()=>{try{const s=await Promise.race([idb.get('ls2'),new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),1500))]);
  if(s){const x=JSON.parse(s);if((x.t||0)>(DB.t||0))Object.assign(DB,normDB(x))}
  if(STORE_ERR){await idb.set('probe',1);STORE_ERR=''}}catch(e){}
 try{await loadBanks()}catch(e){}
 go();if(SET().token&&SET().syncUrl)syncNow(true)})();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
