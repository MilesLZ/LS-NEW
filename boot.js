applyTheme();
if(!location.hash)location.hash='#/home';
go();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(SET().token&&SET().syncUrl)syncNow(true); // pull new cards/progress on open
