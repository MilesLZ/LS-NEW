#!/usr/bin/env node
// Validates LS card-bank JSON against docs/CARDBANK_SPEC.md. Usage: node tools/validate_bank.js banks/x.json [...]
const fs=require('fs');const TAGS=['definition','formula','procedure','problem','concept','exam','quiz','cloze','sequence','numeric','diagram'];
let bad=0;
for(const f of process.argv.slice(2)){let L;try{L=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){console.log(f+': invalid JSON: '+e.message);bad++;continue}
 if(!Array.isArray(L)){console.log(f+': top level must be an array');bad++;continue}
 const E=[],W=[],ids=new Set(),courses=new Set(),terms={};
 L.forEach((c,i)=>{const w=`#${i+1} ${c.id||'(no id)'}`,e=m=>E.push(w+': '+m),wn=m=>W.push(w+': '+m);
  if(!c.id)e('missing id');else if(ids.has(c.id))e('duplicate id');else ids.add(c.id);
  if(!c.course)e('missing course');else courses.add(c.course);
  if(!c.chapter&&!c.ch)e('missing chapter');else if(!/^\d+ · .+/.test(c.chapter||c.ch))wn('chapter should look like "3 · Title"');
  if(!TAGS.includes(c.tag))e('bad tag '+c.tag);
  const q=c.q||'',a=c.a||'',cloze=/\{\{[^{}]+\}\}/.test(q),hid=/```fig[\s\S]*"\?/.test(q);
  if(!q.trim())e('missing q');
  if(!a.trim()&&!cloze&&!c.steps&&c.num===undefined)e('missing a');
  if(!c.plain||c.plain.trim().length<20)e('missing/too short plain');else if(c.plain.trim()===a.trim())wn('plain repeats a');
  if(c.tag==='quiz'){if(!Array.isArray(c.opts)||c.opts.length!==4)e('quiz needs exactly 4 opts');else if(new Set(c.opts).size!==4)e('duplicate opts');if(!Number.isInteger(c.ans)||c.ans<0||c.ans>3)e('quiz needs ans 0-3');if(c.opts&&/all of the above|none of the above/i.test(c.opts.join(' ')))wn('"all/none of the above"')}
  else if(['definition','formula','concept'].includes(c.tag)){if(!c.term)wn('no term (needed for Match/Recall)');else{const k=(c.chapter||c.ch)+'|'+c.term.toLowerCase();if(terms[k])wn('term repeated in chapter: '+c.term);terms[k]=1}}
  if(c.tag==='cloze'&&!cloze)e('cloze tag without {{blanks}}');if(cloze&&((q.match(/\{\{/g)||[]).length>3))wn('more than 3 blanks');
  if(c.tag==='sequence'&&!(Array.isArray(c.steps)&&c.steps.length>=3))e('sequence needs steps (>=3)');
  if(c.tag==='numeric'&&(c.num===undefined||isNaN(+c.num)))e('numeric needs num');
  if(c.tag==='diagram'&&!hid)e('diagram tag needs a fig block with "?labels" in q');
  for(const k of ['q','a','plain'])for(const t of [c[k]||'']){const d=(t.replace(/\\\$/g,'').match(/\$/g)||[]).length;if(d%2)e(`odd number of $ in ${k} (unbalanced maths or unescaped dollar)`);
   if(/\b[a-z]\^\d|sqrt\(|\bpi\b(?!\w)/.test(t.replace(/```fig[\s\S]*?```/g,'').replace(/\$\$[\s\S]*?\$\$/g,'').replace(/\$[^$]*\$/g,'')))wn(`${k}: maths looks unformatted (use LaTeX)`);
   const fences=(t.match(/```/g)||[]).length;if(fences%2)e(`unclosed code fence in ${k}`)}
  if(/(\bthe above\b|\bfigure \d|\bpage \d)/i.test(q))wn('q refers to external context');
  if(c.steps&&!Array.isArray(c.steps))e('steps must be an array');
  if(c.rubric!==undefined){if(!Array.isArray(c.rubric)||c.rubric.some(x=>typeof x!=='string'))e('rubric must be an array of strings');else if(!c.rubric.length)wn('empty rubric (omit the field)')}
  if(c.difficulty!==undefined&&!/^(easy|medium|hard)$/i.test(String(c.difficulty)))wn('difficulty should be Easy, Medium or Hard');
  if(c.ref!==undefined&&typeof c.ref!=='string')e('ref must be a string');
  if(c.tags!==undefined){if(!Array.isArray(c.tags))e('tags must be an array of strings');else{const seen=new Set();c.tags.forEach(t=>{if(typeof t!=='string')return e('tags must contain only strings');const k=t.trim().toLowerCase();if(!k)wn('empty tag');else if(seen.has(k))wn('duplicate tag "'+t+'"');seen.add(k)});if(c.tags.length===0)wn('tags is an empty array (omit the field instead)');if(c.tags.length>8)wn('more than 8 tags')}}});
 if(courses.size>1)W.push('file mixes courses: '+[...courses].join(' / '));
 E.forEach(x=>console.log('ERROR  '+x));W.forEach(x=>console.log('warn   '+x));console.log(`${f}: ${L.length} cards, ${E.length} errors, ${W.length} warnings`+(E.length?'':'  OK'));if(E.length)bad++}
process.exit(bad?1:0);
