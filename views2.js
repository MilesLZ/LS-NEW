'use strict';
/* ===== Home ===== */
VIEWS.home=el=>{const D=DECK(),un=D.filter(c=>!cs(c.id).r).length,weak=D.filter(c=>{const r=cs(c.id).r;return r&&r<=2}).length,due=D.filter(c=>cs(c.id).r&&cs(c.id).due<Date.now()).length;
 const t=today(),lv=levelOf(DB.xp),a=levelStart(lv),b=levelStart(lv+1),S=SET();
 const days=S.exam?Math.ceil((new Date(S.exam)-Date.now())/DAY):null;
 const rated=D.filter(c=>cs(c.id).r).length;
 el.innerHTML=`<h1>${new Date().getHours()<12?'Good morning':new Date().getHours()<18?'Good afternoon':'Good evening'} 👋</h1><p class="mu">${gaps().length} open gaps · ${rated}/${D.length} cards rated</p>
 <div class="grid g3 mt">
  <div class="card stat"><span class="mu sm">Streak</span><b>🔥 ${streak()}</b><span class="mu sm">days · goal ${S.goal} XP</span></div>
  <div class="card stat"><span class="mu sm">Today</span><b>${t.xp} XP</b>${bar(Math.min(1,t.xp/S.goal))}</div>
  <div class="card stat"><span class="mu sm">Level ${lv}</span><b>${DB.xp} XP</b>${bar((DB.xp-a)/(b-a))}</div>
  <div class="card stat"><span class="mu sm">Exam</span><b>${days===null?'—':days>0?days+'d':'today'}</b><input type="date" id="exd" value="${S.exam||''}" style="padding:6px"></div></div>
 <h2 class="mt2">Today’s plan</h2><div class="grid g3 mt">
  <div class="card tile" onclick="openCards({rate:{0:1}})"><span class="ic">🆕</span><b>${un} unrated</b><span class="mu sm">Cover new ground first</span></div>
  <div class="card tile" onclick="drill(DECK().filter(c=>cs(c.id).r&&cs(c.id).r<=2).map(c=>c.id),'Shaky')"><span class="ic">🧩</span><b>${weak} shaky</b><span class="mu sm">Rated 1–2</span></div>
  <div class="card tile" onclick="drill(DECK().filter(c=>cs(c.id).r&&cs(c.id).due<Date.now()).map(c=>c.id),'Due')"><span class="ic">⏰</span><b>${due} due</b><span class="mu sm">Ready to review</span></div>
  <div class="card tile" onclick="nav('rotations')"><span class="ic">⟳</span><b>Rotation</b><span class="mu sm">Interleave courses</span></div></div>
 ${topicList('all').length?`<h2 class="mt2">Topics</h2><div class="chips mt">${topicList('all').slice(0,24).map(([t,n])=>{const cc=D.filter(c=>topicsOf(c).includes(t)),m=Math.round(cc.reduce((s,c)=>s+(cs(c.id).r||0),0)/(cc.length*5)*100);return `<button class="chip" data-tp="${esc(t)}">#${esc(t)} · ${n} · ${m}%</button>`}).join('')}</div>`:''}
 <h2 class="mt2">Courses</h2>${courses().map(co=>{const cc0=D.filter(c=>c.course===co),m0=cc0.reduce((s,c)=>s+(cs(c.id).r||0),0)/(cc0.length*5);return `<details class="g"><summary><span>${esc(co)} <span class="mu sm">· ${cc0.length} cards · ${Math.round(m0*100)}%</span></span></summary><div class="bd"><div class="row" style="margin-bottom:10px"><button class="btn sm pri" data-s="${esc(co)}|">Study all</button></div><div class="grid g2">${chapters(co).map(ch=>{const cc=cc0.filter(c=>c.ch===ch),m=cc.reduce((s,c)=>s+(cs(c.id).r||0),0)/(cc.length*5),k=co+'|'+ch;
  return `<div class="card"><div class="row sb"><b>${esc(ch)}</b>${DB.cp[k]?'<span class="pill">✅</span>':''}</div><div class="mu sm">${cc.length} cards</div><div class="mt">${bar(m)}</div><div class="row mt"><button class="btn sm pri" data-s="${esc(k)}">Study</button><button class="btn sm" data-cp="${esc(k)}">Checkpoint</button></div></div>`}).join('')}</div></div></details>`}).join('')}`;
 $('#exd').onchange=e=>setSet(s=>s.exam=e.target.value);
 el.onclick=e=>{const b=e.target.closest('[data-s]');if(b){const[co,ch]=b.dataset.s.split('|');openCards(ch?{course:{[co]:1},ch:{[co+'|'+ch]:1}}:{course:{[co]:1}});return}
  const tp=e.target.closest('[data-tp]');if(tp){openCards({topic:{[tp.dataset.tp]:1}});return}
  const c=e.target.closest('[data-cp]');if(c)startRun('checkpoint',c.dataset.cp)}};

