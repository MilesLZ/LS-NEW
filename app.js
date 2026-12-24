'use strict';
const BUILD='2026-12-24a';
/* ===== helpers ===== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const DAY=864e5, MIN=6e4;
const dayKey=(t=Date.now())=>new Date(t-4*3600e3).toLocaleDateString('en-CA'); // day rolls over at 4am
const fmtIvl=ms=>ms<36e5?Math.round(ms/MIN)+'m':ms<DAY?Math.round(ms/36e5)+'h':Math.round(ms/DAY)+'d';
const ICON={
 cards:'<path d="M4 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM19 8v9a3 3 0 0 1-3 3"/>',
 home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
 practice:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 insights:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
 guide:'<path d="M4 4h11a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM8 8h7"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 rot:'<path d="M20 11a8 8 0 0 0-14-4M4 5v3h3M4 13a8 8 0 0 0 14 4M20 19v-3h-3"/>',
 sound:'<path d="M4 9v6h4l5 4V5L8 9zM17 8a5 5 0 0 1 0 8"/>',
 sync:'<path d="M4 12a8 8 0 0 1 14-5M20 4v4h-4M20 12a8 8 0 0 1-14 5M4 20v-4h4"/>'};
const ico=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;

/* ===== store ===== */
const TYPES={flash:'Flashcard',written:'Written answer',mc:'Multiple choice',tf:'True / False',match:'Match',cloze:'Fill in the blank',order:'Order the steps',num:'Numeric answer',label:'Label the diagram'};
const TAGS=['definition','formula','procedure','problem','concept','exam','quiz','cloze','sequence','numeric','diagram'];
const DEF={theme:'dark',accent:'#7c5cff',accent2:'#00e0c6',fs:100,cw:640,goal:100,session:20,retention:90,auto:true,defFilter:'unrated',
 types:{flash:1,written:1,mc:1,tf:1,match:1,cloze:1,order:1,num:1,label:1},
 tagType:{quiz:'mc',definition:'written',formula:'written',procedure:'written',problem:'written',concept:'flash',exam:'flash',cloze:'cloze',sequence:'order',numeric:'num',diagram:'label'},
 snd:{master:true,vol:.5,ev:{},vib:true},exam:'',token:'',syncUrl:location.protocol.startsWith('http')&&location.hostname!=='localhost'?location.origin:'https://ls-sync.m-mendelson-delage.workers.dev',
 presets:[],cardMode:'study',lastF:null,scope:'all',cscope:{},
 rot:{mode:'turn',stop:'manual',stopVal:30,skip:true,c:{}}};
