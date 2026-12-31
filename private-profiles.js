/* Local-only profiles. No player biographies are distributed with the site. */
(function(){
  "use strict";
  const key="sportup-private-profiles-v1";
  let data={};try{data=JSON.parse(localStorage.getItem(key)||"{}")}catch(_){}
  const fields=["name","bio","position","shot","weakness","style","anecdote","winLine","lossLine"];
  function get(n){
    if(Object.prototype.hasOwnProperty.call(data,n))return data[n];
    const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
    const q=norm(n),matches=Object.keys(data).filter(k=>norm(k)===q||norm(k).split(/\s+/).at(-1)===q||q.split(/\s+/).at(-1)===norm(k));
    return matches.length===1?data[matches[0]]:null;
  }
  function line(n,won){const p=get(n);return (won?p?.winLine:p?.lossLine)||(won?"porta a casa la vittoria.":"avrà occasione di rifarsi alla prossima.")}
  function init(){
    const input=document.getElementById("privateProfilesImport"),status=document.getElementById("privateProfilesStatus");if(!input)return;
    const update=()=>{status.textContent=Object.keys(data).length+" schede private su questo browser."};update();
    input.addEventListener("change",async()=>{const f=input.files[0];if(!f)return;
      try{const parsed=JSON.parse(await f.text());if(parsed.version!==1||!parsed.players||typeof parsed.players!=="object")throw Error();
        const next={};for(const [n,p] of Object.entries(parsed.players)){if(!/^[A-Za-zÀ-ÿ '’-]{1,60}$/.test(n)||!p||typeof p!=="object")throw Error();next[n]={};for(const k of fields)if(typeof p[k]==="string")next[n][k]=p[k].slice(0,2000);}
        const merged=Object.assign({},data,next);localStorage.setItem(key,JSON.stringify(merged));data=merged;update();
      }catch(_){status.textContent="File non valido o memoria locale non disponibile."}input.value="";
    });
  }
  window.SportUpPrivateProfiles={get,line};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();