/* ===== Practice + runner ===== */
const MODES=[['cards','🗂️','Flashcards','Retrieval practice'],['quiz','📝','Quiz','Recognition with plausible distractors'],['recall','⌨️','Recall','Free recall — the strongest retrieval'],['lightning','⚡','Lightning Round','Fast discrimination under pressure'],['matchup','🧲','Match-Up','Contrastive learning between neighbours'],['checkpoint','🚩','Checkpoints','Mastery gating'],['past','📄','Past Papers','Transfer-appropriate practice'],['mock','🎓','Mock Exam','Test-like conditions reduce exam anxiety'],['cram','🔥','Cram','The cards most likely to slip'],['replay','♻️','Mistake replay','Re-ask what you recently missed'],['rot','⟳','Rotation','Interleave several courses']];
function modeCounts(P){const tc={};P.forEach(c=>{if(c.term&&c.tag!=='quiz'&&c.tag!=='exam'){const k=c.course+'|'+c.ch;tc[k]=(tc[k]||0)+1}});
 return{cards:P.length,quiz:P.filter(c=>c.opts||(c.term&&tc[c.course+'|'+c.ch]>=3)).length,recall:P.filter(c=>c.term&&c.tag!=='quiz'&&c.tag!=='exam').length,lightning:P.filter(c=>c.tag!=='exam').length,matchup:P.filter(c=>c.term&&c.tag!=='quiz'&&c.tag!=='exam'&&getA(c).length<150&&!isCloze(c)&&!isOrder(c)).length,past:P.filter(c=>c.tag==='quiz').length,mock:P.length,cram:P.filter(c=>cs(c.id).r).length,replay:gaps().length,checkpoint:chapters().length}}
const MODE_UNIT={checkpoint:'chapter',replay:'gap'};
VIEWS.practice=el=>{const P=pool('all'),n=modeCounts(P),sc=scopeOf();
 el.innerHTML=`<h1>Practice</h1><p class="mu" style="margin:4px 0 0">${sc==='all'?'All courses':esc(sc)} · change course at the top</p>
 <label class="row sm mu mt" style="gap:8px"><input type="checkbox" id="psc" ${PSCOPE?'checked':''}> Only cards matching my Cards filters (${F.ids?F.ids.length:countMatch(F)})</label>
 <div class="grid pg mt">${MODES.map(m=>`<div class="card ptile" data-m="${m[0]}"><span class="pic">${m[1]}</span><h3>${m[2]}</h3><span class="d">${m[3]}</span>${n[m[0]]!==undefined?`<span class="n">${n[m[0]]} ${(MODE_UNIT[m[0]]||'card')+(n[m[0]]===1?'':'s')}</span>`:''}</div>`).join('')}</div>`;
 $('#psc').onchange=e=>{PSCOPE=e.target.checked;VIEWS.practice(el)};
 el.onclick=e=>{const t=e.target.closest('[data-m]');if(!t)return;const m=t.dataset.m;if(m==='rot'){setSet(s=>s.cardMode='rotation');nav('cards')}else if(m==='cards'){setSet(s=>s.cardMode='study');nav('cards')}else if(m==='checkpoint')cpSheet();else startRun(m,'all')}};
function cpSheet(){const ov=document.createElement('div');ov.className='sheet-ov';
 ov.innerHTML=`<div class="sheet"><div class="row sb"><h2>Checkpoints</h2><button class="btn sm pri" id="cx">Close</button></div><p class="mu sm">12 questions on one chapter; 80% clears it.</p><div class="sl">${courses().flatMap(co=>chapters(co).map((ch,i)=>(i===0?`<div class="sg">${esc(co)}</div>`:'')+`<div class="sr"><span class="sn">${esc(ch)} ${DB.cp[co+'|'+ch]?'✅':''}</span><button class="btn sm pri" data-k="${esc(co+'|'+ch)}">Take</button></div>`)).join('')}</div></div>`;
 document.body.append(ov);$('#cx',ov).onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove()};$$('[data-k]',ov).forEach(b=>b.onclick=()=>{ov.remove();startRun('checkpoint',b.dataset.k)})}
