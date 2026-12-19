'use strict';
/* ===== shell & router ===== */
const NAV=[['cards','Cards','cards'],['home','Home','home'],['practice','Practice','practice'],['insights','Insights','insights'],['more','More','more']];
const MORE=[['guide','Guide','guide'],['settings','Settings & Color Lab','settings'],['rotations','Rotations','rot'],['sound','Sound','sound'],['sync','Sync & data','sync']];
let ROUTE='home',ARG='';
function applyTheme(){const S=SET(),d=document.documentElement;let th=S.theme;if(th==='auto')th=matchMedia('(prefers-color-scheme:light)').matches?'light':'dark';
 d.dataset.theme=th;d.style.setProperty('--a',S.accent);d.style.setProperty('--a2',S.accent2);d.style.setProperty('--fs',S.fs/100);d.style.setProperty('--cw',S.cw+'px')}
function shell(){const on=r=>ROUTE===r||(r==='more'&&MORE.some(m=>m[0]===ROUTE));
 $('#side').innerHTML=`<div class="logo">LS</div>`+NAV.slice(0,4).map(n=>`<a class="nb ${on(n[0])?'on':''}" href="#/${n[0]}">${ico(n[2])}${n[1]}</a>`).join('')+'<div class="sp"></div>'+MORE.map(n=>`<a class="nb ${ROUTE===n[0]?'on':''}" href="#/${n[0]}">${ico(n[2])}${n[1].replace(' & Color Lab','')}</a>`).join('');
 $('#tabbar').innerHTML=NAV.map(n=>`<a class="${on(n[0])?'on':''}" href="#/${n[0]}">${ico(n[2])}${n[1]}</a>`).join('')}
function topbar(){const lv=levelOf(DB.xp),t=today();
 return `<div class="top"><span class="pill fire">🔥 ${streak()}</span><span class="pill xp">⚡ ${t.xp}/${SET().goal}</span><span class="pill lv">Lv ${lv}</span><span class="pill sync" id="syncpill" onclick="${SET().token?'syncNow()':"location.hash='#/sync'"}"></span></div>`}
