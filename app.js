/* Zapatos · lógica de la app. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
/* ===================== ESTADO ===================== */
const KEY="zapatos.v1";
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{const j=JSON.stringify(v);if(localStorage.getItem(k)===j)return true;localStorage.setItem(k,j);return true}catch(e){return false}}};
const SCHEMA=1;
const str=v=>typeof v==="string"?v:"";
const isObj=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
const arr=v=>Array.isArray(v)?v:[];
const uid=()=>"z"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const idOK=v=>str(v).replace(/[^A-Za-z0-9_-]/g,"").slice(0,40);
const tipoOK=k=>TIPOS.some(t=>t[0]===k)?k:"otro";
const usosOK=l=>[...new Set(arr(l).map(str).filter(k=>USOS.some(t=>t[0]===k)))];
const usoNombre=k=>(USOS.find(t=>t[0]===k)||["",""])[1];
const usosTxt=s=>s.uses.map(usoNombre).filter(Boolean).join(", ");
const usa=(s,f,id)=>f==="use"?s.uses.includes(id):s[f]===id;
const marcaOK=k=>MARCAS.some(t=>t[0]===k)?k:"";
const marcaNombre=k=>(MARCAS.find(t=>t[0]===k)||["",""])[1];
// Enlace de la marca: su web oficial si es de fábrica y no se ha renombrado; si no, una búsqueda en Google
function marcaWeb(k){const t=MARCAS.find(x=>x[0]===k);if(!t)return null;const f=BASE.brand.find(x=>x[0]===k);
  if(f&&WEBS[k]&&f[1]===t[1])return {url:WEBS[k],txt:`Web de ${t[1]} ↗`};
  return {url:"https://www.google.com/search?q="+encodeURIComponent(t[1]+" calzado"),txt:`Buscar ${t[1]} en Google ↗`}}
const tempOK=k=>TEMPORADAS.some(t=>t[0]===k)?k:"";
const tempNombre=k=>(TEMPORADAS.find(t=>t[0]===k)||["",""])[1];
const tipoNombre=k=>(TIPOS.find(t=>t[0]===k)||TIPOS[TIPOS.length-1])[1];
const blank=()=>({schema:SCHEMA,places:[],shoes:[]});
// Categorías editables: TIPOS, USOS y TEMPORADAS son listas vivas; BASE guarda las de fábrica
const BASE={kind:TIPOS.map(t=>t.slice()),use:USOS.map(t=>t.slice()),season:TEMPORADAS.map(t=>t.slice()),brand:MARCAS.map(t=>t.slice())};
function limpiaLista(v,base,esTipo){
  const l=[];
  if(Array.isArray(v)){const vistos=new Set();v.forEach(t=>{if(!Array.isArray(t))return;const id=idOK(t[0]),n=str(t[1]).trim().slice(0,40);if(id&&n&&!vistos.has(id)){vistos.add(id);l.push([id,n])}})}
  else base.forEach(t=>l.push(t.slice()));
  if(esTipo){const i=l.findIndex(t=>t[0]==="otro"),o=i>=0?l.splice(i,1)[0]:["otro","Otro"];l.push(o)}
  return l;
}
function aplicaCats(c){const k=isObj(c)?c:{};[[TIPOS,"kind",true],[USOS,"use",false],[TEMPORADAS,"season",false],[MARCAS,"brand",false]].forEach(([L,key,tipo])=>{const n=limpiaLista(k[key],BASE[key],tipo);L.length=0;L.push(...n)})}
const copiaCats=()=>({kind:TIPOS.map(t=>t.slice()),use:USOS.map(t=>t.slice()),season:TEMPORADAS.map(t=>t.slice()),brand:MARCAS.map(t=>t.slice())});
// Valida cualquier copia o dato guardado: ids únicos, textos recortados, sitios que existen
function normalize(o){
  aplicaCats(isObj(o)?o.cats:null);
  const b=blank();b.cats=copiaCats();if(!isObj(o))return b;
  const pid=new Set();
  b.places=arr(o.places).filter(isObj).map(p=>({id:idOK(p.id)||uid(),name:str(p.name).trim().slice(0,60)})).filter(p=>p.name&&!pid.has(p.id)&&pid.add(p.id));
  const sid=new Set();
  b.shoes=arr(o.shoes).filter(isObj).map(s=>({id:idOK(s.id)||uid(),name:str(s.name).trim().slice(0,80),kind:tipoOK(s.kind),season:tempOK(s.season),brand:marcaOK(s.brand),uses:usosOK(arr(s.uses).concat(s.use?[s.use]:[])),color:str(s.color).trim().slice(0,40),who:str(s.who).trim().slice(0,40),note:str(s.note).trim().slice(0,300),place:pid.has(str(s.place))?s.place:"",foto:s.foto===true,t:Number.isFinite(s.t)?s.t:0,spot:str(s.spot).trim().slice(0,60),fav:arr(s.fav).map(str)}))
    .filter(s=>!sid.has(s.id)&&sid.add(s.id)).map(s=>{if(!s.name)s.name=tipoNombre(s.kind);s.fav=[...new Set(s.fav)].filter(k=>s.uses.includes(k));return s});
  return b;
}
// Mezcla de tres (1.18): lo cambiado en «mia» respecto a «base» se pone sobre «otra», dato a dato.
// Sirve para dos ventanas abiertas a la vez y para que «Deshacer» deshaga solo su acción.
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function mezclaLista(base,mia,otra){
  const B=new Map(arr(base).map(x=>[x.id,x])),M=new Map(arr(mia).map(x=>[x.id,x])),O=new Map(arr(otra).map(x=>[x.id,x])),out=[];
  new Set([...M.keys(),...O.keys()]).forEach(id=>{const b=B.get(id),m=M.get(id),o=O.get(id);
    if(!m){if(!b||!o)out.push(o);return}
    if(!o){if(!b||!igual(b,m))out.push(m);return}
    const r=Object.assign({},o);Object.keys(m).forEach(k=>{if(!b||!igual(b[k],m[k]))r[k]=m[k]});out.push(r)});
  return out;
}
function mezcla(base,mia,otra){
  const bc=isObj(base.cats)?base.cats:{},mc=isObj(mia.cats)?mia.cats:{},cats=Object.assign({},isObj(otra.cats)?otra.cats:{});
  Object.keys(mc).forEach(k=>{if(!igual(bc[k],mc[k]))cats[k]=mc[k]});
  return {schema:SCHEMA,places:mezclaLista(base.places,mia.places,otra.places),shoes:mezclaLista(base.shoes,mia.shoes,otra.shoes),cats};
}
const lee=raw=>{try{const o=JSON.parse(raw);return isObj(o)&&Array.isArray(o.shoes)?o:null}catch(e){return null}};
const leeRaw=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
// ULT: el texto guardado que esta ventana conoce. Si al guardar hay otro, lo ha escrito otra ventana
let ULT=leeRaw();
// Datos ilegibles: se apartan tal cual (no se pisan) y se avisa; las fotos no se tocan
if(ULT!=null&&!lee(ULT)){const mal=ULT;try{localStorage.removeItem(KEY);localStorage.setItem(KEY+".danado",mal)}catch(e){}ULT=null}
let DANADO=false;try{DANADO=localStorage.getItem(KEY+".danado")!=null}catch(e){}
let S=normalize(ULT==null?{}:lee(ULT));
let ui={tab:S.shoes.length?"hoy":"zapatos",q:"",fp:"*",fk:"*",fw:"*",ft:"*",fu:"*",fb:"*",uso:"",todos:false,estOff:false};
let PREF=Object.assign({theme:"auto",fs:"m"},store.get(KEY+".pref",{}));
let UIS=store.get(KEY+".ui",{});if(!isObj(UIS))UIS={};
let saveOk=true;
function avisoGuardado(){const a=document.getElementById("aviso-guardado");if(a)a.hidden=saveOk;document.body.classList.toggle("warn",!saveOk)}
function guarda(){
  let j=JSON.stringify(S);if(j===ULT)return true;
  try{const cur=localStorage.getItem(KEY);
    if(cur!=null&&cur!==ULT&&cur!==j){const o=lee(cur);if(o){S=normalize(mezcla(lee(ULT)||{},S,o));j=JSON.stringify(S);cargaFotos()}}
    if(cur!==j)localStorage.setItem(KEY,j);ULT=j;return true}catch(e){return false}
}
const save=()=>{const ok=guarda();if(ok!==saveOk){saveOk=ok;avisoGuardado()}return ok};
// Trae lo que haya guardado otra ventana. Con el editor abierto no se repinta (no se pierde lo escrito)
function sincroniza(){
  const cur=leeRaw();if(cur==null||cur===ULT)return;
  const o=lee(cur);if(!o)return;
  if(JSON.stringify(S)!==ULT){save()}else{S=normalize(o);ULT=cur}
  render();if(recargaHoja&&!ED&&!CATK)recargaHoja();cargaFotos();
}
addEventListener("storage",e=>{if(e.key===KEY)sincroniza()});
const savePref=()=>store.set(KEY+".pref",PREF);
const saveUIS=()=>store.set(KEY+".ui",UIS);
if(!PREF.since){PREF.since=Date.now();savePref()}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const hoy=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const pares=n=>n+(n===1?" par":" pares");
const sitio=id=>S.places.find(p=>p.id===id);
const nombreSitio=id=>{const p=sitio(id);return p?p.name:"Sin sitio"};
const parDe=id=>S.shoes.find(s=>s.id===id);
const delSitio=id=>S.shoes.filter(s=>s.place===id);

/* ===================== HOY: ELEGIR ZAPATOS SEGÚN EL USO (1.6) ===================== */
const estacion=()=>{const m=new Date().getMonth()+1;return m>=4&&m<=9?"verano":"invierno"};
// Solo se descartan los de la otra estación (verano/invierno); «todo el año» y sin indicar siempre valen
function cuadraTemp(s){if(ui.estOff)return true;const e=estacion();if(!TEMPORADAS.some(t=>t[0]===e))return true;return !((s.season==="verano"||s.season==="invierno")&&s.season!==e)}
const lugarTxt=s=>s.place?nombreSitio(s.place)+(s.spot?" · "+s.spot:""):"Sin sitio";
// Orden: tu primera opción y por nombre
function cmpUso(uso){return (a,b)=>(b.fav.includes(uso)?1:0)-(a.fav.includes(uso)?1:0)||a.name.localeCompare(b.name,"es")}
function dondeHTML(s,gran){
  const g=gran?" dg":"";
  return `<span class="donde${s.place?"":" sin"}${g}">${IC.pin}<span>${esc(lugarTxt(s))}</span></span>`;
}
function foco(sel){setTimeout(()=>{const e=document.querySelector(sel);e&&e.focus()},30)}
function refocoPar(id){foco(`[data-par="${id}"]`)}
function tarjetaRes(s,uso){
  const f=foto(s),ins=[];
  if(s.fav.includes(uso))ins.push(`<span class="badge"><span aria-hidden="true">★ </span>Tu primera opción</span>`);
  const det=[marcaNombre(s.brand),tipoNombre(s.kind),s.color].filter(Boolean).join(" · ");
  const nm=esc(s.name);
  return `<div class="res"><button class="par grande" data-par="${s.id}"><span class="foto">${f?`<img src="${f}" alt="">`:phFoto(s)}</span>
    <span class="datos"><b>${nm}</b>${SEP}${dondeHTML(s,true)}${ins.length?SEP+`<span class="insig">${ins.join(" ")}</span>`:""}${SEP}<span class="det">${esc(det)}</span></span><span class="chev">${IC.chev}</span></button></div>`;
}
function fila(s,acc,sub){const f=foto(s);
  return `<div class="fila"><button class="main" data-par="${s.id}"><span class="foto">${f?`<img src="${f}" alt="">`:phFoto(s)}</span><span class="t"><b>${esc(s.name)}</b>${SEP}<span class="det">${sub}</span></span></button>${acc}</div>`}
