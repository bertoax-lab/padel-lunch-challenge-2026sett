/* Sport Up court draw */
(function(root){
  'use strict';
  function randomInt(n){
    if(n<2)return 0;
    if(root.crypto&&root.crypto.getRandomValues){
      var a=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;
      do{root.crypto.getRandomValues(a)}while(a[0]>=limit);
      return a[0]%n;
    }
    return Math.floor(Math.random()*n);
  }
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=randomInt(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
  function draw(roster,fixed,allowSame,balance){
    if(roster.length<4||roster.length%4)throw Error('Seleziona almeno 4 giocatori e un numero multiplo di 4.');
    var byName=new Map(roster.map(function(p){return [p.name,p]})),used=new Set(),teams=[];
    if(byName.size!==roster.length)throw Error('Un giocatore è selezionato due volte.');
    fixed.forEach(function(pair){
      var a=byName.get(pair[0]),b=byName.get(pair[1]);
      if(!a||!b||a===b||used.has(a.name)||used.has(b.name))throw Error('Le coppie fissate devono contenere giocatori selezionati e tutti diversi.');
      if(!allowSame&&a.side===b.side)throw Error('Una coppia fissata ha due giocatori dello stesso lato.');
      used.add(a.name);used.add(b.name);teams.push([a,b]);
    });
    var left=shuffle(roster.filter(function(p){return !used.has(p.name)&&p.side==='sinistra'}));
    var right=shuffle(roster.filter(function(p){return !used.has(p.name)&&p.side==='destra'}));
    if(!allowSame&&left.length!==right.length)throw Error('Le posizioni non sono bilanciate: servono altrettanti destri e sinistri, tenendo conto delle coppie fissate.');
    while(left.length&&right.length)teams.push([left.pop(),right.pop()]);
    [left,right].forEach(function(side){while(side.length>=2)teams.push([side.pop(),side.pop()])});
    if(left.length||right.length||teams.length%2)throw Error('Non è possibile completare le coppie con queste posizioni.');
    teams=shuffle(teams);
    function strength(t){return (Number(t[0].level)+Number(t[1].level))/2}
    if(balance)teams.sort(function(a,b){return strength(b)-strength(a)});
    var matches=[];
    for(var i=0;i<teams.length;i+=2)matches.push([teams[i],teams[i+1]]);
    return balance?shuffle(matches):matches;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={draw:draw};
  if(!root.document)return;
  var doc=root.document,panel=doc.getElementById('drawPanel');
  if(!panel||typeof root.sportUpDrawRoster!=='function')return;
  var roster=root.sportUpDrawRoster().sort(function(a,b){return a.name.localeCompare(b.name,'it')});
  var selected=new Set(),fixed=[],matches=[],list=doc.getElementById('drawRoster'),status=doc.getElementById('drawStatus'),fixedList=doc.getElementById('drawFixedList'),output=doc.getElementById('drawOutput');
  var mode=doc.getElementById('drawMode'),allow=doc.getElementById('drawAllowSame'),balance=doc.getElementById('drawBalance');
  function el(tag,cls,txt){var e=doc.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function invalidate(){matches=[];output.replaceChildren();status.textContent='';updateCount()}
  function updateCount(){
    var l=roster.filter(function(p){return selected.has(p.name)&&p.side==='sinistra'}).length;
    var r=selected.size-l;
    doc.getElementById('drawCount').textContent=selected.size+' iscritti · '+l+' sinistra · '+r+' destra';
  }
  function renderRoster(){
    list.replaceChildren();
    roster.forEach(function(p){
      var label=el('label','draw-player'),box=el('input');box.type='checkbox';box.checked=selected.has(p.name);
      box.addEventListener('change',function(){if(box.checked)selected.add(p.name);else selected.delete(p.name);fixed=fixed.filter(function(pair){return pair.every(function(n){return selected.has(n)})});renderFixed();invalidate()});
      label.append(box,el('b','',p.name),el('span','draw-side',p.side==='sinistra'?'S':'D'));label.title=p.side;list.append(label);
    });
    updateCount();
  }
  function renderFixed(){
    fixedList.replaceChildren();
    fixed.forEach(function(pair,i){
      var row=el('div','draw-fixed-row');
      [0,1].forEach(function(j){
        var sel=el('select');sel.setAttribute('aria-label','Coppia '+(i+1)+', giocatore '+(j+1));sel.add(new Option('Seleziona giocatore',''));
        roster.filter(function(p){return selected.has(p.name)}).forEach(function(p){sel.add(new Option(p.name+' · '+(p.side==='sinistra'?'S':'D'),p.name))});
        sel.value=pair[j]||'';sel.onchange=function(){fixed[i][j]=sel.value;invalidate()};row.append(sel);
      });
      var remove=el('button','draw-remove','Rimuovi');remove.type='button';remove.onclick=function(){fixed.splice(i,1);renderFixed();invalidate()};row.append(remove);fixedList.append(row);
    });
  }
  function refresh(){renderRoster();renderFixed();invalidate()}
  doc.getElementById('drawToggle').onclick=function(){panel.hidden=!panel.hidden;this.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.scrollIntoView({behavior:'smooth',block:'start'})};
  mode.onchange=function(){doc.getElementById('drawFixed').hidden=mode.value==='total';if(mode.value==='total'){fixed=[];renderFixed()}invalidate()};
  allow.onchange=balance.onchange=invalidate;
  doc.getElementById('drawAddFixed').onclick=function(){
    if(selected.size<2){status.textContent='Seleziona prima almeno due giocatori.';return}
    if(fixed.length>=Math.floor(selected.size/2)){status.textContent='Hai già predisposto tutte le coppie possibili.';return}
    fixed.push(['','']);renderFixed();invalidate();
  };
  doc.getElementById('drawClear').onclick=function(){selected.clear();fixed=[];refresh()};
  function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
  doc.getElementById('drawImport').onclick=function(){
    var raw=doc.getElementById('drawPaste').value.trim();if(!raw){status.textContent='Incolla prima i nomi dal sondaggio.';return}
    var words=' '+norm(raw)+' ',found=roster.filter(function(p){return words.includes(' '+norm(p.name)+' ')});
    if(!found.length){status.textContent='Nessun nome riconosciuto. Seleziona i giocatori dall’elenco.';return}
    selected=new Set(found.map(function(p){return p.name}));fixed=[];refresh();
    status.textContent='Riconosciuti '+found.length+' nomi. Controlla le spunte, soprattutto se il sondaggio contiene anche chi non si è iscritto.';
  };
  doc.getElementById('drawRun').onclick=function(){
    try{
      var chosen=roster.filter(function(p){return selected.has(p.name)});
      var locks=mode.value==='partial'?fixed:[];
      if(locks.some(function(p){return !p[0]||!p[1]}))throw Error('Completa o rimuovi le coppie fissate.');
      matches=draw(chosen,locks,allow.checked,balance.checked);renderOutput();
      status.textContent='Sorteggio pronto. Controlla gli incontri prima di copiarli nel gruppo.';
    }catch(e){matches=[];output.replaceChildren();status.textContent=e.message}
  };
  function formatTeam(t){return t.map(function(p){return p.name}).join(' / ')}
  function whatsapp(){return '🎾 SPORT UP · SORTEGGIO\n\n'+matches.map(function(m,i){return 'CAMPO '+(i+1)+'\n'+formatTeam(m[0])+' vs '+formatTeam(m[1])}).join('\n\n')}
  function renderOutput(){
    output.replaceChildren();
    matches.forEach(function(m,i){
      var card=el('div','draw-match');card.append(el('small','','CAMPO '+(i+1)),el('b','',formatTeam(m[0])),el('span','draw-vs','VS'),el('b','',formatTeam(m[1])));
      var prep=el('button','draw-secondary','Prepara risultato');prep.type='button';prep.onclick=function(){
        var admin=doc.getElementById('adminPanel'),toggle=doc.getElementById('adminToggle');if(admin.hidden)toggle.click();
        ['a1','a2','b1','b2'].forEach(function(id,j){
          var team=m[j<2?0:1].slice().sort(function(a,b){return a.side.localeCompare(b.side)});
          var select=doc.getElementById(id);select.value=team[j%2].name;select.dispatchEvent(new Event('change',{bubbles:true}));
        });
        admin.scrollIntoView({behavior:'smooth',block:'start'});
      };card.append(prep);output.append(card);
    });
    var copy=el('button','draw-copy','Copia per WhatsApp');copy.type='button';copy.onclick=async function(){
      var text=whatsapp();
      try{await navigator.clipboard.writeText(text);status.textContent='Sorteggio copiato. Puoi incollarlo in WhatsApp.'}
      catch(e){var area=doc.getElementById('drawFallback');area.hidden=false;area.value=text;area.focus();area.select();status.textContent='Testo selezionato. Copialo e incollalo in WhatsApp.'}
    };output.append(copy);
  }
  refresh();
})(typeof window!=='undefined'?window:globalThis);
