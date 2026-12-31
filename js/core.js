"use strict";
/* ================= núcleo: utilidades, tiempo, jugadores ================= */
let S=null;
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[ri(0,a.length-1)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const hsh=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);};
const strip=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
const EUR=n=>{const a=Math.abs(n),s=a>=1e9?(a/1e9).toFixed(2)+' mil M':a>=1e6?(a/1e6).toFixed(a>=1e7?1:2)+'M':a>=1e3?Math.round(a/1e3)+'k':String(Math.round(a));return (n<0?'-':'')+'€'+s;};
/* sin repetir la ciudad si el nombre ya la lleva («Cantera FC» en «Cantera City») */
const clubNameOf=(city,suf)=>{const a=strip(String(city)).toLowerCase().trim(),b=strip(String(suf)).toLowerCase().trim();return typeof REAL_SET!=='undefined'&&REAL_SET.has(String(suf))?String(suf):!a||b.includes(a)||b.split(' ')[0]===a.split(' ')[0]?String(suf):city+' '+suf;};
const EXACT=v=>((v||0)<0?'-':'')+'€'+Math.round(Math.abs(v||0)).toLocaleString('de-DE');
const hex2rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>{const [r,g,b]=hex2rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*r+.7152*g+.0722*b;};
const mixHex=(a,b,t)=>{const A=hex2rgb(a),B=hex2rgb(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const satur=h=>{const c=hex2rgb(h);return Math.max(...c)-Math.min(...c);};

/* ---- tiempo: días desde 1-ene-2026 ---- */
const EPOCH=Date.UTC(2026,0,1);
const dayOf=(y,m,d)=>Math.round((Date.UTC(y,m-1,d)-EPOCH)/864e5);
const dateOf=t=>new Date(EPOCH+t*864e5);
const yOf=t=>dateOf(t).getUTCFullYear();
const dowOf=t=>dateOf(t).getUTCDay();
const fmtD=(t,long)=>dateOf(t).toLocaleDateString('es',{weekday:long?'long':undefined,day:'numeric',month:'short',year:long?'numeric':undefined,timeZone:'UTC'});
const seasonLabel=(Y,cal)=>cal?String(Y):`${Y}/${String((Y+1)%100).padStart(2,'0')}`;
const userSeasonLabel=()=>{const c=S&&S.user!=null?S.clubs[S.user]:null;if(c&&calOf(c.cc)){const lg=S.leagues[c.lg];return String(lg&&lg.Y?lg.Y:S.Y);}return seasonLabel(S.Y);};
const userYear=()=>{const c=S&&S.user!=null?S.clubs[S.user]:null;if(c&&calOf(c.cc)){const lg=S.leagues[c.lg];if(lg&&lg.Y)return lg.Y;}return S.Y;};
/* año en el que vence el contrato: ligas de año natural cierran en diciembre, el resto el 30 de junio */
/* fin de contrato: diciembre en ligas de año natural, junio en el resto */
const finC=p=>{const c=p.club!=null&&S.clubs[p.club];return c&&calOf(c.cc)?['31 dic',p.ce]:['30 jun',p.ce+1];};
const expY=p=>{const c=p.club!=null&&S.clubs[p.club];return c&&calOf(c.cc)&&S.leagues[c.lg]?S.leagues[c.lg].Y:S.Y;};
const seasonKey=()=>{const c=S&&S.user!=null?S.clubs[S.user]:null;return c&&calOf(c.cc)?(S.sumN||0):S.Y*1000+(S.sumN||0);};
const DIFFS={
  easy:{nm:'Relajado',d:'Más margen salarial y presupuesto, rivales menos agresivos.',wage:1.45,budget:1.6,rival:0.5,ask:0.92},
  normal:{nm:'Equilibrado',d:'La experiencia pensada: exigente pero justa.',wage:1.2,budget:1,rival:1,ask:1},
  hard:{nm:'Exigente',d:'Presupuesto y masa salarial ajustados, mercado competitivo.',wage:1.0,budget:0.75,rival:1.5,ask:1.08}};
const dif=()=>DIFFS[(typeof S!=='undefined'&&S&&S.diff)||'normal'];
const wageLimit=c=>Math.round(c.wageCap*dif().wage);
const calOf=cc=>!!(LG_BY_CC[cc]&&LG_BY_CC[cc].cal);

/* ---- acceso rápido al estado ---- */
const userClub=()=>S&&S.user!=null?S.clubs[S.user]:null;
const ucc=()=>{const c=userClub();return c?c.cc:(S&&S.mgr?S.mgr.cc:'ES');};
const clubName=id=>S.clubs[id]?S.clubs[id].name:'—';

/* ---- jugadores ---- */
function attrs(pos,ovr){
  const off=pos==='GK'?[0,0,0,0,0,0]:pos==='DEF'?[-4,-18,-6,-10,8,6]:pos==='MID'?[-2,-6,6,3,-4,-1]:[4,8,-3,4,-22,-2];
  return off.map(o=>clamp(Math.round(ovr+o+ri(-5,5)),18,97));
}
/* ---- precios tipo FIFA: el valor lo marca sobre todo el nivel actual; el potencial solo da una prima limitada a los jovenes ---- */
/* margen máximo de crecimiento según la edad: el potencial siempre es coherente con la edad (y con el precio, que lo premia con tope) */
const potHead=a=>a<=16?40:a===17?35:a===18?29:a===19?23:a===20?18:a===21?14:a===22?10:a===23?7:a===24?5:a===25?3:a===26?2:0;
const baseVal=ovr=>450000*Math.exp(0.19*(ovr-60));
const ageF=a=>a<=26?1:a===27?0.95:a===28?0.85:a===29?0.74:a===30?0.62:a===31?0.5:a===32?0.38:a===33?0.28:a===34?0.2:0.12;
/* precio de traspaso: curva propia más suave que la de los salarios (los fichajes son asequibles; la propuesta se valida con CANTERA) */
/* curva de mercado: barata abajo, muy cara en la élite (75 ≈ 8,5 M · 80 ≈ 24 M · 85 ≈ 56 M · 90 ≈ 115 M) */
const FEE_PT=[[30,9e3],[40,18e3],[50,95e3],[55,2.1e5],[60,4.6e5],[65,1.15e6],[70,3e6],[75,8.5e6],[80,24e6],[85,56e6],[90,115e6],[97,2.1e8]];
const feeBase=ovr=>{const x=Math.max(30,Math.min(97,ovr));for(let i=1;i<FEE_PT.length;i++){const [a,va]=FEE_PT[i-1],[b,vb]=FEE_PT[i];if(x<=b)return va*Math.pow(vb/va,(x-a)/(b-a));}return 2.1e8;};
function valueOf(p){
  let v=feeBase(p.ovr)*ageF(p.age)*(p.pos==='GK'?0.8:p.pos==='FWD'?1.08:1);
  if(p.age<=25&&p.pot>p.ovr){const w=p.age<=19?1:p.age<=21?0.65:p.age<=23?0.3:0.12;v*=1+Math.min(1.6,(p.pot-p.ovr)*(p.pot>=88?0.055:p.pot>=82?0.042:0.028))*w;}
  if(v>1.5e8)v=1.5e8+(v-1.5e8)*0.35;
  v=Math.max(15000,v);
  const q=v<1e6?5000:v<1e7?50000:1e5;
  return Math.round(v/q)*q;
}
function wageOf(p){
  const v=baseVal(p.ovr)*(p.age<=20?0.55:p.age>=31?0.75:1)*(p.pos==='GK'?0.8:1);
  const base=v<2e7?v*0.0065:0.0065*2e7*Math.pow(v/2e7,0.75);
  return Math.max(300,Math.round((base<540000?base:540000+(base-540000)*.4)/100)*100); /* las estrellas también se distinguen entre sí */
}
function mkPlayer(pos,target,ageMin,ageMax,nat,clubId,opt){
  opt=opt||{};
  const age=ri(ageMin,ageMax),ageCap=age<=17?66:age<=18?72:age<=19?77:age<=20?81:age<=21?85:94,ovr=clamp(Math.round(target+gauss()*4),30,Math.min(94,ageCap));
  let pot=ovr;
  const head=potHead(age);
  if(head>0){pot=ovr+Math.round(rnd(0,head)*(opt.yq||1)*(ovr>=80?0.55:ovr>=72?0.8:1));if(Math.random()<0.05)pot+=ri(3,Math.max(3,Math.round(head*0.35)));}
  pot=clamp(Math.min(pot,ovr+Math.round(head*1.2)),ovr,96);
  if(pot>86)pot=Math.max(ovr,86+Math.round((pot-86)*0.55)); /* los techos de estrella son escasos */
  const p={id:S.nid++,name:genName(nat),nat,pos,age,ovr,pot,a:attrs(pos,ovr),tr:ri(0,TRAITS.length-1),fit:100,inj:0,club:clubId,g:0,ap:0,lock:null,
    bo:rnd(-1,1),bp:rnd(-1,1),h:0,lp:-9,ovr0:ovr,where:clubId!=null?'first':'free'};
  p.w=Math.round(wageOf(p)*rnd(0.85,1.2)/100)*100;p.ce=S.Y+ri(0,3);
  return addRole(p);
}
const staffAbSafe=role=>{const s=S&&S.staff&&S.staff.hired.find(x=>x.role===role);return s?s.ab:3;};
/* días que lleva fuera respecto al último partido de su equipo (los parones no cuentan) */
const idleDays=p=>{const c=p.club!=null?S.clubs[p.club]:null,L=c&&c.lastT;if(!L)return 0;return Math.max(0,L-(p.lp>0?p.lp:(c.firstT||L)));};
const playsLately=p=>{const c=p.club!=null?S.clubs[p.club]:null;return p.lp>0&&(!c||!c.lastT||c.lastT-p.lp<=10);};
const rateOf=p=>(TRAITS[p.tr]||['',1])[1];
const traitOf=p=>(TRAITS[p.tr]||['',1])[0];
const sname=p=>{const parts=p.name.split(' ');return parts.length>1?parts.slice(1).join(' '):p.name;};
const inits=p=>p.name.split(' ').map(w=>w[0]).join('').slice(0,2);

/* ---- conocimiento (niebla de guerra del ojeo) ---- */
function kOf(p){
  if(!S)return 100;
  if(p.club===S.user||p.where==='acad'||p.where==='loan')return 100;
  const k=S.know[p.id];if(k!==undefined)return k;
  const c=p.club!=null?S.clubs[p.club]:null;
  if(!c)return 15;
  return c.cc===ucc()?50:25;
}
function seen(p){
  if(S&&S.opt&&S.opt.exact)return {k:100,e1:0,e2:0,ovr:[p.ovr,p.ovr],pot:[p.pot,p.pot],exact:true};
  let kO=kOf(p),kP=kO;const q=S.kq[p.id]||[8,8];
  if(p.where==='acad'||p.where==='loan'){kO=100;kP=p.known?100:clamp(20+(p.wk||0)*5+(S.staff?staffAbSafe('youth'):5)*2.5,0,95);}
  const k=kO,f=(100-kO)/100,f2=(100-kP)/100;
  const qy=(p.where==='acad'||p.where==='loan')?[12,Math.min(20,8+(S.staff?staffAbSafe('youth'):5))]:q;
  const e1=Math.max(0,Math.round(f*8*Math.max(0.35,1.2-q[0]/25))),e2=Math.max(0,Math.round(f2*16*Math.max(0.35,1.2-qy[1]/25)));
  const co=p.ovr+Math.round(p.bo*e1*0.7),cp=p.pot+Math.round(p.bp*e2*0.7);
  const o0=clamp(co-e1,1,99),o1=clamp(co+e1,1,99);
  return {k,e1,e2,ovr:[o0,o1],pot:[Math.max(o0,clamp(cp-e2,1,99)),Math.max(o1,clamp(cp+e2,1,99))],exact:e1===0&&e2===0};
}
const fmtR=(r,exact)=>r[0]===r[1]?String(r[0]):r[0]+'–'+r[1];
const showOvr=p=>{const s=seen(p);return s.e1===0?String(p.ovr):fmtR(s.ovr);};
const showPot=p=>{const s=seen(p);return s.e2===0?String(p.pot):fmtR(s.pot);};
const midOvr=p=>{const s=seen(p);return Math.round((s.ovr[0]+s.ovr[1])/2);};
const midPot=p=>{const s=seen(p);return Math.round((s.pot[0]+s.pot[1])/2);};

/* ---- fechas de ventanas de fichajes por país ---- */
function winOpen(cc,t){
  const L=LG_BY_CC[cc],Y=yOf(t);
  for(const [m1,d1,m2,d2] of L.win){if(t>=dayOf(Y,m1,d1)&&t<=dayOf(Y,m2,d2))return true;}
  return false;
}
function winInfo(cc,t){
  const L=LG_BY_CC[cc],Y=yOf(t),cand=[];
  L.win.forEach(([m1,d1,m2,d2])=>{[Y,Y+1].forEach(y=>{cand.push([dayOf(y,m1,d1),dayOf(y,m2,d2)]);});});
  cand.sort((a,b)=>a[0]-b[0]);
  for(const [a,b] of cand){if(t>=a&&t<=b)return {open:true,closes:b,left:b-t};}
  const nx=cand.find(c=>c[0]>t);return {open:false,opens:nx[0],left:nx[0]-t};
}

/* ---- guardado automatico: IndexedDB (mundo grande), sin cuenta y sin conexion; varias carreras en paralelo (slots) ---- */
const SAVE_KEY='gaffer.save.v4',META_KEY='gaffer.meta4',SLOTS_KEY='gaffer.slots5',NSLOTS=6;
let _db=null,_saveT=null,SAVE_ERR=null;
function idbOpen(){return new Promise((res,rej)=>{if(_db)return res(_db);const r=indexedDB.open('gaffer',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{_db=r.result;res(_db);};r.onerror=()=>rej(r.error);});}
function slotsMeta(){
  try{const j=JSON.parse(localStorage.getItem(SLOTS_KEY));if(j&&Array.isArray(j.list))return j;}catch(e){}
  const j={last:0,list:Array(NSLOTS).fill(null)};
  try{const old=JSON.parse(localStorage.getItem(META_KEY));if(old){j.list[0]=old;}}catch(e){}
  return j;
}
function writeSlotsMeta(j){try{localStorage.setItem(SLOTS_KEY,JSON.stringify(j));}catch(e){}}
function metaFor(){const c=userClub();return {club:c?c.name:'Sin club',cc:c?c.cc:null,t:S.t,Y:S.Y,ylab:userSeasonLabel(),mgr:S.mgr&&S.mgr.name,diff:S.diff||'normal',ts:Date.now()};}
function save(){
  if(!S)return true;
  if(typeof indexedDB==='undefined'){try{localStorage.setItem(SAVE_KEY+'.'+(S.slot||0),JSON.stringify(S));const j=slotsMeta();j.last=S.slot||0;j.list[S.slot||0]=metaFor();writeSlotsMeta(j);}catch(e){SAVE_ERR=e.message;}return true;}
  clearTimeout(_saveT);_saveT=setTimeout(flushSave,250);return true;
}
async function flushSave(){
  if(!S||!S.mgr||typeof indexedDB==='undefined')return; /* un mundo sin carrera empezada no ocupa ranura */
  const W=S,sl=W.slot||0,meta=metaFor(); /* se capturan antes de esperar: la partida activa puede cambiar */
  try{
    await idbPut('slot:'+sl,W);
    const j=slotsMeta();j.last=sl;j.list[sl]=meta;writeSlotsMeta(j);SAVE_ERR=null;
  }catch(e){
    SAVE_ERR=e&&e.message||'error al guardar';
    /* segundo intento, comprimido */
    try{await idbPut('slot:'+sl,await packWorld(W));const j=slotsMeta();j.last=sl;j.list[sl]=meta;writeSlotsMeta(j);SAVE_ERR=null;}
    catch(e2){SAVE_ERR=e2&&e2.message||SAVE_ERR;if(typeof toast==='function')toast('No se pudo guardar la partida: '+SAVE_ERR+'. Exporta una copia desde Ajustes.');return;}
  }
  /* copia de seguridad comprimida: al cambiar de temporada y cada pocas semanas */
  const key=sl+':'+W.Y,last=_bak[key];
  if(last==null||W.t-last>=35){_bak[key]=W.t;try{await idbPut('bak:'+sl,await packWorld(W));}catch(e){}}
}
const _bak={};
async function idbRun(mode,fn){
  for(let i=0;;i++){
    try{const db=await idbOpen();return await new Promise((res,rej)=>{const tx=db.transaction('kv',mode),r=fn(tx.objectStore('kv'));tx.oncomplete=()=>res(r&&r.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);});}
    catch(e){_db=null;if(i>=1)throw e;} /* la conexión puede haberse cerrado: se reabre y se reintenta */
  }
}
const idbPut=(k,v)=>idbRun('readwrite',s=>s.put(v,k));
const idbGet=k=>idbRun('readonly',s=>s.get(k));
async function packWorld(w){
  const text=JSON.stringify(w);
  if(typeof CompressionStream==='undefined')return {pack:'json',text};
  return {pack:'gz',buf:await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()};
}
async function unpackWorld(d){
  if(!d||!d.pack)return d;
  if(d.pack==='json')return JSON.parse(d.text);
  return JSON.parse(await new Response(new Blob([d.buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
const worldOk=s=>!!(s&&s.leagues&&s.leagues.some(l=>l.cc==='ES'));
async function loadSaveAsync(slot){
  try{
    const j=slotsMeta(),sl=slot==null?j.last:slot;
    if(typeof indexedDB==='undefined'){const r=localStorage.getItem(SAVE_KEY+'.'+sl)||(sl===0?localStorage.getItem(SAVE_KEY):null);if(r){const s=JSON.parse(r);if(s&&s.v===4&&worldOk(s)){s.slot=sl;S=s;applyIdentity();return true;}}return false;}
    /* se prueba la partida y, si estuviera dañada o ilegible, su copia de seguridad */
    const keys=['slot:'+sl,'bak:'+sl];if(sl===0)keys.push('save');
    let why='no hay datos en la ranura';
    for(const k of keys){
      try{
        const data=await unpackWorld(await idbGet(k));
        if(!data)continue;
        if(data.v!==4||!worldOk(data)){why='los datos no corresponden a esta versión';continue;}
        const prev=S;data.slot=sl;S=data;
        try{applyIdentity();}catch(e){S=prev;why=e.message;continue;}
        SAVE_ERR=null;if(k.startsWith('bak')&&typeof toast==='function')toast('La partida principal estaba dañada: se ha cargado la copia de seguridad.');
        return true;
      }catch(e){why=e&&e.message||'no se pudo leer';}
    }
    SAVE_ERR=why;
  }catch(e){SAVE_ERR=e.message;}
  return false;
}
async function deleteSlot(sl){
  try{if(typeof indexedDB!=='undefined'){const db=await idbOpen();await new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').delete('slot:'+sl);tx.objectStore('kv').delete('bak:'+sl);if(sl===0)tx.objectStore('kv').delete('save');tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});}
    else localStorage.removeItem(SAVE_KEY+'.'+sl);}catch(e){}
  const j=slotsMeta();j.list[sl]=null;if(j.last===sl){const k=j.list.findIndex(x=>x);j.last=k<0?0:k;}writeSlotsMeta(j);
}
function hasSave(){try{return slotsMeta().list.some(x=>x);}catch(e){return false;}}
function saveMeta(){try{const j=slotsMeta();return j.list[j.last]||j.list.find(x=>x)||null;}catch(e){return null;}}
function firstFreeSlot(){const j=slotsMeta(),k=j.list.slice(0,NSLOTS).findIndex(x=>!x);return k<0?-1:k;}
function news(t,type){if(!t||String(t).replace(/[^\p{L}\p{N}]/gu,'').length<3)return;S.news.unshift({t:S.t,txt:t,ty:type||'n'});if(S.news.length>80)S.news.length=80;}
if(typeof document!=='undefined'&&document.addEventListener){document.addEventListener('visibilitychange',()=>{if(document.hidden)flushSave();});window.addEventListener('pagehide',()=>flushSave());}