function vistaInicio(){
  let h=`<p class="sub">¿Para qué son los zapatos que buscas?</p><div class="usos">`+USOS.map(([k,n])=>{
    const tot=S.shoes.filter(s=>s.uses.includes(k)),ok=tot.filter(cuadraTemp).length;
    const t=!tot.length?"Ningún par apuntado":ok?pares(ok):"Ninguno de esta época";
    return `<button class="uso${tot.length?"":" vacio"}" data-vuso="${k}"><span class="ico" aria-hidden="true">${IC["u_"+k]||IC.zapatos}</span><span class="tx"><b>${esc(n)}</b><span>${t}</span></span><span class="chev" aria-hidden="true">${IC.chev}</span></button>`}).join("")+`</div>`;
  return h+`<p class="nada0" style="margin-top:14px"><button class="link" data-tab="zapatos">Ver todos mis zapatos</button></p>`;
}
function vistaUso(k){
  const todos=S.shoes.filter(s=>s.uses.includes(k)),L=todos.filter(cuadraTemp).sort(cmpUso(k)),oc=todos.length-L.length,est=estacion();
  const nu=esc(usoNombre(k));
  let h=`<div class="tgs">`+(TEMPORADAS.some(t=>t[0]===est)?`<button class="tog" data-estac="1" aria-pressed="${!ui.estOff}">Solo de ${esc(tempNombre(est).toLowerCase())} y todo el año</button>`:"")+`</div>`;
  if(!todos.length)return h+`<div class="card hueco"><h2 style="margin-top:0">No tienes ningún par para «${nu}»</h2><p>Apunta un par nuevo con este uso, o añade este uso a uno que ya tengas (en su ficha, «Editar»).</p>
    <button class="btn primary" data-add-uso="${k}">Añadir un par para este uso</button> <button class="btn" data-uso-volver="1">Ver los demás usos</button></div>`;
  if(!L.length)return h+`<div class="card hueco"><h2 style="margin-top:0">Ningún par de «${nu}» es de esta época</h2><p>Tienes ${pares(todos.length)} para este uso, pero son de otra temporada.</p><button class="btn primary" data-estac="1">Ver también los de otra temporada</button></div>`;
  const lista=L;
  h+=`<p class="cuenta" aria-live="polite"><span><b>${pares(L.length)}</b></span>${oc?`<span>${oc} de otra temporada oculto${oc===1?"":"s"}</span>`:""}</p>`;
  h+=lista.map(s=>tarjetaRes(s,k)).join("");
  return h;
}
function vistaHoy(){
  if(ui.uso&&!USOS.some(t=>t[0]===ui.uso))ui.uso="";
  const k=ui.uso;
  if(!S.shoes.length)return `<h1 id="titulo" tabindex="-1">Hoy</h1>`+avisoDatos()+installBannerHTML()+`<div class="card bienvenida"><div class="gran">${IC.zapatos}</div><h2 style="margin-top:0">Aquí elegirás qué ponerte</h2><p>Cuando apuntes tus zapatos verás aquí los que valen para cada uso y dónde están.</p><button class="btn primary" id="add-par">Añadir mi primer par</button></div>`;
  const n=S.shoes.length;
  return cabOsc(k?esc(usoNombre(k)):"Hoy",k?"":cabNum(n,n===1?"par":"pares"),k?`<button class="link volver" data-uso-volver="1"><span aria-hidden="true">← </span>Todos los usos</button>`:"")+(k?vistaUso(k):avisoDatos()+installBannerHTML()+avisoCopia()+vistaInicio());
}
function foto(s){return FOTOS[s.id]||""}
let recargaHoja=null;
// Deshacer: guarda una foto del estado antes de la acción y la restaura si se toca «Deshacer»
function conDeshacer(msg,fn){
  const antes=JSON.stringify(S);fn();save();render();if(recargaHoja)recargaHoja();
  const desp=JSON.stringify(S);
  toast(msg,{label:"Deshacer",fn:()=>{S=normalize(mezcla(JSON.parse(desp),JSON.parse(antes),S));save();render();if(recargaHoja)recargaHoja();toast("Deshecho")}});
}
function toast(msg,act){const t=$("#toast"),sp=document.createElement("span");sp.textContent=msg;t.replaceChildren(sp);t.classList.remove("act");
  if(act){const b=document.createElement("button");b.className="toast-act";b.textContent=act.label;b.addEventListener("click",()=>{t.classList.remove("on");act.fn()});t.append(b);t.classList.add("act")}
  t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove("on"),act?act.ms||4500:2600)}
function verCmp(a,b){const x=String(a).split(".").map(Number),y=String(b).split(".").map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0}
function download(name,content,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.tabIndex=-1;a.setAttribute("aria-hidden","true");document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

/* ===================== FOTOS (IndexedDB) ===================== */
// Las fotos no caben en localStorage: se guardan aparte, una por par, y se cargan todas al abrir.
const FOTOS={};
const DB={db:null,
  abrir(){return new Promise(res=>{try{const r=indexedDB.open("zapatos-fotos",1);r.onupgradeneeded=()=>r.result.createObjectStore("f");r.onsuccess=()=>{this.db=r.result;res(true)};r.onerror=()=>res(false);r.onblocked=()=>res(false)}catch(e){res(false)}})},
  op(modo,fn){return new Promise(res=>{if(!this.db)return res(false);try{const t=this.db.transaction("f",modo),st=t.objectStore("f");let out=true;const rq=fn(st);if(rq&&"result" in rq)rq.onsuccess=()=>{out=rq.result};t.oncomplete=()=>res(out);t.onerror=t.onabort=()=>res(false)}catch(e){res(false)}})},
  poner(id,v){return this.op("readwrite",st=>st.put(v,id))},
  quitar(id){return this.op("readwrite",st=>st.delete(id))},
  vaciar(){return this.op("readwrite",st=>st.clear())},
  // Cambia todas las fotos de una vez: o entran todas o se queda lo que había
  sustituir(m){return this.op("readwrite",st=>{st.clear();Object.keys(m).forEach(k=>st.put(m[k],k))})},
  todas(){return new Promise(res=>{if(!this.db)return res({});try{const m={},rq=this.db.transaction("f","readonly").objectStore("f").openCursor();rq.onsuccess=()=>{const c=rq.result;if(c){m[c.key]=c.value;c.continue()}else res(m)};rq.onerror=()=>res(m)}catch(e){res({})}})}
};
// Fotos por borrar: solo se borran al abrir las de pares quitados a propósito, nunca «las que sobran»
const pap=()=>arr(store.get(KEY+".papelera",[])).map(str).filter(Boolean);
function aPapelera(id){store.set(KEY+".papelera",[...new Set(pap().concat(id))])}
function dePapelera(id){const l=pap();if(l.includes(id))store.set(KEY+".papelera",l.filter(x=>x!==id))}
let HUERF=[],fotosListas=false,ocupado=false;
// Trae del almacén las fotos de los pares que aún no la tienen en memoria
async function cargaFotos(){
  const faltan=S.shoes.filter(s=>s.foto&&!FOTOS[s.id]);if(!fotosListas||!faltan.length)return;
  const m=await DB.todas();let n=0;faltan.forEach(s=>{if(m[s.id]&&!FOTOS[s.id]){FOTOS[s.id]=m[s.id];n++}});
  if(n&&$("#sheet").hidden)render();
}
function recuperaFotos(){
  const ids=HUERF.slice();HUERF=[];
  DB.todas().then(m=>{let n=0;ids.forEach(id=>{if(!m[id]||parDe(id))return;n++;FOTOS[id]=m[id];S.shoes.push({id,name:"Par recuperado "+n,kind:"otro",season:"",brand:"",uses:[],color:"",who:"",note:"",place:"",foto:true,t:Date.now(),spot:"",fav:[]})});
    save();render();toast(`${pares(n)} con su foto, de vuelta`)});
}
function avisoDatos(){
  let h="";
  if(DANADO)h+=`<div class="aviso fino" role="alert"><span><b>No se han podido leer tus datos guardados.</b> Si tienes una copia de seguridad, restáurala en Ajustes. Lo que había está apartado, sin borrar.</span><button class="btn primary" data-tab="ajustes">Ir a Ajustes</button><button class="btn" id="dan-baja">Descargar lo apartado</button><button class="btn" id="dan-x">No avisar más</button></div>`;
  if(HUERF.length)h+=`<div class="aviso fino"><span><b>Hay ${HUERF.length===1?"una foto":HUERF.length+" fotos"} sin su par.</b> Puedes recuperarlas como pares sin nombre.</span><button class="btn primary" id="hue-rec">Recuperar</button><button class="btn" id="hue-x">Borrarlas</button></div>`;
  return h;
}
// Reduce la foto (lado largo 900 px, JPEG) para que ocupe poco y se vea bien en la lista
async function prepararFoto(file){
  let bmp;
  try{bmp=await createImageBitmap(file,{imageOrientation:"from-image"})}catch(e){
    bmp=await new Promise((ok,ko)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=ko;im.src=URL.createObjectURL(file)})}
  const w=bmp.width||bmp.naturalWidth,h=bmp.height||bmp.naturalHeight,k=Math.min(1,900/Math.max(w,h));
  const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(bmp,0,0,c.width,c.height);
  if(bmp.close)bmp.close();
  return c.toDataURL("image/jpeg",.8);
}

/* ===================== APARIENCIA ===================== */
const THEMES=[["auto","Automático"],["light","Claro"],["dark","Oscuro"]];
const FS=[["s","Pequeña",.92],["m","Normal",1],["l","Grande",1.12],["xl","Muy grande",1.25]];
const mqDark=matchMedia("(prefers-color-scheme: dark)");
function applyLook(){
  const dark=PREF.theme==="dark"||(PREF.theme==="auto"&&mqDark.matches);
  document.documentElement.dataset.theme=dark?"dark":"light";
  document.documentElement.style.setProperty("--fs",(FS.find(f=>f[0]===PREF.fs)||FS[1])[2]);
}
mqDark.addEventListener&&mqDark.addEventListener("change",applyLook);
applyLook();

/* ===================== ICONOS ===================== */
const SVGA='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const IC={
  zapatos:`<svg ${SVGA}><path d="M3 18v-4.5c2.2 0 3.7-1.3 4.4-4l2.6 1.7c1.2.8 2.6 1.3 4.2 1.5 2.4.3 4.2 1.4 4.8 3.3V18z"/><path d="M3 18h18"/><path d="M11 11.3l1.2-1.6M13.3 12.3l1.1-1.5"/></svg>`,
  hoy:`<svg ${SVGA}><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>`,
  sitios:`<svg ${SVGA}><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>`,
  ajustes:`<svg ${SVGA}><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>`,
  pin:`<svg ${SVGA}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>`,
  buscar:`<svg ${SVGA}><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>`,
  mas:`<svg ${SVGA}><path d="M12 5v14M5 12h14"/></svg>`,
  cuad:`<svg ${SVGA}><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>`,
  lista:`<svg ${SVGA}><path d="M4 6h16M4 12h16M4 18h16"/></svg>`,
  chev:`<svg ${SVGA}><path d="M9 6l6 6-6 6"/></svg>`,
  u_diario:`<svg ${SVGA}><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/></svg>`,
  u_casa:`<svg ${SVGA}><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>`,
  u_trabajo:`<svg ${SVGA}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18"/></svg>`,
  u_vestir:`<svg ${SVGA}><path d="M9.5 3h5l-1 3 1.7 12-3.2 3-3.2-3L10.5 6z"/><path d="M10.2 6h3.6"/></svg>`,
  u_deporte:`<svg ${SVGA}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,
  u_campo:`<svg ${SVGA}><path d="M3 19l6-11 4 7 2-3 6 7z"/></svg>`,
  u_playa:`<svg ${SVGA}><circle cx="12" cy="9" r="3.5"/><path d="M12 2.5V4M5.5 5l1 1M18.5 5l-1 1M3 18c1.5 0 1.5-1.3 3-1.3s1.5 1.3 3 1.3 1.5-1.3 3-1.3 1.5 1.3 3 1.3 1.5-1.3 3-1.3 1.5 1.3 3 1.3M3 21c1.5 0 1.5-1.3 3-1.3s1.5 1.3 3 1.3 1.5-1.3 3-1.3 1.5 1.3 3 1.3 1.5-1.3 3-1.3 1.5 1.3 3 1.3"/></svg>`,
  u_lluvia:`<svg ${SVGA}><path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 3V2M12 12v6a2 2 0 0 0 4 0"/></svg>`,
  brujula:`<svg ${SVGA}><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>`,
  marca:`<svg ${SVGA}><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/></svg>`,
  camara:`<svg ${SVGA}><path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>`,
  baja:`<svg ${SVGA}><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>`,
  sube:`<svg ${SVGA}><path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/></svg>`,
  candado:`<svg ${SVGA}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`,
  recarga:`<svg ${SVGA}><path d="M20 5v5h-5M4 19v-5h5M5.6 9A7.5 7.5 0 0 1 19 10M18.4 15A7.5 7.5 0 0 1 5 14"/></svg>`,
  chispas:`<svg ${SVGA}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/></svg>`,
  mail:`<svg ${SVGA}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`,
  movil:`<svg ${SVGA}><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>`,
  atras:`<svg ${SVGA}><path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg>`,
  rayo:`<svg ${SVGA}><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>`,
  tirita:`<svg ${SVGA}><path d="M4.5 15.5l11-11a3.5 3.5 0 0 1 5 5l-11 11a3.5 3.5 0 0 1-5-5z"/><path d="M9 9l6 6"/></svg>`,
  papelera:`<svg ${SVGA}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>`,
  check:`<svg ${SVGA}><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  lapiz:`<svg ${SVGA}><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/></svg>`,
  equis:`<svg ${SVGA}><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  caja:`<svg ${SVGA}><path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/></svg>`,
  imagen:`<svg ${SVGA}><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/></svg>`
};
const SIL={
  sneaker:`<path d="M8 44V36Q8 33 11 32L30 28Q36 24 40 16L50 20Q56 28 70 30Q90 32 93 42V46Q93 48 90 48H11Q8 48 8 44Z"/><path d="M8 42H93M42 22l4 6M48 24l4 6"/>`,
  boot:`<path d="M22 6H46V30Q46 34 52 36L82 42Q90 44 90 50V52Q90 54 88 54H18Q16 54 16 52Z"/><path d="M16 48H90M24 16H46"/>`,
  sandal:`<path d="M6 46Q6 42 12 42H90Q96 42 94 47Q92 52 86 52H14Q6 52 6 46Z"/><path d="M30 42Q42 20 56 42M62 42Q70 28 80 42"/>`,
  loafer:`<path d="M8 46V38Q8 34 14 33L36 30Q44 28 50 22Q60 22 72 30Q92 34 93 44V48H10Q8 48 8 46Z"/><path d="M8 46H93M52 28q6 6 14 4"/>`
};
// Qué silueta dibuja cada tipo cuando el par no tiene foto
const SIL_DE={deportivas:"sneaker",casual:"sneaker",barefoot:"sneaker",vestir:"loafer",mocasines:"loafer",nauticos:"loafer",alpargatas:"loafer",zuecos:"loafer",casa:"loafer",
  botines:"boot",botas:"boot",montana:"boot",agua:"boot",nieve:"boot",trabajo:"boot",sandalias:"sandal",chanclas:"sandal"};
