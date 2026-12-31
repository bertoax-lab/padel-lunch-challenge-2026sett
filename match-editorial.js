/* Cronaca del Padel Lunch Challenge */
(function(){
  "use strict";
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const clean=s=>String(s||"").replace(/[()\r\n]/g," ").replace(/\s+/g," ").trim().replace(/[.!?,;:]+$/,"");
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):"";
  const sentence=s=>s?cap(clean(s))+".":"";
  const join=a=>a.join(" e ");
  const aliases={Bertolini:["berto"],Materzanini:["mate"],Gerolimich:["gero"],Cortellini:["corte"],Moschin:["mosch"],Signoroni:["signo"],"Varzè":["varze"]};
  function names(n){return [...new Set([n,n.split(" ").at(-1),...(aliases[n]||[])])];}
  function mentions(s,n){return names(n).some(a=>new RegExp("(^|[^a-z])"+norm(a).replace(/[.*+?^$|[\]\\]/g,"\\$&")+"(?=$|[^a-z])").test(norm(s)));}
  function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
  function picker(seed){let i=0;return a=>a[hash(seed+"|"+(i++))%a.length];}
  function profile(n){
    for(const a of names(n)){const p=window.SportUpPrivateProfiles?.get(a);if(p)return p;}
    return null;
  }
  // Only sporting information is used. Personal anecdotes and private notes stay local.
  const skills=[
    {re:/vibor|víbor/,name:"vibora",win:["la vibora trova spazio anche nel risultato","la vibora resta una firma riconoscibile"],loss:["la vibora resta un marchio di fabbrica, la rivincita è aperta","la vibora ha ancora argomenti da spendere alla prossima"]},
    {re:/smash|schiacci|martello/,name:"smash",win:["lo smash ha il suo posto d’onore in questa vittoria","il braccio sullo smash merita una riga di cronaca"],loss:["lo smash non basta a cambiare il verdetto di oggi","il braccio sullo smash avrà presto un’altra occasione"]},
    {re:/volle|volee|volley/,name:"volée",win:["la volée accompagna il successo","a rete la volée è un bel biglietto da visita"],loss:["la volée resta un’arma da ritrovare nella rivincita","a rete la volée promette altri capitoli"]},
    {re:/pallonett|\blob\b/,name:"pallonetto",win:["il pallonetto aggiunge una nota di fantasia al successo","il pallonetto è una firma che si riconosce"],loss:["il pallonetto merita un altro appuntamento con il tabellone","la fantasia del pallonetto avrà occasione di rifarsi"]},
    {re:/uscita di parete|vetro|parete/,name:"uscita di parete",win:["l’uscita di parete si prende una menzione speciale","con il vetro ha un rapporto da vecchia conoscenza"],loss:["l’uscita di parete resta nel taccuino per la rivincita","il vetro conosce già il nome, il tabellone oggi è più severo"]},
    {re:/corsa|difensiv|difesa|recuper|resistenz/,name:"difesa",win:["la vocazione difensiva trova il suo premio","la corsa è una firma riconoscibile anche in questa vittoria"],loss:["la corsa avrà altri chilometri da mettere a frutto","la difesa non chiude il conto, appuntamento alla prossima"]},
    {re:/tecnic|ordinat|pulit|precision|contro.?balzo/,name:"tecnica",win:["ordine e tecnica firmano il successo","la pulizia del gioco si abbina al risultato"],loss:["la tecnica resta un buon punto di partenza per il riscatto","ordine e precisione chiedono un secondo appuntamento"]},
    {re:/aggressiv|attacc|rete/,name:"attacco",win:["la vocazione offensiva si prende la copertina","la rete resta il suo territorio preferito"],loss:["l’istinto offensivo avrà altre occasioni","la rete aspetta già la prossima sfida"]}
  ];
  const variations={
    vibora:[["la vibora mette la firma sul successo","la sua vibora merita il titolo in prima pagina"],["la vibora dovrà aspettare la prossima copertina","la vibora resta nel mirino per la rivincita"]],
    smash:[["sullo smash il braccio trova il suo spazio","il capitolo smash si chiude con una vittoria"],["lo smash non riscrive il risultato, il prossimo capitolo è già aperto","il braccio sullo smash avrà una nuova occasione"]],
    "volée":[["la volée accompagna il risultato dalla parte della rete","la mano a rete merita una riga di elogio"],["la mano a rete cerca un’altra occasione","la volée conserva il suo appuntamento con il riscatto"]],
    pallonetto:[["la fantasia del pallonetto trova il sorriso del risultato","con il pallonetto ha un biglietto da visita tutto suo"],["il pallonetto avrà un’altra pagina da scrivere","la fantasia resta il punto da cui ripartire"]],
    "uscita di parete":[["il dialogo con il vetro si chiude dalla parte vincente","l’uscita di parete resta la sua firma"],["il vetro conosce la strada della rivincita","l’uscita di parete è già pronta per un nuovo capitolo"]],
    difesa:[["la corsa ha ancora benzina per festeggiare","la difesa chiude il conto dalla parte giusta"],["la difesa prenota altri chilometri per la rivincita","le gambe avranno un nuovo capitolo da percorrere"]],
    tecnica:[["il gioco ordinato incassa anche il risultato","la precisione si accompagna alla vittoria"],["il taccuino resta aperto alla voce precisione","la tecnica avrà un’altra occasione per fare ordine"]],
    attacco:[["l’istinto offensivo si gode il risultato","la rete è un ottimo indirizzo per festeggiare"],["l’attacco avrà un’altra occasione per prendersi la rete","la vocazione offensiva non ha finito di scrivere la storia"]]
  };
  skills.forEach(s=>{const more=variations[s.name];if(more){s.win.push(...more[0]);s.loss.push(...more[1]);}});
  function skillFor(n,m){
    const p=profile(n);
    const cue=clean(m.note);
    const parts=cue.split(/[.!?;]|\s*,\s*/);
    const own=parts.filter(s=>mentions(s,n)).join(" ");
    return skills.find(s=>s.re.test(norm(own)))||
      skills.find(s=>s.re.test(norm([p?.shot,p?.style].join(" "))));
  }
  function facts(m){
    const sets=m.sets||[],win=m.winner==="b"?m.b:m.a,lose=m.winner==="b"?m.a:m.b;
    const wg=s=>m.winner==="b"?s[1]:s[0],lg=s=>m.winner==="b"?s[0]:s[1];
    const won=s=>wg(s)>lg(s);
    let count=0,dec=sets.length-1;sets.forEach((s,i)=>{if(won(s)&&++count===2)dec=i;});
    dec=Math.max(0,dec);
    const rally=sets.length>1&&!won(sets[0])&&dec>=2;
    const tight=sets.filter(s=>Math.abs(s[0]-s[1])<=2).length;
    const tb=sets.filter(s=>Math.max(...s)===7&&Math.min(...s)===6).length;
    return {sets,win,lose,w:join(win),l:join(lose),dec,rally,tight,tb,wg,lg};
  }
  function cueText(note,pick,roster){
    let s=clean(note);
    if(!s||/^(posizioni naturali|bertolini in posizione naturale|posizione naturale|nessun commento)/i.test(s))return "";
    s=s.replace(/\bnn\b/gi,"non").replace(/\bvs\b/gi,"contro")
      .replace(/\bsi innervosisce sempre\b/gi,"deve fare i conti anche con la tensione")
      .replace(/\b(?:l['’]hanno|la hanno) ribaltata\b/gi,"hanno completato la rimonta")
      .replace(/\b(?:l['’]ha|la ha) ribaltata\b/gi,"ha completato la rimonta")
      .replace(/\b(?:non ne prende una|non prende una palla)\b/gi,"fatica a trovare le misure")
      .replace(/\bfa un sacco di errori\b/gi,"accumula errori")
      .replace(/\basfaltano\b/gi,"superano con autorità");
    // Rewrite only clear, affirmative descriptions. Keep the rest of the supplied detail.
    const named=roster.filter(n=>mentions(s,n));
    if(named.length===1&&!/[;,!?]|\b(non|mai|senza|nessun|forse|ma|però|pero|mentre|e poi)\b/i.test(s)){
      const n=named[0],q=norm(s);
      if(/smash (forte|potente|potentissimo)|spacca.*pallin/.test(q))return pick([
        "Sul taccuino spicca lo smash di "+n+", colpo da tenere d’occhio.",
        "Lo smash di "+n+" si prende la prima riga della cronaca.",
        "Il braccio di "+n+" sullo smash merita una menzione speciale."
      ]);
      if(/accumula errori|sbaglia molto|troppi errori/.test(q))return pick([
        "Qualche errore di troppo per "+n+", che lascia punti preziosi per strada.",
        "Il taccuino registra diversi errori di "+n+"."
      ]);
      if(/si innervosisce|nervos[oa]|tension/.test(q))return pick([
        "Per "+n+" c’è da gestire anche la tensione.",
        "Nel racconto di "+n+" entra in gioco pure la tensione."
      ]);
      if(/pallonetto|lob/.test(q))return pick([
        "Il pallonetto di "+n+" è uno dei colpi segnalati in questa sfida.",
        "Tra i passaggi da raccontare ci sono i pallonetti di "+n+"."
      ]);
      if(/vol[eé]e|volee|volley/.test(q))return pick([
        "A rete spicca la volée di "+n+".",
        "La volée di "+n+" merita una riga sul taccuino."
      ]);
    }
    return sentence(s);
  }
  function sideOf(n){
    const roster=window.sportUpDrawRoster?.()||[];
    return roster.find(p=>norm(p.name)===norm(n))?.side||"";
  }
  // Le schede restano locali. Si usano solo categorie sportive per costruire
  // battute originali; nessun testo libero della scheda viene copiato.
  const banter={
    "vibora":[
      ["con la vibora ha mandato la palla a prendere una tangenziale. Il navigatore ha smesso di dare indicazioni.",
       "la vibora porta la firma. Gli avversari hanno ricevuto anche la ricevuta di ritorno.",
       "sulla vibora viaggia in prima classe. Altri stanno ancora cercando il binario."],
      ["la vibora resta nel catalogo dei grandi successi. Oggi il tabellone ha chiesto un aggiornamento.",
       "alla prossima vibora si consiglia di allegare anche i punti. La giuria accetta integrazioni.",
       "ha la vibora nel repertorio, ma oggi il risultato ha fischiettato un’altra canzone."]
    ],
    "smash":[
      ["sullo smash ha il piede pesante. Il vetro chiede il rimborso dell’assicurazione.",
       "quando alza il braccio il campo controlla di avere la copertura danni.",
       "con lo smash firma il successo. La palla ha chiesto ferie immediate."],
      ["lo smash ha prenotato un volo. Il tabellone ha cancellato il biglietto.",
       "il braccio prometteva fuochi d’artificio. Il risultato ha preferito il risparmio energetico.",
       "sullo smash il manuale consiglia potenza. Alla prossima pagina c’è scritto anche mira."]
    ],
    "volée":[
      ["a rete distribuisce volée come multe in centro. Oggi nessuno ha fatto ricorso.",
       "la volée è così composta che potrebbe presentarsi in giacca e cravatta.",
       "si prende la rete e lascia agli altri la fila per il turno."],
      ["la rete aveva preparato il posto fisso. Il risultato ha risposto con un contratto a termine.",
       "la volée aspetta il prossimo appuntamento. Stavolta magari confermare anche al tabellone.",
       "ha prenotato la rete, il punteggio ha trovato una sistemazione diversa."]
    ],
    "pallonetto":[
      ["con il pallonetto offre agli avversari una visita guidata al soffitto.",
       "i pallonetti hanno più piano di un condominio. Il successo è arrivato con vista panoramica.",
       "al pallonetto ha aggiunto il diritto di sorvolo. Gli altri possono presentare reclamo."],
      ["il pallonetto ha preso quota. Il risultato è rimasto al piano terra.",
       "la vista dall’alto è splendida. Per la coppa serve ancora un altro atterraggio.",
       "ha scelto il pallonetto panoramico. Il tabellone ha chiesto una versione più pratica."]
    ],
    "uscita di parete":[
      ["con il vetro ha un rapporto così stabile che manca solo il mutuo cointestato.",
       "l’uscita di parete è arrivata con la precisione di un appuntamento dal notaio.",
       "il vetro conosce il suo nome. Oggi ha firmato anche il risultato."],
      ["il vetro era disponibile. Il risultato aveva già preso un altro appuntamento.",
       "l’uscita di parete resta agli atti. Il tabellone ha respinto la pratica.",
       "ha ottimi rapporti con il vetro. Con il punteggio serve una mediazione."]
    ],
    "difesa":[
      ["recupera palloni che avevano già cambiato residenza. Gli avversari chiedono una pausa sindacale.",
       "la difesa allunga gli scambi fino a far venire nostalgia del riscaldamento.",
       "per passare la sua difesa serve una pratica edilizia in triplice copia."],
      ["la difesa ha lavorato gli straordinari. Il risultato non ha riconosciuto gli arretrati.",
       "recuperare recupera. Per recuperare il risultato servirà un’altra partita.",
       "le gambe hanno chiesto il cambio gomme. La coppa ha preso un’altra strada."]
    ],
    "tecnica":[
      ["porta ordine in campo. Dopo la partita probabilmente raddrizza anche le sedie.",
       "la tecnica è talmente in ordine che manca solo l’indice alfabetico.",
       "ha messo i colpi in fila e il risultato ha preso il numeretto."],
      ["la tecnica aveva compilato tutti i moduli. Il tabellone ha trovato un allegato mancante.",
       "ordine e precisione ci sono. Il risultato ha lasciato la scrivania in disordine.",
       "il gioco pulito merita il voto. Il punteggio ha restituito il compito con le correzioni."]
    ],
    "attacco":[
      ["ha trattato la rete come un posto riservato. Oggi nessuno ha contestato il parcheggio.",
       "l’istinto offensivo non conosce il limite dei trenta all’ora.",
       "si presenta a rete con la calma di chi ha già fatto cambiare le serrature."],
      ["l’attacco ha chiesto il possesso della rete. Il tabellone non ha concesso il rogito.",
       "il parcheggio a rete era prenotato. Il risultato ha lasciato la multa sul parabrezza.",
       "ha puntato la rete con decisione. Per il prossimo tentativo conviene leggere anche il cartello."]
    ]
  };
  function individual(m,f,pick){
    const used=new Set(),last=f.sets.at(-1),score=last?f.wg(last)+"-"+f.lg(last):"";
    const sweep=f.sets.length>=3&&f.sets.every(s=>f.wg(s)>f.lg(s));
    const gap=last?f.wg(last)-f.lg(last):0;
    return [...m.a,...m.b].map(n=>{
      const won=f.win.includes(n),side=sideOf(n),loc=side==="sinistra"?"a sinistra":side==="destra"?"a destra":"in campo";
      const p=profile(n),skill=skillFor(n,m),partner=(m.a.includes(n)?m.a:m.b).find(x=>x!==n);
      const mvp=m.mvp&&norm(m.mvp)===norm(n),q=norm([p?.style,p?.bio,p?.weakness,p?.anecdote].join(" "));
      let options=[];
      if(skill&&banter[skill.name])options.push(...banter[skill.name][won?0:1]);
      if(skill?.name==="vibora"&&/lungolinea/.test(norm(p?.shot)))options.push(...(won?["sulla vibora lungolinea ha lasciato il navigatore agli avversari. Strada chiusa.","la lungolinea è la sua corsia preferita. Gli altri chiedono il telepedaggio."]:["la lungolinea aveva tutte le indicazioni. Il risultato ha preso l’uscita successiva.","la vibora lungolinea ha prenotato il sorpasso. Stavolta il casello era chiuso."]));
      if(/maestr|coach|insegn/.test(q))options.push(...(won?[
        "ha distribuito la lezione. Gli avversari chiedono se almeno fosse previsto l’intervallo.",
        "la lezione è finita con il voto in mano al maestro. La classe chiede di vedere il programma."
      ]:[
        "per la prossima lezione conviene iscrivere anche il tabellone.",
        "la prossima lezione includerà un capitolo pratico sulla rivincita."
      ]));
      if(/permalos|nervos|agitato|agitata|innervos|psicologic|antipatic|burber|scontros/.test(q))options.push(...(won?[
        "oggi il tabellone non ha avuto il coraggio di discutere una chiamata.",
        "si prende la vittoria e concede all’arbitro immaginario un raro pomeriggio tranquillo."
      ]:[
        "il tabellone ha presentato un reclamo. La commissione è già convocata per la rivincita.",
        "per contestare il risultato servirà compilare il modulo in triplice copia."
      ]));
      if(/scaramanz|scaramant|ritual/.test(q))options.push(...(won?[
        "il rito porta fortuna anche al tabellone. Vietato cambiare la routine prima della prossima."
      ]:["il rito chiede una revisione straordinaria. Il tabellone non ha risposto alle convocazioni."]));
      if(mvp)options.unshift(...(won?[
        "si prende l’MVP. Gli altri ritirano il materiale didattico alla cassa.",
        "MVP della sfida. Per gli autografi rivolgersi al cambio campo."
      ]:["si prende l’MVP. Il premio di consolazione è ufficiale, la rivincita pure."]));
      if(won&&sweep&&gap>=4)options.push(
        "con "+partner+" chiude sul "+score+". Il terzo set è durato quanto una pratica già firmata.",
        loc+" si gode il "+score+" finale. Gli avversari chiedono il diritto di replica.");
      if(!won&&sweep&&gap>=4)options.push(
        "con "+partner+" incassa il "+score+" finale. Il modulo per la rivincita è già sul tavolo.",
        loc+" vede il "+score+" chiudere il conto. La recensione del terzo set sarà severa.");
      if(f.rally)options.push(...(won?[
        "con "+partner+" cambia il finale dopo il primo set. La sceneggiatura originale è stata cestinata."
      ]:["con "+partner+" aveva vinto il primo set. Il resto del copione era in un’altra cartella."]));
      options.push(...(won?[
        "con "+partner+" porta a casa la vittoria. La conferenza stampa al bar può cominciare.",
        loc+" si prende il risultato. Il curriculum verrà aggiornato all’aperitivo.",
        "insieme a "+partner+" firma il successo. Gli avversari chiedono una copia per il ricorso.",
        "con "+partner+" si mette in tasca il risultato. Il prossimo allenamento avrà il pubblico delle grandi occasioni.",
        "chiude con "+partner+" dalla parte giusta. Il microfono per il discorso è già pronto."
      ]:[
        "con "+partner+" prepara la rivincita. Il tabellone ha già respinto il primo ricorso.",
        loc+" lascia la vittoria agli altri. La conferenza stampa è stata rinviata per motivi di punteggio.",
        "insieme a "+partner+" porta a casa il materiale per il prossimo allenamento. Il trofeo ha preso un’altra strada.",
        "con "+partner+" ha ancora una pratica aperta. Al campo non accettano reclami dopo il cambio scarpe.",
        "si iscrive alla prossima sfida con "+partner+". La rivincita ha già più richieste del campo delle 13."
      ]));
      const topical=skill&&banter[skill.name]?banter[skill.name][won?0:1].concat(options.filter(x=>/lungolinea|telepedaggio|maestro|lezione/.test(x))):[];
      let line=pick(topical.length?topical:options);
      if(used.has(line))line=(topical.length?topical:options).find(x=>!used.has(x))||line;
      used.add(line);return {name:n,text:line};
    });
  }
  function compose(m){
    const f=facts(m),{w,l,win,lose,sets,dec,rally,tight,tb,wg,lg}=f;
    const pick=picker([m.date,...m.a,...m.b,JSON.stringify(sets),m.note,m.mvp].join("|"));
    let opening;
    if(rally)opening=pick([
      "Dopo il primo set di "+l+", "+w+" cambiano il corso della partita.",
      l+" si prendono il primo set, poi "+w+" riscrivono il finale con due parziali a favore.",
      "La rimonta porta la firma di "+w+", che recuperano dopo il primo parziale vinto da "+l+"."
    ]);
    else if(sets.length>=3&&sets.every(s=>wg(s)>lg(s))&&
      wg(sets.at(-1))-lg(sets.at(-1))>=4&&sets.every((s,i)=>i===0||wg(s)-lg(s)>=wg(sets[i-1])-lg(sets[i-1])))opening=pick([
      w+" aumentano il margine a ogni set contro "+l+". Il "+wg(sets.at(-1))+"-"+lg(sets.at(-1))+" finale è il titolo della giornata.",
      "Dal "+wg(sets[0])+"-"+lg(sets[0])+" iniziale al "+wg(sets.at(-1))+"-"+lg(sets.at(-1))+" conclusivo, "+w+" alzano il ritmo contro "+l+".",
      w+" prendono sempre più spazio nel tabellone. Per "+l+" il conto si chiude con un "+wg(sets.at(-1))+"-"+lg(sets.at(-1))+"."
    ]);
    else if(tight>=2)opening=pick([
      w+" superano "+l+" in una sfida dai margini ridotti.",
      "Tra un set e l’altro c’è poco spazio per distrarsi. "+w+" hanno la meglio su "+l+".",
      "Il tabellone resta in bilico a lungo, poi premia "+w+" contro "+l+"."
    ]);
    else if(sets.every(s=>wg(s)>lg(s)))opening=pick([
      w+" tengono il comando dei parziali contro "+l+".",
      "Una vittoria costruita set dopo set per "+w+" contro "+l+".",
      w+" si prendono la sfida con "+l+" senza cedere un parziale."
    ]);
    else opening=pick([
      w+" trovano la vittoria contro "+l+".",
      "La sfida tra "+w+" e "+l+" si chiude a favore dei primi.",
      "Il risultato premia "+w+" nel confronto con "+l+"."
    ]);
    const cue=cueText(m.note,pick,[...m.a,...m.b]);
    const summary=cue?cue+" "+opening:opening;
    const last=sets[dec]||[0,0],score=wg(last)+"-"+lg(last);
    const closing=sets.at(-1);
    const emphatic=closing&&sets.length>=3&&wg(closing)>lg(closing)&&wg(closing)-lg(closing)>=4;
    const key=emphatic?pick([
      "Il "+wg(closing)+"-"+lg(closing)+" del terzo set completa il successo di "+w+".",
      "Il finale dice "+wg(closing)+"-"+lg(closing)+": "+w+" chiudono la giornata in crescendo."
    ]):dec>=2?pick([
      "Il "+score+" del terzo set consegna la vittoria a "+w+".",
      "Tutto si decide nel terzo parziale, chiuso "+score+" da "+w+"."
    ]):pick([
      "Il "+score+" del secondo set mette al sicuro il successo di "+w+".",
      "Con il "+score+" del secondo set "+w+" si assicurano la vittoria."
    ]);
    const jokes=rally?[
      "Il primo set aveva scritto il titolo. "+w+" hanno chiesto una seconda edizione.",
      "A "+l+" il vantaggio iniziale non è bastato. La rivincita ha già un buon motivo per esistere.",
      "La sceneggiatura sembrava pronta dopo il primo set. "+w+" avevano un finale diverso."
    ]:emphatic?[
      "Il "+wg(closing)+"-"+lg(closing)+" finale ha tolto al tabellone il gusto del colpo di scena.",
      l+" avevano ancora margine per rispondere nei primi set. Il terzo ha chiuso anche il dibattito.",
      "Il terzo set ha risparmiato al cronista la fatica di cercare il finale."
    ]:tb?[
      "Con "+tb+" tie-break sul tabellone, anche il cronista ha tenuto la penna in tensione.",
      "Il tie-break ha il raro talento di far sembrare lunghissimo anche il tragitto verso il cambio campo.",
      "Il 7-6 è il numero preferito di chi ama la suspense. Oggi ha avuto il suo spazio."
    ]:tight>=2?[
      "Il margine è così piccolo che al tabellone servirebbe una lente d’ingrandimento.",
      "Nessuno aveva voglia di concedere sconti. Il cambio campo è stato il momento più tranquillo.",
      "La rivincita ha già tutte le credenziali per un altro capitolo."
    ]:dec>=2?[
      "Tre set per arrivare al verdetto. Il cronista ringrazia per il materiale in più.",
      "Il terzo set ha tolto al tabellone ogni possibilità di farci andare via in anticipo.",
      "La partita ha chiesto un capitolo supplementare e se l’è preso."
    ]:[
      "Il servizio omaggi oggi non ha lasciato molte tracce nel tabellino.",
      "Il cronista aveva preparato una pagina per il terzo set. È rimasta a prendere polvere.",
      "Il tabellone chiude il conto, la rivincita apre già il prossimo."
    ];
    return {version:4,summary,key,joke:pick(jokes),mvp:m.mvp||"Vince lo sport",players:individual(m,f,pick)};
  }
  function get(m){
    const saved=m.editorial;
    if(saved?.version===3||saved?.version===4){
      const c=compose(m);
      for(const k of ["summary","key","joke","mvp"])if(typeof saved[k]==="string"&&saved[k])c[k]=saved[k];
      // A local profile can enrich a previously saved review after import.
      const hasLocal=[...m.a,...m.b].some(n=>!!profile(n));
      if(saved.version===4&&!hasLocal&&Array.isArray(saved.players)&&saved.players.length===4)c.players=saved.players;
      return c;
    }
    let note=m.note||"";
    if(!note&&saved?.summary){
      const first=String(saved.summary).split(/(?<=[.!?])\s+/)[0]||"";
      if(first&&!/^(il ritmo|il tabellone|la sfida|dopo il primo|una vittoria|partono forte|il risultato|la rimonta porta)/i.test(first))note=first;
    }
    return compose(Object.assign({},m,{note}));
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
    d.innerHTML='<summary>Anteprima della cronaca</summary><p class="editorial-hint">Seleziona i giocatori e inserisci i tre set per vedere la bozza.</p><div class="editorial-fields" hidden><label>Cronaca<textarea data-field="summary" maxlength="400"></textarea></label><label>Momento chiave<textarea data-field="key" maxlength="220"></textarea></label><label>Nota finale<textarea data-field="joke" maxlength="220"></textarea></label><button type="button" class="secondary editorial-reset">RIPRISTINA LA BOZZA</button></div>';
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