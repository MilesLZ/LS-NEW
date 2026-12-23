'use strict';
/* ===== rich text: LaTeX ($..$, $$..$$), diagrams (```fig), markdown-lite, tables, images, cloze ===== */
function tex(m,disp){try{if(window.katex)return katex.renderToString(m,{displayMode:disp,throwOnError:false,output:'html',trust:false,strict:false})}catch(e){}return esc((disp?'$$':'$')+m+(disp?'$$':'$'))}
const clozeRe=/\{\{((?:[^{}]|\{[^{}]*\})*?)(?:::([^{}]*))?\}\}/g;
const hasCloze=t=>new RegExp(clozeRe.source).test(t||'');
const clozeAnswers=t=>[...String(t||'').matchAll(clozeRe)].map(m=>m[1]);
function rich(t,o={}){t=String(t??'');if(!t)return'';const S=[],hold=h=>'\u0001'+(S.push(h)-1)+'\u0002';
 t=t.replace(/\\\$/g,'\uE000');
 t=t.replace(/```fig\n([\s\S]*?)```/g,(_,b)=>hold(`<div class="figbox">${fig(b.replace(/\uE000/g,'$'),{hide:o.hide,cnt:o.cnt||(o.cnt={n:0})})}</div>`));
 let ci=0;t=t.replace(clozeRe,(_,a,h)=>(a=a.replace(/\uE000/g,'\\$'),hold(typeof o.cloze==='function'?o.cloze(ci++,a,h):o.cloze==='blank'?`<span class="cz blank">${'&nbsp;'.repeat(8)}</span>`:`<span class="cz">${rich(a)}</span>`)));
 t=t.replace(/\$\$([\s\S]+?)\$\$/g,(_,m)=>hold(`<div class="mathd">${tex(m.replace(/\uE000/g,'\\$'),true)}</div>`));
 t=t.replace(/\$(?!\s)([^$\n]*?[^\s$])\$(?!\d)/g,(_,m)=>hold(tex(m.replace(/\uE000/g,'\\$'),false)));
 const lines=t.split('\n'),out=[];let i=0;
 const inl=s=>esc(s).replace(/\uE000/g,'$').replace(/!\[([^\]]*)\]\(((?:https?:\/\/|data:image\/)[^)\s]+)\)/g,(_,a,u)=>hold(`<img class="rimg" alt="${a}" src="${u.replace(/&amp;/g,'&')}" loading="lazy">`)).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,(_,a,u)=>hold(`<a href="${u.replace(/&amp;/g,'&')}" target="_blank" rel="noopener">${a}</a>`))
  .replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=$|[\s).,;:])/g,'$1<i>$2</i>');
 while(i<lines.length){const l=lines[i];
  if(/^\s*\|.*\|\s*$/.test(l)){const rows=[];while(i<lines.length&&/^\s*\|.*\|\s*$/.test(lines[i]))rows.push(lines[i++].trim().slice(1,-1).split('|').map(c=>c.trim()));
   const hd=rows[1]&&rows[1].every(c=>/^:?-{2,}:?$/.test(c));const body=hd?rows.slice(2):rows;
   out.push(`<div class="tw"><table class="rt">${hd?`<thead><tr>${rows[0].map(c=>`<th>${inl(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${body.map(r=>`<tr>${r.map(c=>`<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);continue}
  if(/^\s*([-*•]|\d+[.)])\s+/.test(l)){const ord=/^\s*\d/.test(l),it=[];while(i<lines.length&&/^\s*([-*•]|\d+[.)])\s+/.test(lines[i]))it.push(lines[i++].replace(/^\s*([-*•]|\d+[.)])\s+/,''));out.push(`<${ord?'ol':'ul'} class="rl">${it.map(x=>`<li>${inl(x)}</li>`).join('')}</${ord?'ol':'ul'}>`);continue}
  out.push(l.trim()===''?'<div class="gap"></div>':`<div>${inl(l)}</div>`);i++}
 let h=out.join('');for(let k=0;k<3&&/\u0001\d+\u0002/.test(h);k++)h=h.replace(/\u0001(\d+)\u0002/g,(_,n)=>S[n]);return h}
/* plain text version for tables / logs */
const strip=t=>String(t||'').replace(/```fig\n[\s\S]*?```/g,'[diagram]').replace(/\$\$?([^$]+)\$\$?/g,'$1').replace(/\{\{([^{}:]*)(::[^{}]*)?\}\}/g,'$1').replace(/[*`]/g,'').replace(/!\[[^\]]*\]\([^)]*\)/g,'[image]');