const silueta=k=>`<svg viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="sil">${SIL[SIL_DE[k]||"sneaker"]}</svg>`;
const phFoto=s=>s&&s.kind?silueta(s.kind):IC.zapatos;
function renderTabs(){
  const t=[["hoy","Hoy"],["zapatos","Zapatos"],["sitios","Sitios"],["ajustes","Ajustes"]];
  $("#tabs").innerHTML=t.map(([k,l])=>`<button data-tab="${k}" ${ui.tab===k?'aria-current="page"':""}>${IC[k]}<span>${l}</span></button>`).join("");
}
function fabCompacto(){const f=$("#fab");if(f)f.classList.toggle("chico",scrollY>60)}
addEventListener("scroll",fabCompacto,{passive:true});
function renderFab(){
  const f=$("#fab");
  if(ui.tab==="ajustes"||ui.tab==="hoy"){f.hidden=true;return}
  f.hidden=false;f.id="fab";f.dataset.fab=ui.tab;
  const t=ui.tab==="sitios"?"Añadir sitio":"Añadir par";f.innerHTML=`${IC.mas}<span>${t}</span>`;f.setAttribute("aria-label",t);fabCompacto();
}

/* ===================== VISTAS ===================== */
const SEP=`<span class="sr">. </span>`;
function tarjetaPar(s){
  const f=foto(s),det=[marcaNombre(s.brand),tipoNombre(s.kind),usosTxt(s),tempNombre(s.season),s.color,s.who].filter(Boolean).join(" · ");
  const donde=dondeHTML(s,false);
  return `<button class="par" data-par="${s.id}"><span class="foto">${f?`<img src="${f}" alt="">`:phFoto(s)}</span>
    <span class="datos"><b>${esc(s.name)}</b>${SEP}${donde}${SEP}<span class="det">${esc(det)}</span></span><span class="chev">${IC.chev}</span></button>`;
}
const cabOsc=(t,der,extra)=>`<div class="cab-osc"><div class="cab-fila"><h1 id="titulo" tabindex="-1">${t}</h1>${der||""}</div>${extra||""}</div>`;
const cabNum=(n,txt)=>`<p class="cab-num"><b>${n}</b><span>${txt}</span></p>`;
function tarjetaGrid(s){
  const f=foto(s),det=[marcaNombre(s.brand),tipoNombre(s.kind),usosTxt(s),tempNombre(s.season),s.color,s.who].filter(Boolean).join(" · ");
  return `<button class="par tg" data-par="${s.id}"><span class="foto">${f?`<img src="${f}" alt="">`:phFoto(s)}</span>
    <span class="datos"><b>${esc(s.name)}</b>${SEP}${dondeHTML(s,false)}${SEP}<span class="det">${esc(det)}</span></span></button>`;
}
function filtrados(){
  const q=norm(ui.q).split(/\s+/).filter(Boolean);
  return S.shoes.filter(s=>{
    if(ui.fp!=="*"&&s.place!==ui.fp)return false;
    if(ui.fk!=="*"&&s.kind!==ui.fk)return false;
    if(ui.fw!=="*"&&s.who!==ui.fw)return false;
    if(ui.fb!=="*"&&s.brand!==ui.fb)return false;
    if(ui.ft!=="*"&&s.season!==ui.ft)return false;
    if(ui.fu!=="*"&&!s.uses.includes(ui.fu))return false;
    if(!q.length)return true;
    const txt=norm([s.name,marcaNombre(s.brand),tipoNombre(s.kind),tempNombre(s.season),usosTxt(s),s.color,s.who,s.note,nombreSitio(s.place),s.spot].join(" "));
    return q.every(w=>txt.includes(w));
  }).sort((a,b)=>a.name.localeCompare(b.name,"es"));
}
const FILTROS=[["fp","Sitio"],["fk","Tipo"],["fu","Uso"],["ft","Temporada"],["fb","Marca"],["fw","De quién"]];
function nombreFiltro(k){
  const v=ui[k];
  if(k==="fp")return v===""?"Sin sitio":nombreSitio(v);
  if(k==="fk")return tipoNombre(v);
  if(k==="fu")return usoNombre(v);
  if(k==="ft")return tempNombre(v);
  if(k==="fb")return marcaNombre(v);
  return v;
}
const filtrosActivos=()=>FILTROS.map(f=>f[0]).filter(k=>ui[k]!=="*");
function listaHTML(){
  const L=filtrados(),n=S.shoes.length,act=filtrosActivos().length>0||norm(ui.q).trim()!=="";
  if(!L.length)return `<p class="nada">${act?"Ningún par coincide con la búsqueda o los filtros.":""}</p>${act?`<p class="nada0"><button class="btn" data-qfall="1">Quitar búsqueda y filtros</button></p>`:""}`;
  const usados=new Set(S.shoes.map(s=>s.place).filter(Boolean)).size,sin=S.shoes.filter(s=>!s.place).length;
  const cab=L.length!==n?`${L.length} de ${pares(n)}`:`<b>${pares(n)}</b> en ${usados} ${usados===1?"sitio":"sitios"}`;
  return `<p class="cuenta" aria-live="polite"><span>${cab}</span>${sin&&L.length===n?`<button class="link" data-fp="">${sin} sin sitio</button>`:""}<button class="link" data-ord="">Ordenar rápido</button><span class="vsw" role="group" aria-label="Forma de ver los pares">${[["cuad","Ver en cuadrícula"],["lista","Ver en lista"]].map(([k,l])=>`<button data-vista="${k}" aria-label="${l}" aria-pressed="${(UIS.vista==="lista")===(k==="lista")}">${IC[k]}</button>`).join("")}</span></p>`+(UIS.vista==="lista"?`<div class="lst">${L.map(tarjetaPar).join("")}</div>`:`<div class="cuad">${L.map(tarjetaGrid).join("")}</div>`);
}
function quitaTodo(){ui.q="";ui.fp=ui.fk=ui.fw=ui.ft=ui.fu=ui.fb="*";const q=$("#q");if(q)q.value="";pintaLista()}
function abreFiltros(){
  const pers=personas(),sel=(id,tit,cl,todo,ops,val)=>`<label for="${id}">${tit}</label><select id="${id}"><option value="*">${todo}</option>${ops.map(o=>`<option value="${esc(o[0])}" ${val===o[0]?"selected":""}>${esc(o[1])}</option>`).join("")}</select>`;
  openSheet("Filtros",
    sel("f-p","Sitio","fp","Todos los sitios",S.places.map(p=>[p.id,p.name]).concat([["","Sin sitio"]]),ui.fp)+
    sel("f-k","Tipo","fk","Todos los tipos",TIPOS,ui.fk)+
    sel("f-u","Uso","fu","Todos los usos",USOS,ui.fu)+
    sel("f-t","Temporada","ft","Toda temporada",TEMPORADAS,ui.ft)+
    (marcasUsadas().length?sel("f-b","Marca","fb","Todas las marcas",marcasUsadas(),ui.fb):"")+
    (pers.length>1?sel("f-w","De quién","fw","Todas las personas",pers.map(p=>[p,p]),ui.fw):""),
    `<button class="btn primary block" id="fil-ver" data-close="1" data-first="1"></button><p style="margin-top:10px"><button class="btn block" data-qfall="1">Quitar búsqueda y filtros</button></p>`);
  pintaFiltros();
}
function pintaFiltros(){
  const b=$("#fil-btn");if(!b)return;
  const n=filtrosActivos().length;b.textContent=n?`Filtros · ${n}`:"Filtros";
  const c=$("#fchips");if(c)c.innerHTML=filtrosActivos().map(k=>`<button class="fchip" data-quita="${k}" aria-label="Quitar el filtro ${esc(nombreFiltro(k))}"><span>${esc(nombreFiltro(k))}</span><span aria-hidden="true">✕</span></button>`).join("");
  const v=$("#fil-ver");if(v){const L=filtrados().length;v.textContent=`Ver ${pares(L)}`}
}
function pintaLista(){const l=$("#lista");if(l)l.innerHTML=listaHTML();pintaFiltros()}
function marcasUsadas(){const u=new Set(S.shoes.map(s=>s.brand).filter(Boolean));return MARCAS.filter(m=>u.has(m[0]))}
function personas(){return [...new Set(S.shoes.map(s=>s.who).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"es"))}
function avisoCopia(){
  if(S.shoes.length<5||Date.now()-(PREF.since||0)<7*864e5)return "";
  const ult=PREF.copia||0,snooze=PREF.snooze||0;
  if(Date.now()-ult<30*864e5||Date.now()<snooze)return "";
  return `<div class="aviso fino"><span><b>Haz una copia de seguridad:</b> tus fotos solo están en este móvil.</span>
    <button class="btn primary" id="exp">Descargar</button><button class="btn" id="bk-later">Más tarde</button></div>`;
}
function vistaZapatos(){
  const n=S.shoes.length;
  if(ui.fp!=="*"&&ui.fp!==""&&!sitio(ui.fp))ui.fp="*";
  const usadosC=new Set(S.shoes.map(s=>s.place).filter(Boolean)).size;
  let h=n?`<div class="cab-osc"><div class="cab-fila"><h1 id="titulo" tabindex="-1">Mis zapatos</h1><p class="cab-num"><b>${n}</b><span>${n===1?"par":"pares"} en ${usadosC} ${usadosC===1?"sitio":"sitios"}</span></p></div>`:`<h1 id="titulo" tabindex="-1">Mis zapatos</h1>`;
  if(!S.places.length&&!n){
    return h+avisoDatos()+installBannerHTML()+`<div class="card bienvenida"><div class="gran">${IC.zapatos}</div>
      <h2 style="margin-top:0">Encuentra cada par al momento</h2>
      <p>Primero apunta los sitios de tu casa donde guardas zapatos. Después añade cada par con una foto y di en qué sitio está.</p>
      <button class="btn primary" id="add-sitio">Apuntar mis sitios</button> <button class="btn" id="add-par">Añadir un par ya</button></div>`;
  }
  if(!n){
    return h+avisoDatos()+installBannerHTML()+`<div class="card bienvenida"><div class="gran">${IC.zapatos}</div><h2 style="margin-top:0">Todavía no hay ningún par</h2>
      <p>Haz una foto a un par y elige dónde está. Los sitios ya los tienes apuntados.</p>
      <button class="btn primary" id="add-par">Añadir mi primer par</button></div>`;
  }
  const inst=installBannerHTML();
  const sinS=S.shoes.filter(s=>!s.place).length;
  const avisos=avisoDatos()+(inst||avisoCopia())+(sinS?`<div class="aviso fino"><span><b>Tienes ${pares(sinS)} sin sitio.</b> Ponles su sitio uno a uno.</span><button class="btn primary" data-ord="place">Empezar</button></div>`:"");
  h+=`<div class="buscafila"><div class="buscar"><label class="sr" for="q">Buscar zapatos</label>${IC.buscar}<input id="q" type="search" placeholder="Buscar un par" autocomplete="off" value="${esc(ui.q)}"></div>
    <button class="btn" id="fil-btn" aria-haspopup="dialog"></button></div><div class="fchips" id="fchips"></div></div>`;
  return h+avisos+`<div id="lista">${listaHTML()}</div>`;
}
function vistaSitios(){
  let h=cabOsc("Sitios de la casa",cabNum(S.places.length,S.places.length===1?"sitio":"sitios"),`<p class="cab-sub">Toca un sitio para ver sus zapatos.</p>`)+`${S.shoes.some(x=>!x.place)?`<p style="margin:0 0 12px"><button class="btn" data-ord="place">Poner sitio a los pares sin sitio</button></p>`:""}`;
  if(!S.places.length){
    return h+`<div class="card bienvenida"><div class="gran">${IC.sitios}</div><h2 style="margin-top:0">¿Dónde guardas los zapatos?</h2>
      <p>Apunta cada sitio de la casa: el recibidor, un armario, el trastero…</p><button class="btn primary" id="add-sitio">Apuntar mis sitios</button></div>`;
  }
  const tarjeta=(id,nombre)=>{
    const L=id==null?S.shoes.filter(s=>!s.place):delSitio(id);
    const tira=L.slice(0,5).map(s=>`<span>${foto(s)?`<img src="${foto(s)}" alt="">`:phFoto(s)}</span>`).join("");
    return `<button class="plc" data-sitio="${id==null?"":id}"><span class="cab">${IC.pin}<b>${esc(nombre)}</b>${SEP}<span class="num">${pares(L.length)}</span><span class="chev">${IC.chev}</span></span>${L.length?`<span class="tira" aria-hidden="true">${tira}${L.length>5?`<span>+${L.length-5}</span>`:""}</span>`:`<span class="vacio">Vacío</span>`}</button>`;
  };
  h+=S.places.map(p=>tarjeta(p.id,p.name)).join("");
  if(S.shoes.some(s=>!s.place))h+=tarjeta(null,"Sin sitio");
  return h;
}
function vistaAjustes(){
  const dias=PREF.copia?Math.floor((Date.now()-PREF.copia)/864e5):null;
  return `<h1 id="titulo" tabindex="-1">Ajustes</h1><div class="set">
  <h2>Apariencia</h2>
  <p class="hint" id="fs-l">Tamaño de la letra</p>
  <div class="seg" role="group" aria-labelledby="fs-l">${FS.map(f=>`<button data-fsz="${f[0]}" aria-pressed="${PREF.fs===f[0]}">${f[1]}</button>`).join("")}</div>
  <p class="hint" id="th-l" style="margin-top:14px">Tema</p>
  <div class="seg" role="group" aria-labelledby="th-l">${THEMES.map(t=>`<button data-theme-set="${t[0]}" aria-pressed="${PREF.theme===t[0]}">${t[1]}</button>`).join("")}</div>
  <h2>Categorías</h2>
  <p class="hint">Cambia a tu gusto los tipos de zapato, los usos, las temporadas y las marcas: nombres, orden, quitar o añadir.</p>
  <div class="acciones"><button class="btn" data-cat="kind">${IC.zapatos}Tipos</button><button class="btn" data-cat="use">${IC.brujula}Usos</button><button class="btn" data-cat="season">${IC.hoy}Temporadas</button> <button class="btn" data-cat="brand">${IC.marca}Marcas</button></div>
  <h2>Instalar en el móvil</h2>
  <p class="hint">${isStandalone()?"✓ Ya la estás usando como app instalada.":"Tenla en la pantalla de inicio, como una app."}</p>
  ${isStandalone()?"":`<button class="btn" id="set-install">${IC.movil}Cómo añadirla a la pantalla de inicio</button>`}
  <h2>Copia de seguridad</h2>
  <p class="hint">Tus zapatos, sitios y fotos se guardan solo en este móvil. Descarga una copia de vez en cuando y guárdala en un sitio seguro (iCloud, correo…).${dias==null?" Todavía no has hecho ninguna.":` Última copia: hace ${dias===0?"menos de un día":dias+(dias===1?" día":" días")}.`}</p>
  <button class="btn" id="exp">${IC.baja}Descargar copia</button> <button class="btn" id="imp">${IC.sube}Restaurar copia</button>
  <input type="file" id="impFile" accept="application/json,.json" hidden>
  <h2>Acerca de</h2>
  <div class="about"><img src="icon-192.png" alt="" width="56" height="56"><div><b>Zapatos</b><br><span class="hint" style="margin:0">Versión ${VERSION} · Carlos Moreno Otto</span></div></div>
  <p class="hint">© 2026 Carlos Moreno Otto. Todos los derechos reservados. Uso personal gratuito.</p>
  <a class="btn" href="https://github.com/indalo-apps/zapatos/issues" target="_blank" rel="noopener">${IC.mail}Contacto y sugerencias</a> <button class="btn" id="privacy">${IC.candado}Privacidad</button>
  <h2>Aviso</h2>
  <p class="hint">Esta app es una ayuda para llevar el orden de tus zapatos y puede contener errores. Si cambias de móvil o borras los datos del navegador, se pierde lo apuntado: usa la copia de seguridad.</p>
  <h2>Versión</h2>
  <p class="hint">Versión ${VERSION}. Se actualiza sola cuando hay una versión nueva.</p>
  <button class="btn" id="set-upd">${IC.recarga}Buscar actualizaciones</button> <button class="btn" id="set-nov">${IC.chispas}Ver novedades</button>
  <p class="estado" id="upd-msg" role="status"></p>
  <h2>Datos</h2>
  <button class="btn danger" id="wipe">Borrar todos los datos de este móvil</button>
  </div>`;
}
function limpiaFiltros(){
  if(ui.uso&&!USOS.some(t=>t[0]===ui.uso))ui.uso="";
  if(ui.fk!=="*"&&!TIPOS.some(t=>t[0]===ui.fk))ui.fk="*";
  if(ui.fu!=="*"&&!USOS.some(t=>t[0]===ui.fu))ui.fu="*";
  if(ui.ft!=="*"&&!TEMPORADAS.some(t=>t[0]===ui.ft))ui.ft="*";
  if(ui.fb!=="*"&&!MARCAS.some(t=>t[0]===ui.fb))ui.fb="*";
}
function render(foco){
  limpiaFiltros();
  const a=$("#app");
  a.innerHTML=ui.tab==="hoy"?vistaHoy():ui.tab==="sitios"?vistaSitios():ui.tab==="ajustes"?vistaAjustes():vistaZapatos();
  renderTabs();renderFab();pintaFiltros();
  if(foco){scrollTo(0,0);a.classList.remove("vin");void a.offsetWidth;a.classList.add("vin");const t=$("#titulo");t&&t.focus({preventScroll:true})}
  save();
}

