"use strict";
/* ================= el juego no se queda colgado: guardado en calma, red de seguridad, toques perdidos ================= */

/* ---------- 1. guardar sin frenar los toques ----------
   Antes cada toque copiaba el mundo entero un cuarto de segundo después; varios toques seguidos apilaban copias y bloqueaban la pantalla. */
const GU={suc:false,ocu:false,t:null,ult:0,desde:0,rev:0,toque:0,prisa:false};
/* el mundo se convierte a texto por trozos, cediendo el paso a los toques entre uno y otro; si juegas mientras tanto, se empieza de nuevo */
const cede=()=>new Promise(r=>setTimeout(r,0));
async function trozos(W,ya){
  for(let v=0;v<4;v++){
    const rev=GU.rev,{players,...resto}=W,ids=Object.keys(players),E=new TextEncoder(),P=[E.encode(JSON.stringify(resto).slice(0,-1)+',"players":{')],N=1500;let mal=false;
    for(let i=0;i<ids.length;i+=N){
      if(!ya&&!GU.prisa&&v<3){await cede();if(GU.rev!==rev||S!==W){mal=true;break;}}
      let t='';for(let k=i;k<Math.min(ids.length,i+N);k++)t+=(k?',':'')+'"'+ids[k]+'":'+JSON.stringify(players[ids[k]]);P.push(E.encode(t));
    }
    if(mal){if(S!==W)return null;await new Promise(r=>setTimeout(r,500));continue;}
    P.push(E.encode('}}'));return P;
  }
  return null;
}
unpackWorld=(f=>async function(d){return d&&d.pack==='part'?JSON.parse(d.parts.map(x=>new TextDecoder().decode(x)).join('')):f(d);})(unpackWorld);
async function _flush17(ya){
  if(!S||!S.mgr)return;const W=S,sl=W.slot||0,meta=metaFor(),P=await trozos(W,ya);if(!P)return;
  const apunta=()=>{const j=slotsMeta();j.last=sl;j.list[sl]=meta;writeSlotsMeta(j);SAVE_ERR=null;},gz=async()=>typeof CompressionStream==='undefined'?{pack:'part',parts:P}:{pack:'gz',buf:await new Response(new Blob(P).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()};
  /* en calma se guarda comprimida, sin pausas; al salir de la app, tal cual, que es lo más rápido */
  let z=null;try{if(ya||GU.prisa)await idbPut('slot:'+sl,{pack:'part',parts:P});else{z=await gz();await idbPut('slot:'+sl,z);}apunta();}
  catch(e){SAVE_ERR=e&&e.message||'error al guardar';
    try{await idbPut('slot:'+sl,await gz());apunta();}catch(x){SAVE_ERR=x&&x.message||SAVE_ERR;toast('No se pudo guardar la partida: '+SAVE_ERR+'. Exporta una copia desde Ajustes.');return;}}
  const key=sl+':'+W.Y,last=_bak[key];if(last==null||W.t-last>=35){_bak[key]=W.t;try{await idbPut('bak:'+sl,z||await gz());}catch(e){}}
}
function _guarda(ya){
  clearTimeout(GU.t);GU.t=null;if(!S||!S.mgr)return Promise.resolve();
  if(GU.ocu){GU.suc=true;if(ya===true)GU.prisa=true;return GU.ocu;}
  GU.suc=false;GU.desde=0;
  /* si el almacén del teléfono no contesta, se suelta la conexión y se vuelve a intentar */
  let listo=false;const tope=new Promise(r=>setTimeout(()=>{if(!listo){_db=null;GU.suc=true;}r();},15000));
  GU.ocu=Promise.race([_flush17(ya===true).then(()=>{listo=true;},()=>{listo=true;}),tope]).then(()=>{GU.ocu=false;GU.prisa=false;GU.ult=Date.now();if(GU.suc)_luego(1500);});
  return GU.ocu;
}
function _luego(ms){clearTimeout(GU.t);GU.t=setTimeout(()=>{if(Date.now()-GU.toque<900&&Date.now()-GU.desde<12000)_luego(900);else _guarda();},ms);}
if(typeof indexedDB!=='undefined'){
  save=function(){if(!S)return true;GU.rev++;if(!GU.desde)GU.desde=Date.now();_luego(1200);return true;};
  flushSave=()=>_guarda(true);
}
document.addEventListener('pointerdown',()=>{GU.toque=Date.now();},{capture:true,passive:true});

/* ---------- 2. red de seguridad: un fallo nunca deja la pantalla muerta ---------- */
const FALLOS_K='gaffer.fallos';
function anotaFallo(e,donde){try{const l=JSON.parse(localStorage.getItem(FALLOS_K)||'[]');l.unshift({f:new Date().toISOString().slice(0,16),d:donde||'',p:typeof UI!=='undefined'?[UI.tab,(UI.sub||{})[UI.tab],UI.m&&UI.m.type].join('/'):'',e:String(e&&e.stack||e&&e.message||e).replace(/https?:\/\/[^/]+\/\S*?js\//g,'').slice(0,400)});localStorage.setItem(FALLOS_K,JSON.stringify(l.slice(0,12)));}catch(x){}}
function sueltaTodo(){
  if(UI.mt){clearInterval(UI.mt);UI.mt=null;}UI.m=null;UI.ms=null;UI._mt=null;UI.ask=null;
  const r=document.getElementById('modalRoot');if(r)r.innerHTML='';document.querySelectorAll('.golazo,.deltas,.loading').forEach(x=>x.remove());
}
let _rec17=0;
function recupera(e,donde){
  anotaFallo(e,donde);if(_rec17)return;_rec17=1;
  try{
    sueltaTodo();
    try{render();}catch(a){anotaFallo(a,'pintar');UI.tab='home';UI.sub={team:'squad',acad:'squad',scout:'map',market:'hub',club:'despacho',league:'table',career:'profile'};UI.f.lg=null;
      try{render();}catch(b){anotaFallo(b,'pintar inicio');document.getElementById('app').innerHTML=`<div class="setup"><h1>Algo se rompió</h1><p class="sub">Tu partida está guardada.</p><button class="btn pri lg wide" onclick="location.reload()">Volver a abrir</button></div>`;}}
    if(typeof toast==='function')toast('Eso falló, pero ya puedes seguir.');
  }finally{_rec17=0;}
}
window.addEventListener('error',e=>{if(e.error&&typeof UI!=='undefined')recupera(e.error,'toque');});
window.addEventListener('unhandledrejection',e=>{anotaFallo(e.reason,'promesa');});
/* una ventana que no se puede dibujar se cierra, no tapa el resto */
renderModal=(f=>function(){
  try{const r=f.apply(this,arguments);const root=document.getElementById('modalRoot');if(UI.m&&UI.m.type!=='match'&&root&&!root.firstElementChild)UI.m=null;return r;}
  catch(e){anotaFallo(e,'ventana '+(UI.m&&UI.m.type));UI.m=null;const root=document.getElementById('modalRoot');if(root)root.innerHTML='';toast('Esa ventana no se pudo abrir.');}})(renderModal);
/* el final del partido siempre termina, aunque falle algo al anotarlo */
endMatchUI=(f=>function(){try{return f.apply(this,arguments);}catch(e){recupera(e,'final del partido');save();}})(endMatchUI);

/* ---------- 3. toques que el iPhone se traga ---------- */
(function(){
  const TXT=e=>e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&!/^(range|checkbox|radio|file|button)$/.test(e.type||''),tactil=()=>matchMedia('(pointer:coarse)').matches;
  let d=null,res=null,fin=0;
  document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('button,[data-act],[data-tab]');d=e.isPrimary&&el&&!TXT(e.target)&&e.pointerType!=='mouse'?{el,x:e.clientX,y:e.clientY,t:Date.now(),sy:window.scrollY}:null;},{capture:true,passive:true});
  document.addEventListener('pointercancel',()=>{d=null;},true);
  document.addEventListener('pointerup',e=>{
    const q=d;d=null;if(!q||Date.now()-q.t>600||Math.hypot(e.clientX-q.x,e.clientY-q.y)>9)return;q.ok=0;res=q;
    setTimeout(()=>{if(q.ok||!q.el.isConnected||q.el.disabled||Math.abs(window.scrollY-q.sy)>3)return;q.sint=Date.now();q.el.click();},420);
  },{capture:true,passive:true});
  window.addEventListener('click',e=>{
    if(!res)return;if(res.sint&&e.isTrusted&&Date.now()-res.sint<700){e.stopImmediatePropagation();e.preventDefault();res=null;return;}
    res.ok=1;},true);
  /* al cerrar el teclado, la página vuelve a su sitio: si no, los botones quedan desplazados respecto al dedo */
  const asienta=()=>{if(TXT(document.activeElement))return;const y=window.scrollY;window.scrollTo(0,y+1);window.scrollTo(0,y);};
  document.addEventListener('focusout',e=>{if(TXT(e.target)&&tactil()){setTimeout(asienta,80);setTimeout(asienta,420);}},true);
  document.addEventListener('change',e=>{if(TXT(e.target)&&tactil()){fin=Date.now();if(e.target.tagName!=='SELECT')e.target.blur();}},true);
  restoreFocus=(f=>function(){if(tactil()&&Date.now()-fin<400)return;return f.apply(this,arguments);})(restoreFocus);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){_db=null;document.querySelectorAll('.golazo').forEach(x=>x.click());setTimeout(asienta,120);}});
})();

/* ---------- 4. cambiar el nombre del club no le quita ni el escudo ni la historia ---------- */
function renombra(c,old){
  const nu=c.name;if(!old||old===nu||!S.mgr)return;const m=S.mgr,otro=S.clubs.some(q=>q.name===old&&q.id!==c.id);if(otro)return;
  (m.hist||[]).forEach(h=>{if(h.club===old)h.club=nu;if(h.champ===old)h.champ=nu;});(m.etapas||[]).forEach(x=>{if(x.cid===c.id)x.club=nu;});
  Object.values(m.ach||{}).forEach(a=>{if(a.club===old)a.club=nu;if(a.d)a.d=a.d.split(old).join(nu);});
  (S.hist.champs||[]).forEach(x=>{if(x.cid===c.id)x.club=nu;});(S.hist.tn||[]).forEach(x=>{if(x.cid===c.id&&x.club)x.club=nu;});
  (S.hist.gala||[]).forEach(G=>[...(G.top||[]),...(G.xi||[]),G.boot,G.young].forEach(x=>{if(x&&x.cid===c.id)x.club=nu;}));
  if(m.ruta)delete m.ruta;
}
document.addEventListener('change',e=>{const id=e.target&&e.target.id;if((id!=='id_suf'&&id!=='id_city')||!S)return;const c=userClub();if(!c)return;const old=c.name,v=String(e.target.value||'').trim();
  /* el nombre es exactamente el que escribes; cambiar la ciudad no lo toca */
  setTimeout(()=>{c.name=id==='id_suf'&&v?v:old;if(id==='id_suf'&&v)c.suf=v;c.nmOk=1;c.nmU=c.name;renombra(c,old);save();render();},0);},true);
/* al cargar, ningún repaso de nombres pisa el tuyo */
applyIdentity=(f=>function(){const r=f.apply(this,arguments);try{nombresArregla();}catch(e){anotaFallo(e,'nombres');}if(S&&S.clubs)S.clubs.forEach(c=>{if(c.nmU&&c.name!==c.nmU){c.name=c.suf=c.nmU;}});return r;})(applyIdentity);
/* partidas en las que ya lo habías cambiado */
function nombresArregla(){
  if(S&&S.user!=null)escudoPerdido(userClub());if(!S||!S.mgr||S.nmV>=1)return;S.nmV=1;const hay=new Set(S.clubs.map(c=>c.name));
  S.clubs.forEach(c=>{if(c.ck&&c.ck!==c.name){renombra(c,c.ck);if(c.id===S.user)(S.mgr.hist||[]).forEach(h=>{if(h.cc===c.cc&&h.club&&!hay.has(h.club))renombra(c,h.club);});}});
}
/* un club renombrado en versiones antiguas pudo perder el rastro de su escudo: se busca por el sitio que ocupa en su liga */
function escudoPerdido(c){if(!c||CRESTS[c.ck]||CRESTS[c.name]||zcSrc({name:c.ck||c.name}))return;if(c.custom&&!c.ck)return;const o=ckOriginal(c);if(o)c.ck=o;}
/* la portada guarda con qué escudo jugabas, no solo el nombre */
metaFor=(f=>function(){const m=f.apply(this,arguments),c=userClub();if(c){m.ck=c.ck||c.name;m.im=escHTML(c);const k={};['name','short','c1','c2','pat','sh','em','lay','custom','lookCustom','suf','city','cc','ck'].forEach(q=>{if(c[q]!==undefined)k[q]=c[q];});m.lk=k;}return m;})(metaFor);
/* el escudo de la portada es, tal cual, el que ves dentro del juego */
function escHTML(c){try{const k=c.ck&&CRESTS[c.ck]?c.ck:CRESTS[c.name]?c.name:null;if(k)return {k};const h=crest(c,92);return h&&h.length<9000?{h}:null;}catch(e){return null;}}
function escMeta(m,px){
  if(m&&m.im){if(m.im.k&&CRESTS[m.im.k])return `<img src="${CRESTS[m.im.k]}" alt="" width="${px}" height="${px}" style="object-fit:contain">`;
    if(m.im.h)return m.im.h.replace(/width="92"/,`width="${px}"`).replace(/height="\d+"/,`height="${Math.round(px*1.1)}"`).replace(/width:92px;height:\d+px/,`width:${px}px;height:${Math.round(px*1.1)}px`);}
  const k=m&&(m.ck||m.club);if(!k||k==='Sin club')return '';
  if(CRESTS[k])return `<img src="${CRESTS[k]}" alt="" width="${px}" height="${px}" style="object-fit:contain">`;
  const s=zcSrc({name:k});if(s)return `<img src="${s}" alt="" width="${px}" height="${px}" onerror="this.remove()">`;
  return m.lk?crest({...m.lk,custom:true},px):'';
}
renderStart=(f=>function(){
  f.apply(this,arguments);const M=slotsMeta().list;
  const pon=(sel,m,px)=>document.querySelectorAll(sel).forEach(x=>{const h=escMeta(m,px);if(!h)return;x.querySelectorAll('img,svg').forEach(y=>y.remove());x.insertAdjacentHTML('afterbegin',h);});
  M.forEach((m,i)=>{if(m&&m.ck)pon(`.ran[data-act="ssel"][data-v="${i}"] .esc2`,m,44);});
  const m=M[UI.sSel];if(m&&m.ck){pon('.dt9 .act9',m,92);let F=document.querySelector('.dt9 .fant');if(F)pon('.dt9 .fant',m,340);}
  /* ranuras de antes: se lee el club una vez para recuperar su escudo */
  const v=M.findIndex((x,i)=>x&&x.club&&x.club!=='Sin club'&&!x.im&&!zcSrc({name:x.club})&&!escMeta._v[i]);
  if(v>=0&&typeof indexedDB!=='undefined'){escMeta._v[v]=1;setTimeout(async()=>{try{const w=await unpackWorld(await idbGet('slot:'+v));if(!w||w.user==null)return;const c=w.clubs[w.user],j=slotsMeta();if(!c||!j.list[v])return;escudoPerdido(c);j.list[v].im=escHTML(c);j.list[v].ck=c.ck||c.name;const k={};['name','short','c1','c2','pat','sh','em','lay','lookCustom','suf','city','cc','ck'].forEach(q=>{if(c[q]!==undefined)k[q]=c[q];});j.list[v].lk=k;writeSlotsMeta(j);if(!S||UI.menu)render();}catch(e){anotaFallo(e,'portada');}},30);}
})(renderStart);
escMeta._v={};

/* ---------- 5. versión a la vista y actualización al volver a la app ---------- */
const VER=((document.querySelector('script[src*="v17-estable"]')||{}).src||'').split('?v=')[1]||'';
const AC={nueva:null,t:0};
async function miraVersion(){
  if(!VER||location.protocol!=='https:'||Date.now()-AC.t<60000)return;AC.t=Date.now();
  try{const t=await(await fetch('sw.js?m='+Date.now(),{cache:'no-store'})).text(),v=(t.match(/const V='([^']+)'/)||[])[1];if(v&&v!==VER){AC.nueva=v;if(UI.menu||!S)render();else toast(`Hay una versión nueva (${v}). Entra en Ajustes para actualizar.`);}}catch(e){}
}
async function actualiza(){
  toast('Guardando y actualizando…');try{if(S&&S.mgr)await flushSave();}catch(e){}
  try{const r=await navigator.serviceWorker.getRegistration();if(r)await r.update();for(const k of await caches.keys())if(k.startsWith('gaffer-')&&k!=='gaffer-fonts'&&k!=='gaffer-'+AC.nueva)await caches.delete(k);}catch(e){}
  location.replace(location.pathname+'?a='+Date.now());
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)miraVersion();});window.addEventListener('pageshow',()=>setTimeout(miraVersion,1500));
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="act17"]')){e.stopImmediatePropagation();actualiza();}},true);
renderStart=(f=>function(){const r=f.apply(this,arguments),b=document.querySelector('#app .ini9');if(b){b.insertAdjacentHTML('beforeend',`<p class="ver17">Versión ${VER}</p>`);if(AC.nueva)b.querySelector('header').insertAdjacentHTML('afterend',`<button class="btn pri wide" data-act="act17">Actualizar a la versión ${esc(AC.nueva)}</button>`);}return r;})(renderStart);