let RUN=null;
let PSCOPE=false;const pool=co=>(PSCOPE?buildQueue({...F,limit:0,order:'source'}):DECK()).filter(c=>co==='all'||!co||c.course===co);
function mkItem(c,type){return{c,type,tf:type==='tf'?makeTF(c):null,mc:type==='mc'?mcOpts(c):null}}
function startRun(mode,arg){const co=mode==='checkpoint'?arg.split('|')[0]:arg,P=pool(co);let items=[],secs=0,title=MODES.find(m=>m[0]===mode)?.[2]||'Checkpoint';
 const mcs=l=>l.filter(c=>mcOpts(c)).map(c=>mkItem(c,'mc'));
 const weak=l=>[...l].sort((a,b)=>(cs(a.id).r||0)-(cs(b.id).r||0));
 if(mode==='quiz')items=mcs(weak(P)).slice(0,SET().session);
 else if(mode==='recall')items=weak(P.filter(c=>c.term&&c.tag!=='quiz')).slice(0,SET().session).map(c=>mkItem(c,'recall'));
 else if(mode==='lightning'){items=shuffle(P.filter(c=>c.tag!=='exam')).slice(0,60).map(c=>mkItem(c,'tf'));secs=60}
 else if(mode==='matchup'){const g=shuffle(P.filter(c=>c.term&&matchGroup(c,true)));for(let i=0;i<g.length;i+=4)if(g.slice(i,i+4).length>=3)items.push({type:'matchround',cs:g.slice(i,i+4)});secs=45*Math.max(1,items.length)}
 else if(mode==='cram'){const ids=[...P].sort((a,b)=>(cs(a.id).due||0)-(cs(b.id).due||0)).filter(c=>cs(c.id).r).slice(0,SET().session*2).map(c=>c.id);if(!ids.length)return toast('Rate some cards first');return drill(ids,'Cram')}
 else if(mode==='replay'){const ids=gaps().filter(l=>P.some(c=>c.id===l.id)).slice(0,40).map(l=>l.id);if(!ids.length)return toast('No open gaps — nice!');items=mcs(ids.map(byId).filter(Boolean))}
 else if(mode==='mock'||mode==='past'){const L=mode==='past'?P.filter(c=>c.tag==='quiz'):P;items=shuffle(L).slice(0,25).map(c=>mkItem(c,c.tag==='quiz'?'mc':c.term&&c.tag!=='exam'?(Math.random()<.5?'mc':'recall'):'tf')).filter(i=>i.type!=='mc'||i.mc);secs=items.length*75}
 else if(mode==='checkpoint'){const[co2,ch]=arg.split('|');items=shuffle(DECK().filter(c=>c.course===co2&&c.ch===ch)).map(c=>mcOpts(c)?mkItem(c,'mc'):null).filter(Boolean).slice(0,12);title='Checkpoint · '+ch}
 if(!items.length)return toast('Not enough cards for that mode');
 RUN={mode,arg,title,items,i:0,ok:0,res:[],secs,t0:Date.now(),blind:mode==='mock'||mode==='past'||mode==='checkpoint'};
 play('start');nav('run')}
VIEWS.run=el=>{if(!RUN)return nav('practice');const R_=RUN;
 const tick=()=>{if(!$('#rt'))return clearInterval(R_.iv);const left=R_.secs-Math.floor((Date.now()-R_.t0)/1000);$('#rt').textContent=Math.floor(Math.max(0,left)/60)+':'+String(Math.max(0,left)%60).padStart(2,'0');if(left<=0){clearInterval(R_.iv);endRun()}};
 clearInterval(R_.iv);if(R_.secs)R_.iv=setInterval(tick,500);
 paintRun(el)};
