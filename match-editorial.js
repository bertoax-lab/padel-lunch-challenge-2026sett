/* Cronaca del Padel Lunch Challenge */
(function sportUpEditorial(){
  "use strict";
  const aliases={Bertolini:["berto","berto lini"],Materzanini:["mate"],Gerolimich:["gero"],Cortellini:["corte"],Moschin:["mosch"],Signoroni:["signo"],Varzè:["varze"]};
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const join=a=>a.join(" e ");
  const clean=s=>String(s||"").replace(/[()]/g," ").replace(/\s+/g," ").trim().replace(/[.!?,;:]+$/,"");
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):"";
  function hash(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h;}
  function mentions(cue,m){
    const text=norm(cue),out=[];
    [...m.a,...m.b].forEach((name,i)=>{
      const words=[name,...(aliases[name]||[])].map(norm);
      words.forEach(word=>{
        const re=new RegExp("(^|[^a-z])"+word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=$|[^a-z])","g");
        const hit=re.exec(text);if(hit)out.push({name,side:i<2?"a":"b",pos:hit.index+hit[1].length});
      });
    });
    return out.sort((a,b)=>a.pos-b.pos).filter((x,i,a)=>a.findIndex(y=>y.name===x.name)===i);
  }
  function actorFor(cue,m,matchIndex){
    const found=mentions(cue,m);if(!found.length)return "";
    const before=found.filter(x=>x.pos<=matchIndex+2);
    const chosen=before.length?before[before.length-1]:found[0];
    const partner=before.find(x=>x.side===chosen.side&&x.name!==chosen.name&&Math.abs(x.pos-chosen.pos)<30);
    return partner?join(found.filter(x=>x.side===chosen.side&&(x.name===chosen.name||x.name===partner.name)).map(x=>x.name)):chosen.name;
  }
  function polish(cue,m){
    let s=clean(cue);
    [...m.a,...m.b].forEach(n=>(aliases[n]||[]).forEach(a=>{
      s=s.replace(new RegExp("\\b"+a+"\\b","gi"),n);
    }));
    s=s.replace(/\bsi è fatto male\b/gi,"ha accusato un infortunio").replace(/\bfa un sacco di errori\b/gi,"accumula errori a raffica")
      .replace(/\bnon ne prende una\b/gi,"fatica a trovare le misure").replace(/\bnon prende una palla\b/gi,"fatica a intercettare la palla")
      .replace(/\bsono partiti forte\b/gi,"partono a tutta velocità").replace(/\bpartono forte\b/gi,"partono con il piede sull’acceleratore")
      .replace(/\bla ribaltano\b/gi,"completano la rimonta").replace(/\bla ribalta\b/gi,"completa la rimonta")
       .replace(/\b([\p{L}]+(?:\s+e\s+[\p{L}]+)?)\s+smash\s+potentissimo\b/giu,"lo smash di $1 fa tremare il vetro")
      .replace(/\bsono stanchi\b/gi,"mostrano qualche segno di stanchezza")
      .replace(/\bnn\b/gi,"non").replace(/\bvs\b/gi,"contro")
      .replace(/\s*;\s*/g,". ").replace(/\s*,\s*/g,", ");
    return cap(s)+".";
  }
  const playerNotes={
    Bertolini:"solidità da sinistra e benzina da amministrare",
    Varzè:"crescita e capacità di incidere nei momenti chiave",
    Gerolimich:"solidità e muro nel finale",
    Cortellini:"fatica già vista quando si sposta a sinistra",
    Materzanini:"gioco naturale a destra, già protagonista da MVP",
    Girelli:"gioco naturale a sinistra",
    Faini:"gioco naturale a destra",
    Cerpelletti:"gioco naturale a destra",
    Moschin:"gioco naturale a sinistra",
    Negri:"gioco naturale a sinistra",
    Borboni:"gioco naturale a destra",
    Frusca:"gioco naturale a sinistra",
    Breda:"gioco naturale a destra",
    Mena:"gioco naturale a destra",
    Signoroni:"gioco naturale a destra",
    Ranieri:"gioco naturale a destra",
    Plona:"gioco naturale a destra",
    Volpi:"nuovo arrivato a destra"
  };
  function individual(m){
    return [...m.a,...m.b].map((n,i)=>{
      const won=(i<2)===(m.winner==="a"),note=playerNotes[n]||"";
      const lines=won?["si prende il punto e la pagina del taccuino.","porta a casa la vittoria, con il sorriso del dopopartita."]
        :["torna al tavolo delle trattative per la rivincita.","ha già un motivo per chiedere il prossimo incrocio."];
      const special={
        Bertolini:won?"la benzina basta fino al traguardo. Il distributore può aspettare.":"la spia della riserva merita un controllo.",
        Gerolimich:won?"il muro di Gero torna a reclamare attenzione.":"il muro avrà un’altra occasione per farsi sentire.",
        Cortellini:won?"Corte si prende la rivincita sui dubbi a sinistra.":"Corte e la sinistra hanno ancora qualche conto aperto.",
        Materzanini:won?"Mate mette un’altra firma sul risultato.":"Mate avrà occasione di riprendersi la scena.",
        Volpi:won?"Volpi apre la sua avventura con una vittoria.":"Volpi conserva la prima cartolina della rivincita."
      };
      const left=["Varzè","Girelli","Moschin","Negri","Frusca"].includes(n);
      const sideText=note?(won?(left?"porta a casa la vittoria dal lato sinistro.":"porta a casa la vittoria dal lato destro.")
        :(left?"dalla sinistra rimanda l’appuntamento con la vittoria.":"dalla destra avrà occasione di rifarsi.")):"";
      return {name:n,text:special[n]||(sideText||lines[hash(n+(m.date||""))%lines.length]),note};
    });
  }
  function compose(m){
    const cue=clean(m.note),t=norm(cue),win=m.winner==="a"?m.a:m.b,lose=m.winner==="a"?m.b:m.a;
    const w=join(win),l=join(lose),sets=m.sets||[];
    const won=s=>m.winner==="a"?s[0]>s[1]:s[1]>s[0];
    let count=0,ci=Math.max(0,sets.length-1);
    sets.forEach((s,i)=>{if(won(s)&&++count===2)ci=i;});
    const decisive=sets[ci]||[0,0],firstLost=sets.length>1&&!won(sets[0]);
    const seed=hash([m.date,w,l,cue,JSON.stringify(sets)].join("|"));
    const pick=a=>a[seed%a.length];
    const result=firstLost&&ci>=2
      ?pick([l+" mettono le mani sul primo set. "+w+" cambiano passo e si prendono la partita.",
             "Il primo set sorride a "+l+", poi "+w+" riaprono il conto e completano la rimonta."])
      :ci===1
      ?pick([w+" prendono il controllo della sfida con i primi due set.",
             "Il ritmo è di "+w+", che chiudono i conti già al secondo set."])
      :pick([w+" portano a casa la sfida contro "+l+".",
             "Il tabellino premia "+w+" dopo il confronto con "+l+"."]);
    const patterns=[
      {re:/rimont|ribalt|capovol|svantagg/,lead:(a)=>"La rimonta è il tema della sfida.",
       jokes:a=>["Il finale ha cambiato proprietario senza passare dal notaio.","Il primo set aveva scritto una storia. Il finale ha chiesto la seconda stesura."]},
      {re:/parton|partit[oi] fort|partenza|inizia|subito fort|primo set/,lead:a=>"La partenza di "+a+" alza subito il ritmo della sfida.",
       jokes:a=>["Il motore era già caldo quando gli altri cercavano ancora le chiavi.","Il riscaldamento, a quanto pare, era stato preso molto sul serio."]},
      {re:/error|sbagli|regal|gratuit/,lead:a=>"Gli errori di "+a+" entrano di diritto nel tabellino.",
       jokes:a=>["Il servizio omaggi ha avuto una giornata intensa.","Il mirino merita un appuntamento dal tecnico."]},
      {re:/smash|schiacci/,lead:a=>"Lo smash di "+a+" si prende la scena.",
       jokes:a=>["La palla alta è un invito a cena che "+a+" prende molto sul serio.","A quelle altezze serviva il permesso di sorvolo."]},
      {re:/vol[eé]|a volo|rete/,lead:a=>"Il gioco a rete di "+a+" lascia il segno.",
       jokes:a=>["La rete di "+a+" oggi avrebbe meritato un contratto di affitto.","A rete c’era una stanza con vista sul punto."]},
      {re:/vetro|paret|sponda/,lead:a=>"Il vetro accompagna il gioco di "+a+".",
       jokes:a=>["Il vetro di "+a+" si candida al premio fedeltà.","Il vetro ha ricevuto più visite del bar a fine partita."]},
      {re:/serviz|battut|servir/,lead:a=>"Il servizio di "+a+" è uno dei temi della partita.",
       jokes:a=>["Al servizio di "+a+" serviva il timbro della dogana prima di ogni palla.","Il servizio di "+a+" ha occupato parecchie righe del taccuino."]},
      {re:/stanc|fiato|fatica|sfiat|gambe pesant/,lead:a=>"La fatica di "+a+" accompagna la partita fino al finale.",
       jokes:a=>["Il fiato di "+a+" ha chiesto un cambio campo tutto suo.","Le gambe di "+a+" stanno già trattando il recupero con il divano."]},
      {re:/lob|pallonett/,lead:a=>"I pallonetti di "+a+" allungano il campo.",
       jokes:a=>["Con "+a+" la palla ha scelto il panorama dall’alto.","I pallonetti di "+a+" hanno prenotato il piano superiore."]},
      {re:/equilibr|tirat|punto a punto|lottat|combatt/,lead:a=>"La resistenza di "+a+" racconta una sfida combattuta.",
       jokes:a=>["Il tabellone ha tenuto tutti in ostaggio fino all’ultima riga.","Nessuno voleva cedere un metro. Il cambio campo è stato il momento più diplomatico."]},
      {re:/domin|travolg|asfalt|facile|nett/,lead:a=>"Il ritmo di "+a+" è al centro del racconto.",
       jokes:a=>["Oggi la partita ha avuto meno suspense di un preventivo già firmato.","Il tabellone ha chiesto agli avversari di ripassare alla prossima occasione."]}
    ];
    let theme=null,hit=null;
    for(const p of patterns){const h=p.re.exec(t);if(h){theme=p;hit=h;break;}}
    let summary=result,joke;
    if(theme){
      const actor=actorFor(cue,m,hit.index)||"chi era in campo";
      
      const line=polish(cue,m);
      summary=line+" "+(firstLost&&ci>=2&&/rimont|ribalt|capovol/.test(t)
        ?w+" completano l’opera al terzo set.":result);
      joke=pick(theme.jokes(actor));
    }else if(cue){
      summary=polish(cue,m)+" "+result;
      joke=pick(["Il taccuino si chiude con il sorriso di "+w+".",
        l+" hanno già un ottimo argomento per chiedere la rivincita."]);
    }else{
      joke=ci>=2?pick(["Il terzo set ha presentato il conto. "+l+" chiedono lo scontrino per la rivincita.",
        "La rivincita è già in lista d’attesa per "+l+"."])
        :pick(["Il servizio omaggi oggi è rimasto chiuso per ferie.",
        l+" tornano al tavolo delle trattative per la rivincita."]);
    }
    const key=ci>=2
      ?pick(["Il "+decisive[0]+"-"+decisive[1]+" del terzo set consegna la vittoria a "+w+".",
              "Nel terzo set il "+decisive[0]+"-"+decisive[1]+" consegna la vittoria a "+w+"."])
      :"Il "+decisive[0]+"-"+decisive[1]+" del set "+(ci+1)+" mette al sicuro la vittoria di "+w+".";
    return {summary,key,joke,mvp:m.mvp||"Vince lo sport",players:individual(m)};
  }
  function get(m){
    const base=compose(m),saved=m.editorial;
    if(saved)for(const k of ["summary","key","joke"])if(typeof saved[k]==="string"&&saved[k].trim())base[k]=clean(saved[k])+(/[.!?]$/.test(saved[k].trim())?"":".");
    return base;
  }
  let dirty={};
  function formMatch(){
    const val=id=>document.getElementById(id)?.value||"";
    const a=[val("a1"),val("a2")],b=[val("b1"),val("b2")];
    const raw=[1,2,3].map(i=>[val("aSet"+i),val("bSet"+i)]);
    if([...a,...b].some(x=>!x)||raw.some(s=>s.some(x=>x==="")))return null;
    const sets=raw.map(s=>s.map(Number)),wa=sets.filter(s=>s[0]>s[1]).length,wb=sets.filter(s=>s[1]>s[0]).length;
    if(wa===wb)return null;
    return {date:val("matchDate"),a,b,sets,winner:wa>wb?"a":"b",mvp:val("matchMvp"),note:val("matchNote")};
  }
  function refresh(reset=false){
    const panel=document.getElementById("editorialPreview");if(!panel)return;
    if(reset)dirty={};
    const m=formMatch(),fields=panel.querySelector(".editorial-fields"),hint=panel.querySelector(".editorial-hint");
    fields.hidden=!m;hint.hidden=!!m;if(!m)return;
    const c=compose(m);for(const k of ["summary","key","joke"])if(!dirty[k])panel.querySelector('[data-field="'+k+'"]').value=c[k];
  }
  function forSave(m){
    const c=compose(m),panel=document.getElementById("editorialPreview");
    if(panel)for(const k of ["summary","key","joke"])if(dirty[k]){const v=panel.querySelector('[data-field="'+k+'"]').value.trim();if(v)c[k]=v;}
    return c;
  }
  function init(){
    const input=document.getElementById("matchNote"),form=document.getElementById("matchForm");
    if(!input||!form)return;
    const d=document.createElement("details");d.id="editorialPreview";d.className="editorial-preview";
    d.innerHTML='<summary>Anteprima della cronaca</summary><p class="editorial-hint">Seleziona i giocatori e inserisci i tre set per vedere la bozza.</p><div class="editorial-fields" hidden><label>Cronaca<textarea data-field="summary" maxlength="400"></textarea></label><label>Momento chiave<textarea data-field="key" maxlength="220"></textarea></label><label>Nota finale<textarea data-field="joke" maxlength="220"></textarea></label><button type="button" class="secondary editorial-reset">RIGENERA LA BOZZA</button></div>';
    input.closest(".form-field").after(d);
    const style=document.createElement("style");style.textContent=".editorial-preview{margin:14px 0;color:#ddd}.editorial-preview summary{cursor:pointer;color:#ffd400;font-weight:800}.editorial-fields label{margin-top:10px}.editorial-fields textarea{min-height:60px}.editorial-reset{margin-top:8px}.editorial-hint{color:#aaa;font-size:13px}";document.head.appendChild(style);
    d.querySelectorAll("[data-field]").forEach(el=>el.addEventListener("input",()=>{dirty[el.dataset.field]=true;}));
    d.querySelector(".editorial-reset").onclick=()=>refresh(true);
    form.addEventListener("input",e=>{if(!d.contains(e.target))refresh();});
    form.addEventListener("change",e=>{if(!d.contains(e.target))refresh();});
    form.addEventListener("reset",()=>setTimeout(()=>refresh(true),0));refresh(true);
  }
  window.SportUpEditorial={compose,get,forSave};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
