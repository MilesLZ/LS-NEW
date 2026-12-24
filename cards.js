'use strict';
/* ===== filter model: every dimension is include (✓) / exclude (✕) ===== */
const blankF=()=>({course:{},dom:{},src:{},ch:{},topic:{},tag:{},diff:{},rate:{},status:{},q:'',order:'source',limit:0,ids:null});
let F=blankF();
const inc=m=>Object.keys(m||{}).filter(k=>m[k]===1),exc=m=>Object.keys(m||{}).filter(k=>m[k]===-1);
const qtOf=c=>isCloze(c)?'cloze':isOrder(c)?'order':isNum(c)?'num':isLabel(c)?'label':(SET().tagType[c.tag]||'flash');
/* Domain: every card is Apply (work it out: calculations, derivations, proofs, graphs) or Learn (everything else).
   A card can force it with domain:"Apply"|"Learn"; otherwise it is inferred. */
const APPLY_RE=/\b(calculate|compute|derive|derivation|prove|proof|show that|solve|evaluate|work out|sketch|graph|plot)\b/i,DOMC=new WeakMap();
function domainOf(c){let d=DOMC.get(c);if(d)return d;const o=String(c.domain||'').trim().toLowerCase();
 d=o==='apply'?'Apply':o==='learn'?'Learn':(isNum(c)||c.tag==='numeric'||c.tag==='problem'||APPLY_RE.test(strip(c.q)))?'Apply':'Learn';DOMC.set(c,d);return d}
const RATE_L={0:'Unrated',1:'1 · Blank',2:'2 · Shaky',3:'3 · Okay',4:'4 · Solid',5:'5 · Easy'};
const DIMS=[
 {k:'course',l:'Course',of:c=>c.course,vals:()=>courses().map(v=>({v,l:v}))}, /* set from the top bar; not shown in the filter bar */
 {k:'dom',l:'Domain',of:c=>domainOf(c),vals:()=>[{v:'Apply',l:'Apply · work it out (calculations, derivations, proofs, graphs)'},{v:'Learn',l:'Learn · everything else'}]},
 {k:'ch',l:'Chapter',of:c=>c.course+'|'+c.ch,vals:()=>courses().flatMap(co=>chapters(co).map(ch=>({v:co+'|'+ch,l:ch,g:co})))},
 {k:'src',l:'Source',of:c=>sourceOf(c),vals:()=>memo('srcs|'+scopeOf(),()=>[...new Set(DECK().map(sourceOf))].sort().map(v=>({v,l:v})))},
 {k:'topic',l:'Topic',of:c=>topicsOf(c),vals:()=>memo('topics|'+scopeOf(),()=>{const m={};DECK().forEach(c=>new Set(topicsOf(c)).forEach(t=>m[t]=1));return Object.keys(m).sort().map(v=>({v,l:'#'+v}))})},
 {k:'tag',l:'Card type',of:c=>c.tag,vals:()=>TAGS.map(v=>({v,l:v}))},
 {k:'diff',l:'Difficulty',of:c=>c.difficulty||'',vals:()=>memo('diffs|'+scopeOf(),()=>[...new Set(DECK().map(c=>c.difficulty).filter(Boolean))].sort().map(v=>({v,l:v})))},
 {k:'rate',l:'Rating',of:c=>String(cs(c.id).r),vals:()=>Object.entries(RATE_L).map(([v,l])=>({v,l}))},
 {k:'status',l:'Status',of:(c,x)=>{const s=cs(c.id),o=[];if(s.star)o.push('starred');if(s.r&&s.due<x.now)o.push('due');if(x.gap.has(c.id))o.push('gap');return o},vals:()=>[{v:'starred',l:'⭐ Starred'},{v:'due',l:'⏰ Due now'},{v:'gap',l:'🧩 Open gap'}]}];