/* ===================== HOJAS (VENTANAS) ===================== */
let lastFocus=null;
function openSheet(title,body,foot){
  const s=$("#sheet");
  if(s.hidden)lastFocus=document.activeElement;
  const t=$("#toast");if(t&&!$("#toast .toast-act"))t.classList.remove("on");
  s.innerHTML=`<div class="sheet-bg" data-close="1"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t">
    <div class="sheet-cab"><div class="grab" aria-hidden="true"></div><button class="xbtn" data-close="1" aria-label="Cerrar">✕</button><h2 id="sh-t">${title}</h2></div>
    <div class="sheet-body">${body}</div>
    <div class="sheet-foot">${foot||`<button class="btn primary block" data-close="1">Entendido</button>`}</div></div></div>`;
  s.hidden=false;setTimeout(()=>{if(s.contains(document.activeElement))return; // ya se ha tocado un campo: no se le quita el cursor
    const b=s.querySelector("[data-first]")||s.querySelector(".xbtn");b&&b.focus()},30);
}
function closeSheet(){const o=ORD;ED=null;CATK=null;ORD=null;recargaHoja=null;const s=$("#sheet");s.hidden=true;s.innerHTML="";if(o)render();if(lastFocus&&document.contains(lastFocus))lastFocus.focus()}

/* ----- Detalle de un par ----- */
function verPar(id){
  const s=parDe(id);if(!s)return;
  const f=foto(s),lugar=lugarTxt(s);
  const bloque=`${s.uses.length?`<p class="lab" id="fv-l">Mi primera opción para…</p><div class="chips" role="group" aria-labelledby="fv-l">${s.uses.map(k=>`<button class="tog" data-fav="${k}" data-pid="${s.id}" aria-pressed="${s.fav.includes(k)}">${esc(usoNombre(k))}</button>`).join("")}</div><p class="hint">Solo un par por uso. Sale el primero en «Hoy».</p>`:""}`;
  openSheet(esc(s.name),`<div class="gran">${f?`<img src="${f}" alt="Foto de ${esc(s.name)}">`:phFoto(s)}</div>
    <p class="donde${s.place?"":" sin"}" style="font-size:1.05rem">${IC.pin}<span>${s.place?`Está en: ${esc(lugar)}`:"Sin sitio"}</span></p>
    <dl class="ficha">${s.brand?`<dt>Marca</dt><dd>${esc(marcaNombre(s.brand))}</dd>`:""}<dt>Tipo</dt><dd>${esc(tipoNombre(s.kind))}</dd>${s.uses.length?`<dt>Uso</dt><dd>${esc(usosTxt(s))}</dd>`:""}${s.season?`<dt>Temporada</dt><dd>${esc(tempNombre(s.season))}</dd>`:""}${s.color?`<dt>Color</dt><dd>${esc(s.color)}</dd>`:""}${s.who?`<dt>De</dt><dd>${esc(s.who)}</dd>`:""}${s.note?`<dt>Nota</dt><dd>${esc(s.note)}</dd>`:""}</dl>${bloque}${(w=>w?`<p><a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">${esc(w.txt)}</a></p>`:"")(s.brand?marcaWeb(s.brand):null)}`,
    `<button class="btn primary block" data-mover="${s.id}" data-first="1">Cambiar de sitio</button>
     <div class="acciones" style="margin-top:10px"><button class="btn" data-editar="${s.id}">Editar</button><button class="btn danger" data-quitar="${s.id}">Quitar</button></div>`);
  recargaHoja=()=>verPar(id);
}
let MOV=null;
function moverPar(id){
  const s=parDe(id);if(!s)return;MOV=id;
  const op=(pid,nom)=>`<button class="op" data-mv="${pid}" aria-pressed="${s.place===pid}"><span>${esc(nom)}</span>${s.place===pid?`<span class="aqui">✓ Está aquí</span>`:""}</button>`;
  openSheet(`¿Dónde está «${esc(s.name)}» ahora?`,`${S.places.map(p=>op(p.id,p.name)).join("")}${op("","Sin sitio")}
    <label for="mv-new">O un sitio nuevo</label><div class="acciones"><input id="mv-new" type="text" maxlength="60" placeholder="Ej.: Armario del pasillo" autocomplete="off"><button class="btn" data-mvnew="${s.id}" style="flex:0 0 auto">Mover</button></div>`,
    `<button class="btn block" data-vuelve="${s.id}">Volver</button>`);
}
function ponerPar(id,pid){
  const s=parDe(id);if(!s||s.place===pid)return closeSheet();
  closeSheet();
  conDeshacer(pid?`Movido a «${nombreSitio(pid)}»`:"Sin sitio",()=>{s.place=pid;UIS.ultimo=pid;saveUIS()});
}
function nuevoSitio(nombre){
  nombre=str(nombre).trim().slice(0,60);if(!nombre)return null;
  const ya=S.places.find(p=>norm(p.name)===norm(nombre));if(ya)return ya.id;
  const p={id:uid(),name:nombre};S.places.push(p);return p.id;
}
function quitarPar(id){
  const s=parDe(id);if(!s)return;
  closeSheet();aPapelera(id);
  conDeshacer(`«${s.name}» quitado`,()=>{S.shoes=S.shoes.filter(x=>x.id!==id)});
  // La foto se borra de verdad al pasar el tiempo del «Deshacer»: si se deshace, sigue en memoria
  setTimeout(()=>{if(!parDe(id)){delete FOTOS[id];DB.quitar(id).then(ok=>ok&&dePapelera(id))}else dePapelera(id)},7000);
}

