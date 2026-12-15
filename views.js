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
 const v=VIEWS[ROUTE]||VIEWS.home;const m=$('#main');m.innerHTML=topbar()+'<div id="view"></div>';v($('#view'));paintSync();scrollTo(0,0)}
addEventListener('hashchange',go);
const nav=r=>{location.hash='#/'+r};
function drill(ids,label){F.ids=ids;F.rate={};F.course='all';F.ch={};F.tag={};F.order='source';R.active=false;FS.label=label||'Drill';nav('cards');if(location.hash==='#/cards')go()}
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
 <div class="fg"><label class="l">Rating</label>${chipGroup('rate',['0','1','2','3','4','5'],F.rate,v=>v==='0'?'Unrated':v)}</div>
 <div class="row"><label class="row sm"><input type="checkbox" id="fst" ${F.star?'checked':''}> Starred only</label><select id="ford" style="width:auto"><option value="source" ${F.order==='source'?'selected':''}>Source order</option><option value="shuffle" ${F.order==='shuffle'?'selected':''}>Shuffle</option><option value="due" ${F.order==='due'?'selected':''}>Most overdue</option></select>
 <button class="btn pri" id="fap">Apply</button><button class="btn" id="frot">⟳ Rotation</button></div></div></details></div>
 <div id="deck" class="deck"></div>`;
 $('#fd').onclick=null;
 el.onclick=e=>{const b=e.target.closest('.chip[data-g]');if(!b)return;const m=F[b.dataset.g],v=b.dataset.v;m[v]=m[v]===1?-1:m[v]===-1?0:1;if(!m[v])delete m[v];play('pick');
  b.className='chip '+(m[v]===1?'inc':m[v]===-1?'exc':'')};
 $('#fco').onchange=e=>{F.course=e.target.value;F.ch={};VIEWS.cards(el)};
 $('#frot').onclick=()=>nav('rotations');
 $('#fap').onclick=()=>{F.star=$('#fst').checked?1:0;F.order=$('#ford').value;F.ids=null;R.active=false;startQueue();$('#fd').open=false};
 if(R.active||R.summary){paintCard();return}
 if(!FS.queue.length&&!FS.card)startQueue();else paintCard()}
function startQueue(){FS.queue=buildQueue();FS.n=0;FS.xp=0;if(!FS.label||!F.ids)FS.label='';const lim=SET().session;FS.cap=FS.queue.length;nextCard();play('start')}
function nextCard(){FS.shown=false;FS.mg=null;FS.card=R.active?rotCard():FS.queue.shift()||null;if(FS.card)FS.type=typeFor(FS.card);paintCard()}
function paintCard(){const d=$('#deck');if(!d)return;const q=$('#qn');if(q)q.textContent=(R.active?'Rotation':FS.queue.length+(FS.card?1:0)+' cards queued');
 let h='';
 if(R.active){const left=Math.max(0,turnXP(R.cur)-R.xpTurn);h+=`<div class="glass rotbar"><div class="row sb"><b>⟳ ${esc(R.cur)}</b><span class="sm mu">${left} XP left in turn</span></div>${bar(R.xpTurn/turnXP(R.cur))}<div class="row mt"><button class="btn sm" id="rsw">Switch now</button><button class="btn sm" id="rmo">One more turn</button><button class="btn sm" id="rpa">${R.paused?'Resume':'Pause'}</button><button class="btn sm bad" id="rst">Stop</button></div></div>`}
 if(R.summary){h+=`<div class="glass"><h2>Rotation complete 🎉</h2><p class="mu">${R.xpTot} XP across ${R.turns} turns</p>${Object.entries(R.per).map(([c,p])=>`<div class="row sb sw2"><span>${esc(c)}</span><span class="mu">${p.xp} XP · ${p.n} cards</span></div>`).join('')}<button class="btn pri mt" onclick="R.summary=false;paintCard()">Done</button></div>`;d.innerHTML=h;return}
 const c=FS.card;
 if(!c){d.innerHTML=h+`<div class="glass" style="text-align:center;padding:40px"><div style="font-size:3rem">✨</div><h2>${FS.n?'Queue cleared':'Nothing in this queue'}</h2><p class="mu">${FS.n?`${FS.n} cards · ${FS.xp} XP this session`:'Open Filters and change what you’re including.'}</p><div class="row" style="justify-content:center"><button class="btn pri" onclick="nav('insights')">See Gaps</button><button class="btn" onclick="resetFilter();VIEWS.cards($('#view'))">Reset filters</button></div></div>`;wire();return}
 const s=cs(c.id);
 h+=`<div class="fc" id="fcard"><div class="meta"><span class="tag">${TYPES[FS.type]}</span><span class="tag t2">${esc(c.tag)}</span><span class="tag" style="background:var(--glass2)">${esc(c.course)} · ${esc(c.ch)}</span>${FS.label?`<span class="tag">${esc(FS.label)}</span>`:''}<span style="margin-left:auto;cursor:pointer;font-size:1.3rem" id="star">${s.star?'⭐':'☆'}</span></div><div id="body"></div></div>
 <div class="row mt" style="justify-content:center"><button class="btn sm" id="skip">Skip →</button><button class="btn sm" id="focus">Focus</button><button class="btn sm" id="edit">Edit</button></div>`;
 d.innerHTML=h;$('#body').innerHTML=bodyFor(c);wire();bodyWire(c)}
function wire(){const g=id=>$('#'+id);
 g('star')&&(g('star').onclick=()=>{const s=cs(FS.card.id);s.star=s.star?0:1;s.t=Date.now();save();g('star').textContent=s.star?'⭐':'☆';play('pick')});
 g('skip')&&(g('skip').onclick=()=>{play('flip');nextCard()});
 g('focus')&&(g('focus').onclick=()=>{document.body.classList.toggle('focus');$('#side').style.display=document.body.classList.contains('focus')?'none':'';$('.top').style.display=$('#side').style.display});
 g('edit')&&(g('edit').onclick=()=>editCard(FS.card.id));
 g('rsw')&&(g('rsw').onclick=()=>{rotNext();nextCard()});g('rmo')&&(g('rmo').onclick=()=>{R.extend=true;R.xpTurn=0;toast('One more turn')});
 g('rpa')&&(g('rpa').onclick=()=>{R.paused=!R.paused;paintCard()});g('rst')&&(g('rst').onclick=()=>{rotStop();FS.card=null;paintCard()})}
const plainBox=c=>c.plain?`<div class="plain"><b>In plain English</b>${esc(c.plain)}</div>`:'';
const rateBtns=c=>`<div class="rate">${[1,2,3,4,5].map(r=>`<button class="rb" data-r="${r}"><span>${r}</span><small>${['Blank','Shaky','Okay','Solid','Easy'][r-1]}</small><small>${fmtIvl(ivlFor(c,r))}</small></button>`).join('')}</div>`;
function bodyFor(c){const t=FS.type;
 if(t==='flash')return `<div class="q">${esc(c.q)}</div>`+(FS.shown?`<div class="ans">${esc(c.a)}</div>${plainBox(c)}${rateBtns(c)}`:`<button class="btn pri mt" id="rev" style="width:100%">Reveal answer</button>`);
 if(t==='written')return `<div class="q">${esc(c.q)}</div>`+(FS.shown?`<div class="cmp"><div><h4>You wrote</h4>${esc(FS.wrote||'(nothing)')}</div><div><h4>Answer</h4>${esc(c.a)}</div></div>${plainBox(c)}<p class="mu sm">How close were you?</p>${rateBtns(c)}`:`<textarea id="wr" class="mt" placeholder="Write it out before you look…"></textarea><button class="btn pri mt" id="chk" style="width:100%">Compare with answer</button>`);
 if(t==='mc'){const o=FS.mc||(FS.mc=mcOpts(c));return `<div class="q">${esc(o.prompt||c.q)}</div><div class="opts ${FS.shown?'done':''}">${o.opts.map((x,i)=>`<button class="opt ${FS.shown?(i===o.ans?'ok':i===FS.pick?'no':''):''}" data-i="${i}"><b>${'ABCD'[i]}</b>${esc(x)}</button>`).join('')}</div>`+(FS.shown?`<div class="ans">${esc(c.a)}</div>${plainBox(c)}<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:'')}
 if(t==='tf'){const tf=FS.tfq||(FS.tfq=makeTF(c));return `<p class="mu sm">Is this correct?</p><div class="q">${esc(tf.stmt)}</div><div class="row mt"><button class="btn pri tfb" data-v="1" style="flex:1">True</button><button class="btn tfb" data-v="0" style="flex:1">False</button></div>`+(FS.shown?`<div class="ans"><b>${tf.truth?'True':'False'}.</b> ${esc(c.a)}</div>${plainBox(c)}<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:'')}
 if(t==='match'){const m=FS.mg||(FS.mg={cards:matchGroup(c),pick:null,done:{},err:0});const L=m.cards,Rr=m.rr||(m.rr=shuffle(L.map(x=>x.id)));
  return `<div class="q" style="font-size:1.05rem">Match each definition with its term</div><div class="match"><div class="grid">${L.map(x=>`<button data-l="${x.id}" class="${m.done[x.id]?'done':''} ${m.pick===x.id?'sel':''}">${esc(x.a.slice(0,110))}${x.a.length>110?'…':''}</button>`).join('')}</div><div class="grid">${Rr.map(id=>`<button data-r="${id}" class="${m.done[id]?'done':''}">${esc(byId(id).term)}</button>`).join('')}</div></div>`+(Object.keys(m.done).length===L.length?`<button class="btn pri mt" id="nx" style="width:100%">Next →</button>`:'')}}
function makeTF(c){let truth=Math.random()<.5;
 if(c.opts)return{truth,stmt:c.q+'\n→ '+(truth?c.opts[c.ans]:rnd(c.opts.filter((_,i)=>i!==c.ans)))};
 const other=rnd(DECK().filter(x=>x.id!==c.id&&x.course===c.course&&x.term&&x.tag!=='quiz'&&x.tag!=='exam'));if(!other){truth=true}
 return{truth,stmt:`${c.term||c.q}\n→ ${truth?c.a:other.a}`,other}}
function finish(c,o){FS.n++;const xp=answer(c,o);FS.xp+=xp}
function bodyWire(c){const t=FS.type,B=$('#body'),rd=()=>{B.innerHTML=bodyFor(c);bodyWire(c)};
 const adv=()=>{play('flip');FS.pick=null;FS.mc=null;FS.tfq=null;nextCard()};
 const rate=()=>$$('.rb',B).forEach(b=>b.onclick=()=>{const r=+b.dataset.r;finish(c,{rating:r,type:t,ans:FS.wrote});FS.wrote='';if(SET().auto)setTimeout(adv,350);else{b.parentNode.innerHTML=`<p class="mu">${rnd(MSG[r])} <button class="btn sm pri" id="nx">Next →</button></p>`;$('#nx').onclick=adv}});
 $('#nx')&&($('#nx').onclick=adv);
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
 ${['term','q','a','plain'].map(k=>`<label class="mu sm">${k==='q'?'Question':k==='a'?'Answer':k==='plain'?'In plain English':'Term'}</label><textarea data-k="${k}" style="min-height:70px">${esc(c[k]||'')}</textarea>`).join('')}
 <div class="row mt"><button class="btn pri" id="sv">Save</button><button class="btn" id="cn">Cancel</button>${custom?'<button class="btn bad" id="dl">Delete</button>':''}</div></div>`;
 document.body.append(dlg);$('#cn',dlg).onclick=()=>dlg.remove();
 $('#sv',dlg).onclick=()=>{const n={...c,u:Date.now()};$$('[data-k]',dlg).forEach(t=>n[t.dataset.k]=t.value);
  DB.custom=DB.custom.filter(x=>x.id!==id);DB.custom.push(n);
  save();dlg.remove();toast('Saved');paintCard()};
 const dl=$('#dl',dlg);if(dl)dl.onclick=()=>{DB.custom=DB.custom.filter(x=>x.id!==id);(DB.deleted=DB.deleted||{})[id]=Date.now();save();dlg.remove();nextCard()}}