const CRS={k:'course',l:'Courses',all:1,of:c=>c.course,vals:()=>allCourses().map(v=>({v,l:v}))};
const FMT={k:'fmt',l:'Question formats',of:c=>qtOf(c),vals:()=>Object.entries(TYPES).map(([v,l])=>({v,l}))};
function mkCtx(f){const x={now:Date.now(),gap:new Set(gaps().map(l=>l.id)),inc:{},exc:{},ids:f.ids?new Set(f.ids):null,terms:(f.q||'').toLowerCase().split(/\s+/).filter(Boolean)};DIMS.forEach(d=>{x.inc[d.k]=inc(f[d.k]);x.exc[d.k]=exc(f[d.k])});return x}
const HAY=new WeakMap();
const hay=c=>{let h=HAY.get(c);if(h===undefined){h=(c.term+' '+strip(c.q)+' '+strip(getA(c))+' '+topicsOf(c).join(' ')+' '+c.ch).toLowerCase();HAY.set(c,h)}return h};
function passes(c,f,x){if(x.ids)return x.ids.has(c.id);
 for(const d of DIMS){const ki=x.inc[d.k],ke=x.exc[d.k];if(!ki.length&&!ke.length)continue;const v=[].concat(d.of(c,x)).map(String);if(ki.length&&!ki.some(t=>v.includes(t)))return false;if(ke.some(t=>v.includes(t)))return false}
 if(x.terms.length){const h=hay(c);if(!x.terms.every(t=>h.includes(t)))return false}return true}
function buildQueue(f=F,pool){const x=mkCtx(f);let q=(pool||(f.ids?deck():DECK())).filter(c=>passes(c,f,x));
 const r=c=>cs(c.id);
 if(f.order==='shuffle')q=shuffle(q);
 else if(f.order==='due')q.sort((a,b)=>(r(a).r?r(a).due:Infinity)-(r(b).r?r(b).due:Infinity));
 else if(f.order==='weak')q.sort((a,b)=>(r(a).r||9)-(r(b).r||9)||r(a).due-r(b).due);
 else if(f.order==='new')q=q.filter(c=>!r(c).r).concat(q.filter(c=>r(c).r));
 else if(f.order==='rev')q.reverse();
 if(f.limit>0)q=q.slice(0,f.limit);return q}
const countMatch=f=>{const x=mkCtx(f);let n=0;for(const c of (f.ids?deck():DECK()))if(passes(c,f,x))n++;return n};
const cloneF=f=>JSON.parse(JSON.stringify({...f,ids:null}));
const cleanF=f=>({...blankF(),...f,course:{}});
function initialF(){try{const s=JSON.parse(localStorage.getItem('ls_lastF')||'null');if(s)return cleanF(s)}catch(e){}return defaultF()}
function defaultF(){const f=blankF(),d=SET().defFilter;if(d==='unrated')f.rate={0:1};else if(d==='weak'){f.rate={1:1,2:1}}else if(d==='shuffle')f.order='shuffle';return f}
function resetFilter(){FS.init=1;F=defaultF()}
const QUICK=[['🆕 Unrated',f=>f.rate={0:1}],['🧩 Shaky',f=>f.rate={1:1,2:1}],['⏰ Due',f=>f.status={due:1}],['🧩 Open gaps',f=>f.status={gap:1}],['⭐ Starred',f=>f.status={starred:1}],['📚 Everything',f=>{}]];
const filtSummary=f=>{const p=[];DIMS.forEach(d=>{if(d.k==='course')return;const i=inc(f[d.k]),e=exc(f[d.k]);if(i.length)p.push(d.l+' ✓'+i.length);if(e.length)p.push(d.l+' ✕'+e.length)});if(f.q)p.push('“'+f.q+'”');if(f.limit)p.push('max '+f.limit);return p.join(' · ')||'no filters'};