function go(){const h=location.hash.replace(/^#\/?/,'').split('/');ROUTE=h[0]||'home';ARG=h[1]||'';shell();applyTheme();
 const v=VIEWS[ROUTE]||VIEWS.home;const m=$('#main');m.innerHTML=topbar()+(STORE_ERR?`<div id="storewarn" class="card" style="border-color:var(--bad);margin-bottom:14px"><b>⚠️ This browser isn’t letting LS save.</b><div class="mu sm">${esc(STORE_ERR.replace(/\.$/,""))}. Your progress and settings won’t survive closing the page. Open LS in a normal (not Private) Safari tab, or add it to the Home Screen, and check Settings → Safari → Block All Cookies is off.</div></div>`:'')+'<div id="view"></div>';v($('#view'));paintSync();scrollTo(0,0)}
addEventListener('hashchange',go);
const nav=r=>{location.hash='#/'+r};
function drill(ids,label){FS.queue=[];FS.card=null;F.ids=ids;F.rate={};F.course='all';F.ch={};F.tag={};F.order='source';R.active=false;FS.label=label||'Drill';nav('cards');if(location.hash==='#/cards')go()}
function setSet(fn){fn(SET());DB.setT=Date.now();save();applyTheme()}
const bar=p=>`<div class="bar"><i style="width:${Math.round(p*100)}%"></i></div>`;

/* ===== Flashcards ===== */
const FS={queue:[],card:null,type:null,shown:false,n:0,xp:0,label:'',mg:null};
function chipGroup(name,vals,m,fmt=v=>v){return `<div class="chips">`+vals.map(v=>{const s=m[v]===1?'inc':m[v]===-1?'exc':'';return `<button class="chip ${s}" data-g="${name}" data-v="${esc(v)}">${esc(fmt(v))}</button>`}).join('')+`</div>`}
const VIEWS={};
VIEWS.cards=el=>{
 if(!FS.init){resetFilter();FS.init=1}
 const co=F.course;
 el.innerHTML=`<h1>Flashcards</h1><div class="glass flt mt"><details ${FS.queue.length?'':'open'} id="fd"><summary>Filters · <span class="mu" id="qn"></span></summary><div class="grid mt">
 <div class="fg"><label class="l">Course</label><select id="fco"><option value="all">All courses</option>${courses().map(c=>`<option ${c===co?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
 <div class="fg"><label class="l">Chapter (tap: include → exclude → off)</label>${chipGroup('ch',chapters(co),F.ch)}</div>
 <div class="fg"><label class="l">Type of card</label>${chipGroup('tag',TAGS,F.tag)}</div>
 ${topicList(co).length?`<div class="fg"><label class="l">Topic tags (any of the included · none of the excluded)</label><div class="chips" style="max-height:140px;overflow:auto">${topicList(co).map(([t,n])=>{const s=F.topic[t]===1?'inc':F.topic[t]===-1?'exc':'';return `<button class="chip ${s}" data-g="topic" data-v="${esc(t)}">${esc(t)} <small style="opacity:.6">${n}</small></button>`}).join('')}</div></div>`:''}
 <div class="fg"><label class="l">Rating</label>${chipGroup('rate',['0','1','2','3','4','5'],F.rate,v=>v==='0'?'Unrated':v)}</div>
 <div class="row"><label class="row sm"><input type="checkbox" id="fst" ${F.star?'checked':''}> Starred only</label><select id="ford" style="width:auto"><option value="source" ${F.order==='source'?'selected':''}>Source order</option><option value="shuffle" ${F.order==='shuffle'?'selected':''}>Shuffle</option><option value="due" ${F.order==='due'?'selected':''}>Most overdue</option></select>
 <button class="btn pri" id="fap">Apply</button><button class="btn" id="frot">⟳ Rotation</button></div></div></details></div>
 <div id="deck" class="deck"></div>`;
 $('#fd').onclick=null;
 el.onclick=e=>{const b=e.target.closest('.chip[data-g]');if(!b)return;const m=F[b.dataset.g],v=b.dataset.v;m[v]=m[v]===1?-1:m[v]===-1?0:1;if(!m[v])delete m[v];play('pick');
  b.className='chip '+(m[v]===1?'inc':m[v]===-1?'exc':'')};
 $('#fco').onchange=e=>{F.course=e.target.value;F.ch={};F.topic={};VIEWS.cards(el)};
 $('#frot').onclick=()=>nav('rotations');
 $('#fap').onclick=()=>{F.star=$('#fst').checked?1:0;F.order=$('#ford').value;F.ids=null;R.active=false;startQueue();$('#fd').open=false};
 if(R.active||R.summary){paintCard();return}
 if(!FS.queue.length&&!FS.card)startQueue();else paintCard()}
function startQueue(){FS.queue=buildQueue();FS.n=0;FS.xp=0;if(!FS.label||!F.ids)FS.label='';const lim=SET().session;FS.cap=FS.queue.length;nextCard();play('start')}
function nextCard(){FS.shown=false;FS.mg=null;FS.ord=FS.numr=FS.lab=FS.cz=null;FS.card=R.active?rotCard():FS.queue.shift()||null;if(FS.card)FS.type=typeFor(FS.card);paintCard()}
function paintCard(){const d=$('#deck');if(!d)return;const q=$('#qn');if(q)q.textContent=(R.active?'Rotation':FS.queue.length+(FS.card?1:0)+' cards queued');
 let h='';
 if(R.active){const left=Math.max(0,turnXP(R.cur)-R.xpTurn);h+=`<div class="glass rotbar"><div class="row sb"><b>⟳ ${esc(R.cur)}</b><span class="sm mu">${left} XP left in turn</span></div>${bar(R.xpTurn/turnXP(R.cur))}<div class="row mt"><button class="btn sm" id="rsw">Switch now</button><button class="btn sm" id="rmo">One more turn</button><button class="btn sm" id="rpa">${R.paused?'Resume':'Pause'}</button><button class="btn sm bad" id="rst">Stop</button></div></div>`}
 if(R.summary){h+=`<div class="glass"><h2>Rotation complete 🎉</h2><p class="mu">${R.xpTot} XP across ${R.turns} turns</p>${Object.entries(R.per).map(([c,p])=>`<div class="row sb sw2"><span>${esc(c)}</span><span class="mu">${p.xp} XP · ${p.n} cards</span></div>`).join('')}<button class="btn pri mt" onclick="R.summary=false;paintCard()">Done</button></div>`;d.innerHTML=h;return}
 const c=FS.card;
 if(!c){d.innerHTML=h+`<div class="glass" style="text-align:center;padding:40px"><div style="font-size:3rem">✨</div><h2>${FS.n?'Queue cleared':'Nothing in this queue'}</h2><p class="mu">${FS.n?`${FS.n} cards · ${FS.xp} XP this session`:'Open Filters and change what you’re including.'}</p><div class="row" style="justify-content:center"><button class="btn pri" onclick="nav('insights')">See Gaps</button><button class="btn" onclick="resetFilter();VIEWS.cards($('#view'))">Reset filters</button></div></div>`;wire();return}
 const s=cs(c.id);
 h+=`<div class="fc" id="fcard"><div class="meta"><span class="tag">${TYPES[FS.type]}</span><span class="tag t2">${esc(c.tag)}</span><span class="tag" style="background:var(--glass2)">${esc(c.course)} · ${esc(c.ch)}</span>${FS.label?`<span class="tag">${esc(FS.label)}</span>`:''}${topicsOf(c).slice(0,4).map(t=>`<span class="tag" style="background:var(--glass2);text-transform:none;letter-spacing:0">#${esc(t)}</span>`).join('')}<span style="margin-left:auto;cursor:pointer;font-size:1.3rem" id="star">${s.star?'⭐':'☆'}</span></div><div id="body"></div></div>
 <div class="row mt" style="justify-content:center"><button class="btn sm" id="skip">Skip →</button><button class="btn sm" id="focus">Focus</button><button class="btn sm" id="edit">Edit</button></div>`;
 d.innerHTML=h;$('#body').innerHTML=bodyFor(c);wire();bodyWire(c)}
function wire(){const g=id=>$('#'+id);
 g('star')&&(g('star').onclick=()=>{const s=cs(FS.card.id);s.star=s.star?0:1;s.t=Date.now();save();g('star').textContent=s.star?'⭐':'☆';play('pick')});
 g('skip')&&(g('skip').onclick=()=>{play('flip');nextCard()});
 g('focus')&&(g('focus').onclick=()=>{document.body.classList.toggle('focus');$('#side').style.display=document.body.classList.contains('focus')?'none':'';$('.top').style.display=$('#side').style.display});
 g('edit')&&(g('edit').onclick=()=>editCard(FS.card.id));
 g('rsw')&&(g('rsw').onclick=()=>{rotNext();nextCard()});g('rmo')&&(g('rmo').onclick=()=>{R.extend=true;R.xpTurn=0;toast('One more turn')});
 g('rpa')&&(g('rpa').onclick=()=>{R.paused=!R.paused;paintCard()});g('rst')&&(g('rst').onclick=()=>{rotStop();FS.card=null;paintCard()})}
const RQ=(c,o={})=>rich(c.q,{cloze:'blank',...o});
const plainBox=c=>c.plain?`<div class="plain"><b>In plain English</b>${rich(c.plain)}</div>`:'';
const rateBtns=c=>`<div class="rate">${[1,2,3,4,5].map(r=>`<button class="rb" data-r="${r}"><span>${r}</span><small>${['Blank','Shaky','Okay','Solid','Easy'][r-1]}</small><small>${fmtIvl(ivlFor(c,r))}</small></button>`).join('')}</div>`;
const norm=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,'');
const same=(u,a)=>String(a).split('|').some(x=>{const p=norm(u),q=norm(x);return p&&(p===q||(q.length>5&&lev(p,q)<=1))});
const grade=ok=>{const n=ok.filter(Boolean).length,f=n/(ok.length||1);return f>=1?{res:'right',rating:4}:f>=.5?{res:'partial',rating:2}:{res:'wrong',rating:1}};
function parseNum(s){s=String(s).replace(/[,\s]/g,'').replace(/[×x]10\^?/i,'e').replace(/−/g,'-');const f=s.match(/^([-+]?\d*\.?\d+)\/([-+]?\d*\.?\d+)/);if(f)return +f[1]/+f[2];const m=s.match(/^[-+]?\d*\.?\d+(e[-+]?\d+)?/i);return m?parseFloat(m[0]):NaN}
function numOK(c,v){const t=+c.num,tol=String(c.tol||'1%');const d=Math.abs(v-t);return isFinite(v)&&(/%$/.test(tol)?d<=Math.abs(t)*parseFloat(tol)/100+1e-12:d<=parseFloat(tol)+1e-12)}
function bodyFor(c){const t=FS.type;
 if(t==='cloze'){const R_=FS.cz||{};const q=rich(c.q,{cloze:(i,a)=>FS.shown?`<span class="cz ${R_.ok[i]?'okc':'noc'}">${rich(a.split('|')[0])}${R_.ok[i]?'':`<s>${esc(R_.v[i]||'∅')}</s>`}</span>`:`<input class="czi" data-i="${i}" size="${Math.max(6,a.length+2)}" autocomplete="off" autocapitalize="off" spellcheck="false">`});
  return `<div class="q">${q}</div>`+(FS.shown?`${c.a?`<div class="ans">${rich(c.a)}</div>`:''}${plainBox(c)}<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:`<button class="btn pri mt" id="chk" style="width:100%">Check</button>`)}
 if(t==='order'){const o=FS.ord||(FS.ord={items:(()=>{let a;for(let k=0;k<6;k++){a=shuffle(c.steps.map((_,i)=>i));if(a.some((x,i)=>x!==i))break}return a})(),pick:[]});
  const full=o.pick.length===c.steps.length;
  if(FS.shown)return `<div class="q">${RQ(c)}</div><div class="ordl mt">${c.steps.map((s,i)=>`<div class="ordr ${o.pick[i]===i?'okc':'noc'}"><b>${i+1}</b><span>${rich(s)}</span>${o.pick[i]===i?'':`<s>${rich(c.steps[o.pick[i]]||'—')}</s>`}</div>`).join('')}</div>${plainBox(c)}<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`;
  return `<div class="q">${RQ(c)}</div><p class="mu sm">Tap the steps in the correct order.</p><div class="ordl">${o.items.map(i=>{const p=o.pick.indexOf(i);return `<button class="ordi ${p>=0?'on':''}" data-i="${i}"><b>${p>=0?p+1:''}</b><span>${rich(c.steps[i])}</span></button>`}).join('')}</div><div class="row mt"><button class="btn" id="ors">Reset</button><button class="btn pri" id="chk" style="flex:1" ${full?'':'disabled'}>Check order</button></div>`}
 if(t==='num'){const n=FS.numr;return `<div class="q">${RQ(c)}</div>`+(n?`<div class="cmp"><div><h4>You entered</h4>${esc(n.v||'—')}</div><div><h4>Answer</h4>${rich(getA(c))}${c.tol?`<div class="mu sm">tolerance ${esc(c.tol)}</div>`:''}</div></div><div class="ans ${n.ok?'':'noc'}"><b>${n.ok?'✓ Correct':'✗ Not quite'}</b>${c.a?'<br>'+rich(c.a):''}</div>${plainBox(c)}<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:`<div class="row mt"><input id="nv" inputmode="decimal" placeholder="Your answer…" autocomplete="off">${c.unit?`<span class="mu">${esc(c.unit)}</span>`:''}</div><button class="btn pri mt" id="chk" style="width:100%">Check</button>`)}
 if(t==='label'){const L=figLabels(c.q),R_=FS.lab;
  return `<div class="q">${rich(c.q,{hide:!R_,cloze:'blank'})}</div><div class="labs mt">${L.map((a,i)=>`<div class="labr ${R_?(R_.ok[i]?'okc':'noc'):''}"><b>${i+1}</b>${R_?`<span>${rich(a.split('|')[0])}${R_.ok[i]?'':`<s>${esc(R_.v[i]||'∅')}</s>`}</span>`:`<input class="lbi" data-i="${i}" placeholder="Label ${i+1}" autocomplete="off" spellcheck="false">`}</div>`).join('')}</div>`+(R_?`${c.a?`<div class="ans">${rich(c.a)}</div>`:''}${plainBox(c)}<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:`<button class="btn pri mt" id="chk" style="width:100%">Check labels</button>`)}
 if(t==='flash')return `<div class="q">${RQ(c)}</div>`+(FS.shown?`<div class="ans">${rich(getA(c))}</div>${plainBox(c)}${rateBtns(c)}`:`<button class="btn pri mt" id="rev" style="width:100%">Reveal answer</button>`);
 if(t==='written')return `<div class="q">${RQ(c)}</div>`+(FS.shown?`<div class="cmp"><div><h4>You wrote</h4>${esc(FS.wrote||'(nothing)')}</div><div><h4>Answer</h4>${rich(getA(c))}</div></div>${plainBox(c)}<p class="mu sm">How close were you?</p>${rateBtns(c)}`:`<textarea id="wr" class="mt" placeholder="Write it out before you look…"></textarea><button class="btn pri mt" id="chk" style="width:100%">Compare with answer</button>`);
 if(t==='mc'){const o=FS.mc||(FS.mc=mcOpts(c));return `<div class="q">${(o.prompt?rich(o.prompt):RQ(c))}</div><div class="opts ${FS.shown?'done':''}">${o.opts.map((x,i)=>`<button class="opt ${FS.shown?(i===o.ans?'ok':i===FS.pick?'no':''):''}" data-i="${i}"><b>${'ABCD'[i]}</b><span>${rich(x)}</span></button>`).join('')}</div>`+(FS.shown?`<div class="ans">${rich(getA(c))}</div>${plainBox(c)}<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:'')}
 if(t==='tf'){const tf=FS.tfq||(FS.tfq=makeTF(c));return `<p class="mu sm">Is this correct?</p><div class="q">${rich(tf.stmt,{cloze:'blank'})}</div><div class="row mt"><button class="btn pri tfb" data-v="1" style="flex:1">True</button><button class="btn tfb" data-v="0" style="flex:1">False</button></div>`+(FS.shown?`<div class="ans"><b>${tf.truth?'True':'False'}.</b> ${rich(getA(c))}</div>${plainBox(c)}<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:'')}
 if(t==='match'){const m=FS.mg||(FS.mg={cards:matchGroup(c),pick:null,done:{},err:0});const L=m.cards,Rr=m.rr||(m.rr=shuffle(L.map(x=>x.id)));
  return `<div class="q" style="font-size:1.05rem">Match each definition with its term</div><div class="match"><div class="grid">${L.map(x=>`<button data-l="${x.id}" class="${m.done[x.id]?'done':''} ${m.pick===x.id?'sel':''}">${rich(getA(x))}</button>`).join('')}</div><div class="grid">${Rr.map(id=>`<button data-r="${id}" class="${m.done[id]?'done':''}">${rich(byId(id).term)}</button>`).join('')}</div></div>`+(Object.keys(m.done).length===L.length?`<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:'')}}
function makeTF(c){let truth=Math.random()<.5;
 if(c.opts)return{truth,stmt:c.q+'\n→ '+(truth?c.opts[c.ans]:rnd(c.opts.filter((_,i)=>i!==c.ans)))};
 const other=rnd(DECK().filter(x=>x.id!==c.id&&x.course===c.course&&x.term&&x.tag!=='quiz'&&x.tag!=='exam'));if(!other){truth=true}
 return{truth,stmt:`${c.term||c.q}\n→ ${truth?getA(c):getA(other)}`,other}}
function finish(c,o){FS.n++;const xp=answer(c,o);FS.xp+=xp}
function bodyWire(c){const t=FS.type,B=$('#body'),rd=()=>{B.innerHTML=bodyFor(c);bodyWire(c)};
 const adv=()=>{play('flip');FS.pick=null;FS.mc=null;FS.tfq=null;nextCard()};
 const rate=()=>$$('.rb',B).forEach(b=>b.onclick=()=>{const r=+b.dataset.r;finish(c,{rating:r,type:t,ans:FS.wrote});FS.wrote='';if(SET().auto)setTimeout(adv,350);else{b.parentNode.innerHTML=`<p class="mu">${rnd(MSG[r])} <button class="btn sm pri" id="nx">Next →</button></p>`;$('#nx').onclick=adv}});
 $('#nx')&&($('#nx').onclick=adv);
 if(t==='cloze'){const ins=$$('.czi',B);ins.forEach((el,k)=>el.onkeydown=e=>{if(e.key==='Enter'){k<ins.length-1?ins[k+1].focus():$('#chk').click()}});ins[0]&&ins[0].focus();
  $('#chk')&&($('#chk').onclick=()=>{const an=clozeAnswers(c.q),v=ins.map(x=>x.value),ok=an.map((a,i)=>same(v[i],a));FS.cz={ok,v};FS.shown=true;finish(c,{...grade(ok),type:t,ans:v.join(' · ')});rd()})}
 if(t==='order'){const o=FS.ord;if(o&&!FS.shown){$$('.ordi',B).forEach(b=>b.onclick=()=>{const i=+b.dataset.i,p=o.pick.indexOf(i);p>=0?o.pick.splice(p,1):o.pick.push(i);play('pick');rd()});
   $('#ors').onclick=()=>{o.pick=[];rd()};$('#chk').onclick=()=>{const ok=c.steps.map((_,i)=>o.pick[i]===i);FS.shown=true;finish(c,{...grade(ok),type:t,ans:o.pick.map(i=>c.steps[i]).join(' → ')});rd()}}}
 if(t==='num'){$('#nv')&&($('#nv').focus(),$('#nv').onkeydown=e=>e.key==='Enter'&&$('#chk').click());$('#chk')&&($('#chk').onclick=()=>{const v=$('#nv').value,ok=numOK(c,parseNum(v));FS.numr={v,ok};finish(c,{res:ok?'right':'wrong',rating:ok?4:1,type:t,ans:v});rd()})}
 if(t==='label'){const ins=$$('.lbi',B);ins[0]&&ins[0].focus();ins.forEach((el,k)=>el.onkeydown=e=>{if(e.key==='Enter'){k<ins.length-1?ins[k+1].focus():$('#chk').click()}});
  $('#chk')&&($('#chk').onclick=()=>{const L=figLabels(c.q),v=ins.map(x=>x.value),ok=L.map((a,i)=>same(v[i],a));FS.lab={ok,v};finish(c,{...grade(ok),type:t,ans:v.join(' · ')});rd()})}
 if(t==='flash'){$('#rev')&&($('#rev').onclick=()=>{FS.shown=true;play('pick');rd()});rate()}
 if(t==='written'){$('#chk')&&($('#chk').onclick=()=>{FS.wrote=$('#wr').value;FS.shown=true;play('pick');rd()});rate()}
 if(t==='mc')$$('.opt',B).forEach(b=>b.onclick=()=>{const o=FS.mc,i=+b.dataset.i,ok=i===o.ans;FS.pick=i;FS.shown=true;
  let mix='';if(!ok&&!c.opts){const w=DECK().find(x=>x.term===o.opts[i]&&x.course===c.course);mix=w?.id||''}
  finish(c,{res:ok?'right':'wrong',rating:ok?4:1,type:t,ans:o.opts[i],mix});if(SET().auto&&ok)setTimeout(adv,900);else rd()});
 if(t==='tf')$$('.tfb',B).forEach(b=>b.onclick=()=>{const tf=FS.tfq,ok=(b.dataset.v==='1')===tf.truth;FS.shown=true;
  finish(c,{res:ok?'right':'wrong',rating:ok?4:1,type:t,ans:b.dataset.v==='1'?'True':'False',mix:!ok&&tf.other?tf.other.id:''});rd()});
 if(t==='match'){const m=FS.mg;B.onclick=e=>{const b=e.target.closest('button[data-l],button[data-r]');if(!b)return;play('pick');
  if(b.dataset.l){m.pick=b.dataset.l;rd();return}
  if(!m.pick)return;const rid=b.dataset.r;
  if(rid===m.pick){m.done[rid]=1;const cc=byId(rid);finish(cc,{res:'right',rating:m.err?3:4,type:'match'});m.pick=null;m.err=0;}
  else{finish(byId(m.pick),{res:'wrong',rating:1,type:'match',mix:rid,ans:byId(rid).term});m.err=1;m.pick=null;}
  rd();if(Object.keys(m.done).length===m.cards.length&&SET().auto)setTimeout(adv,700)}}}

/* card editor / import */
function editCard(id){const c=byId(id);const custom=DB.custom.find(x=>x.id===id);
 const dlg=document.createElement('div');dlg.style.cssText='position:fixed;inset:0;z-index:90;background:#000a;display:grid;place-items:center;padding:14px;overflow:auto';
 dlg.innerHTML=`<div class="glass" style="width:min(560px,100%);background:var(--bg2)"><h2>Edit card</h2>${custom?'':'<p class="sm mu">Built-in card: saving creates your own editable copy that replaces it.</p>'}
 ${['term','q','a','plain'].map(k=>`<label class="mu sm">${k==='q'?'Question (supports LaTeX, {{blanks}} and fig diagrams)':k==='a'?'Answer':k==='plain'?'In plain English':'Term'}</label><textarea data-k="${k}" style="min-height:70px">${esc(c[k]||'')}</textarea>`).join('')}<label class="mu sm">Topic tags (comma separated)</label><input id="etg" value="${esc((c.tags||[]).join(', '))}"><label class="mu sm">Steps in order (one per line, optional)</label><textarea id="estp" style="min-height:60px">${esc((c.steps||[]).join('\n'))}</textarea><div class="row"><input id="enum" placeholder="Numeric answer" value="${esc(c.num??'')}" style="flex:1"><input id="etol" placeholder="Tolerance (0.5 or 2%)" value="${esc(c.tol||'')}" style="flex:1"><input id="eun" placeholder="Unit" value="${esc(c.unit||'')}" style="width:90px"></div>
 <div class="row mt"><button class="btn pri" id="sv">Save</button><button class="btn" id="cn">Cancel</button>${custom?'<button class="btn bad" id="dl">Delete</button>':''}</div></div>`;
 document.body.append(dlg);$('#cn',dlg).onclick=()=>dlg.remove();
 $('#sv',dlg).onclick=()=>{const n={...c,u:Date.now()};$$('[data-k]',dlg).forEach(t=>n[t.dataset.k]=t.value);const tgs=[...new Set($('#etg',dlg).value.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean))];tgs.length?n.tags=tgs:delete n.tags;const st=$('#estp',dlg).value.split('\n').map(x=>x.trim()).filter(Boolean);st.length?n.steps=st:delete n.steps;const nv=$('#enum',dlg).value.trim();if(nv!==''&&!isNaN(+nv)){n.num=+nv;n.tol=$('#etol',dlg).value.trim();n.unit=$('#eun',dlg).value.trim()}else{delete n.num;delete n.tol;delete n.unit}if(n.steps&&n.tag!=='sequence'&&c.tag==='definition')n.tag='sequence';
  DB.custom=DB.custom.filter(x=>x.id!==id);DB.custom.push(n);
  save();dlg.remove();toast('Saved');paintCard()};
 const dl=$('#dl',dlg);if(dl)dl.onclick=()=>{DB.custom=DB.custom.filter(x=>x.id!==id);(DB.deleted=DB.deleted||{})[id]=Date.now();save();dlg.remove();nextCard()}}