/* ----- Editor de un par ----- */
let ED=null;
function editarPar(id,lugar,uso){
  const s=id?parDe(id):null;
  ED={id:s?s.id:null,name:s?s.name:"",kind:s?s.kind:"",brand:s?s.brand:"",newbrand:"",season:s?s.season:"",uses:s?s.uses.slice():(uso&&USOS.some(t=>t[0]===uso)?[uso]:[]),spot:s?s.spot:"",color:s?s.color:"",who:s?s.who:"",note:s?s.note:"",
    place:s?s.place:(lugar!==undefined?lugar:(S.places.some(p=>p.id===UIS.ultimo)?UIS.ultimo:"")),newplace:"",foto:"",quitar:false,tenia:!!(s&&s.foto)};
  ED.ini=edHuella(ED);
  const pers=personas();
  openSheet(s?"Editar par":"Añadir un par",`
    <div class="gran ed" id="ed-prev">${edFotoHTML()}</div>
    <div class="acciones"><button class="btn" id="ed-foto" data-first="1">${IC.camara}Hacer o elegir foto</button><button class="btn" id="ed-nofoto" ${edTieneFoto()?"":"hidden"}>Quitar foto</button></div>
    <input type="file" id="ed-file" accept="image/*" hidden>
    <p class="estado" id="ed-msg" role="status"></p>
    <label for="ed-name">Nombre (como tú lo llames)</label><input id="ed-name" type="text" maxlength="80" placeholder="Ej.: Deportivas blancas" autocomplete="off" value="${esc(ED.name)}">
    <label for="ed-place">¿Dónde está?</label>
    ${S.places.length?`<select id="ed-place"><option value="">Sin sitio</option>${S.places.map(p=>`<option value="${p.id}" ${ED.place===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select>
    <label for="ed-newplace">O un sitio nuevo (si no está en la lista)</label>`:`<p class="hint">Todavía no tienes sitios apuntados. Escribe el primero:</p>`}
    <input id="ed-newplace" type="text" maxlength="60" placeholder="Ej.: Armario del dormitorio" autocomplete="off">
    <label for="ed-spot">Detalle del sitio (opcional)</label><input id="ed-spot" type="text" maxlength="60" placeholder="Ej.: balda 2, caja azul" autocomplete="off" value="${esc(ED.spot)}">
    <label for="ed-kind">Tipo</label><select id="ed-kind"><option value="">Elige el tipo</option>${TIPOS.map(t=>`<option value="${t[0]}" ${ED.kind===t[0]?"selected":""}>${esc(t[1])}</option>`).join("")}</select>
    <label for="ed-brand">Marca</label><select id="ed-brand"><option value="">Sin indicar</option>${MARCAS.map(t=>`<option value="${t[0]}" ${ED.brand===t[0]?"selected":""}>${esc(t[1])}</option>`).join("")}</select>
    <label for="ed-newbrand">O una marca nueva (si no está en la lista)</label><input id="ed-newbrand" type="text" maxlength="40" placeholder="Ej.: Zapatería Ruiz" autocomplete="off">
    <p class="lab" id="ed-use-l">Usos (toca los que quieras)</p>
    <div class="chips" role="group" aria-labelledby="ed-use-l">${USOS.map(t=>`<button type="button" class="tog" data-uso="${t[0]}" aria-pressed="${ED.uses.includes(t[0])}">${esc(t[1])}</button>`).join("")}</div>
    <label for="ed-season">Temporada</label><select id="ed-season"><option value="">Sin indicar</option>${TEMPORADAS.map(t=>`<option value="${t[0]}" ${ED.season===t[0]?"selected":""}>${esc(t[1])}</option>`).join("")}</select>
    <details class="mas" id="ed-mas" ${(ED.color||ED.who||ED.note)?"open":""}><summary>Más datos: color, de quién, nota</summary>
    <label for="ed-color">Color (opcional)</label><input id="ed-color" type="text" maxlength="40" placeholder="Ej.: blanco y azul" autocomplete="off" value="${esc(ED.color)}">
    <label for="ed-who">De quién es (opcional)</label><input id="ed-who" type="text" maxlength="40" list="ed-pers" autocomplete="off" value="${esc(ED.who)}"><datalist id="ed-pers">${pers.map(p=>`<option value="${esc(p)}"></option>`).join("")}</datalist>
    <label for="ed-note">Nota (opcional)</label><textarea id="ed-note" maxlength="300" placeholder="Ej.: me aprietan un poco">${esc(ED.note)}</textarea></details>`,
    `<button class="btn primary block" id="ed-save">Guardar</button>`);
}
const edHuella=e=>JSON.stringify([e.name,e.kind,e.brand,e.newbrand,e.season,e.uses.slice().sort(),e.spot,e.color,e.who,e.note,e.place,e.newplace,!!e.foto,e.quitar]);
// Cerrar con ✕, Escape o tocando fuera: si hay cambios sin guardar, se pregunta
function cierraHoja(){
  if(ED&&ED.guardando)return;
  if(ED&&(ED.prep||edHuella(ED)!==ED.ini)&&!confirm("¿Cerrar sin guardar? Se perderá lo que has escrito en este par."))return;
  closeSheet();
}
const edTieneFoto=()=>!!(ED&&(ED.foto||(ED.tenia&&!ED.quitar)));
function edFotoHTML(){
  const f=ED.foto||(ED.tenia&&!ED.quitar&&ED.id?foto(parDe(ED.id)||{}):"");
  return f?`<img src="${f}" alt="Foto del par">`:phFoto();
}
function edRefrescaFoto(){const p=$("#ed-prev");if(p)p.innerHTML=edFotoHTML();const b=$("#ed-nofoto");if(b)b.hidden=!edTieneFoto()}
async function guardarPar(){
  if(!ED||ED.guardando)return;
  const e=ED,id=e.id||uid(),bot=$("#ed-save"),libera=()=>{e.guardando=false;if(bot){bot.disabled=false;bot.textContent="Guardar"}};
  // Un solo guardado cada vez, y siempre después de que la foto esté lista
  e.guardando=true;if(bot){bot.disabled=true;bot.textContent=e.prep?"Esperando a la foto…":"Guardando…"}
  if(e.prep&&!await e.prep){libera();return}
  let aviso="",hayFoto=null;
  if(e.foto){hayFoto=await DB.poner(id,e.foto);if(hayFoto)FOTOS[id]=e.foto;else aviso=" (no se pudo guardar la foto en este navegador)"}
  const previo=e.id?parDe(e.id):null;
  let lugar=e.place;const nuevo=e.newplace.trim();
  if(nuevo)lugar=nuevoSitio(nuevo);
  const kind=e.kind||"otro";
  let marca=marcaOK(e.brand);const nb=e.newbrand.trim().slice(0,40);
  if(nb){const ya=MARCAS.find(t=>norm(t[1])===norm(nb));
    if(ya)marca=ya[0];else{const idm=nuevoIdCat();S.cats.brand=S.cats.brand.concat([[idm,nb]]);aplicaCats(S.cats);marca=idm}}
  const s={id,name:e.name.trim().slice(0,80)||(e.kind?tipoNombre(kind):"Par sin nombre"),kind,brand:marca,season:e.season,uses:usosOK(e.uses),color:e.color.trim(),who:e.who.trim(),note:e.note.trim(),place:lugar||"",spot:e.spot.trim().slice(0,60),fav:previo?previo.fav.filter(k=>usosOK(e.uses).includes(k)):[],foto:previo?previo.foto:false,t:previo?previo.t:Date.now()};
  if(hayFoto)s.foto=true;
  else if(e.quitar&&previo&&previo.foto){delete FOTOS[id];DB.quitar(id);s.foto=false}
  if(previo)Object.assign(previo,s);else S.shoes.push(s);
  UIS.ultimo=s.place;saveUIS();
  save();closeSheet();render();
  const donde=s.place?`en «${nombreSitio(s.place)}»`:"sin sitio";
  if(previo)toast("Cambios guardados"+aviso);
  else toast(`Guardado ${donde}${aviso}`,{label:"Añadir otro",fn:()=>editarPar(null,s.place)});
}

/* ----- Ordenar rápido (1.10): un par cada vez; se elige qué poner (sitio, tipo, uso o temporada) ----- */
let ORD=null;
const ORDC={
  place:{t:"Sitio",q:"¿Dónde está este par?",pend:s=>!s.place,txt:n=>`${pares(n)} sin sitio`},
  kind:{t:"Tipo",q:"¿Qué tipo de zapato es?",pend:s=>s.kind==="otro",txt:n=>`${pares(n)} sin tipo`},
  use:{t:"Uso",q:"¿Para qué lo usas? Marca los que valgan.",pend:s=>!s.uses.length,txt:n=>`${pares(n)} sin uso`},
  season:{t:"Temporada",q:"¿Para qué época es?",pend:s=>!s.season,txt:n=>`${pares(n)} sin temporada`}
};
const ordPend=()=>S.shoes.filter(ORDC[ORD.c].pend);
function ordGet(s,c){return c==="use"?s.uses.slice():s[c==="place"?"place":c]}
function ordSet(s,c,v){if(c==="use"){s.uses=usosOK(v);s.fav=s.fav.filter(k=>s.uses.includes(k))}else if(c==="kind")s.kind=tipoOK(v);else if(c==="season")s.season=tempOK(v);else s.place=v}
function ordNom(c,v){return c==="place"?nombreSitio(v):c==="kind"?tipoNombre(v):c==="season"?tempNombre(v):v.map(usoNombre).join(", ")}
function ordFrase(c,v){const n=esc(ordNom(c,v));return c==="place"?`en «${n}»`:c==="use"?`con «${n}»`:`como «${n}»`}
function ordCola(){const o=TIPOS.map(t=>t[0]);return ordPend().sort((a,b)=>o.indexOf(a.kind)-o.indexOf(b.kind)||a.name.localeCompare(b.name,"es")).map(s=>s.id)}
function ordIni(c){ORD.c=c;ORD.cola=c?ordCola():[];ORD.pos=0;ORD.hist=[];ORD.msg="";ORD.mas=null;ORD.sel=[]}
function ordenarRapido(c){
  ORD={c:null};ordIni(ORDC[c]?c:null);
  openSheet("Ordenar rápido",`<div id="ord-main"></div>`,`<div id="ord-foot" class="acciones"></div>`);
  recargaHoja=ordPinta;ordPinta();
}
function ordPinta(ir){
  if(!ORD)return;const mn=$("#ord-main"),ft=$("#ord-foot");if(!mn||!ft)return;
  let h="";
  if(!ORD.c){
    h=`<p class="hint" id="ord-par" tabindex="-1">¿Qué quieres poner a tus pares? Verás cada uno con su foto, tocas una opción y pasa solo al siguiente.</p>`+
      ["place","kind","use","season"].map(c=>{const n=S.shoes.filter(ORDC[c].pend).length;return `<button class="op" data-ord-c="${c}" ${n?"":"disabled"}><span><b>${ORDC[c].t}</b></span><span class="aqui">${n?ORDC[c].txt(n):"Nada pendiente"}</span></button>`}).join("");
    ft.innerHTML=`<button class="btn primary block" data-close="1">Listo</button>`;
  }else{
    const c=ORD.c,I=ORDC[c];
    while(ORD.pos<ORD.cola.length){const x=parDe(ORD.cola[ORD.pos]);if(x&&I.pend(x))break;ORD.pos++}
    const s=ORD.pos<ORD.cola.length?parDe(ORD.cola[ORD.pos]):null,quedan=ordPend().length;
    h=`<button class="link volver" data-ord-menu="1"><span aria-hidden="true">← </span>Poner otra cosa</button><p class="estado ord-msg" role="status">${esc(ORD.msg)}</p>`;
    if(ORD.mas){const m=ORD.mas;h+=`<p style="margin:0 0 10px"><button class="btn block" data-ord-mas="1">Poner también ${m.n===1?"el otro par":`los otros ${m.n} pares`} de «${esc(tipoNombre(m.kind))}» ${ordFrase(c,m.v)}</button></p>`}
    const atras=`<button class="btn" data-ord-atras="1" ${ORD.hist.length?"":"disabled"}><span aria-hidden="true">← </span>Atrás</button>`;
    if(!s){
      h+=quedan?`<div class="card hueco" id="ord-par" tabindex="-1"><h2 style="margin-top:0">Te quedan ${I.txt(quedan)}</h2><p>Son los que has saltado.</p><button class="btn primary" data-ord-otra="1">Volver a verlos</button></div>`
        :`<div class="card hueco" id="ord-par" tabindex="-1"><h2 style="margin-top:0">¡Todo puesto!</h2><p>Ya no queda ningún par sin ${I.t.toLowerCase()}.</p><button class="btn primary" data-ord-menu="1">Poner otra cosa</button></div>`;
      ft.innerHTML=atras+`<button class="btn primary" data-close="1">Listo</button>`;
    }else{
      const f=foto(s),det=[marcaNombre(s.brand),c==="kind"?"":tipoNombre(s.kind)].filter(Boolean).join(" · ");
      h+=`<p class="cuenta"><span><b>Te quedan ${I.txt(quedan)}</b></span></p>
        <div class="gran ord-foto">${f?`<img src="${f}" alt="Foto de ${esc(s.name)}">`:phFoto(s)}</div>
        <h3 id="ord-par" tabindex="-1" style="margin:4px 0 0;font-size:1.15rem">${esc(s.name)}</h3><p class="hint">${esc(det)}</p><p class="lab" id="ord-l">${I.q}</p>`;
      if(c==="place")h+=(S.places.length?S.places.map(p=>`<button class="op" data-ordp="${p.id}"><span>${esc(p.name)}</span></button>`).join(""):`<p class="hint">Todavía no tienes sitios. Apunta el primero aquí abajo.</p>`)+
        `<details class="mas" ${S.places.length?"":"open"}><summary>Otro sitio (nuevo)</summary><label for="ord-new">Nombre del sitio</label><div class="acciones"><input id="ord-new" type="text" maxlength="60" placeholder="Ej.: Armario del pasillo" autocomplete="off"><button class="btn" data-ord-new="1" style="flex:0 0 auto">Poner aquí</button></div></details>`;
      else if(c==="kind")h+=`<div class="ord-dos">${TIPOS.filter(t=>t[0]!=="otro").map(t=>`<button class="op" data-ordp="${t[0]}"><span>${esc(t[1])}</span></button>`).join("")}</div>`;
      else if(c==="season")h+=TEMPORADAS.map(t=>`<button class="op" data-ordp="${t[0]}"><span>${esc(t[1])}</span></button>`).join("");
      else h+=`<div class="chips" role="group" aria-labelledby="ord-l">${USOS.map(t=>`<button class="tog" data-ord-u="${t[0]}" aria-pressed="${ORD.sel.includes(t[0])}">${esc(t[1])}</button>`).join("")}</div><button class="btn primary block" data-ord-sig="1" ${ORD.sel.length?"":"disabled"} style="margin-top:6px">Guardar y siguiente</button>`;
      ft.innerHTML=atras+`<button class="btn" data-ord-saltar="1">Saltar<span aria-hidden="true"> →</span></button>`;
    }
  }
  mn.innerHTML=h;
  if(ir){const b=$("#sheet .sheet-body");if(b)b.scrollTop=0;const e=$("#ord-par");e&&e.focus({preventScroll:true})}
}
function ordActual(){return ORD.c&&ORD.pos<ORD.cola.length?parDe(ORD.cola[ORD.pos]):null}
function ordAplica(s,v){
  const c=ORD.c;ORD.hist.push({ids:[s.id],pos:ORD.pos,prev:{[s.id]:ordGet(s,c)}});
  ordSet(s,c,v);if(c==="place"){UIS.ultimo=v;saveUIS()}save();ORD.pos++;ORD.sel=[];
  const otros=S.shoes.filter(x=>ORDC[c].pend(x)&&x.kind===s.kind&&x.id!==s.id).length;
  ORD.msg=`✓ «${s.name}»: ${ordNom(c,v)}.`;
  ORD.mas=otros&&c!=="kind"&&s.kind!=="otro"?{v:c==="use"?v.slice():v,kind:s.kind,n:otros}:null;
  ordPinta(true);
}
function ordPon(v){const s=ordActual(),c=ORD.c;if(!s||c==="use")return;if(c==="place"&&!sitio(v))return;ordAplica(s,v)}
function ordUso(k){const i=ORD.sel.indexOf(k);if(i>=0)ORD.sel.splice(i,1);else ORD.sel.push(k);ordPinta();const e=$("#sheet").querySelector(`[data-ord-u="${k}"]`);e&&e.focus({preventScroll:true})}
function ordSig(){const s=ordActual();if(!s||ORD.c!=="use"||!ORD.sel.length)return;ordAplica(s,USOS.map(t=>t[0]).filter(k=>ORD.sel.includes(k)))}
function ordMas(){
  const m=ORD.mas,c=ORD.c;if(!m)return;
  const L=S.shoes.filter(x=>ORDC[c].pend(x)&&x.kind===m.kind);if(!L.length)return;
  const prev={};L.forEach(x=>{prev[x.id]=ordGet(x,c);ordSet(x,c,c==="use"?m.v.slice():m.v)});save();
  ORD.hist.push({ids:L.map(x=>x.id),pos:ORD.pos,prev});
  ORD.msg=`✓ ${pares(L.length)} más: ${ordNom(c,m.v)}.`;ORD.mas=null;ordPinta(true);
}
function ordSalta(){ORD.hist.push({ids:[],pos:ORD.pos,prev:{}});ORD.pos++;ORD.msg="";ORD.mas=null;ORD.sel=[];ordPinta(true)}
function ordAtras(){
  const e=ORD.hist.pop();if(!e)return;
  e.ids.forEach(id=>{const x=parDe(id);if(x)ordSet(x,ORD.c,e.prev[id])});save();
  ORD.pos=e.pos;ORD.msg=e.ids.length?"Deshecho.":"";ORD.mas=null;ORD.sel=[];ordPinta(true);
}
function ordOtra(){ordIni(ORD.c);ordPinta(true)}
function ordNuevo(){const inp=$("#ord-new"),id=nuevoSitio(inp.value);if(!id){inp.focus();return}ordPon(id)}

/* ----- Sitios ----- */
function verSitio(id){
  const sin=id==="",p=sitio(id);if(!sin&&!p)return;
  const L=(sin?S.shoes.filter(s=>!s.place):delSitio(id)).sort((a,b)=>a.name.localeCompare(b.name,"es"));
  let b=`<p class="sub">${pares(L.length)}</p>`;
  if(!L.length)b+=`<p class="nada">No hay ningún par aquí.</p>`;
  if(L.length)b+=L.map(tarjetaPar).join("");
  openSheet(esc(sin?"Sin sitio":p.name),b,
    sin?`<button class="btn primary block" data-ord="place" data-first="1">Poner sitio uno a uno</button>`:`<button class="btn primary block" data-addaqui="${id}" data-first="1">Añadir un par aquí</button>
     <div class="acciones" style="margin-top:10px"><button class="btn" data-renombrar="${id}">Cambiar nombre</button><button class="btn danger" data-quitasitio="${id}">Quitar sitio</button></div>`);
  recargaHoja=()=>verSitio(id);
}
function abrirSitios(){
  const libres=SITIOS_SUGERIDOS.filter(n=>!S.places.some(p=>norm(p.name)===norm(n)));
  openSheet("Apuntar sitios",`<p class="hint">Toca los que tengas en tu casa o escribe el tuyo.</p>
    ${S.places.length?`<p class="hint"><b>Ya apuntados:</b> ${S.places.map(p=>esc(p.name)).join(", ")}</p>`:""}
    ${libres.length?`<div class="chips">${libres.map(n=>`<button class="chip" data-sug="${esc(n)}">${esc(n)}</button>`).join("")}</div>`:""}
    <label for="np-name">Otro sitio</label><div class="acciones"><input id="np-name" type="text" maxlength="60" placeholder="Ej.: Armario del pasillo" autocomplete="off" data-first="1"><button class="btn" id="np-ok" style="flex:0 0 auto">Añadir</button></div>`,
    `<button class="btn primary block" data-close="1">Listo</button>`);
}
function nombrarSitio(id){
  const p=sitio(id);if(!p)return;
  openSheet("Cambiar nombre",`<label for="rn-name">Nombre del sitio</label><input id="rn-name" type="text" maxlength="60" autocomplete="off" value="${esc(p.name)}" data-first="1">`,
    `<button class="btn primary block" data-rnok="${id}">Guardar</button>`);
}
function quitarSitio(id){
  const p=sitio(id);if(!p)return;
  const n=delSitio(id).length;
  if(n&&!confirm(`¿Quitar «${p.name}»? Sus ${pares(n)} quedarán «Sin sitio».`))return;
  closeSheet();
  conDeshacer(`«${p.name}» quitado`,()=>{S.shoes.forEach(s=>{if(s.place===id)s.place=""});S.places=S.places.filter(x=>x.id!==id);if(ui.fp===id)ui.fp="*"});
}

/* ----- Categorías (tipos, usos, temporadas) ----- */
const CATI={kind:{t:"Tipos de zapato",f:"kind",u:"el tipo",d:"«Otro»",ej:"Ej.: Mocasín de verano"},use:{t:"Usos",f:"use",u:"el uso",d:"«Sin indicar» (si no tienen otro uso)",ej:"Ej.: Para viajar"},season:{t:"Temporadas",f:"season",u:"la temporada",d:"«Sin indicar»",ej:"Ej.: Entretiempo"},brand:{t:"Marcas",f:"brand",u:"la marca",d:"«Sin indicar»",ej:"Ej.: Zapatería Ruiz"}};
let CATK=null;
const nuevoIdCat=()=>"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function editaCats(k,foco){
  const I=CATI[k],L=S.cats[k];CATK=k;
  const ult=L.length-1-(k==="kind"?1:0);
  openSheet(I.t,`<p class="hint">Cambia el nombre, ordénalos, quita los que no uses o añade los tuyos. Si quitas ${I.u}, los pares que lo tenían pasan a ${I.d}.</p>
    <ul class="catlist">${L.map((t,i)=>{const n=S.shoes.filter(s=>usa(s,I.f,t[0])).length,fijo=k==="kind"&&t[0]==="otro";
      return `<li><label class="sr" for="c-${t[0]}">Nombre (${pares(n)})</label><input id="c-${t[0]}" data-cid="${t[0]}" type="text" maxlength="40" autocomplete="off" value="${esc(t[1])}" title="${pares(n)}">${fijo?`<span class="cfijo hint">Siempre está</span>`:`<button class="mini" data-cup="${t[0]}" aria-label="Subir «${esc(t[1])}»" ${i===0?"disabled":""}>↑</button><button class="mini" data-cdn="${t[0]}" aria-label="Bajar «${esc(t[1])}»" ${i>=ult?"disabled":""}>↓</button><button class="mini danger" data-cdel="${t[0]}" aria-label="Quitar «${esc(t[1])}»">✕</button>`}</li>`}).join("")}</ul>
    ${L.length?"":`<p class="nada">No hay ninguno. Añade el primero.</p>`}
    <label for="c-new">Añadir ${I.u}</label><div class="acciones"><input id="c-new" type="text" maxlength="40" autocomplete="off" placeholder="${I.ej}" style="flex:1;min-width:0"><button class="btn" id="c-add" style="flex:0 0 auto">Añadir</button></div>
    <p style="margin-top:14px"><button class="btn" id="c-reset">Volver a la lista de fábrica</button></p>`,
    `<button class="btn primary block" data-close="1">Listo</button>`);
  recargaHoja=()=>editaCats(k);
  if(foco)setTimeout(()=>{const e=$("#sheet").querySelector(foco);e&&!e.disabled&&e.focus()},60);
}
function guardaCats(k,fn){const l=S.cats[k].map(t=>t.slice());fn(l);S.cats[k]=l;S=normalize(S);save();render()}
function cambiaCats(msg,k,fn){conDeshacer(msg,()=>{const l=S.cats[k].map(t=>t.slice());fn(l);S.cats[k]=l;S=normalize(S)})}
function renombraCat(k,id,v){
  v=str(v).trim().slice(0,40);const t=S.cats[k].find(x=>x[0]===id);if(!t)return;
  if(!v){toast("El nombre no puede quedar vacío");editaCats(k);return}
  if(v===t[1])return;
  if(S.cats[k].some(x=>x[0]!==id&&norm(x[1])===norm(v))){toast("Ya hay uno con ese nombre");editaCats(k);return}
  guardaCats(k,l=>{l.find(x=>x[0]===id)[1]=v});toast("Nombre cambiado");
}
function aniadeCat(k){
  const inp=$("#c-new"),v=inp.value.trim().slice(0,40);if(!v){inp.focus();return}
  if(S.cats[k].some(x=>norm(x[1])===norm(v))){toast("Ya lo tienes en la lista");inp.focus();return}
  guardaCats(k,l=>{const t=[nuevoIdCat(),v],i=k==="kind"?l.findIndex(x=>x[0]==="otro"):-1;if(i>=0)l.splice(i,0,t);else l.push(t)});
  editaCats(k,"#c-new");toast("Añadido");
}
function mueveCat(k,id,dir){
  guardaCats(k,l=>{const i=l.findIndex(x=>x[0]===id),j=i+dir;if(i<0||j<0||j>=l.length||l[j][0]==="otro"&&k==="kind")return;[l[i],l[j]]=[l[j],l[i]]});
  editaCats(k,`[data-${dir<0?"cup":"cdn"}="${id}"]`);
  setTimeout(()=>{const e=$("#sheet").querySelector(`[data-${dir<0?"cup":"cdn"}="${id}"]`);if(!e||e.disabled){const o=$("#sheet").querySelector(`[data-${dir<0?"cdn":"cup"}="${id}"]`);o&&!o.disabled&&o.focus()}},90);
}
function quitaCat(k,id){
  const I=CATI[k],t=S.cats[k].find(x=>x[0]===id);if(!t||(k==="kind"&&id==="otro"))return;
  const n=S.shoes.filter(s=>usa(s,I.f,id)).length;
  if(n&&!confirm(`¿Quitar «${t[1]}»? ${n===1?"Su par pasará":`Sus ${n} pares pasarán`} a ${I.d}.`))return;
  cambiaCats(`«${t[1]}» quitado`,k,l=>{l.splice(l.findIndex(x=>x[0]===id),1)});
}
function reponCats(k){
  const I=CATI[k];
  if(!confirm(`¿Volver a la lista de fábrica de «${I.t}»? Se pierden tus cambios, y los pares con valores que no estén en esa lista pasan a ${I.d}.`))return;
  cambiaCats("Lista de fábrica",k,l=>{l.length=0;BASE[k].forEach(t=>l.push(t.slice()))});
}

/* ----- Copia de seguridad ----- */
async function hacerCopia(){
  const sinFoto=()=>S.shoes.filter(s=>s.foto&&!FOTOS[s.id]).length;
  if(sinFoto()){if(!fotosListas)await listas;await cargaFotos()}
  const faltan=sinFoto();
  if(faltan&&!confirm(`Falta la foto de ${pares(faltan)}: no se ha podido leer de este móvil. La copia saldrá sin ${faltan===1?"ella":"ellas"}. ¿Descargarla igualmente?`))return;
  const fotos={};S.shoes.forEach(s=>{if(s.foto&&FOTOS[s.id])fotos[s.id]=FOTOS[s.id]});
  download(`zapatos-copia-${hoy()}.json`,JSON.stringify({app:"zapatos",schema:SCHEMA,fecha:hoy(),places:S.places,shoes:S.shoes,cats:S.cats,fotos}),"application/json");
  PREF.copia=Date.now();savePref();
  toast(faltan?`Copia descargada, sin la foto de ${pares(faltan)}.`:"Copia descargada. Guárdala en un sitio seguro.");if(ui.tab==="ajustes"||ui.tab==="zapatos")render();
}
async function restaurar(file){
  let o;try{o=JSON.parse(await file.text());if(!isObj(o)||o.app!=="zapatos"||!Array.isArray(o.shoes))throw 0}catch(_){toast("Ese archivo no es una copia de Zapatos");return}
  const n=normalize(o),fotos=isObj(o.fotos)?o.fotos:{};
  // normalize() pone las categorías de la copia: si no se restaura, hay que volver a las tuyas
  if(!n.shoes.length&&!n.places.length){aplicaCats(S.cats);toast("Esa copia está vacía. No se ha cambiado nada.");return}
  if((S.shoes.length||S.places.length)&&!confirm(`La copia tiene ${pares(n.shoes.length)} en ${n.places.length} ${n.places.length===1?"sitio":"sitios"}. Sustituirá lo que tienes ahora. ¿Continuar?`)){aplicaCats(S.cats);return}
  if(ocupado)return;ocupado=true;
  try{
  const antes=JSON.stringify(S),fotosAntes=await DB.todas(),nuevas={};let sin=0;
  for(const s of n.shoes){const f=fotos[s.id];if(s.foto&&typeof f==="string"&&/^data:image\/(jpeg|png|webp);base64,/.test(f))nuevas[s.id]=f;else{if(s.foto)sin++;s.foto=false}}
  // Primero las fotos, todas de una vez; si no caben o fallan, no se ha tocado nada
  const pon=m=>{Object.keys(FOTOS).forEach(k=>delete FOTOS[k]);S.shoes.forEach(s=>{if(m[s.id])FOTOS[s.id]=m[s.id]})};
  if(Object.keys(nuevas).length&&!DB.db){aplicaCats(S.cats);toast("Este navegador no deja guardar fotos. No se ha cambiado nada.");return}
  if(DB.db&&!await DB.sustituir(nuevas)){aplicaCats(S.cats);toast("No se han podido guardar las fotos de la copia. No se ha cambiado nada.");return}
  const huerfAntes=HUERF,danAntes=DANADO;
  S=n;
  if(!save()){S=normalize(JSON.parse(antes));await DB.sustituir(fotosAntes);save();render();toast("No hay sitio para esa copia. No se ha cambiado nada.");return}
  aplicaCats(S.cats);pon(nuevas);HUERF=[];DANADO=false;
  setTimeout(()=>{if(!DANADO)try{localStorage.removeItem(KEY+".danado")}catch(e){}},14000);ui.fp=ui.fk=ui.fw=ui.fu=ui.ft=ui.fb="*";ui.q="";render();
  toast("Copia restaurada"+(sin?`, sin la foto de ${pares(sin)}`:""),{label:"Deshacer",ms:12000,fn:async()=>{
    if(DB.db&&!await DB.sustituir(fotosAntes)){toast("No se ha podido deshacer");return}
    S=normalize(JSON.parse(antes));save();pon(fotosAntes);HUERF=huerfAntes;DANADO=danAntes;closeSheet();render();toast("Deshecho")}});
  }finally{ocupado=false}
}
function openPrivacy(){openSheet("Privacidad",`<p>Zapatos no recoge ningún dato. No hay cuentas, ni analítica, ni publicidad, ni envío de información a nadie.</p>
  <p>Lo que apuntas (zapatos, sitios y fotos) se guarda <b>solo en este móvil</b>, en el almacenamiento del navegador. Las fotos no salen del móvil. Si borras los datos del navegador o desinstalas la app, se pierden: usa «Descargar copia» en Ajustes para conservarlos.</p>
  <p>La app pide acceso a la cámara o a las fotos solo cuando tocas «Hacer o elegir foto».</p>
  <p>Los enlaces a la web de una marca (o a su búsqueda en Google) se abren fuera de la app y solo cuando los tocas. No se envía nada de lo que apuntas.</p>`)}

/* ===================== EVENTOS ===================== */
let lastType=0;
$("#sheet").addEventListener("click",e=>{
  if(e.target.closest("[data-close]")&&(e.target.dataset.close||e.target.closest("button[data-close]"))){cierraHoja();return}
  if(e.target.closest("#inst-now"))installNow();
  const c=e.target.closest("#inst-copy");if(c){const u=location.origin+location.pathname;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{c.textContent="✓ Enlace copiado"}).catch(()=>{c.textContent=u})}
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.uso&&ED){const i=ED.uses.indexOf(d.uso);if(i>=0)ED.uses.splice(i,1);else ED.uses.push(d.uso);b.setAttribute("aria-pressed",String(i<0));return}
  if(d.fav&&d.pid){const s=parDe(d.pid);if(s){const k=d.fav;if(s.fav.includes(k))s.fav=s.fav.filter(x=>x!==k);else{S.shoes.forEach(o=>{o.fav=o.fav.filter(x=>x!==k)});s.fav.push(k)}save();render();verPar(s.id);foco(`[data-fav="${k}"]`)}return}
  if(d.qfall){quitaTodo();if($("#fil-ver"))abreFiltros();return}
  if(d.ord!==undefined){ordenarRapido(d.ord);return}
  if(ORD){
    if(d.ordp!==undefined){ordPon(d.ordp);return}
    if(d.ordC){ordIni(d.ordC);ordPinta(true);return}
    if(d.ordMenu){ordIni(null);ordPinta(true);return}
    if(d.ordU){ordUso(d.ordU);return}
    if(d.ordSig){ordSig();return}
    if(d.ordSaltar){ordSalta();return}
    if(d.ordAtras){ordAtras();return}
    if(d.ordMas){ordMas();return}
    if(d.ordOtra){ordOtra();return}
    if(d.ordNew){ordNuevo();return}
  }
  if(d.par){verPar(d.par);return}
  if(d.mover){moverPar(d.mover);return}
  if(d.vuelve){verPar(d.vuelve);return}
  if(d.mv!==undefined){ponerPar(MOV,d.mv);return}
  if(d.mvnew){const v=$("#mv-new").value;const pid=nuevoSitio(v);if(!pid){$("#mv-new").focus();return}ponerPar(d.mvnew,pid);return}
  if(d.editar){editarPar(d.editar);return}
  if(d.quitar){quitarPar(d.quitar);return}
  if(d.sug){const id=nuevoSitio(d.sug);UIS.ultimo=UIS.ultimo||id;saveUIS();save();render();abrirSitios();const n=$("#sheet .chip");n?n.focus():$("#sheet [data-close].btn").focus();return}
  if(b.id==="np-ok"){const v=$("#np-name").value;if(!v.trim()){$("#np-name").focus();return}nuevoSitio(v);save();render();abrirSitios();$("#np-name").focus();return}
  if(d.addaqui){const id=d.addaqui;closeSheet();editarPar(null,id);return}
  if(d.renombrar){nombrarSitio(d.renombrar);return}
  if(d.rnok){const v=$("#rn-name").value.trim().slice(0,60);if(!v){$("#rn-name").focus();return}const p=sitio(d.rnok);if(p){p.name=v;save()}closeSheet();render();toast("Nombre cambiado");return}
  if(d.quitasitio){quitarSitio(d.quitasitio);return}
  if(CATK){
    if(d.cup){mueveCat(CATK,d.cup,-1);return}
    if(d.cdn){mueveCat(CATK,d.cdn,1);return}
    if(d.cdel){quitaCat(CATK,d.cdel);return}
    if(b.id==="c-add"){aniadeCat(CATK);return}
    if(b.id==="c-reset"){reponCats(CATK);return}
  }
  switch(b.id){
    case "ed-foto":$("#ed-file").click();break;
    case "ed-nofoto":ED.prep=null;$("#ed-msg").textContent="";ED.foto="";ED.quitar=true;edRefrescaFoto();break;
    case "ed-save":guardarPar();break;
  }
});
$("#sheet").addEventListener("input",e=>{
  lastType=Date.now();
  const m={"ed-name":"name","ed-kind":"kind","ed-brand":"brand","ed-newbrand":"newbrand","ed-season":"season","ed-color":"color","ed-place":"place","ed-newplace":"newplace","ed-spot":"spot","ed-who":"who","ed-note":"note"}[e.target.id];
  if(m&&ED)ED[m]=e.target.value;
});
$("#sheet").addEventListener("change",async e=>{
  if(CATK&&e.target.dataset&&e.target.dataset.cid){renombraCat(CATK,e.target.dataset.cid,e.target.value);return}
  if(e.target.id==="ed-file"&&ED){const f=e.target.files[0];e.target.value="";if(!f)return;
    const msg=$("#ed-msg"),ed=ED;msg.textContent="Preparando la foto…";
    const p=prepararFoto(f).then(x=>{if(ed.prep!==p)return ed.prep||true;ed.prep=null;ed.foto=x;ed.quitar=false;if(ED===ed){edRefrescaFoto();msg.textContent="✓ Foto lista"}return true},
      ()=>{if(ed.prep!==p)return ed.prep||true;ed.prep=null;if(ED===ed)msg.textContent="No se ha podido leer esa foto. Prueba con otra o guarda sin ella.";return false});
    ed.prep=p}
});
$("#sheet").addEventListener("keydown",e=>{
  if(e.key==="Enter"&&e.target.tagName==="INPUT"){
    if(e.target.id==="c-new"){e.preventDefault();$("#c-add").click()}
    else if(e.target.dataset.cid){e.preventDefault();e.target.blur()}
    else if(e.target.id==="np-ok"||e.target.id==="np-name"){e.preventDefault();$("#np-ok").click()}
    else if(e.target.id==="rn-name"){e.preventDefault();document.querySelector("[data-rnok]").click()}
    else if(e.target.id==="ord-new"){e.preventDefault();document.querySelector("[data-ord-new]").click()}
    else if(e.target.id==="mv-new"){e.preventDefault();document.querySelector("[data-mvnew]").click()}
    else if(/^ed-/.test(e.target.id)){e.preventDefault();$("#ed-save").click()}
  }
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&!$("#sheet").hidden){cierraHoja();return}
  if(e.key==="Tab"&&!$("#sheet").hidden){const f=[...$("#sheet").querySelectorAll("button,a,input,select,textarea,summary")].filter(x=>!x.disabled&&!x.hidden&&x.type!=="file"&&x.offsetParent!==null);if(!f.length)return;
    if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}}
});
document.addEventListener("input",e=>{
  lastType=Date.now();
  if(e.target.id==="q"){ui.q=e.target.value;pintaLista()}
});
document.addEventListener("change",e=>{
  const id=e.target.id;
  if(id==="f-p"){ui.fp=e.target.value;pintaLista()}
  if(id==="f-k"){ui.fk=e.target.value;pintaLista()}
  if(id==="f-w"){ui.fw=e.target.value;pintaLista()}
  if(id==="f-b"){ui.fb=e.target.value;pintaLista()}
  if(id==="f-u"){ui.fu=e.target.value;pintaLista()}
  if(id==="f-t"){ui.ft=e.target.value;pintaLista()}
  if(id==="impFile"){const f=e.target.files[0];e.target.value="";f&&restaurar(f)}
});
document.addEventListener("click",e=>{
  if(e.target.closest("#sheet"))return;
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.tab){ui.tab=d.tab;if(d.tab==="hoy")ui.uso="";$("#toast").classList.remove("on");render(true);return}
  if(d.vista){UIS.vista=d.vista==="lista"?"lista":"cuad";saveUIS();pintaLista();const n=$(`[data-vista="${UIS.vista}"]`);n&&n.focus();return}
  if(d.par){verPar(d.par);return}
  if(d.sitio!==undefined){verSitio(d.sitio);return}
  if(d.fp!==undefined){ui.fp=d.fp;ui.fk=ui.fw=ui.fu=ui.ft=ui.fb="*";ui.q="";render();return}
  if(d.ord!==undefined){ordenarRapido(d.ord);return}
  if(d.cat){editaCats(d.cat);return}
  if(d.vuso!==undefined){ui.uso=d.vuso;ui.todos=false;render(true);return}
  if(d.usoVolver){ui.uso="";render(true);return}
  if(d.estac){ui.estOff=!ui.estOff;render();foco("[data-estac]");return}
  if(d.addUso){editarPar(null,undefined,d.addUso);return}
  if(d.quita){ui[d.quita]="*";pintaLista();return}
  if(d.qfall){quitaTodo();return}
  if(d.fab){d.fab==="sitios"?abrirSitios():editarPar(null);return}
  if(d.fsz){PREF.fs=d.fsz;savePref();applyLook();render();document.querySelector(`[data-fsz="${d.fsz}"]`).focus();return}
  if(d.themeSet){PREF.theme=d.themeSet;savePref();applyLook();render();document.querySelector(`[data-theme-set="${d.themeSet}"]`).focus();return}
  switch(b.id){
    case "fil-btn":abreFiltros();break;
    case "add-par":editarPar(null);break;
    case "add-sitio":abrirSitios();break;
    case "exp":case "exp-w":hacerCopia();break;
    case "dan-baja":{let t="";try{t=localStorage.getItem(KEY+".danado")||""}catch(e){}download(`zapatos-datos-apartados-${hoy()}.txt`,t,"text/plain");break}
    case "dan-x":if(confirm("¿Borrar los datos ilegibles apartados y no avisar más?")){DANADO=false;try{localStorage.removeItem(KEY+".danado")}catch(e){}render()}break;
    case "hue-rec":recuperaFotos();break;
    case "hue-x":if(confirm(`¿Borrar ${HUERF.length===1?"esa foto":"esas "+HUERF.length+" fotos"}? No se puede deshacer.`)){HUERF.forEach(id=>DB.quitar(id));HUERF=[];render();toast("Fotos borradas")}break;
    case "bk-later":PREF.snooze=Date.now()+7*864e5;savePref();render();break;
    case "imp":$("#impFile").click();break;
    case "privacy":openPrivacy();break;
    case "wipe":if(confirm("¿Borrar todos los zapatos, sitios y fotos de este móvil? No se puede deshacer.")){DB.vaciar();Object.keys(FOTOS).forEach(k=>delete FOTOS[k]);S=normalize({});UIS={};saveUIS();HUERF=[];DANADO=false;try{localStorage.removeItem(KEY+".danado");localStorage.removeItem(KEY+".papelera")}catch(e){}ui={tab:"zapatos",q:"",fp:"*",fk:"*",fw:"*",ft:"*",fu:"*",fb:"*",uso:"",todos:false,estOff:false};render(true);toast("Datos borrados")}break;
    case "set-install":case "ib-how":openInstall();break;
    case "ib-x":store.set("zapatos-install-hide",1);render();break;
    case "set-nov":verNovedades(null);break;
    case "set-upd":{const m=$("#upd-msg");b.disabled=true;m.textContent="Comprobando…";
      buscarVersion(true).then(v=>{b.disabled=false;
        if(!EN_WEB)m.textContent="Solo se puede comprobar en la app publicada.";
        else if(v==null)m.textContent="No se ha podido comprobar. ¿Tienes conexión a internet?";
        else if(verCmp(v,VERSION)>0)m.textContent=`Hay una versión nueva (${v}). Se instalará en un momento.`;
        else m.textContent=`✓ Tienes la última versión (${VERSION}).`});break}
  }
});
/* ===================== INSTALAR EN LA PANTALLA DE INICIO ===================== */
const UA=navigator.userAgent;
const IS_IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const IS_ANDROID=/Android/.test(UA);
const IN_APP=/FBAN|FBAV|Instagram|Line\/|; wv\)|GSA\//.test(UA);
const IOS_OTHER=IS_IOS&&/CriOS|FxiOS|EdgiOS/.test(UA);
const IS_IPAD=/iPad/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let deferredPrompt=null;
function iosVersion(){const sv=UA.match(/Version\/(\d+)(?:\.(\d+))?.*Safari/);if(sv&&!IOS_OTHER)return [+sv[1],+(sv[2]||0)];const os=UA.match(/OS (\d+)_(\d+)/);return os?[+os[1],+os[2]]:[0,0]}
function isStandalone(){return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}
addEventListener("beforeinstallprompt",ev=>{ev.preventDefault();deferredPrompt=ev;if(ui.tab==="zapatos"&&$("#sheet").hidden)render()});
addEventListener("appinstalled",()=>{deferredPrompt=null;store.set("zapatos-install-hide",1);closeSheet();render()});
function installBannerHTML(){
  if(isStandalone()||store.get("zapatos-install-hide",0))return "";
  if(!IS_IOS&&!IS_ANDROID&&!deferredPrompt)return "";
  return `<div class="install-banner"><img src="icon-192.png" alt=""><div><b><span class="ico-t">${IC.movil}</span>Instálala en tu móvil</b>Tenla en la pantalla de inicio, como una app.</div>
    <button class="btn primary" id="ib-how">${deferredPrompt?"Instalar":"Ver cómo"}</button><button class="x" id="ib-x" aria-label="No mostrar más el aviso de instalar">×</button></div>`;
}
async function installNow(){if(!deferredPrompt)return;deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null}
const SV=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const SHARE_SVG=SV('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>');
const DOTS_SVG=SV('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>');
const MENU3_SVG=SV('<path d="M5 7h14M5 12h14M5 17h10"/>');
const HDOTS_SVG=SV('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>');
const PLUS_SVG=SV('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>');
function openInstall(){
  if(deferredPrompt&&!IS_IOS){installNow();return}
  let body;
  if(IN_APP){
    body=`<p>Has abierto el enlace dentro de otra app. Para instalarla, ábrela primero en el navegador:</p>
      <ol class="steps-list"><li><span>Toca el menú ${DOTS_SVG} o el botón ${SHARE_SVG} de esta pantalla.</span></li>
      <li><span>Elige <b>«Abrir en ${IS_IOS?"Safari":"Chrome"}»</b> (o «Abrir en el navegador»).</span></li>
      <li><span>Allí, ve a <b>Ajustes → Cómo añadirla a la pantalla de inicio</b>.</span></li></ol>`;
  }else if(IS_IOS){
    const [maj,min]=iosVersion(),dev=IS_IPAD?"iPad":"iPhone";
    const ver=maj?`<p class="hintbox">Tu ${dev} tiene <b>iOS ${maj}${min?"."+min:""}</b>. Estos son los pasos para esa versión.</p>`:"";
    const end=`<li><span>Si aparece <b>«Abrir como app web»</b>, déjalo activado y pulsa <span class="kbd">Añadir</span> (arriba a la derecha).</span></li>
      <li><span>Listo: el icono <b>Zapatos</b> aparecerá en tu pantalla de inicio. Ábrela siempre desde ahí.</span></li>`;
    if(maj&&(maj<16||(maj===16&&min<4))&&IOS_OTHER){
      body=ver+`<p>En esta versión de iOS solo se puede instalar desde <b>Safari</b>:</p>
        <ol class="steps-list"><li><span>Copia el enlace y ábrelo en <b>Safari</b>. <button class="btn" id="inst-copy" style="margin-top:6px">Copiar enlace</button></span></li>
        <li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG} de la barra de abajo.</span></li>
        <li><span>Elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }else if(IOS_OTHER){
      body=ver+`<p>Desde este navegador (o desde Safari):</p>
        <ol class="steps-list"><li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG}, en la barra de direcciones o en el menú del navegador.</span></li>
        <li><span>Elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}. Si no está, toca <b>«Más»</b> o baja en la lista.</span></li>${end}</ol>`;
    }else if(maj>=26){
      body=ver+`<ol class="steps-list">
        <li><span>${maj>=27&&!IS_IPAD?`Toca el botón ${MENU3_SVG} de tres rayas que está a la izquierda, dentro de la barra de la dirección (abajo).`:`Toca el botón ${HDOTS_SVG} que está a la derecha de la barra de la dirección${IS_IPAD?" (arriba)":" (abajo)"}.`}</span></li>
        <li><span>Toca <b>«Compartir»</b> ${SHARE_SVG}.</span></li>
        <li><span>Toca <b>«Ver más»</b> si hace falta, baja en la lista y elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }else{
      body=ver+`<ol class="steps-list">
        <li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG}${IS_IPAD?", arriba a la derecha.":", en el centro de la barra de abajo. Si no ves la barra, desliza un poco la página hacia arriba."}</span></li>
        <li><span>Baja en la lista y elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }
  }else if(IS_ANDROID){
    body=`<p>En el móvil Android, con Chrome:</p><ol class="steps-list">
      <li><span>Toca el menú ${DOTS_SVG} (arriba a la derecha).</span></li>
      <li><span>Elige <b>«Añadir a pantalla de inicio»</b> o <b>«Instalar aplicación»</b>.</span></li>
      <li><span>Pulsa <span class="kbd">Instalar</span>. El icono aparecerá en tu pantalla de inicio.</span></li></ol>`;
  }else{
    body=`<p>Está pensada para el móvil: abre este mismo enlace en el teléfono y sigue los pasos que salen allí.</p>
      <ol class="steps-list"><li><span>En el ordenador también se puede instalar con Chrome o Edge: busca el icono de instalar ${PLUS_SVG} a la derecha de la barra de direcciones.</span></li></ol>`;
  }
  openSheet("Instalar la app",`<div class="about"><img src="icon-192.png" alt="" width="56" height="56"><span class="hint" style="margin:0">Gratis, sin tienda y sin registrarse</span></div>${body}
    <p class="hint">Una vez instalada se abre a pantalla completa, funciona sin conexión y se actualiza sola.</p>`,
    deferredPrompt?`<button class="btn primary block" id="inst-now">Instalar ahora</button>`:null);
}
if(/[?&]instalar\b/.test(location.search)&&!isStandalone()){history.replaceState(null,"",location.pathname);setTimeout(openInstall,400)}