/* ===== include/exclude sheet ===== */
function openSheet(f,dk,onChange){const d=[CRS,FMT,...DIMS].find(x=>x.k===dk),x=mkCtx(blankF()),cnt={};
 /* counts reflect every OTHER active filter (this dimension's own picks are ignored so you can still see what you'd add) */
 let pool=d.all?deck():DECK();if(DIMS.includes(d)){const g={...blankF(),...f,[dk]:{},ids:null},gx=mkCtx(g);pool=pool.filter(c=>passes(c,g,gx))}
 pool.forEach(c=>[].concat(d.of(c,x)).forEach(v=>cnt[v]=(cnt[v]||0)+1));
 const vals=d.vals().map(v=>({...v,n:cnt[v.v]||0}));const m=f[dk];
 const ov=document.createElement('div');ov.className='sheet-ov';
 ov.innerHTML=`<div class="sheet" role="dialog" aria-label="${d.l}"><div class="row sb"><h2>${d.l}</h2><button class="btn pri sm" id="sd">Done</button></div>
 <input id="sq" placeholder="Search ${d.l.toLowerCase()}…" autocomplete="off" style="margin-top:10px"><div class="row sm mu" style="margin:8px 0"><span>✓ only these · ✕ not these</span><span style="margin-left:auto" class="row"><button class="btn sm" id="sa">✓ all shown</button><button class="btn sm" id="sn">✕ all shown</button><button class="btn sm" id="sc">Clear</button></span></div><div id="sl" class="sl"></div></div>`;
 document.body.append(ov);const q=$('#sq',ov);
 const shown=()=>{const t=q.value.toLowerCase();return vals.filter(v=>!t||(v.l+' '+(v.g||'')).toLowerCase().includes(t))};
 const draw=()=>{const rows=shown(),total=rows.length;let last='';
  $('#sl',ov).innerHTML=rows.slice(0,250).map(v=>{const g=v.g&&v.g!==last?(last=v.g,`<div class="sg">${esc(v.g)}</div>`):'';const s=m[v.v];
   return g+`<div class="sr"><span class="sn">${esc(v.l)} <small>${v.n}</small></span><button class="si ${s===1?'on':''}" data-v="${esc(v.v)}" data-a="1" aria-label="include">✓</button><button class="sx ${s===-1?'on':''}" data-v="${esc(v.v)}" data-a="-1" aria-label="exclude">✕</button></div>`}).join('')+(total>250?`<p class="mu sm">…${total-250} more — search to narrow</p>`:'')||'<p class="mu sm">Nothing matches.</p>'};
 $('#sl',ov).onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v,a=+b.dataset.a;m[v]===a?delete m[v]:m[v]=a;play('pick');draw();onChange()};
 const bulk=a=>{shown().slice(0,2000).forEach(v=>m[v.v]=a);draw();onChange()};
 $('#sa',ov).onclick=()=>bulk(1);$('#sn',ov).onclick=()=>bulk(-1);$('#sc',ov).onclick=()=>{Object.keys(m).forEach(k=>delete m[k]);draw();onChange()};
 q.oninput=draw;const close=()=>{ov.remove();onChange(true)};$('#sd',ov).onclick=close;ov.onclick=e=>{if(e.target===ov)close()};draw();if(innerWidth>700)q.focus()}

