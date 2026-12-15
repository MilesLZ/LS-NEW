'use strict';
/* ===== LSG: tiny diagram language → SVG, label-aware =====
 fig 360x240 x=-1..6 y=-1..5 grid axes xlabel="t" ylabel="v"
 point A (1,2) "A"            line (0,0)-(3,3) "slope" dashed color=red
 arrow (0,0)->(2,1) "v"       circle (2,2) r=1 "c" fill=#7c5cff44
 ellipse (2,2) rx=2 ry=1      rect (0,0)-(2,1) "box"
 poly (0,0)(2,0)(1,2) "△"      text (1,1) "free text"
 plot y=x^2 from -2 to 2 "f"  angle (1,1) r=.6 from=0 to=45 "θ"
 Labels: "text" shows; "?text" is HIDDEN in "label the diagram" questions (numbered ①②…) and revealed in answers.
 Options anywhere: dashed dotted thick color=… fill=… at=(x,y) (label position)              */
let FIGID=0;
const okColor=c=>/^[#a-z0-9(),.%\s]+$/i.test(c||'')?c:'';
function mkFn(expr){let e=expr.replace(/\^/g,'**').replace(/\bpi\b/g,'Math.PI').replace(/\be\b(?![\w.])/g,'Math.E')
 .replace(/\b(sin|cos|tan|asin|acos|atan|sqrt|abs|exp|floor|ceil)\b/g,'Math.$1').replace(/\bln\b/g,'Math.log').replace(/\blog\b/g,'Math.log10')
 .replace(/(\d)\s*(?=x|Math)/g,'$1*').replace(/\)\s*(?=[x(\d]|Math)/g,')*').replace(/\bx\s*(?=\()/g,'x*');
 const chk=e.replace(/Math\.(PI|E|sin|cos|tan|asin|acos|atan|sqrt|abs|exp|floor|ceil|log10|log)/g,'');
 if(!/^[0-9x+\-*\/().,\s]*$/.test(chk))return null;try{return new Function('x','return '+e)}catch(_){return null}}
const niceStep=r=>{const p=Math.pow(10,Math.floor(Math.log10(r))),f=r/p;return(f<1.5?1:f<3.5?2:f<7.5?5:10)*p};
function fig(src,o={}){
 const lines=src.split('\n').map(s=>s.replace(/\s+#.*$/,'').trim()).filter(Boolean);
 let W=360,H=240,xr=[-5,5],yr=[-5,5],grid=0,axes=0,xl='',yl='';const id='f'+(++FIGID),P=30;
 const body=lines.filter(l=>{if(!/^fig\b/.test(l))return true;
  const m=l.match(/(\d+)x(\d+)/);if(m){W=Math.min(900,+m[1]);H=Math.min(700,+m[2])}
  let r=l.match(/\bx=(-?[\d.]+)\.\.(-?[\d.]+)/);if(r)xr=[+r[1],+r[2]];r=l.match(/\by=(-?[\d.]+)\.\.(-?[\d.]+)/);if(r)yr=[+r[1],+r[2]];
  grid=/\bgrid\b/.test(l);axes=/\baxes\b/.test(l);xl=(l.match(/xlabel="([^"]*)"/)||[])[1]||'';yl=(l.match(/ylabel="([^"]*)"/)||[])[1]||'';return false});
 const sx=(W-2*P)/(xr[1]-xr[0]),sy=(H-2*P)/(yr[1]-yr[0]);
 const X=x=>P+(x-xr[0])*sx,Y=y=>H-P-(y-yr[0])*sy,N=v=>Math.round(v*100)/100;
 let s=`<svg class="fig" viewBox="0 0 ${W} ${H}" style="max-width:${W}px" role="img" aria-label="Diagram"><defs><marker id="${id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker><clipPath id="${id}c"><rect x="${P}" y="${P}" width="${W-2*P}" height="${H-2*P}"/></clipPath></defs>`;
 if(grid){const gx=niceStep((xr[1]-xr[0])/8),gy=niceStep((yr[1]-yr[0])/8);
  for(let x=Math.ceil(xr[0]/gx)*gx;x<=xr[1]+1e-9;x+=gx)s+=`<line class="gr" x1="${N(X(x))}" y1="${P}" x2="${N(X(x))}" y2="${H-P}"/>`;
  for(let y=Math.ceil(yr[0]/gy)*gy;y<=yr[1]+1e-9;y+=gy)s+=`<line class="gr" x1="${P}" y1="${N(Y(y))}" x2="${W-P}" y2="${N(Y(y))}"/>`}
 if(axes){const ay=Math.min(Math.max(0,yr[0]),yr[1]),ax=Math.min(Math.max(0,xr[0]),xr[1]);
  s+=`<line class="ax" x1="${P}" y1="${N(Y(ay))}" x2="${W-P+8}" y2="${N(Y(ay))}" marker-end="url(#${id}a)"/><line class="ax" x1="${N(X(ax))}" y1="${H-P}" x2="${N(X(ax))}" y2="${P-8}" marker-end="url(#${id}a)"/>`;
  const gx=niceStep((xr[1]-xr[0])/8),gy=niceStep((yr[1]-yr[0])/8);
  for(let x=Math.ceil(xr[0]/gx)*gx;x<=xr[1]+1e-9;x+=gx)if(Math.abs(x-ax)>1e-9)s+=`<text class="tk" x="${N(X(x))}" y="${N(Y(ay))+14}" text-anchor="middle">${N(x)}</text>`;
  for(let y=Math.ceil(yr[0]/gy)*gy;y<=yr[1]+1e-9;y+=gy)if(Math.abs(y-ay)>1e-9)s+=`<text class="tk" x="${N(X(ax))-6}" y="${N(Y(y))+4}" text-anchor="end">${N(y)}</text>`;
  if(xl)s+=`<text class="tk" x="${W-P}" y="${N(Y(ay))-8}" text-anchor="end"><tspan font-style="italic">${esc(xl)}</tspan></text>`;if(yl)s+=`<text class="tk" x="${N(X(ax))+8}" y="${P-2}"><tspan font-style="italic">${esc(yl)}</tspan></text>`}
 let shapes='',labels='';
 const cnt=o.cnt||{n:0};
 const label=(txt,px,py)=>{if(txt==null||txt==='')return;let hid=txt[0]==='?';if(hid)txt=txt.slice(1);
  if(hid){cnt.n++;if(o.hide){labels+=`<g class="hid"><circle cx="${N(px)}" cy="${N(py)}" r="10"/><text x="${N(px)}" y="${N(py)+4}" text-anchor="middle">${cnt.n}</text></g>`;return}}
  labels+=`<text class="lb${hid?' rev':''}" x="${N(px)}" y="${N(py)}" text-anchor="middle">${esc(txt)}</text>`};
 for(const l of body){const cmd=l.split(/\s+/)[0].toLowerCase();let rest=l.slice(cmd.length).trim();
  let lab=(rest.match(/"([^"]*)"/)||[])[1];rest=rest.replace(/"[^"]*"/g,' ');
  const op={};rest=rest.replace(/\b(color|fill|r|rx|ry|from|to|at)=(\([^)]*\)|\S+)/g,(_,k,v)=>{op[k]=v;return ' '});
  const flags=new Set(['dashed','dotted','thick','filled'].filter(f=>new RegExp('\\b'+f+'\\b').test(rest)));
  const cs=[...rest.matchAll(/\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/g)].map(m=>[+m[1],+m[2]]);
  const col=okColor(op.color),fl=okColor(op.fill);
  const st=`${col?`stroke="${col}" `:''}${fl?`fill="${fl}" `:''}${flags.has('dashed')?'stroke-dasharray="6 4" ':flags.has('dotted')?'stroke-dasharray="1.5 4" ':''}${flags.has('thick')?'stroke-width="3.5" ':''}`;
  let lp=null;const at=op.at&&(op.at.match(/(-?[\d.]+)\s*,\s*(-?[\d.]+)/)||[]).slice(1).map(Number);
  if(cmd==='point'&&cs[0]){const[x,y]=cs[0];shapes+=`<circle class="pt" cx="${N(X(x))}" cy="${N(Y(y))}" r="4.5" ${col?`fill="${col}"`:''}/>`;lp=[X(x)+11,Y(y)-9]}
  else if((cmd==='line'||cmd==='seg'||cmd==='arrow')&&cs.length>1){shapes+=`<polyline class="sh" fill="none" ${st}points="${cs.map(c=>N(X(c[0]))+','+N(Y(c[1]))).join(' ')}" ${cmd==='arrow'?`marker-end="url(#${id}a)"`:''}/>`;
   const a=cs[0],b=cs[cs.length-1],mx=(X(a[0])+X(b[0]))/2,my=(Y(a[1])+Y(b[1]))/2,dx=X(b[0])-X(a[0]),dy=Y(b[1])-Y(a[1]),n=Math.hypot(dx,dy)||1;lp=[mx+dy/n*14,my-dx/n*14]}
  else if(cmd==='circle'&&cs[0]){const[x,y]=cs[0],r=+(op.r||1);shapes+=`<ellipse class="sh" ${st||''}cx="${N(X(x))}" cy="${N(Y(y))}" rx="${N(r*sx)}" ry="${N(r*sy)}"/>`;lp=[X(x),Y(y)-r*sy-7]}
  else if(cmd==='ellipse'&&cs[0]){const[x,y]=cs[0];shapes+=`<ellipse class="sh" ${st}cx="${N(X(x))}" cy="${N(Y(y))}" rx="${N(+(op.rx||1)*sx)}" ry="${N(+(op.ry||1)*sy)}"/>`;lp=[X(x),Y(y)-(+(op.ry||1))*sy-7]}
  else if(cmd==='rect'&&cs.length>1){const[a,b]=cs,x=Math.min(X(a[0]),X(b[0])),y=Math.min(Y(a[1]),Y(b[1]));shapes+=`<rect class="sh" ${st}x="${N(x)}" y="${N(y)}" width="${N(Math.abs(X(a[0])-X(b[0])))}" height="${N(Math.abs(Y(a[1])-Y(b[1])))}" rx="3"/>`;lp=[x+Math.abs(X(a[0])-X(b[0]))/2,y-7]}
  else if(cmd==='poly'&&cs.length>2){shapes+=`<polygon class="sh" ${st}points="${cs.map(c=>N(X(c[0]))+','+N(Y(c[1]))).join(' ')}"/>`;lp=[cs.reduce((t,c)=>t+X(c[0]),0)/cs.length,cs.reduce((t,c)=>t+Y(c[1]),0)/cs.length+4]}
  else if(cmd==='text'&&cs[0]){lp=[X(cs[0][0]),Y(cs[0][1])+4]}
  else if(cmd==='angle'&&cs[0]){const[x,y]=cs[0],r=+(op.r||.6),a0=+(op.from||0)*Math.PI/180,a1=+(op.to||45)*Math.PI/180,pt=(a)=>[N(X(x)+Math.cos(a)*r*sx),N(Y(y)-Math.sin(a)*r*sx)];
   const p0=pt(a0),p1=pt(a1);shapes+=`<path class="sh" ${st}fill="none" d="M${p0} A${N(r*sx)} ${N(r*sx)} 0 ${a1-a0>Math.PI?1:0} 0 ${p1}"/>`;const m=(a0+a1)/2;lp=[X(x)+Math.cos(m)*(r*sx+13),Y(y)-Math.sin(m)*(r*sx+13)+4]}
  else if(cmd==='plot'){let e=l.slice(4).trim(),a=xr[0],b=xr[1];e=e.replace(/"[^"]*"/g,'').replace(/\b(color|fill|at)=(\([^)]*\)|\S+)/g,'').replace(/\b(dashed|dotted|thick)\b/g,'').replace(/\bfrom\s+(-?[\d.]+)\s+to\s+(-?[\d.]+)/,(_,p,q)=>{a=+p;b=+q;return ''}).replace(/^\s*y\s*=\s*/,'').trim();
   const f=mkFn(e);if(f){let d='',pen=0;for(let i=0;i<=200;i++){const x=a+(b-a)*i/200,y=f(x);if(!isFinite(y)||Math.abs(y)>1e4){pen=0;continue}d+=(pen?'L':'M')+N(X(x))+' '+N(Y(y));pen=1}
    shapes+=`<path class="sh" fill="none" ${st}clip-path="url(#${id}c)" d="${d}"/>`;const xe=b,ye=f(xe);lp=isFinite(ye)?[Math.min(X(xe),W-P-8),Math.min(Math.max(Y(ye)-8,P+10),H-P)]:[W-P-20,P+14]}}
  if(lab!=null){if(at&&at.length===2)lp=[X(at[0]),Y(at[1])];if(lp)label(lab,lp[0],lp[1])}}
 return s+shapes+labels+'</svg>'}
/* the hidden ("?") labels of every figure in a text, in numbering order */
const figLabels=t=>{const out=[];String(t||'').replace(/```fig\n([\s\S]*?)```/g,(_,b)=>{b.split('\n').forEach(l=>{const m=l.match(/"\?([^"]*)"/);if(m)out.push(m[1])})});return out};