/* ===================== ARRANQUE ===================== */
(function(){const m=location.search.match(/[?&]ir=(hoy|zapatos|sitios|ajustes|nuevo)\b/),u=location.search.match(/[?&]uso=([A-Za-z0-9_-]{1,40})/);
  if(m){if(m[1]==="nuevo")ui.irNuevo=true;else ui.tab=m[1]}
  if(u){ui.tab="hoy";ui.uso=u[1]}
  if(m||u)history.replaceState(null,"",location.pathname)})();
render();
const listas=DB.abrir().then(DB.todas.bind(DB)).then(m=>{
  // Se cargan las fotos de los pares que existen y se borran las de pares quitados a propósito; las demás se ofrecen
  const ids=new Set(S.shoes.map(s=>s.id)),tirar=new Set(pap());
  Object.keys(m).forEach(k=>{if(ids.has(k)){FOTOS[k]=m[k];dePapelera(k)}else if(tirar.has(k))DB.quitar(k).then(ok=>ok&&dePapelera(k));else HUERF.push(k)});fotosListas=true;
  if($("#sheet").hidden)render();
  if(ui.irNuevo){ui.irNuevo=false;editarPar(null)}
});
/* ===================== ACTUALIZACIÓN AUTOMÁTICA ===================== */
// Cada frase de NOVEDADES empieza con un emoji; aquí se cambia por el icono propio equivalente.
const NOV_ICO={"↩":"atras","☀":"hoy","☔":"u_lluvia","⚙":"ajustes","⚡":"rayo","✅":"check","✍":"lapiz","✏":"lapiz","✖":"equis","➕":"mas","🎨":"chispas","🏷":"marca","👞":"zapatos","👟":"zapatos","📍":"pin","📦":"caja","🔎":"buscar","🔧":"tirita","🖼":"imagen","🧭":"brujula","🧹":"papelera","🩹":"tirita"};
const novLi=t=>{const m=/^(\S+)\s+([\s\S]*)$/.exec(t);const k=m&&NOV_ICO[m[1].replace(/\uFE0F/g,"")];return k?`<li><span class="ico-t">${IC[k]}</span><span>${m[2]}</span></li>`:`<li><span>${t}</span></li>`};
function verNovedades(desde){
  const todas=NOVEDADES.filter(([v])=>!desde||verCmp(v,desde)>0);if(!todas.length)return;
  openSheet(desde?"¡La app se ha actualizado!":"Novedades",`<div class="nov">${todas.slice(0,4).map(([v,items])=>`<h3>Versión ${v}</h3><ul>${items.map(novLi).join("")}</ul>`).join("")}</div>`);
}
(function(){const vista=store.get("zapatos-version",null);store.set("zapatos-version",VERSION);if(vista&&verCmp(VERSION,vista)>0)setTimeout(()=>verNovedades(vista),600)})();
const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==="localhost";
let actPendiente=false;
// Nunca se recarga con una ventana abierta, con el cursor en un campo o mientras se escribe
function seguroRecargar(){
  if(!$("#sheet").hidden||ocupado)return false;
  const a=document.activeElement;if(a&&/^(TEXTAREA|INPUT)$/.test(a.tagName))return false;
  if(Date.now()-lastType<8000)return false;
  return true;
}
function actualizar(){
  if(!seguroRecargar()){actPendiente=true;return}
  save();$("#barra-act").hidden=false;
  setTimeout(()=>location.replace(location.pathname+"?u="+Date.now()),900);
}
let lastCheck=0;
async function buscarVersion(force){
  if(!EN_WEB)return null;
  if(!force&&Date.now()-lastCheck<4000)return null;
  lastCheck=Date.now();
  try{let v=null;
    try{const j=await (await fetch("version.json?v="+Date.now(),{cache:"no-store"})).json();v=str(j&&j.version)||null}catch(_){}
    if(!v){const txt=await (await fetch(location.pathname+"?v="+Date.now(),{cache:"no-store"})).text();const m=txt.match(/name="app-version" content="([^"]+)"/);v=m&&m[1]}
    if(v&&verCmp(v,VERSION)>0){actualizar();return v}return v?VERSION:null}catch(e){return null}
}
setInterval(()=>{if(actPendiente&&seguroRecargar()){actPendiente=false;actualizar()}},3000);
document.addEventListener("focusout",()=>setTimeout(()=>{if(actPendiente&&seguroRecargar()){actPendiente=false;actualizar()}},300));
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){sincroniza();buscarVersion()}else save()});
setInterval(buscarVersion,90*1000);
buscarVersion();
addEventListener("focus",()=>buscarVersion());
addEventListener("pageshow",()=>buscarVersion());
addEventListener("pagehide",save);
// «Hoy» se repinta si cambia el día mientras la app está abierta o en segundo plano
// Con el teclado del móvil abierto se esconde la barra de pestañas para dejar sitio a escribir
const vv=window.visualViewport;
function revisaTeclado(){const a=document.activeElement,campo=a&&/^(TEXTAREA|INPUT)$/.test(a.tagName),abierto=vv&&vv.height<innerHeight*.8;document.body.classList.toggle("escribiendo",!!(campo&&abierto))}
vv&&vv.addEventListener("resize",revisaTeclado);
document.addEventListener("focusin",()=>setTimeout(revisaTeclado,250));
document.addEventListener("focusout",()=>setTimeout(revisaTeclado,150));
// × para borrar todo el texto de un campo (se crea al enfocar el campo, y vive en su mismo contenedor)
function campoX(i){return i&&i.tagName==="INPUT"&&(i.type==="text"||i.type==="search")&&!i.readOnly&&!i.disabled&&!i.dataset.cid}
function colocaX(i){
  const p=i.parentElement;if(!p)return null;
  let b=p.querySelector(`.xlimpia[data-de="${i.id}"]`);
  if(!b){
    if(getComputedStyle(p).position==="static")p.classList.add("cxp");
    b=document.createElement("button");b.type="button";b.className="xlimpia";b.dataset.de=i.id;
    b.setAttribute("aria-label","Borrar todo el texto");
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" class="xf"/><path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8" class="xt"/></svg>`;
    i.insertAdjacentElement("afterend",b);i.classList.add("conx");
  }
  const h=i.offsetHeight,w=i.offsetWidth;
  b.style.top=(i.offsetTop+(h-44)/2)+"px";b.style.left=(i.offsetLeft+w-46)+"px";
  b.hidden=!i.value;return b;
}
document.addEventListener("focusin",e=>{if(campoX(e.target))colocaX(e.target)});
document.addEventListener("input",e=>{if(campoX(e.target))colocaX(e.target)});
// pointerdown no deja que el campo pierda el foco (así el teclado no parpadea)
document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest(".xlimpia"))e.preventDefault()},true);
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest(".xlimpia");if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  const i=b.parentElement.querySelector("#"+CSS.escape(b.dataset.de));if(!i)return;
  i.value="";i.dispatchEvent(new Event("input",{bubbles:true}));b.hidden=true;i.focus();
},true);
// Arreglo de la banda: en iPhone, al cerrar el teclado la barra de pestañas a veces se queda a media pantalla.
// Si se ve que la barra no está pegada al borde de abajo y no se está escribiendo, se obliga a repintarla.
let reajustando=false;
function reajustaBarra(){
  if(reajustando)return;const n=document.getElementById("tabs");if(!n||document.body.classList.contains("escribiendo"))return;
  const a=document.activeElement;if(a&&/^(TEXTAREA|INPUT)$/.test(a.tagName))return;
  const alto=vv?vv.height+vv.offsetTop:innerHeight;
  if(Math.abs(n.getBoundingClientRect().bottom-alto)<=2&&(!vv||Math.abs(vv.height-innerHeight)<=2))return;
  reajustando=true;
  const x=scrollX,y=scrollY,f=document.getElementById("fab");
  [n,f].forEach(el=>{if(el){el.style.display="none";void el.offsetHeight;el.style.display=""}});
  scrollTo(x,y+1);scrollTo(x,y);
  setTimeout(()=>{reajustando=false},400);
}
document.addEventListener("focusout",()=>setTimeout(reajustaBarra,450));
vv&&vv.addEventListener("resize",()=>setTimeout(reajustaBarra,350));
vv&&vv.addEventListener("scroll",()=>setTimeout(reajustaBarra,350));
addEventListener("scroll",()=>setTimeout(reajustaBarra,500),{passive:true});
addEventListener("pageshow",()=>setTimeout(reajustaBarra,300));
if(/[?&]u=/.test(location.search))history.replaceState(history.state,"",location.pathname);
if(EN_WEB&&"serviceWorker" in navigator){addEventListener("load",()=>navigator.serviceWorker.register("sw.js").then(r=>r.update()).catch(()=>{}))}
