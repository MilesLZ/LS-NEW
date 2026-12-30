'use strict';
const VIEWS={};
/* ===== shell & router ===== */
const NAV=[['cards','Cards','cards'],['home','Home','home'],['practice','Practice','practice'],['insights','Insights','insights'],['more','More','more']];
const MORE=[['guide','Guide','guide'],['settings','Settings & Color Lab','settings'],['rotations','Rotations','rot'],['sound','Sound','sound'],['sync','Sync & data','sync']];
let ROUTE='home',ARG='';
function applyTheme(){const S=SET(),d=document.documentElement;let th=S.theme;if(th==='auto')th=matchMedia('(prefers-color-scheme:light)').matches?'light':'dark';
 d.dataset.theme=th;d.style.setProperty('--a',S.accent);d.style.setProperty('--a2',S.accent2);d.style.setProperty('--fs',S.fs/100);d.style.setProperty('--cw',S.cw+'px')}
function shell(){const on=r=>ROUTE===r||(r==='more'&&MORE.some(m=>m[0]===ROUTE));
 $('#side').innerHTML=`<div class="logo">LS</div>`+NAV.slice(0,4).map(n=>`<a class="nb ${on(n[0])?'on':''}" href="#/${n[0]}">${ico(n[2])}${n[1]}</a>`).join('')+'<div class="sp"></div>'+MORE.map(n=>`<a class="nb ${ROUTE===n[0]?'on':''}" href="#/${n[0]}">${ico(n[2])}${n[1].replace(' & Color Lab','')}</a>`).join('');
 $('#tabbar').innerHTML=NAV.map(n=>`<a class="${on(n[0])?'on':''}" href="#/${n[0]}">${ico(n[2])}${n[1]}</a>`).join('')}
function scopeLabel(){const m=SET().cscope||{},ks=Object.keys(m).filter(k=>m[k]&&allCourses().includes(k)),i=ks.filter(k=>m[k]===1),e=ks.filter(k=>m[k]===-1);
 if(!i.length&&!e.length)return'All courses';
 const p=[];if(i.length)p.push('Included: '+i.map(esc).join(', '));if(e.length)p.push((i.length?'':'All courses · ')+'Excluded: '+e.map(esc).join(', '));return p.join(' · ')}
function topbar(){const t=today(),g=SET().goal,p=Math.min(1,t.xp/g),R_=19,C=+(2*Math.PI*R_).toFixed(1);
 return `<header class="hdr"><a class="lsb" href="#/home" aria-label="Home">LS</a><button class="csel" id="scope" aria-label="Courses: include or exclude"><span>${scopeLabel()}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 9l4-4 4 4M8 15l4 4 4-4"/></svg></button><span class="pill fire" title="Day streak">🔥 ${streak()}</span><a class="ring" id="syncpill" href="javascript:void 0" title="">${''}<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="${R_}" class="rbg"/><circle cx="24" cy="24" r="${R_}" class="rfg" stroke-dasharray="${C}" stroke-dashoffset="${+(C*(1-p)).toFixed(1)}" transform="rotate(-90 24 24)"/></svg><b>${t.xp}</b><i class="sdot"></i></a></header>`}