const merge=(d,s)=>{const o=Array.isArray(d)?[...d]:{...d};for(const k in s||{})o[k]=(d&&typeof d[k]==='object'&&!Array.isArray(d[k])&&s[k]&&typeof s[k]==='object')?merge(d[k],s[k]):s[k];return o};
const pruneCards=m=>{for(const k in m){const s=m[k];if(!s.r&&!s.star&&!s.n)delete m[k]}return m};
const migScope=s=>{if(s.scope&&s.scope!=='all'&&!Object.keys(s.cscope||{}).length)s.cscope={[s.scope]:1};s.scope='all';return s};
const normDB=x=>({cv:x.cv||((x.custom&&x.custom.length)?1:0),bv:x.bv||0,cvSent:x.cvSent||0,cards:pruneCards(x.cards||{}),log:x.log||[],days:x.days||{},xp:x.xp||0,custom:x.custom||[],cp:x.cp||{},deleted:x.deleted||{},setT:x.setT||0,mix:x.mix||{},ach:x.ach||{},set:migScope(merge(DEF,x.set)),t:x.t||0});
let DB=(()=>{try{return normDB(JSON.parse(localStorage.getItem('ls2')||'null')||{})}catch(e){return normDB({})}})();
/* IndexedDB mirror: used when localStorage refuses writes (some iOS/Safari states) */
const idb={open(){return this.p||(this.p=new Promise((res,rej)=>{try{const r=indexedDB.open('ls',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'))}catch(e){rej(e)}}))},
 async get(k){const d=await this.open();return new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
 async set(k,v){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}};
let STORE_ERR='';const probe=()=>{try{localStorage.setItem('ls_probe','1');localStorage.removeItem('ls_probe');return''}catch(e){return e.message||'storage blocked'}};
STORE_ERR=probe();
let LSERR='',PCV=-1;
async function persist(){const s=JSON.stringify({...DB,custom:[]});let ls=true;
 try{localStorage.setItem('ls2',s);LSERR=''}catch(e){ls=false;LSERR=e.message||'storage blocked'}
 let ix=true;
 try{await idb.set('ls2',s);if(PCV!==DB.cv){await idb.set('ls2b',JSON.stringify({cv:DB.cv,custom:DB.custom}));PCV=DB.cv}}
 catch(e){ix=false;if(!ls)LSERR+=' / IndexedDB: '+(e.message||'failed')}
 if(!ix&&PCV!==DB.cv){try{localStorage.setItem('ls2b',JSON.stringify({cv:DB.cv,custom:DB.custom}));PCV=DB.cv}catch(e){}}
 if(ls||ix){if(STORE_ERR){STORE_ERR='';const b=$('#storewarn');b&&b.remove()}return true}
 const first=!STORE_ERR;STORE_ERR=LSERR;if(first&&window.toast)toast('Can’t save on this device: '+STORE_ERR,4000);return false}
async function loadBanks(){let raw;try{raw=await idb.get('ls2b')}catch(e){}if(!raw){try{raw=localStorage.getItem('ls2b')}catch(e){}}
 if(raw){try{const b=JSON.parse(raw);if((b.cv||0)>=DB.cv||!DB.custom.length){DB.custom=b.custom||[];DB.cv=Math.max(DB.cv,b.cv||0)}PCV=DB.cv}catch(e){}}}
let saveT;const save=()=>{DB.t=Date.now();clearTimeout(saveT);saveT=setTimeout(persist,150);syncSoon()};
const SET=()=>DB.set;
let _k='',_dk=[],_bid=new Map(),_memo={};
function deck(){const k=DB.cv+'/'+window.LS_DATA.length+'/'+DB.custom.length;if(k!==_k){const o=new Set(DB.custom.map(c=>c.id)),dl=DB.deleted||{};_dk=window.LS_DATA.filter(c=>!o.has(c.id)&&!dl[c.id]).concat(DB.custom);_bid=new Map(_dk.map(c=>[c.id,c]));_memo={};_k=k}return _dk}
const byId=id=>{deck();return _bid.get(id)};
const memo=(n,f)=>{deck();return n in _memo?_memo[n]:(_memo[n]=f())};
const allCourses=()=>memo('co',()=>[...new Set(deck().map(c=>c.course))]);
/* course scope (top bar): each course is included (1) or excluded (-1); none set = all courses */
const courseOk=co=>{const m=SET().cscope||{},ks=Object.keys(m).filter(k=>m[k]&&allCourses().includes(k)),i=ks.filter(k=>m[k]===1);return(!i.length||i.includes(co))&&m[co]!==-1};
const scopeOf=()=>{const m=SET().cscope||{},ks=Object.keys(m).filter(k=>m[k]&&allCourses().includes(k)).sort();return ks.length?ks.map(k=>m[k]+k).join('|'):'all'};
const DECK=()=>{const s=scopeOf();return s==='all'?deck():memo('sc:'+s,()=>deck().filter(c=>courseOk(c.course)))};
const courses=()=>scopeOf()==='all'?allCourses():allCourses().filter(courseOk);
const chapters=co=>memo('ch:'+(co||'all')+'|'+scopeOf(),()=>[...new Set(((co&&co!=='all')?deck().filter(c=>c.course===co):DECK()).map(c=>c.ch))]);
const bankChanged=()=>{DB.cv++;save()};
/* card state: reads never create entries (keeps storage and sync small); writes go through cw() */
const EMPTY=Object.freeze({r:0,due:0,n:0,star:0,t:0});
const cs=id=>DB.cards[id]||EMPTY;
const cw=id=>DB.cards[id]||(DB.cards[id]={r:0,due:0,n:0,star:0});

/* ===== sound ===== */
const EV=[
 ['r1','answering','Rating 1 (Blank)'],['r2','answering','Rating 2 (Shaky)'],['r3','answering','Rating 3 (Okay)'],['r4','answering','Rating 4 (Solid)'],['r5','answering','Rating 5 (Easy)'],
 ['right','answering','Correct answer'],['wrong','answering','Wrong answer'],
 ['xp','progress','XP gained'],['streak','progress','Streak extended'],['level','progress','Level up'],['mile','progress','Milestone'],
 ['start','sessions','Session start'],['end','sessions','Session complete'],['turn','sessions','Rotation turn change'],
 ['flip','interface','Moving between cards'],['pick','interface','Picking something']];
const SND={r1:[[196,.18,'sawtooth',0],[147,.25,'sawtooth',.12]],r2:[[262,.15,'triangle',0],[233,.2,'triangle',.1]],r3:[[330,.15,'triangle',0]],r4:[[392,.12,'sine',0],[523,.18,'sine',.1]],r5:[[523,.09,'sine',0],[659,.09,'sine',.07],[784,.09,'sine',.14],[1047,.22,'sine',.21]],
 right:[[600,.1,'sine',0],[900,.16,'sine',.08]],wrong:[[180,.25,'square',0]],xp:[[1200,.05,'sine',0]],streak:[[440,.1,'triangle',0],[554,.1,'triangle',.1],[659,.2,'triangle',.2]],
 level:[[392,.12,'square',0],[523,.12,'square',.12],[659,.12,'square',.24],[784,.3,'square',.36]],mile:[[660,.1,'sine',0],[880,.1,'sine',.1],[1320,.25,'sine',.2]],
 start:[[330,.1,'sine',0],[440,.15,'sine',.1]],end:[[523,.12,'sine',0],[659,.12,'sine',.12],[784,.3,'sine',.24]],turn:[[500,.08,'triangle',0],[400,.08,'triangle',.08],[600,.12,'triangle',.16]],flip:[[900,.03,'sine',0]],pick:[[700,.025,'sine',0]]};
let AC;
function play(id,force){const s=SET().snd;if(!force&&(!s.master||s.ev[id]===false))return;
 if(s.vib&&navigator.vibrate&&s.master!==undefined&&(force||s.ev[id]!==false)){navigator.vibrate(id==='wrong'||id==='r1'?[40,30,40]:id==='level'?[20,40,60]:id.startsWith('r')?12:0)}
 if(!s.master&&!force)return;
 try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
 for(const [f,d,ty,o] of SND[id]||[]){const os=AC.createOscillator(),g=AC.createGain();os.type=ty;os.frequency.value=f;
  const v=(s.vol??.5)*.25;g.gain.setValueAtTime(0,t+o);g.gain.linearRampToValueAtTime(v,t+o+.01);g.gain.exponentialRampToValueAtTime(.0001,t+o+d);os.connect(g).connect(AC.destination);os.start(t+o);os.stop(t+o+d+.05)}}catch(e){}}

/* ===== fx ===== */
function confetti(n=90){const c=$('#fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
 const cols=[getComputedStyle(document.documentElement).getPropertyValue('--a'),getComputedStyle(document.documentElement).getPropertyValue('--a2'),'#ff4fa3','#ffc24b','#fff'];
 const P=Array.from({length:n},()=>({x:innerWidth/2,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,s:Math.random()*7+3,c:rnd(cols),r:Math.random()*6,vr:(Math.random()-.5)*.4}));
 let f=0;(function step(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()});
 if(++f<110)requestAnimationFrame(step);else x.clearRect(0,0,c.width,c.height)})()}
function toast(m,ms=2200){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),ms)}
function xpPop(n){const e=document.createElement('div');e.className='xpop';e.textContent='+'+n+' XP';document.body.append(e);setTimeout(()=>e.remove(),1000)}

/* ===== xp / streak / level ===== */
const levelOf=xp=>Math.floor(Math.sqrt(xp/60))+1;
const levelStart=l=>(l-1)*(l-1)*60;
const today=()=>DB.days[dayKey()]||{xp:0,n:0};
function streak(){let d=Date.now(),s=0;const g=SET().goal;
 if((DB.days[dayKey(d)]?.xp||0)<g)d-=DAY; // today not yet met: count from yesterday
 while((DB.days[dayKey(d)]?.xp||0)>=g){s++;d-=DAY}return s}
const MILES=[10,25,50,100,250,500,1000];
function gainXP(n){const before=levelOf(DB.xp),sb=streak(),k=dayKey();
 const day=DB.days[k]||(DB.days[k]={xp:0,n:0});const tb=day.xp;day.xp+=n;day.n++;DB.xp+=n;
 xpPop(n);
 if(levelOf(DB.xp)>before){play('level');confetti();toast('Level '+levelOf(DB.xp)+'!')}
 else if(tb<SET().goal&&day.xp>=SET().goal){play('streak');confetti(60);toast('Daily goal hit · streak '+streak()+' 🔥')}
 else if(MILES.includes(DB.days[k].n)){play('mile');toast(day.n+' cards today!')}
 if(window.R&&R.active){R.xpTurn+=n;R.xpTot+=n;R.nTurn=(R.nTurn||0)+1;R.nTot=(R.nTot||0)+1;const p=R.per[R.cur]||(R.per[R.cur]={xp:0,n:0});p.xp+=n;p.n++}}

/* ===== answering ===== */
const INT={1:10*MIN,2:DAY,3:3*DAY,4:7*DAY,5:16*DAY};
const ivlFor=(c,r)=>{const s=cs(c.id);return INT[r]*(r>=4?1+Math.min(s.n,4)*.5:1)};
const MSG={1:['Blank — now you know where the gap is.','Good catch. This one comes back soon.'],2:['Shaky — close.','Partly there. It will return tomorrow.'],3:['Okay — solid enough.','Getting there.'],4:['Solid!','Nice recall.'],5:['Easy! Locked in.','Flawless.']};
/* res: right|partial|wrong|blank */
let UNDO=null;
function answer(c,{rating,res,ans,mix,type}){
 const s=cw(c.id),prev={...s},had=!!DB.cards[c.id];rating=rating||({right:4,partial:2,wrong:1,blank:1})[res];
 res=res||(rating>=3?'right':rating===2?'partial':'blank');
 s.t=Date.now();s.r=rating;s.due=Date.now()+ivlFor(c,rating);s.n=rating>=4?s.n+1:0;
 const entry={id:c.id,t:Date.now(),res,rating,type,ans:String(ans||'').slice(0,300),mix:mix||''};DB.log.push(entry);
 if(DB.log.length>4000)DB.log.splice(0,400);
 let mk='';if(mix&&mix!==c.id){mk=[c.id,mix].sort().join('|');DB.mix[mk]=(DB.mix[mk]||0)+1}
 play('r'+rating);setTimeout(()=>play(res==='right'?'right':res==='wrong'?'wrong':'xp'),180);
 const xp=res==='right'?8+rating*2:6,u={id:c.id,prev,entry,mk,xp,applied:false,k:dayKey()};u.timer=setTimeout(()=>{gainXP(xp);u.applied=true},120);UNDO=u;save();return xp}
function noteMix(aId,bId){if(!aId||!bId||aId===bId)return;const k=[aId,bId].sort().join('|');DB.mix[k]=(DB.mix[k]||0)+1;save()}
/* timed tests / mock exams: record the outcome for Gaps, but never change the card's rating or schedule */
function logOnly(c,{res,ans,mix,type}){DB.log.push({id:c.id,t:Date.now(),res,rating:0,type,ans:String(ans||'').slice(0,300),mix:mix||'',test:1});if(DB.log.length>4000)DB.log.splice(0,400);
 if(mix&&mix!==c.id)noteMix(c.id,mix);play(res==='right'?'right':'wrong');setTimeout(()=>gainXP(res==='right'?8:5),120);save()}
function undoLast(){const u=UNDO;if(!u)return null;UNDO=null;clearTimeout(u.timer);
 if(u.applied){DB.xp-=u.xp;const d=DB.days[u.k];if(d){d.xp=Math.max(0,d.xp-u.xp);d.n=Math.max(0,d.n-1)}if(window.R&&R.active){R.xpTurn=Math.max(0,R.xpTurn-u.xp);R.xpTot-=u.xp;R.nTurn=Math.max(0,(R.nTurn||1)-1);R.nTot=Math.max(0,(R.nTot||1)-1);const p=R.per[R.cur];if(p){p.xp-=u.xp;p.n--}}}
 if(u.prev.r||u.prev.star||u.prev.n)DB.cards[u.id]={...u.prev};else if(DB.cards[u.id]&&!DB.cards[u.id].star)delete DB.cards[u.id];else if(DB.cards[u.id])Object.assign(DB.cards[u.id],u.prev);
 const i=DB.log.lastIndexOf(u.entry);if(i>=0)DB.log.splice(i,1);
 if(u.mk&&DB.mix[u.mk]){DB.mix[u.mk]--;if(!DB.mix[u.mk])delete DB.mix[u.mk]}
 save();return u.id}
const latest=id=>{for(let i=DB.log.length-1;i>=0;i--)if(DB.log[i].id===id)return DB.log[i]};
function gaps(){const seen={},out=[];for(let i=DB.log.length-1;i>=0;i--){const l=DB.log[i];if(seen[l.id])continue;seen[l.id]=1;const c=byId(l.id);if(l.res!=='right'&&c&&courseOk(c.course))out.push(l)}return out}

/* ===== queue ===== */
const topicsOf=c=>(Array.isArray(c.tags)?c.tags:[]).map(x=>String(x).trim().toLowerCase()).filter(Boolean);
const sourceOf=c=>String(c.source||String(c.id).split('-')[0]);
const getA=c=>c.a||(c.steps&&c.steps.length?c.steps.map((s,i)=>(i+1)+'. '+s).join('\n'):hasCloze(c.q)?c.q.replace(clozeRe,'**$1**'):c.num!==undefined&&c.num!==''?c.num+(c.unit?' '+c.unit:''):'');
const isCloze=c=>hasCloze(c.q),isOrder=c=>c.steps&&c.steps.length>1,isNum=c=>c.num!==undefined&&c.num!==''&&!isNaN(+c.num),isLabel=c=>figLabels(c.q).length>0;
function typeFor(c){const S=SET(),on=Object.keys(TYPES).filter(t=>S.types[t]);if(!on.length)return'flash';
 const ok=t=>t==='flash'||t==='written'||(t==='mc'&&mcOpts(c))||(t==='tf'&&c.tag!=='exam'&&getA(c)&&!isCloze(c)&&!isOrder(c)&&!isNum(c))||(t==='match'&&matchGroup(c,true))||(t==='cloze'&&isCloze(c))||(t==='order'&&isOrder(c))||(t==='num'&&isNum(c))||(t==='label'&&isLabel(c));
 const struct=isCloze(c)?'cloze':isOrder(c)?'order':isNum(c)?'num':isLabel(c)?'label':null;
 if(struct&&on.includes(struct))return struct;
 const def=S.tagType[c.tag]||'flash';
 if(on.includes(def)&&ok(def))return def;
 const pri=['written','flash','mc','tf','match'];return pri.find(t=>on.includes(t)&&ok(t))||'flash'}
function mcOpts(c,n=4){if(c.opts)return{opts:c.opts,ans:c.ans};
 const pool=[...new Set(DECK().filter(x=>x.ch===c.ch&&x.course===c.course&&x.term&&x.id!==c.id).map(x=>x.term))];
 if(!c.term||pool.length<2)return null;const o=shuffle([c.term,...shuffle(pool).slice(0,n-1)]);return{opts:o,ans:o.indexOf(c.term),prompt:getA(c)}}
function matchGroup(c,test){const g=DECK().filter(x=>x.course===c.course&&x.term&&x.id!==c.id&&x.tag!=='quiz'&&x.tag!=='exam'&&getA(x).length<150&&!isCloze(x)&&!isOrder(x));
 if(!c.term||c.tag==='quiz'||c.tag==='exam'||getA(c).length>=150||isCloze(c)||isOrder(c)||g.length<2)return null;if(test)return true;return[c,...shuffle(g.filter(x=>x.ch===c.ch)).concat(shuffle(g)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,rnd([2,3,4]))]}