/* ===== filter bar (used by Study and by each rotation course) ===== */
const ORDERS=[['source','Source order'],['shuffle','Shuffle'],['weak','Weakest first'],['due','Most overdue'],['new','Unrated first'],['rev','Reverse']];
function filterBarHTML(f,skip=[]){return `<div class="fbar">${DIMS.filter(d=>d.k!=='course'&&!skip.includes(d.k)&&(!['diff','topic'].includes(d.k)||d.vals().length)&&(d.k!=='src'||d.vals().length>1)).map(d=>{const i=inc(f[d.k]).length,e=exc(f[d.k]).length;return `<button class="fbtn ${i||e?'act':''}" data-dim="${d.k}">${d.l}${i?` <b>✓${i}</b>`:''}${e?` <b class="x">✕${e}</b>`:''} ▾</button>`}).join('')}</div>
 <div class="row mt"><input class="fq" placeholder="Search term, question, answer…" value="${esc(f.q)}" style="flex:1;min-width:150px"><select class="ford" style="width:auto">${ORDERS.map(o=>`<option value="${o[0]}" ${f.order===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select><label class="row sm mu" style="gap:6px">Max<input class="flim" type="number" min="0" value="${f.limit||''}" placeholder="all" style="width:76px"></label></div>`}
function wireFilterBar(root,f,onChange,skip=[]){const redraw=()=>{const h=document.createElement('div');h.innerHTML=filterBarHTML(f,skip);const nb=$$('.fbtn',h);$$('.fbtn',root).forEach((b,i)=>b.replaceWith(nb[i]));wireBtns()};
 const wireBtns=()=>$$('[data-dim]',root).forEach(b=>b.onclick=()=>openSheet(f,b.dataset.dim,done=>{redraw();onChange(done)}));wireBtns();
 let t;$('.fq',root).oninput=e=>{f.q=e.target.value;clearTimeout(t);t=setTimeout(()=>onChange(true),300)};$('.fq',root).onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 $('.ford',root).onchange=e=>{f.order=e.target.value;onChange(true)};$('.flim',root).onchange=e=>{f.limit=Math.max(0,+e.target.value||0);onChange(true)}}

/* ===== Cards screen ===== */
const cardMode=()=>SET().cardMode||'study';
VIEWS.cards=el=>{if(!FS.init){F=initialF();FS.init=1}
 const md=cardMode(),run=R.active||R.summary;
 el.innerHTML=`<div class="row sb cardhead"><h1>Cards</h1><div class="seg" role="tablist"><button data-md="study" class="${md==='study'?'on':''}">Study</button><button data-md="rotation" class="${md==='rotation'?'on':''}">⟳ Rotation</button></div></div><div id="cmode" class="mt"></div><div id="tstrip" class="deck tstrip"></div><div id="deck" class="deck"></div>`;
 typeStrip();
 $$('[data-md]',el).forEach(b=>b.onclick=()=>{if(R.active&&b.dataset.md==='study'){if(!confirm('Stop the rotation?'))return;rotStop();R.summary=false}setSet(s=>s.cardMode=b.dataset.md);VIEWS.cards(el)});
 if(md==='study'&&!run)studyPanel($('#cmode',el));else if(md==='rotation'&&!run)rotPanel($('#cmode',el));
 if(md==='study'&&!R.active){if(!FS.queue.length&&!FS.card&&!FS.empty)applyFilter(true);else paintCard()}else if(run)paintCard()};
function studyPanel(box){const q=FS.label&&F.ids,act=!F.ids&&filtSummary(F)!=='no filters';
 box.innerHTML=`<div class="fstick"><div class="glass flt"><details id="fd" ${FS.fopen?'open':''}><summary><span class="fl">☰ Filters${act?' • active':''}${F.ids?' • '+esc(FS.label||'drill'):''}</span><span id="fprog" class="mu" style="margin-left:auto"></span></summary><div class="row sm mt"><b id="fcount"></b> <span class="mu" id="fsum"></span></div>
 <div class="row mt">${QUICK.map((q,i)=>`<button class="chip" data-q="${i}">${q[0]}</button>`).join('')}${(SET().presets||[]).map((p,i)=>`<span class="chip pre"><span data-pr="${i}">★ ${esc(p.n)}</span> <b data-pd="${i}" title="delete">×</b></span>`).join('')}<button class="chip" id="psv">＋ Save as preset</button></div>
 <div id="fbx" class="mt">${filterBarHTML(F)}</div></details></div></div>`;
 const upd=()=>{$('#fcount',box).textContent=(F.ids?F.ids.length:countMatch(F))+' cards';$('#fsum',box).textContent=F.ids?(FS.label||'drill'):filtSummary(F)};upd();
 $('#fd',box).ontoggle=e=>FS.fopen=e.target.open;
 wireFilterBar($('#fbx',box),F,done=>{F.ids=null;try{localStorage.setItem('ls_lastF',JSON.stringify(cloneF(F)))}catch(e){}upd();if(done)applyFilter()});
 $$('[data-q]',box).forEach(b=>b.onclick=()=>{F=blankF();QUICK[+b.dataset.q][1](F);FS.label='';applyFilter();studyPanel(box)});
 $$('[data-pr]',box).forEach(b=>b.onclick=()=>{F=cleanF(cloneF(SET().presets[+b.dataset.pr].f));FS.label='';applyFilter();studyPanel(box)});
 $$('[data-pd]',box).forEach(b=>b.onclick=()=>{setSet(s=>s.presets.splice(+b.dataset.pd,1));studyPanel(box)});
 $('#psv',box).onclick=()=>{const n=prompt('Name this filter preset');if(n){setSet(s=>s.presets.push({n:n.slice(0,30),f:cloneF(F)}));studyPanel(box)}}}
let aft;function applyFilter(now){clearTimeout(aft);const go_=()=>{FS.queue=F.ids?buildQueue({...blankF(),ids:F.ids}):buildQueue(F);FS.empty=!FS.queue.length;FS.card=null;FS.n=0;FS.xp=0;if(!F.ids)FS.label='';FS.cap=FS.queue.length;nextCard();play('start')};now?go_():aft=setTimeout(go_,250)}
function drill(ids,label){FS.init=1;FS.queue=[];FS.card=null;F=blankF();F.ids=ids;FS.label=label||'Drill';FS.empty=false;SET().cardMode!=='study'&&setSet(s=>s.cardMode='study');R.active=false;R.summary=false;nav('cards');if(location.hash==='#/cards')go()}
function startQueue(){applyFilter(true)}

/* ===== Rotation ===== */
window.R={active:false};
const RCDEF={on:true,unit:'xp',n:30,w:1,order:'source',src:'default',f:null};
const rc=co=>({...RCDEF,...(SET().rot.c[co]||{})});
const setRc=(co,p)=>setSet(s=>{s.rot.c[co]={...rc(co),...p}});
function rotFilter(co){const c=rc(co);let f;
 if(c.src==='main')f={...blankF(),...cloneF(F)};else if(c.src==='custom')f={...blankF(),...(c.f||{})};else{f=blankF();if(SET().defFilter==='unrated')f.rate={0:1}}
 f.course={[co]:1};if(c.src==='default'||c.order!=='source')f.order=c.order;return f}
const rotQueue=co=>buildQueue(rotFilter(co),deck());
function rotPanel(box){const r=SET().rot,cc=courses();
 box.innerHTML=`<p class="mu sm" style="margin-top:0">Interleave courses, one turn at a time. Each course has its own turn length (XP or number of cards) and its own filters.</p>
 ${cc.map(co=>{const c=rc(co);return `<div class="card rcard ${c.on?'':'off'}" data-co="${esc(co)}"><div class="row sb"><label class="row" style="gap:10px"><input type="checkbox" class="tg" data-f="on" ${c.on?'checked':''}><b>${esc(co)}</b></label><span class="mu sm">${rotQueue(co).length} cards in queue</span></div>
  <div class="row mt"><span class="mu sm">Turn =</span><input type="number" min="1" data-f="n" value="${c.n}" style="width:80px"><select data-f="unit" style="width:auto"><option value="xp" ${c.unit==='xp'?'selected':''}>XP</option><option value="cards" ${c.unit==='cards'?'selected':''}>cards</option></select>
  <span class="mu sm">Order</span><select data-f="order" style="width:auto">${ORDERS.map(o=>`<option value="${o[0]}" ${c.order===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>${r.mode==='weighted'?`<span class="mu sm">Weight</span><input type="number" min="1" data-f="w" value="${c.w}" style="width:64px">`:''}</div>
  <div class="row mt"><span class="mu sm">Cards from</span><select data-f="src" style="width:auto"><option value="default" ${c.src==='default'?'selected':''}>Unrated first (default)</option><option value="main" ${c.src==='main'?'selected':''}>My Study filters</option><option value="custom" ${c.src==='custom'?'selected':''}>Custom filter…</option></select>${c.src==='custom'?`<button class="btn sm" data-edit>Edit filter</button><span class="mu sm">${esc(filtSummary({...blankF(),...(c.f||{})}))}</span>`:''}</div></div>`}).join('')}
 <div class="card mt"><div class="grid g2"><div><label class="mu sm">Next course</label><select id="rm"><option value="turn">In turn</option><option value="shuffle">Shuffled</option><option value="weighted">Weighted</option><option value="weakest">Weakest first (most open gaps)</option></select></div>
 <div><label class="mu sm">Stop</label><select id="rs"><option value="manual">When I choose</option><option value="goal">At daily goal</option><option value="xp">After so much XP</option><option value="cards">After so many cards</option><option value="min">After so many minutes</option></select></div></div>
 <div class="row mt"><input type="number" id="rv" value="${r.stopVal}" style="width:90px"><span class="mu sm">(XP, cards or minutes, if chosen)</span></div><div class="sw2"><div><b>Skip courses with nothing left</b><div class="mu sm">Off ends the rotation instead</div></div><input type="checkbox" class="tg" id="rk" ${r.skip?'checked':''}></div></div>
 <button class="btn pri mt" id="rgo" style="width:100%;padding:16px">Start rotation</button>`;
 $('#rm',box).value=r.mode;$('#rs',box).value=r.stop;
 $$('.rcard',box).forEach(cd=>{const co=cd.dataset.co;$$('[data-f]',cd).forEach(i=>i.onchange=()=>{const k=i.dataset.f;let v=i.type==='checkbox'?i.checked:i.type==='number'?Math.max(1,+i.value||1):i.value;setRc(co,{[k]:v});if(k==='src'&&v==='custom'&&!rc(co).f)setRc(co,{f:cloneF(blankF())});rotPanel(box);if(k==='src'&&v==='custom')editRot(co,box)});
  const ed=$('[data-edit]',cd);if(ed)ed.onclick=()=>editRot(co,box)});
 $('#rm',box).onchange=e=>{setSet(s=>s.rot.mode=e.target.value);rotPanel(box)};$('#rs',box).onchange=e=>setSet(s=>s.rot.stop=e.target.value);$('#rv',box).onchange=e=>setSet(s=>s.rot.stopVal=+e.target.value||30);$('#rk',box).onchange=e=>setSet(s=>s.rot.skip=e.target.checked);
 $('#rgo',box).onclick=()=>{F.ids&&(F=initialF());rotStart();if(R.active){FS.card=null;FS.n=0;FS.xp=0;VIEWS.cards($('#view'));nextCard()}}}
function editRot(co,box){const f={...blankF(),...(rc(co).f||{})},ov=document.createElement('div');ov.className='sheet-ov';
 ov.innerHTML=`<div class="sheet"><div class="row sb"><h2>${esc(co)} — filter</h2><button class="btn pri sm" id="rd">Done</button></div><div class="mt" id="rfb">${filterBarHTML(f,['course'])}</div><p class="mu sm" id="rcn"></p></div>`;document.body.append(ov);
 const upd=()=>{$('#rcn',ov).textContent=buildQueue({...f,course:{[co]:1},limit:0},deck()).length+' cards match in this course'};upd();
 wireFilterBar($('#rfb',ov),f,done=>{upd();setRc(co,{f:cloneF(f)})},['course']);
 const close=()=>{setRc(co,{f:cloneF(f)});ov.remove();rotPanel(box)};$('#rd',ov).onclick=close;ov.onclick=e=>{if(e.target===ov)close()}}
function rotStart(){const r=SET().rot,cc=courses().filter(c=>rc(c).on);if(!cc.length)return toast('Switch on at least one course');
 const q={};cc.forEach(c=>q[c]=rotQueue(c));if(!cc.some(c=>q[c].length))return toast('No cards match those filters');
 Object.assign(R,{active:true,summary:false,courses:cc,q,cur:null,xpTurn:0,nTurn:0,xpTot:0,nTot:0,per:{},paused:false,extend:false,t0:Date.now(),turns:0,seq:0});rotNext(true);play('start')}
const turnLeft=()=>{const c=rc(R.cur);return c.unit==='cards'?Math.max(0,c.n-(R.nTurn||0))+' cards':Math.max(0,c.n-R.xpTurn)+' XP'};
const turnFrac=()=>{const c=rc(R.cur);return Math.min(1,(c.unit==='cards'?(R.nTurn||0):R.xpTurn)/c.n)};
const turnDone=()=>turnFrac()>=1;
function rotNext(first){const r=SET().rot;const cand=R.courses.filter(c=>R.q[c].length);
 if(!cand.length){rotStop();return false}
 if(!r.skip&&R.courses.some(c=>!R.q[c].length)){rotStop();return false}
 let nx;
 if(r.mode==='shuffle'){const o=cand.filter(c=>c!==R.cur);nx=rnd(o.length?o:cand)}
 else if(r.mode==='weakest'){const g={};gaps().forEach(l=>{const c=byId(l.id);if(c)g[c.course]=(g[c.course]||0)+1});nx=[...cand].sort((a,b)=>(g[b]||0)-(g[a]||0))[0]}
 else if(r.mode==='weighted'){const seq=[];cand.forEach(c=>{for(let i=0;i<(+rc(c).w||1);i++)seq.push(c)});nx=seq[R.seq++%seq.length]}
 else{nx=cand[(cand.indexOf(R.cur)+1)%cand.length];if(first||!cand.includes(R.cur))nx=first?cand[0]:nx}
 if(R.cur&&nx!==R.cur){play('turn');if(!first)toast('Next up: '+nx)}
 R.cur=nx;R.xpTurn=0;R.nTurn=0;R.turns++;return true}
function rotStop(){if(!R.active)return;R.active=false;R.summary=true;play('end');confetti(70)}
function rotCard(){if(!R.active)return null;const r=SET().rot;
 if(!R.paused&&!R.extend&&turnDone()){if(!rotNext())return null}
 R.extend=false;
 if(r.stop==='goal'&&today().xp>=SET().goal&&R.xpTot>0){rotStop();return null}
 if(r.stop==='xp'&&R.xpTot>=+r.stopVal){rotStop();return null}
 if(r.stop==='cards'&&(R.nTot||0)>=+r.stopVal){rotStop();return null}
 if(r.stop==='min'&&(Date.now()-R.t0)/MIN>=+r.stopVal){rotStop();return null}
 if(!R.q[R.cur].length){if(!rotNext())return null}
 return R.q[R.cur].shift()}
VIEWS.rotations=el=>{setSet(s=>s.cardMode='rotation');nav('cards')};

/* ===== undo + keyboard shortcuts ===== */
function doUndo(){const id=undoLast();if(!id)return toast('Nothing to undo');const back=byId(id);if(!back)return;
 if(FS.card&&FS.card.id!==id)FS.queue.unshift(FS.card);FS.card=back;FS.type=typeFor(back);FS.shown=false;FS.mg=FS.mc=FS.tfq=FS.ord=FS.numr=FS.lab=FS.cz=null;FS.n=Math.max(0,FS.n-1);toast('Undone');paintCard()}
const KEYS=[['Space / Enter','Reveal · check · next (when nothing is being typed)'],['Ctrl/⌘ + Enter','Submit from anywhere, even while typing in a box'],['1 – 5','Rate how you did (1 Blank … 5 Easy)'],['A – D','Pick a multiple-choice option'],['T / F','True / False'],['1 – 9','Order cards: pick the nth listed step · Backspace removes the last pick'],['S','Star / unstar'],['U','Undo last answer'],['K or →','Skip card'],['E','Edit card'],['X','Focus mode (Esc exits)'],['Esc','Leave a text box / exit focus'],['?','This cheat sheet']];
function showKeys(){const ov=document.createElement('div');ov.className='sheet-ov';ov.innerHTML=`<div class="sheet"><div class="row sb"><h2>Keyboard shortcuts</h2><button class="btn pri sm" id="kx">Close</button></div><div class="mt">${KEYS.map(k=>`<div class="sr"><span class="sn"><b>${esc(k[0])}</b></span><span class="mu sm" style="flex:2;text-align:right">${esc(k[1])}</span></div>`).join('')}</div><p class="mu sm">Nothing is ever graded for you — you always pick the 1–5 rating yourself.</p></div>`;document.body.append(ov);const close=()=>ov.remove();$('#kx',ov).onclick=close;ov.onclick=e=>{if(e.target===ov)close()}}
addEventListener('keydown',e=>{if(document.querySelector('.sheet-ov'))return;if(!(ROUTE==='cards'||ROUTE==='run'))return;
 const t=e.target,typing=/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable,k=e.key,B=$('#body')||$('#rb');
 const click=s=>{const b=$(s);if(b&&!b.disabled){e.preventDefault();b.click();return true}return false};
 if((e.ctrlKey||e.metaKey)&&k==='Enter'){if(click('#chk')||click('#rev')||click('#rs')||click('#nx'))return;e.preventDefault();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(typing){if(k==='Escape')t.blur();return}
 if(k==='?'){e.preventDefault();return showKeys()}
 if(!B&&!$('#fcard'))return;
 if(k===' '||k==='Enter'){if(click('#rev')||click('#nx')||click('#chk')||click('#rs'))return}
 if(/^[1-9]$/.test(k)){if($(`.rb[data-r="${k}"]`)){click(`.rb[data-r="${k}"]`);return}const it=$$('.ordi')[+k-1];if(it){e.preventDefault();it.click();return}}
 if(k==='Backspace'){const on=$$('.ordi.on').sort((a,b)=>+$('b',b).textContent-+$('b',a).textContent)[0];if(on){e.preventDefault();on.click();return}}
 if(/^[a-dA-D]$/.test(k)){const o=$$('.opt:not(.ok):not(.no)',B||document)[k.toLowerCase().charCodeAt(0)-97];if(o&&!o.closest('.opts.done')){e.preventDefault();o.click();return}}
 if(k==='t'||k==='T'){if(click('.tfb[data-v="1"]'))return}if(k==='f'||k==='F'){if(click('.tfb[data-v="0"]'))return}
 if(k==='s'||k==='S')return click('#star');
 if(k==='u'||k==='U'){e.preventDefault();doUndo();return}
 if(k==='k'||k==='K'||k==='ArrowRight')return click('#skip');
 if(k==='e'||k==='E')return click('#edit');
 if(k==='x'||k==='X')return click('#focus')});

function openCards(patch){patch={...patch};if(patch.course){const m={};Object.keys(patch.course).forEach(k=>m[k]=1);delete patch.course;setSet(s=>s.cscope=m)}FS.init=1;F={...blankF(),...patch};FS.queue=[];FS.card=null;FS.empty=false;FS.label='';R.active=false;R.summary=false;setSet(s=>s.cardMode='study');try{localStorage.setItem('ls_lastF',JSON.stringify(cloneF(F)))}catch(e){}nav('cards');if(location.hash==='#/cards')go()}

function topicList(co){return memo('tl:'+(co||'all')+scopeOf(),()=>{const m={};DECK().filter(x=>!co||co==='all'||x.course===co).forEach(x=>new Set(topicsOf(x)).forEach(t=>m[t]=(m[t]||0)+1));return Object.entries(m).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))})}

function updProg(){const e=$('#fprog');if(!e)return;e.textContent=FS.cap?(FS.card?FS.cap-FS.queue.length:FS.cap)+' / '+FS.cap:''}
const TLAB={flash:'Flash',written:'Write',mc:'MCQ',tf:'T/F',match:'Match',cloze:'Fill',order:'Order',num:'Num',label:'Label'};
function typeStrip(){const el=$('#tstrip');if(!el)return;const T=SET().types,off=Object.keys(TYPES).filter(k=>!T[k]);
 el.innerHTML=`<button class="fbtn ${off.length?'act':''}" id="fmtb">Question formats${off.length?` <b class="x">✕${off.length}</b>`:''} ▾</button><span class="mu sm">Formats you turn off aren’t removed — those cards just appear in an allowed format.</span>`;
 const after=()=>{typeStrip();if(FS.card&&!FS.shown&&!R.active){FS.type=typeFor(FS.card);FS.mc=FS.tfq=FS.mg=FS.ord=FS.numr=FS.lab=FS.cz=null;paintCard()}};
 $('#fmtb',el).onclick=()=>{const m={};Object.keys(TYPES).forEach(k=>{if(!T[k])m[k]=-1});
  openSheet({fmt:m},'fmt',done=>{const on=Object.keys(m).filter(k=>m[k]===1),ex=Object.keys(m).filter(k=>m[k]===-1),nt={};
   Object.keys(TYPES).forEach(k=>nt[k]=on.length?(on.includes(k)?1:0):(ex.includes(k)?0:1));
   if(Object.values(nt).some(Boolean))setSet(x=>Object.assign(x.types,nt));else if(done)toast('Keep at least one format allowed');
   if(done)after()})}}