function setFocus(on){document.body.classList.toggle('focus',!!on);if(on)scrollTo(0,0)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('focus')&&!document.querySelector('.sheet-ov'))setFocus(false)});
function go(){if(document.body.classList.contains('focus')&&(location.hash.replace(/^#\/?/,'').split('/')[0]||'home')!=='cards')setFocus(false);const h=location.hash.replace(/^#\/?/,'').split('/');ROUTE=h[0]||'home';ARG=h[1]||'';shell();applyTheme();
 const v=VIEWS[ROUTE]||VIEWS.home;const m=$('#main');m.innerHTML=topbar()+'<div class="pgin">'+(STORE_ERR?`<div id="storewarn" class="card" style="border-color:var(--bad);margin-bottom:14px"><b>⚠️ This browser isn’t letting LS save.</b><div class="mu sm">${esc(STORE_ERR.replace(/\.$/,""))}. Your progress and settings won’t survive closing the page. Open LS in a normal (not Private) Safari tab, or add it to the Home Screen, and check Settings → Safari → Block All Cookies is off.</div></div>`:'')+'<div id="view"></div></div>';v($('#view'));wireHdr();paintSync();scrollTo(0,0)}
function wireHdr(){const s=$('#scope');if(s)s.onclick=()=>{if(!SET().cscope)SET().cscope={};openSheet({course:SET().cscope},'course',done=>{setSet(()=>{});if(done){FS.queue=[];FS.card=null;FS.empty=false;FS.label='';go()}})};const r=$('#syncpill');if(r)r.onclick=()=>SET().token?syncNow():(location.hash='#/sync')}
addEventListener('hashchange',go);
const nav=r=>{location.hash='#/'+r};
function setSet(fn){fn(SET());DB.setT=Date.now();save();applyTheme()}
const bar=p=>`<div class="bar"><i style="width:${Math.round(p*100)}%"></i></div>`;

/* ===== Flashcards ===== */
const FS={queue:[],card:null,type:null,shown:false,n:0,xp:0,label:'',mg:null};
function nextCard(){FS.shown=false;FS.mg=FS.mc=FS.tfq=null;FS.ord=FS.numr=FS.lab=FS.cz=null;FS.card=R.active?rotCard():FS.queue.shift()||null;if(FS.card)FS.type=typeFor(FS.card);paintCard()}
function paintCard(){const d=$('#deck');if(!d)return;setTimeout(()=>window.updProg&&updProg());
 let h='';
 if(R.active){const left=turnLeft();h+=`<div class="glass rotbar"><div class="row sb"><b>⟳ ${esc(R.cur)}</b><span class="sm mu">${left} left in turn</span></div>${bar(turnFrac())}<div class="row mt"><button class="btn sm" id="rsw">Switch now</button><button class="btn sm" id="rmo">One more turn</button><button class="btn sm" id="rpa">${R.paused?'Resume':'Pause'}</button><button class="btn sm bad" id="rst">Stop</button></div></div>`}
 if(R.summary){h+=`<div class="glass"><h2>Rotation complete 🎉</h2><p class="mu">${R.xpTot} XP across ${R.turns} turns</p>${Object.entries(R.per).map(([c,p])=>`<div class="row sb sw2"><span>${esc(c)}</span><span class="mu">${p.xp} XP · ${p.n} cards</span></div>`).join('')}<button class="btn pri mt" onclick="R.summary=false;VIEWS.cards($('#view'))">Done</button></div>`;d.innerHTML=h;return}
 const c=FS.card;
 if(!c){d.innerHTML=h+`<div class="glass" style="text-align:center;padding:40px"><div style="font-size:3rem">✨</div><h2>${FS.n?'Queue cleared':'Nothing in this queue'}</h2><p class="mu">${FS.n?`${FS.n} cards · ${FS.xp} XP this session`:'Open Filters and change what you’re including.'}</p><div class="row" style="justify-content:center"><button class="btn pri" onclick="nav('insights')">See Gaps</button><button class="btn" onclick="resetFilter();FS.empty=false;FS.queue=[];FS.card=null;VIEWS.cards($('#view'))">Reset filters</button></div></div>`;wire();return}
 const s=cs(c.id);
 h+=`<div class="fc" id="fcard"><div class="meta"><span class="tag">${TYPES[FS.type]}</span><span class="tag t2">${esc(c.tag)}</span><span class="tag" style="background:var(--glass2)">${esc(courses().length===1?'':c.course+' · ')}${esc(c.ch)}</span>${c.difficulty?`<span class="tag dif ${esc(String(c.difficulty).toLowerCase())}">${esc(c.difficulty)}</span>`:''}<span class="tag ${s.r?'':'new'}">${s.r?'Rated '+s.r:'Unrated'}</span>${c.ref?`<span class="tag mono">${esc(c.ref)}</span>`:''}${FS.label?`<span class="tag">${esc(FS.label)}</span>`:''}${topicsOf(c).slice(0,4).map(t=>`<span class="tag" style="background:var(--glass2);text-transform:none;letter-spacing:0">#${esc(t)}</span>`).join('')}<span style="margin-left:auto;cursor:pointer;font-size:1.3rem" id="star">${s.star?'⭐':'☆'}</span></div><div id="body"></div></div>
 <div class="row mt" style="justify-content:center"><button class="btn sm" id="undo" ${UNDO?'':'disabled'}>↶ Undo</button><button class="btn sm" id="skip">Skip →</button><button class="btn sm" id="focus">Focus</button><button class="btn sm" id="edit">Edit</button><button class="btn sm" id="keys" title="Keyboard shortcuts">⌨ ?</button></div>`;
 d.innerHTML=h;$('#body').innerHTML=bodyFor(c);wire();bodyWire(c)}
function wire(){const g=id=>$('#'+id);
 g('star')&&(g('star').onclick=()=>{const s=cs(FS.card.id);s.star=s.star?0:1;s.t=Date.now();save();g('star').textContent=s.star?'⭐':'☆';play('pick')});
 g('undo')&&(g('undo').onclick=doUndo);g('keys')&&(g('keys').onclick=showKeys);
 g('skip')&&(g('skip').onclick=()=>{play('flip');nextCard()});
 g('focus')&&(g('focus').onclick=()=>setFocus(true));
 g('edit')&&(g('edit').onclick=()=>editCard(FS.card.id));
 g('rsw')&&(g('rsw').onclick=()=>{rotNext();nextCard()});g('rmo')&&(g('rmo').onclick=()=>{R.extend=true;R.xpTurn=0;toast('One more turn')});
 g('rpa')&&(g('rpa').onclick=()=>{R.paused=!R.paused;paintCard()});g('rst')&&(g('rst').onclick=()=>{rotStop();FS.card=null;paintCard()})}
const RQ=(c,o={})=>rich(c.q,{cloze:'blank',...o});
const rubricBox=c=>Array.isArray(c.rubric)&&c.rubric.length?`<div class="rubric"><b>A full answer includes</b><ul>${c.rubric.map(x=>`<li>${rich(x)}</li>`).join('')}</ul></div>`:'';
const plainOnly=c=>c.plain?`<div class="plain"><b>In plain English</b>${rich(c.plain)}</div>`:'';
const plainBox=c=>rubricBox(c)+plainOnly(c);
const rateBox=c=>`<p class="mu sm" style="margin:18px 0 0">How did you do? <span class="mu">(press 1–5)</span></p>${rateBtns(c)}`;
const rateBtns=c=>`<div class="rate">${[1,2,3,4,5].map(r=>`<button class="rb" data-r="${r}"><span>${r}</span><small>${['Blank','Shaky','Okay','Solid','Easy'][r-1]}</small><small>${fmtIvl(ivlFor(c,r))}</small></button>`).join('')}</div>`;
const norm=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,'');
const same=(u,a)=>String(a).split('|').some(x=>{const p=norm(u),q=norm(x);return p&&(p===q||(q.length>5&&lev(p,q)<=1))});
const grade=ok=>{const n=ok.filter(Boolean).length,f=n/(ok.length||1);return f>=1?{res:'right',rating:4}:f>=.5?{res:'partial',rating:2}:{res:'wrong',rating:1}};
function parseNum(s){s=String(s).replace(/[,\s]/g,'').replace(/[×x]10\^?/i,'e').replace(/−/g,'-');const f=s.match(/^([-+]?\d*\.?\d+)\/([-+]?\d*\.?\d+)/);if(f)return +f[1]/+f[2];const m=s.match(/^[-+]?\d*\.?\d+(e[-+]?\d+)?/i);return m?parseFloat(m[0]):NaN}
function numOK(c,v){const t=+c.num,tol=String(c.tol||'1%');const d=Math.abs(v-t);return isFinite(v)&&(/%$/.test(tol)?d<=Math.abs(t)*parseFloat(tol)/100+1e-12:d<=parseFloat(tol)+1e-12)}
function bodyFor(c){const t=FS.type;
 if(t==='cloze'){const R_=FS.cz||{};const q=rich(c.q,{cloze:(i,a)=>FS.shown?`<span class="cz ${R_.ok[i]?'okc':'noc'}">${rich(a.split('|')[0])}${R_.ok[i]?'':`<s>${esc(R_.v[i]||'∅')}</s>`}</span>`:`<input class="czi" data-i="${i}" size="${Math.max(6,a.length+2)}" autocomplete="off" autocapitalize="off" spellcheck="false">`});
  return `<div class="q">${q}</div>`+(FS.shown?`${c.a?`<div class="ans">${rich(c.a)}</div>`:''}${plainBox(c)}${rateBox(c)}`:`<button class="btn pri mt" id="chk" style="width:100%">Check</button>`)}
 if(t==='order'){const o=FS.ord||(FS.ord={items:(()=>{let a;for(let k=0;k<6;k++){a=shuffle(c.steps.map((_,i)=>i));if(a.some((x,i)=>x!==i))break}return a})(),pick:[]});
  const full=o.pick.length===c.steps.length;
  if(FS.shown)return `<div class="q">${RQ(c)}</div><div class="ordl mt">${c.steps.map((s,i)=>`<div class="ordr ${o.pick[i]===i?'okc':'noc'}"><b>${i+1}</b><span>${rich(s)}</span>${o.pick[i]===i?'':`<s>${rich(c.steps[o.pick[i]]||'—')}</s>`}</div>`).join('')}</div>${plainBox(c)}${rateBox(c)}`;
  return `<div class="q">${RQ(c)}</div><p class="mu sm">Tap the steps in the correct order.</p><div class="ordl">${o.items.map(i=>{const p=o.pick.indexOf(i);return `<button class="ordi ${p>=0?'on':''}" data-i="${i}"><b>${p>=0?p+1:''}</b><span>${rich(c.steps[i])}</span></button>`}).join('')}</div><div class="row mt"><button class="btn" id="ors">Reset</button><button class="btn pri" id="chk" style="flex:1" ${full?'':'disabled'}>Check order</button></div>`}
 if(t==='num'){const n=FS.numr;return `<div class="q">${RQ(c)}</div>`+(n?`<div class="cmp"><div><h4>You entered</h4>${esc(n.v||'—')}</div><div><h4>Answer</h4>${rich(getA(c))}${c.tol?`<div class="mu sm">tolerance ${esc(c.tol)}</div>`:''}</div></div><div class="ans ${n.ok?'':'noc'}"><b>${n.ok?'✓ Correct':'✗ Not quite'}</b>${c.a?'<br>'+rich(c.a):''}</div>${plainBox(c)}${rateBox(c)}`:`<div class="row mt"><input id="nv" inputmode="decimal" placeholder="Your answer…" autocomplete="off">${c.unit?`<span class="mu">${esc(c.unit)}</span>`:''}</div><button class="btn pri mt" id="chk" style="width:100%">Check</button>`)}
 if(t==='label'){const L=figLabels(c.q),R_=FS.lab;
  return `<div class="q">${rich(c.q,{hide:!R_,cloze:'blank'})}</div><div class="labs mt">${L.map((a,i)=>`<div class="labr ${R_?(R_.ok[i]?'okc':'noc'):''}"><b>${i+1}</b>${R_?`<span>${rich(a.split('|')[0])}${R_.ok[i]?'':`<s>${esc(R_.v[i]||'∅')}</s>`}</span>`:`<input class="lbi" data-i="${i}" placeholder="Label ${i+1}" autocomplete="off" spellcheck="false">`}</div>`).join('')}</div>`+(R_?`${c.a?`<div class="ans">${rich(c.a)}</div>`:''}${plainBox(c)}${rateBox(c)}`:`<button class="btn pri mt" id="chk" style="width:100%">Check labels</button>`)}
 if(t==='flash')return `<div class="q">${RQ(c)}</div>`+(FS.shown?`<div class="ans">${rich(getA(c))}</div>${plainBox(c)}${rateBtns(c)}`:`<button class="btn pri mt" id="rev" style="width:100%">Reveal answer</button>`);
 if(t==='written')return `<div class="q">${RQ(c)}</div>`+(FS.shown?`${rubricBox(c)}<div class="yours"><h4>Your answer</h4>${FS.wrote?esc(FS.wrote):'<span class="mu">(left blank)</span>'}</div><h4 class="actl">Actual answer</h4><div class="actual">${rich(getA(c))}</div>${plainOnly(c)}<p class="mu sm">How close were you?</p>${rateBtns(c)}`:`<textarea id="wr" class="mt" placeholder="Write it out before you look…"></textarea><button class="btn pri mt" id="chk" style="width:100%">Compare with answer</button>`);
 if(t==='mc'){const o=FS.mc||(FS.mc=mcOpts(c));return `<div class="q">${(o.prompt?rich(o.prompt):RQ(c))}</div><div class="opts ${FS.shown?'done':''}">${o.opts.map((x,i)=>`<button class="opt ${FS.shown?(i===o.ans?'ok':i===FS.pick?'no':''):''}" data-i="${i}"><b>${'ABCD'[i]}</b><span>${rich(x)}</span></button>`).join('')}</div>`+(FS.shown?`<div class="ans">${rich(getA(c))}</div>${plainBox(c)}${rateBox(c)}`:'')}
 if(t==='tf'){const tf=FS.tfq||(FS.tfq=makeTF(c));return `<p class="mu sm">Is this correct?</p><div class="q">${rich(tf.stmt,{cloze:'blank'})}</div><div class="row mt"><button class="btn pri tfb" data-v="1" style="flex:1">True</button><button class="btn tfb" data-v="0" style="flex:1">False</button></div>`+(FS.shown?`<div class="ans"><b>${tf.truth?'True':'False'}.</b> ${rich(getA(c))}</div>${plainBox(c)}${rateBox(c)}`:'')}
 if(t==='match'){const m=FS.mg||(FS.mg={cards:matchGroup(c),pick:null,done:{},err:0});const L=m.cards,Rr=m.rr||(m.rr=shuffle(L.map(x=>x.id)));
  return `<div class="q" style="font-size:1.05rem">Match each definition with its term</div><div class="match"><div class="grid">${L.map(x=>`<button data-l="${x.id}" class="${m.done[x.id]?'done':''} ${m.pick===x.id?'sel':''}">${rich(getA(x))}</button>`).join('')}</div><div class="grid">${Rr.map(id=>`<button data-r="${id}" class="${m.done[id]?'done':''}">${rich(byId(id).term)}</button>`).join('')}</div></div>`+(Object.keys(m.done).length===L.length?`${rateBox(c)}`:'')}}
function makeTF(c){let truth=Math.random()<.5;
 if(c.opts)return{truth,stmt:c.q+'\n→ '+(truth?c.opts[c.ans]:rnd(c.opts.filter((_,i)=>i!==c.ans)))};
 const other=rnd(DECK().filter(x=>x.id!==c.id&&x.course===c.course&&x.term&&x.tag!=='quiz'&&x.tag!=='exam'));if(!other){truth=true}
 return{truth,stmt:`${c.term||c.q}\n→ ${truth?getA(c):getA(other)}`,other}}
function finish(c,o){FS.n++;const xp=answer(c,o);FS.xp+=xp}
function bodyWire(c){const t=FS.type,B=$('#body'),rd=()=>{B.innerHTML=bodyFor(c);bodyWire(c)};
 const adv=()=>{play('flip');FS.pick=null;FS.mc=null;FS.tfq=null;FS.pend=null;nextCard()};
 /* Nothing is graded for you: checking only reveals the answer (with ✓/✗ hints); YOU choose the 1–5 rating. */
 const rate=()=>$$('.rb',B).forEach(b=>b.onclick=()=>{const r=+b.dataset.r,P=FS.pend||{};
  if(t==='match'){FS.mg.cards.forEach(x=>finish(x,{rating:r,type:'match'}))}
  else finish(c,{rating:r,type:t,ans:P.ans!==undefined?P.ans:FS.wrote,mix:P.mix,res:(P.wrong&&r===1)?'wrong':undefined});
  FS.wrote='';FS.pend=null;if(SET().auto)setTimeout(adv,350);else{b.closest('.rate').innerHTML=`<p class="mu" style="grid-column:1/-1">${rnd(MSG[r])} <button class="btn sm pri" id="nx">Next →</button></p>`;$('#nx').onclick=adv}});
 $('#nx')&&($('#nx').onclick=adv);
 if(FS.shown||(t==='match'&&FS.mg&&Object.keys(FS.mg.done).length===FS.mg.cards.length))rate();
 if(t==='cloze'){const ins=$$('.czi',B);ins.forEach((el,k)=>el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();k<ins.length-1?ins[k+1].focus():$('#chk').click()}});ins[0]&&ins[0].focus();
  $('#chk')&&($('#chk').onclick=()=>{const an=clozeAnswers(c.q),v=ins.map(x=>x.value),ok=an.map((a,i)=>same(v[i],a));FS.cz={ok,v};FS.pend={ans:v.join(' · '),wrong:!ok.every(Boolean)};FS.shown=true;rd()})}
 if(t==='order'){const o=FS.ord;if(o&&!FS.shown){$$('.ordi',B).forEach(b=>b.onclick=()=>{const i=+b.dataset.i,p=o.pick.indexOf(i);p>=0?o.pick.splice(p,1):o.pick.push(i);play('pick');rd()});
   $('#ors').onclick=()=>{o.pick=[];rd()};$('#chk').onclick=()=>{const ok=c.steps.map((_,i)=>o.pick[i]===i);FS.pend={ans:o.pick.map(i=>c.steps[i]).join(' → '),wrong:!ok.every(Boolean)};FS.shown=true;rd()}}}
 if(t==='num'){$('#nv')&&($('#nv').focus(),$('#nv').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#chk').click()}});$('#chk')&&($('#chk').onclick=()=>{const v=$('#nv').value,ok=numOK(c,parseNum(v));FS.numr={v,ok};FS.pend={ans:v,wrong:!ok};FS.shown=true;rd()})}
 if(t==='label'){const ins=$$('.lbi',B);ins[0]&&ins[0].focus();ins.forEach((el,k)=>el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();k<ins.length-1?ins[k+1].focus():$('#chk').click()}});
  $('#chk')&&($('#chk').onclick=()=>{const L=figLabels(c.q),v=ins.map(x=>x.value),ok=L.map((a,i)=>same(v[i],a));FS.lab={ok,v};FS.pend={ans:v.join(' · '),wrong:!ok.every(Boolean)};FS.shown=true;rd()})}
 if(t==='flash'){$('#rev')&&($('#rev').onclick=()=>{FS.shown=true;play('pick');rd()})}
 if(t==='written'){$('#chk')&&($('#chk').onclick=()=>{FS.wrote=$('#wr').value;FS.shown=true;play('pick');rd()})}
 if(t==='mc')$$('.opt',B).forEach(b=>b.onclick=()=>{const o=FS.mc,i=+b.dataset.i,ok=i===o.ans;FS.pick=i;FS.shown=true;
  let mix='';if(!ok&&!c.opts){const w=DECK().find(x=>x.term===o.opts[i]&&x.course===c.course);mix=w?.id||''}
  FS.pend={ans:o.opts[i],mix,wrong:!ok};play('pick');rd()});
 if(t==='tf')$$('.tfb',B).forEach(b=>b.onclick=()=>{const tf=FS.tfq,ok=(b.dataset.v==='1')===tf.truth;FS.shown=true;
  FS.pend={ans:b.dataset.v==='1'?'True':'False',mix:!ok&&tf.other?tf.other.id:'',wrong:!ok};play('pick');rd()});
 if(t==='match'){const m=FS.mg;B.onclick=e=>{const b=e.target.closest('button[data-l],button[data-r]');if(!b)return;play('pick');
  if(b.dataset.l){m.pick=b.dataset.l;rd();return}
  if(!m.pick)return;const rid=b.dataset.r;
  if(rid===m.pick){m.done[rid]=1;m.pick=null}
  else{noteMix(m.pick,rid);m.err=1;m.pick=null;toast('Not that pair',900)}
  rd()}}}

/* card editor / import */
function editCard(id){const c=byId(id);const custom=DB.custom.find(x=>x.id===id);
 const dlg=document.createElement('div');dlg.style.cssText='position:fixed;inset:0;z-index:90;background:#000a;display:grid;place-items:center;padding:14px;overflow:auto';
 dlg.innerHTML=`<div class="glass" style="width:min(560px,100%);background:var(--bg2)"><h2>Edit card</h2>${custom?'':'<p class="sm mu">Built-in card: saving creates your own editable copy that replaces it.</p>'}
 ${['term','q','a','plain'].map(k=>`<label class="mu sm">${k==='q'?'Question (supports LaTeX, {{blanks}} and fig diagrams)':k==='a'?'Answer':k==='plain'?'In plain English':'Term'}</label><textarea data-k="${k}" style="min-height:70px">${esc(c[k]||'')}</textarea>`).join('')}<label class="mu sm">Topic tags (comma separated)</label><input id="etg" value="${esc((c.tags||[]).join(', '))}"><label class="mu sm">Steps in order (one per line, optional)</label><textarea id="estp" style="min-height:60px">${esc((c.steps||[]).join('\n'))}</textarea><div class="row"><input id="enum" placeholder="Numeric answer" value="${esc(c.num??'')}" style="flex:1"><input id="etol" placeholder="Tolerance (0.5 or 2%)" value="${esc(c.tol||'')}" style="flex:1"><input id="eun" placeholder="Unit" value="${esc(c.unit||'')}" style="width:90px"></div>
 <div class="row mt"><button class="btn pri" id="sv">Save</button><button class="btn" id="cn">Cancel</button>${custom?'<button class="btn bad" id="dl">Delete</button>':''}</div></div>`;
 document.body.append(dlg);$('#cn',dlg).onclick=()=>dlg.remove();
 $('#sv',dlg).onclick=()=>{const n={...c,u:Date.now()};$$('[data-k]',dlg).forEach(t=>n[t.dataset.k]=t.value);const tgs=[...new Set($('#etg',dlg).value.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean))];tgs.length?n.tags=tgs:delete n.tags;const st=$('#estp',dlg).value.split('\n').map(x=>x.trim()).filter(Boolean);st.length?n.steps=st:delete n.steps;const nv=$('#enum',dlg).value.trim();if(nv!==''&&!isNaN(+nv)){n.num=+nv;n.tol=$('#etol',dlg).value.trim();n.unit=$('#eun',dlg).value.trim()}else{delete n.num;delete n.tol;delete n.unit}if(n.steps&&n.tag!=='sequence'&&c.tag==='definition')n.tag='sequence';
  DB.custom=DB.custom.filter(x=>x.id!==id);DB.custom.push(n);
  bankChanged();dlg.remove();toast('Saved');paintCard()};
 const dl=$('#dl',dlg);if(dl)dl.onclick=()=>{DB.custom=DB.custom.filter(x=>x.id!==id);(DB.deleted=DB.deleted||{})[id]=Date.now();bankChanged();dlg.remove();nextCard()}}