function paintRun(el){el=el||$('#view');const r=RUN;if(!r)return;if(r.i>=r.items.length)return endRun();const it=r.items[r.i];
 let h=`<div class="row sb"><h2>${esc(r.title)}</h2>${r.secs?'<span class="timer" id="rt"></span>':''}<button class="btn sm" id="qt">Quit</button></div><div class="mt">${bar(r.i/r.items.length)}</div><div class="deck mt"><div class="fc"><div id="rb"></div></div></div>`;
 el.innerHTML=h;$('#qt').onclick=()=>{clearInterval(r.iv);RUN=null;nav('practice')};const B=$('#rb');
 const test=r.blind||r.mode==='lightning'||r.mode==='matchup';
 const done=(ok,c,o={})=>{r.res.push({c,ok});if(ok)r.ok++;
  if(test){logOnly(c,{res:ok?'right':'wrong',ans:o.ans,mix:o.mix,type:it.type});if(r.blind||r.mode==='lightning'){r.i++;paintRun()}else o.fb&&o.fb()}
  else o.fb&&o.fb()};
 const rateRow=(c,ok,o,B)=>{B.insertAdjacentHTML('beforeend',rateBox(c));$$('.rb',B).forEach(b=>b.onclick=()=>{const rt=+b.dataset.r;answer(c,{rating:rt,type:it.type,ans:o.ans,mix:o.mix,res:(!ok&&rt===1)?'wrong':undefined});next()})};
 const next=()=>{r.i++;paintRun()};
 if(it.type==='mc'){const c=it.c,o=it.mc;B.innerHTML=`<div class="meta"><span class="tag">${r.i+1}/${r.items.length}</span></div><div class="q">${(o.prompt?rich(o.prompt):RQ(c))}</div><div class="opts">${o.opts.map((x,i)=>`<button class="opt" data-i="${i}"><b>${'ABCD'[i]}</b><span>${rich(x)}</span></button>`).join('')}</div>`;
  $$('.opt',B).forEach(b=>b.onclick=()=>{const i=+b.dataset.i,ok=i===o.ans;const w=!ok&&!c.opts?DECK().find(x=>x.term===o.opts[i]&&x.course===c.course)?.id:'';
   done(ok,c,{ans:o.opts[i],mix:w,fb:()=>{$$('.opt',B).forEach((x,j)=>(j===o.ans||j===i)&&x.classList.add(j===o.ans?'ok':'no'));$('.opts',B).classList.add('done');B.insertAdjacentHTML('beforeend',`<div class="ans">${rich(getA(c))}</div>${plainBox(c)}`);if(test)B.insertAdjacentHTML('beforeend','<button class="btn pri mt" id="nx" style="width:100%">Next →</button>'),$('#nx').onclick=next;else rateRow(c,ok,{ans:o.opts[i],mix:w},B)}})})}
 else if(it.type==='tf'){const c=it.c;B.innerHTML=`<div class="meta"><span class="tag">${r.i+1}/${r.items.length}</span></div><div class="q">${rich(it.tf.stmt,{cloze:'blank'})}</div><div class="row mt"><button class="btn pri" data-v="1" style="flex:1">True</button><button class="btn" data-v="0" style="flex:1">False</button></div>`;
  $$('[data-v]',B).forEach(b=>b.onclick=()=>{const ok=(b.dataset.v==='1')===it.tf.truth;done(ok,c,{ans:b.dataset.v==='1'?'True':'False',fb:()=>{B.insertAdjacentHTML('beforeend',`<div class="ans"><b>${it.tf.truth?'True':'False'}.</b> ${rich(getA(c))}</div><button class="btn pri mt" id="nx" style="width:100%">Next →</button>`);$('#nx').onclick=next}})})}
 else if(it.type==='recall'){const c=it.c;B.innerHTML=`<div class="meta"><span class="tag">${r.i+1}/${r.items.length}</span></div><p class="mu sm">Type the term for:</p><div class="q">${rich(getA(c))}</div><input id="ri" class="mt" placeholder="Term…" autocomplete="off"><button class="btn pri mt" id="rs" style="width:100%">Check</button>`;
  const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const go_=()=>{const v=norm($('#ri').value),t=norm(c.term),ok=v&&(v===t||t.includes(v)&&v.length>=4||lev(v,t)<=Math.max(1,t.length/6));
   done(!!ok,c,{ans:$('#ri').value,fb:()=>{B.insertAdjacentHTML('beforeend',`<div class="ans"><b>${ok?'✓':'✗'} ${esc(c.term)}</b></div>${plainBox(c)}`);rateRow(c,!!ok,{ans:$('#ri').value},B)}})};
  $('#rs').onclick=go_;$('#ri').onkeydown=e=>e.key==='Enter'&&go_();$('#ri').focus()}
 else if(it.type==='matchround'){const L=it.cs,rr=shuffle(L.map(x=>x.id));let pick=null,dn=0,err=0;
  const p=()=>{B.innerHTML=`<div class="meta"><span class="tag">Round ${r.i+1}/${r.items.length}</span></div><div class="match"><div class="grid">${L.map(x=>`<button data-l="${x.id}" class="${it.d?.[x.id]?'done':''} ${pick===x.id?'sel':''}">${rich(getA(x))}</button>`).join('')}</div><div class="grid">${rr.map(id=>`<button data-r="${id}" class="${it.d?.[id]?'done':''}">${rich(byId(id).term)}</button>`).join('')}</div></div>`;
   B.onclick=e=>{const b=e.target.closest('button');if(!b)return;it.d=it.d||{};play('pick');if(b.dataset.l){pick=b.dataset.l;return p()}if(!pick)return;
    if(b.dataset.r===pick){it.d[pick]=1;dn++;r.res.push({c:byId(pick),ok:true});r.ok++;logOnly(byId(pick),{res:'right',type:'match'})}else{err++;r.res.push({c:byId(pick),ok:false});logOnly(byId(pick),{res:'wrong',type:'match',mix:b.dataset.r,ans:byId(b.dataset.r).term})}pick=null;
    if(dn===L.length){r.i++;return paintRun()}p()}};p()}}
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function endRun(){const r=RUN;if(!r)return;clearInterval(r.iv);const tot=r.res.length||1,pc=Math.round(r.ok/tot*100);let cp='';
 if(r.mode==='checkpoint'){if(pc>=80){DB.cp[r.arg]=true;save();cp='<p><b>Checkpoint cleared ✅</b></p>'}else cp='<p class="mu">80% needed to clear. Try again!</p>'}
 play('end');if(pc>=70)confetti();RUN=null;const byCh={};r.res.forEach(x=>{(byCh[x.c.ch]=byCh[x.c.ch]||[0,0])[1]++;x.ok&&byCh[x.c.ch][0]++});
 $('#view').innerHTML=`<div class="glass" style="text-align:center"><h1>${pc}%</h1><p class="mu">${r.ok}/${tot} · ${r.title}</p>${cp}<div style="text-align:left" class="mt">${Object.entries(byCh).map(([k,[a,b]])=>`<div class="row sb sm"><span>${esc(k)}</span><span>${a}/${b}</span></div>${bar(a/b)}`).join('')}</div><div class="row mt" style="justify-content:center"><button class="btn pri" id="mi">Review misses</button><button class="btn" onclick="nav('practice')">Back</button></div></div>`;
 $('#mi').onclick=()=>{const ids=r.res.filter(x=>!x.ok).map(x=>x.c.id);ids.length?drill(ids,'Misses'):toast('No misses!')}}

