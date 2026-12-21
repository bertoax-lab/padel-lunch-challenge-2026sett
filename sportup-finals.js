/* Sport Up Algorec Finals */
(function(root){
'use strict';
const teams=[['Gerolimich','Moschin'],['Materzanini','Plona'],['Breda','Cortellini'],['Girelli','Signoroni']];
const seeded=[['Negri','Bertolini'],['Varzè','Faini']];
function shuffle(values){
  const a=values.slice();
  for(let i=a.length-1;i>0;i--){
    const n=i+1, limit=Math.floor(4294967296/n)*n, buf=new Uint32Array(1);
    let r; do{root.crypto.getRandomValues(buf);r=buf[0]}while(r>=limit);
    const j=r%n;[a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function generate(){
  const q=shuffle([0,1,2,3]), s=shuffle([0,1]);
  return {quarters:[[q[0],q[1]],[q[2],q[3]]],semis:s.map((seed,i)=>({seed,quarter:i})),created:new Date().toISOString()};
}
if(typeof module!=='undefined'&&module.exports)module.exports={generate};
if(!root.document)return;
const doc=root.document, panel=doc.getElementById('finalsDraw');
if(!panel)return;
const key='sportup-algorec-finals-draw-20261223-v1';
const run=doc.getElementById('finalsGenerate'), reset=doc.getElementById('finalsReset'), copy=doc.getElementById('finalsCopy'), out=doc.getElementById('finalsOutput'), status=doc.getElementById('finalsStatus'), fallback=doc.getElementById('finalsFallback');
let current=null;
function valid(d){
  return d&&Array.isArray(d.quarters)&&d.quarters.length===2&&d.quarters.every(q=>Array.isArray(q)&&q.length===2)&&new Set(d.quarters.flat()).size===4&&d.quarters.flat().every(i=>Number.isInteger(i)&&i>=0&&i<4)&&Array.isArray(d.semis)&&d.semis.length===2&&d.semis.every((s,i)=>s&&s.quarter===i&&(s.seed===0||s.seed===1))&&d.semis[0].seed!==d.semis[1].seed;
}
function name(t){return t.join(' / ')}
function el(tag,txt){const e=doc.createElement(tag);e.textContent=txt;return e}
function card(title,a,b){
  const box=doc.createElement('article');box.className='finals-card';
  box.append(el('small',title),el('b',a),el('span','VS'),el('b',b));return box;
}
function render(){
  out.replaceChildren();fallback.hidden=true;
  run.disabled=!!current;reset.hidden=!current;copy.hidden=!current;
  if(!current)return;
  current.quarters.forEach((q,i)=>out.append(card('QUARTI · '+(i+1),name(teams[q[0]]),name(teams[q[1]]))));
  current.semis.forEach((s,i)=>out.append(card('SEMIFINALE · '+(i+1),name(seeded[s.seed]),'Vincente quarto '+(s.quarter+1))));
  out.append(card('FINALE','Vincente semifinale 1','Vincente semifinale 2'));
}
function report(){
  return 'SPORT UP · ALGOREC FINALS\n23 dicembre 2026 · ore 14:30\n\n'+current.quarters.map((q,i)=>'QUARTO '+(i+1)+'\n'+name(teams[q[0]])+' vs '+name(teams[q[1]])).join('\n\n')+'\n\n'+current.semis.map((s,i)=>'SEMIFINALE '+(i+1)+'\n'+name(seeded[s.seed])+' vs Vincente quarto '+(s.quarter+1)).join('\n\n')+'\n\nFINALE\nVincente semifinale 1 vs Vincente semifinale 2';
}
try{const d=JSON.parse(root.localStorage.getItem(key)||'null');if(valid(d))current=d}catch(e){}
render();
if(current)status.textContent='Sorteggio già presente su questo dispositivo.';
run.onclick=function(){
  if(current)return;
  try{
    current=generate();let saved=true;
    try{root.localStorage.setItem(key,JSON.stringify(current))}catch(e){saved=false}
    render();status.textContent=saved?'Tabellone generato e salvato su questo dispositivo. Copialo nel gruppo.':'Tabellone generato. Salvalo copiandolo nel gruppo.';
  }catch(e){status.textContent='Impossibile generare il sorteggio in questo browser.'}
};
reset.onclick=function(){
  if(!root.confirm('Annullare il sorteggio locale per ricominciare?'))return;
  current=null;try{root.localStorage.removeItem(key)}catch(e){}render();status.textContent='Sorteggio annullato su questo dispositivo.';
};
copy.onclick=async function(){
  if(!current)return;
  const txt=report();
  try{await root.navigator.clipboard.writeText(txt);status.textContent='Tabellone copiato per WhatsApp.'}
  catch(e){fallback.hidden=false;fallback.value=txt;fallback.focus();fallback.select();status.textContent='Testo selezionato. Copialo per WhatsApp.'}
};
})(typeof window!=='undefined'?window:globalThis);