/* ===== Insights ===== */
VIEWS.insights=el=>{const tab=ARG||'gaps';el.innerHTML=`<h1>Insights</h1><div class="tabs mt"><a class="chip ${tab==='gaps'?'on':''}" href="#/insights/gaps">Gaps & mistakes</a><a class="chip ${tab==='progress'?'on':''}" href="#/insights/progress">Progress</a></div><div id="it"></div>`;
 (tab==='gaps'?insGaps:insProg)($('#it'))};
const KIND={blank:['Didn’t know','k-blank'],wrong:['Wrong answer','k-wrong'],partial:['Partly right','k-partial']};
function insGaps(el){const G=gaps(),fk=ARG2.kind,fc=ARG2.ch;const L=G.filter(l=>(!fk||l.res===fk)&&(!fc||byId(l.id).ch===fc));
 const cnt=k=>G.filter(l=>l.res===k).length,agg=f=>{const m={};G.forEach(l=>{const k=f(byId(l.id),l);m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
 const fixed=new Set(DB.log.filter(l=>l.res==='right').map(l=>l.id)),fx=[...new Set(DB.log.filter(l=>l.res!=='right').map(l=>l.id))].filter(id=>!G.find(g=>g.id===id)&&fixed.has(id)).length;
 const mixes=Object.entries(DB.mix).filter(([k])=>k.split('|').every(byId)).sort((a,b)=>b[1]-a[1]).slice(0,8);
 const wk=agg(c=>c.course+'|'+c.ch)[0];
 const SUB={blank:'not learned yet',wrong:'misconceptions to correct',partial:'nearly there'};
 el.innerHTML=`<div class="card start"><h3 style="margin:0 0 10px">🎯 Start here</h3>${G.length?`<button class="btn pri" id="dg" style="width:100%">Drill all ${G.length} open gaps</button>${wk?`<button class="btn mt" id="wkb" style="width:100%;white-space:normal">Weakest chapter: ${esc(wk[0].split('|')[1])} (${wk[1]})</button>`:''}`:'<p class="mu" style="margin:0">No open gaps. Study some cards and misses will show up here.</p>'}</div>
 <div class="grid pg mt"><div class="card stat"><span class="mu sm">Open gaps</span><b>${G.length}</b><span class="mu sm">last answer was a miss</span></div>
 ${['blank','wrong','partial'].map(k=>`<div class="card stat"><span class="mu sm">${KIND[k][0]}</span><b>${cnt(k)}</b><span class="mu sm">${SUB[k]}</span><button class="btn sm ${fk===k?'pri':''}" data-k="${k}">${fk===k?'Showing · clear':'Filter log'}</button></div>`).join('')}<div class="card stat"><span class="mu sm">Fixed</span><b>${fx}</b><span class="mu sm">missed before, right since</span></div></div>
 <h2 class="mt2">Where the gaps are</h2><div class="grid g3 mt">${[['Chapters',agg(c=>c.ch)],['Tags',agg(c=>c.tag)],['Question types',agg((c,l)=>TYPES[l.type]||l.type)]].map(([t,a])=>`<div class="card"><b>${t}</b>${a.length?a.map(([k,n])=>`<div class="mt sm row sb"><span>${esc(k)}</span><span>${n}</span></div>${bar(n/G.length)}`).join(''):'<p class="mu sm">Nothing yet</p>'}</div>`).join('')}</div>
 <h2 class="mt2">Things you mix up</h2><div class="grid g2 mt">${mixes.length?mixes.map(([k,n])=>{const[a,b]=k.split('|').map(byId);return `<div class="card"><div class="cmp"><div><h4>${esc(strip(a.term||a.q))}</h4>${rich(getA(a))}</div><div><h4>${esc(strip(b.term||b.q))}</h4>${rich(getA(b))}</div></div><div class="row sb mt"><span class="mu sm">swapped ${n}×</span><button class="btn sm pri" data-mx="${k}">Drill together</button></div></div>`}).join(''):'<p class="mu">No mix-ups logged yet. Multiple choice and Match record them.</p>'}</div>
 <h2 class="mt2">Mistake log</h2><div class="row mt"><select id="lc" style="width:auto"><option value="">All chapters</option>${chapters().map(c=>`<option ${c===fc?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
 <div class="card mt" style="overflow:auto"><table><tr><th>When</th><th>Card</th><th>Kind</th><th>You answered</th><th>Real answer</th></tr>${[...DB.log].reverse().filter(l=>l.res!=='right'&&byId(l.id)&&(!fk||l.res===fk)&&(!fc||byId(l.id).ch===fc)).slice(0,60).map(l=>{const c=byId(l.id);return `<tr><td class="mu">${new Date(l.t).toLocaleDateString()}</td><td>${esc(strip(c.term||c.q))}</td><td><span class="kind ${KIND[l.res][1]}">${KIND[l.res][0]}</span></td><td>${esc(strip(l.ans)||'—')}</td><td>${esc(strip(getA(c)).slice(0,90))}</td></tr>`}).join('')||'<tr><td colspan=5 class="mu">No misses logged — or none match this filter.</td></tr>'}</table></div>`;
 $('#dg')&&($('#dg').onclick=()=>L.length?drill(L.map(l=>l.id),'Gaps'):toast('No gaps!'));
 const wkb=$('#wkb');if(wkb)wkb.onclick=()=>{const[co,ch]=wk[0].split('|');drill(G.filter(l=>{const c=byId(l.id);return c.course===co&&c.ch===ch}).map(l=>l.id),'Weakest chapter')};
 $$('[data-k]',el).forEach(b=>b.onclick=()=>{ARG2.kind=ARG2.kind===b.dataset.k?'':b.dataset.k;insGaps(el)});
 $$('[data-mx]',el).forEach(b=>b.onclick=()=>drill(b.dataset.mx.split('|'),'Mix-up'));
 $('#lc').onchange=e=>{ARG2.ch=e.target.value;insGaps(el)}}
const ARG2={kind:'',ch:'',range:30};
function insProg(el){const rg=ARG2.range,since=Date.now()-rg*DAY,L=DB.log.filter(l=>l.t>=since);const acc=L.length?L.filter(l=>l.res==='right').length/L.length:0;
 const ret=(()=>{const last={};let a=0,b=0;DB.log.forEach(l=>{if(last[l.id]&&l.t>=since){b++;if(l.res==='right')a++}last[l.id]=1});return b?a/b:0})();
 const hrs=Array(24).fill(0).map(()=>[0,0]);L.forEach(l=>{const h=new Date(l.t).getHours();hrs[h][1]++;l.res==='right'&&hrs[h][0]++});const best=hrs.map((x,h)=>[h,x[1]>=3?x[0]/x[1]:0]).sort((a,b)=>b[1]-a[1])[0];
 const due=Array(14).fill(0);DECK().forEach(c=>{const s=cs(c.id);if(s.r){const d=Math.max(0,Math.floor((s.due-Date.now())/DAY));if(d<14)due[d]++}});
 const trouble=Object.entries(DB.log.reduce((m,l)=>{if(l.res!=='right')m[l.id]=(m[l.id]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const ach=[['First answer',DB.log.length>=1],['100 answers',DB.log.length>=100],['3-day streak',streak()>=3],['7-day streak',streak()>=7],['Level 5',levelOf(DB.xp)>=5],['Checkpoint cleared',Object.keys(DB.cp).length>0],['All gaps fixed',DB.log.length>10&&!gaps().length]];
 el.innerHTML=`<div class="tabs">${[7,30,90].map(r=>`<button class="chip ${rg===r?'on':''}" data-rg="${r}" style="${rg===r?'background:var(--a);color:#fff':''}">${r} days</button>`).join('')}</div>
 <div class="grid g3"><div class="card stat"><span class="mu sm">Accuracy</span><b>${Math.round(acc*100)}%</b><span class="mu sm">${L.length} answers</span></div><div class="card stat"><span class="mu sm">True retention</span><b>${Math.round(ret*100)}%</b><span class="mu sm">still known on return · target ${SET().retention}%</span></div><div class="card stat"><span class="mu sm">Sharpest hour</span><b>${best&&best[1]?best[0]+':00':'—'}</b></div></div>
 <h2 class="mt2">Mastery by chapter</h2><div class="grid g2 mt">${courses().flatMap(co=>chapters(co).map(ch=>{const cc=DECK().filter(c=>c.course===co&&c.ch===ch),m=cc.reduce((s,c)=>s+(cs(c.id).r||0),0)/(cc.length*5);return `<div class="card"><div class="row sb"><b>${esc(ch)}</b><span>${Math.round(m*100)}%</span></div><span class="mu sm">${esc(co)}</span><div class="mt">${bar(m)}</div></div>`})).join('')}</div>
 <h2 class="mt2">Reviews due · next 14 days</h2><div class="card mt"><div class="hm">${due.map(n=>`<i style="height:${Math.max(4,n/Math.max(1,...due)*100)}%" title="${n}"></i>`).join('')}</div><div class="row sb sm mu mt"><span>today</span><span>+14d</span></div></div>
 <h2 class="mt2">Trouble cards</h2><div class="card mt">${trouble.map(([id,n])=>`<div class="row sb sw2"><span>${esc(strip(byId(id)?.term||byId(id)?.q||id))}</span><span class="mu">${n} misses</span></div>`).join('')||'<p class="mu">None yet.</p>'}</div>
 <h2 class="mt2">Achievements</h2><div class="chips mt">${ach.map(([n,ok])=>`<span class="pill" style="${ok?'':'opacity:.4'}">${ok?'🏆':'🔒'} ${n}</span>`).join('')}</div>`;
 $$('[data-rg]',el).forEach(b=>b.onclick=()=>{ARG2.range=+b.dataset.rg;insProg(el)})}

/* ===== More ===== */
VIEWS.more=el=>{el.innerHTML=`<h1>More</h1><div class="grid g2 mt">${MORE.map(m=>`<a class="card tile" href="#/${m[0]}" style="text-decoration:none;color:inherit"><span class="ic" style="width:28px">${ico(m[2])}</span><b>${m[1]}</b></a>`).join('')}</div>`};
