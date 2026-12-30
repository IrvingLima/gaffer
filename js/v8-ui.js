"use strict";
/* ================= v7.40 · cabina compacta, portada, colores que no chocan y dominio del partido ================= */

/* ---------- colores de los dos equipos: siempre distinguibles entre sí y contra el fondo ---------- */
const colDist=(a,b)=>{const A=hex2rgb(a),B=hex2rgb(b);return Math.hypot((A[0]-B[0])*.9,(A[1]-B[1])*1.2,(A[2]-B[2])*.8);};
const visible=c=>{const dark=document.documentElement.dataset.theme!=='light';return dark&&lum(c)<.035?mixHex(c,'#ffffff',.42):!dark&&lum(c)>.75?mixHex(c,'#000000',.45):c;};
function kitColors(H,A){
  const h=visible(H.c1),opts=[A.c1,A.c2,'#f3ecda','#74b0ff'].map(visible);
  return [h,opts.find(c=>colDist(h,c)>105)||opts[2]];
}

/* ---------- cabecera: dos filas y el contenido arriba ---------- */
headHTML=function(){
  const c=userClub(),pos=c&&leagueOf(c.id).tab[c.id]&&leagueOf(c.id).tab[c.id].p?`${posOf(c.id)}º · `:'';
  return `<header class="sbhead">
   <div class="sbclub">${c?crest(c,36):`<div class="avatar">${ic('brief')}</div>`}<div class="id"><h1>${c?esc(c.name):'Sin club'}</h1><div class="meta">${fmtD(S.t)} · ${c?pos+winShort(c):userSeasonLabel()}</div></div>
   <div class="sbcash"><span>${c?'Presupuesto':'Reputación'}</span><b class="${c&&c.budget<0?'neg':''}">${c?EUR(c.budget):Math.round(S.mgr.rep)}</b></div><button class="gearbtn" data-act="settings" aria-label="Ajustes">${ic('cog')}</button></div></header>`;
};
const _ctl8=controlsHTML;
controlsHTML=function(){
  const h=_ctl8(),c=userClub(),f=nextFixture();
  if(!c||!f||S.pend||UI.tab==='home')return h;
  /* fuera de la portada, el próximo rival viaja junto al botón de avanzar */
  const home=f.h===c.id,o=S.clubs[home?f.a:f.h],left=f.t-S.t;
  return h.replace('<div class="sbctl">',`<div class="sbctl"><button class="btn nextchip" data-tab="home" aria-label="Próximo partido: ${home?'en casa contra':'visita a'} ${esc(o.name)}, ${left<=0?'hoy':'en '+left+' días'}">${crest(o,26)}<span><b>${esc(o.short)}</b><small>${left<=0?'hoy':left+' d'} · ${home?'casa':'fuera'}</small></span></button>`)
    .replace(`${ADV_LABEL[advMain()]} `,'Avanzar ');
};
const _shell8=_render;
_render=function(){
  _shell8.apply(this,arguments);
  const app=document.querySelector('#app .app');if(!app)return;
  app.classList.toggle('duo',!!app.querySelector('.chsw'));
  /* la pestaña activa siempre a la vista */
  app.querySelectorAll('.subnav').forEach(n=>{const on=n.querySelector('.on');if(on)n.scrollLeft=on.offsetLeft-(n.clientWidth-on.offsetWidth)/2;});
};

/* ---------- portada del juego ---------- */
const slugOf=n=>typeof crestSlug==='function'?crestSlug(n||''):'';
const ago=ts=>{if(!ts)return '';const d=Math.floor((Date.now()-ts)/864e5);return d<=0?'hoy':d===1?'ayer':`hace ${d} días`;};
function jaulaMeta(){
  try{const r=localStorage.getItem('gaffer.jaula.ranura')==='2'?'.2':'',G=JSON.parse(localStorage.getItem('gaffer.jaula3'+r));if(G&&G.nombre){const c=G.pro&&G.pro.club;return {n:G.nombre,club:c?c.replace(/-/g,' ').replace(/(^| )\w/g,x=>x.toUpperCase()):null,slug:c?'escudos/'+c:G.acad?'academias/'+G.acad:'',goles:G.goles||0,pj:G.pj||0,temp:G.pro?G.pro.temp:0,rank:G.puesto};}
    const j=JSON.parse(localStorage.getItem('gaffer.jaula'+r)),o=j&&j.G;if(!o||!o.nombre)return null;return {n:o.nombre,club:o.pro&&o.pro.club?o.pro.club.nombre:null,slug:o.pro&&o.pro.club?'escudos/'+o.pro.club.slug:o.acad?'academias/'+o.acad:'',goles:o.goles||0,pj:o.partidos||0,temp:o.pro?o.pro.temp:0,rank:o.rank};}catch(e){return null;}
}
slotsPanel=function(){
  const j=slotsMeta(),free=firstFreeSlot(),list=j.list.slice(0,NSLOTS).map((m,i)=>({m,i})).filter(x=>x.m).sort((a,b)=>(b.m.ts||0)-(a.m.ts||0));
  const img=m=>{const s=slugOf(m.club);return s?`<img src="escudos/${s}.png" alt="" width="64" height="64" onerror="this.remove()">`:'';};
  const datos=m=>`${esc(m.mgr||'')} · ${m.cc&&LG_BY_CC[m.cc]?LG_BY_CC[m.cc].nm:'Sin país'} · ${esc(m.ylab||seasonLabel(m.Y||2026))}`;
  const [top,...resto]=list,mini=i=>`<button class="btn sm ghost" data-act="expslot" data-v="${i}" aria-label="Exportar carrera ${i+1}">Exportar</button><button class="btn sm ghost" data-act="delslot" data-v="${i}" aria-label="Borrar carrera ${i+1}">Borrar</button>`;
  return `<section class="puerta dt"><div class="plabel">Técnico</div>
   ${top?`<div class="ptop">${img(top.m)}<div><h2>${esc(top.m.club||'Sin club')}</h2><p>${datos(top.m)}</p><p>${fmtD(top.m.t,true)} · jugada ${ago(top.m.ts)}</p></div></div>
     <button class="btn pri lg wide" data-act="continue" data-v="${top.i}">Continuar carrera ${ic('arrow','sm')}</button><div class="pmini">${mini(top.i)}</div>`
    :`<div class="ptop"><div><h2>Dirige un club</h2><p>Ficha, entrena y salta de banquillo en banquillo. ${LEAGUES.length} países, ${LEAGUES.length*4} divisiones.</p></div></div>`}
   ${resto.map(({m,i})=>`<div class="pslot">${img(m)}<div><b>${esc(m.club||'Sin club')}</b><small>${datos(m)}</small></div><button class="btn sm pri" data-act="continue" data-v="${i}">Abrir</button><details><summary aria-label="Más opciones de ${esc(m.club||'la carrera')}">···</summary><div class="pmini">${mini(i)}</div></details></div>`).join('')}
   ${free>=0?`<button class="btn ${top?'':'pri lg'} wide" data-act="newworld" data-v="${free}">Nueva carrera</button>`:'<p class="sub">Las seis ranuras están ocupadas: borra una para empezar otra.</p>'}</section>`;
};
renderStart=function(){
  applyAccent();const J=jaulaMeta();
  $('#app').innerHTML=`<div class="setup inicio"><div class="row spread nw"><div class="wordmark">Gaffer<i>.</i></div><button class="btn sm ghost" data-act="theme" aria-label="Cambiar tema">${ic('sun')}</button></div>
  <h1 class="lema">El partido<br>empieza <i>aquí</i></h1>
  <div class="puertas">${slotsPanel()}
  <section class="puerta jl"><img class="pfondo" src="fondos/partido-noche.webp" alt=""><div class="plabel">Jugador · La Jaula</div>
   ${J?`<div class="ptop">${J.slug?`<img src="${J.slug}.png" alt="" width="64" height="64" onerror="this.remove()">`:''}<div><h2>${esc(J.n)}</h2><p>${J.club?`${esc(J.club)} · temporada ${J.temp}`:`En La Jaula · puesto ${J.rank}`}</p><p>${J.pj} partidos · ${J.goles} goles</p></div></div>`
     :'<div class="ptop"><div><h2>Sé el jugador</h2><p>Doscientos cuarenta entran. Cada ocasión la juegas tú, con el dedo.</p></div></div>'}
   <a class="btn pri lg wide" href="jaula.html">${J?'Seguir en La Jaula':'Entrar a La Jaula'} ${ic('arrow','sm')}</a></section></div>
  <div class="ppie"><button class="btn sm" data-act="retos">Desafíos</button><button class="btn sm" data-act="help">Cómo se juega</button><button class="btn sm" data-act="impbtn">Importar partida</button><input id="importfile" type="file" accept=".gaffer,.json,application/json,application/gzip" hidden></div>
  <p class="sub">Se guarda solo en este dispositivo y funciona sin conexión.</p></div>`;
};

/* ---------- partidos simulados: también cuentan en resultados y estadísticas ---------- */
const logRes=(M,comp)=>{S.mres=S.mres||[];if(S.user==null||(M.hid!==S.user&&M.aid!==S.user))return;const y=M._res;if(y)return;M._res=1;S.mres.push({Y:userYear(),t:S.t,h:M.hid,a:M.aid,hg:M.hg,ag:M.ag,comp:comp||null,pen:M.pen||null});};
/* la rueda de prensa es de ese partido: si ya se jugó, no se queda pendiente */
const shutPress=()=>S.inbox.forEach(m=>{if(m.ty==='press'&&!m.done){m.done=true;m.expired=true;}});
const _cum8=commitUserMatch,_ctm8=commitTournMatch;
commitUserMatch=function(M){const ok=!!S.pend;const r=_cum8.apply(this,arguments);if(ok){logRes(M);shutPress();}return r;};
commitTournMatch=function(M){const p=S.pend,comp=p&&p.nm?`${p.nm} · ${p.rn}`:null;const r=_ctm8.apply(this,arguments);if(p){logRes(M,comp);shutPress();}return r;};

/* ---------- dominio minuto a minuto ---------- */
function momentum(M){
  const n=M.m,base=M.pw/Math.max(1,n)-.5,v=Array(n+1).fill(0);
  for(let m=1;m<=n;m++)v[m]=base*1.5+(((shotHash({m,pid:M.hid,xg:.2})%1000)/1000)-.5)*.34;
  M.ev.forEach(e=>{if(e.xg==null)return;const s=(e.home?1:-1)*(.35+e.xg*1.3);for(let k=-3;k<=1;k++)if(v[e.m+k]!==undefined)v[e.m+k]+=s*(1-Math.abs(k)*.24);});
  return v.map(x=>clamp(x,-1,1));
}
function momentumSVG(M){
  const [h,a]=kitColors(teamOf(M,true),teamOf(M,false)),lim=(UI.ms&&UI.ms.lim)||90,v=momentum(M),w=300/lim;let s='';
  for(let m=1;m<=M.m;m++){const y=Math.abs(v[m])*19;s+=`<rect x="${((m-1)*w).toFixed(1)}" y="${(v[m]>0?22-y:22).toFixed(1)}" width="${(w-.7).toFixed(1)}" height="${Math.max(.8,y).toFixed(1)}" fill="${v[m]>0?h:a}"/>`;}
  const goles=M.ev.filter(e=>e.t==='goal'&&e.pid!=null).map(e=>`<circle cx="${((e.m-.5)*w).toFixed(1)}" cy="${e.home?4:40}" r="3.4" fill="var(--ink)" stroke="var(--bg)"/>`).join('');
  return `<svg viewBox="0 0 300 44" class="momsvg" role="img" aria-label="Dominio del partido por minuto"><path d="M0 22H300M${45*w} 2V42" class="ml"/>${s}${goles}</svg>`;
}
const _pulse8=pulseHTML;
pulseHTML=function(){return `<div class="mom"><div class="row spread nw"><span class="lbl">Dominio</span><span class="lbl">descanso</span><span class="lbl">90'</span></div><div id="mMom"></div></div>`+_pulse8();};
const _up8=updatePulse;
updatePulse=function(){_up8.apply(this,arguments);const b=$('#mMom'),M=UI.ms&&UI.ms.M;if(!b||!M)return;b.innerHTML=momentumSVG(M);
  const [h,a]=kitColors(teamOf(M,true),teamOf(M,false)),bx=document.querySelector('.mbox');if(bx){bx.style.setProperty('--kh',h);bx.style.setProperty('--ka',a);}};

/* ---------- vitrina: conseguidos primero, compacta ---------- */
vAchv=function(){
  const m=repInit();if(!m)return '';const got=ACH.filter(a=>m.ach[a.id]),falta=ACH.filter(a=>!m.ach[a.id]);
  const uno=(a,g)=>`<li class="${g?'ok':''}"><span class="med">${ic(g?'trophy':'star','sm')}</span><div><b>${esc(a.nm)}</b><small>${esc(a.d)}</small>${g?`<small class="gold">${esc(seasonLabel(g.Y))}${g.club?' · '+esc(g.club):''}</small>`:''}</div></li>`;
  return `<div class="panel"><div class="hd"><h2>Vitrina de logros</h2><span class="chip gold">${got.length} de ${ACH.length}</span></div>${fitBar(Math.round(got.length/ACH.length*100))}
   ${got.length?`<ul class="vitrina">${got.map(a=>uno(a,m.ach[a.id])).join('')}</ul>`:'<p class="sub">Gana tu primer partido para estrenar la vitrina.</p>'}
   <div class="lbl" style="margin-top:16px">Por conseguir</div><ul class="vitrina">${falta.map(a=>uno(a)).join('')}</ul></div>`;
};
/* cuerpo técnico: una ficha por persona, con lo que aporta y sus acciones en la misma línea */
staffCard=function(s,mode){
  const R=STAFF_ROLES[s.role],tope=s.trained===userYear()||s.ab>=staffCap(userClub());
  return `<div class="stf"><div class="stfh">${ic(R.ic,'lg')}<div><b>${esc(s.nm)}</b><small>${R.nm} · ${NAT[s.nat].nm} · ${s.age} años</small></div><span class="stfn" aria-label="Nivel ${s.ab} de 20"><b>${s.ab}</b><i style="--p:${s.ab*5}%"></i></span></div>
   <p>${staffFx(s)}${s.role==='scout'?` · actual ${s.ja}, potencial ${s.jp}, adaptación ${s.ad}`:''}</p>
   <div class="stff"><small>${EUR(s.w)}/sem${mode==='hire'?` · prima ${EUR(s.w*4)}`:` · ${s.ce} año${s.ce===1?'':'s'}`}</small>${mode==='hire'?`<button class="btn sm pri" data-act="hire" data-id="${s.id}">Contratar</button>`:`<button class="btn sm" data-act="strain" data-id="${s.id}" ${tope?'disabled':''}>${tope?'Formado':`Formar ${EUR(trainCost(s))}`}</button><button class="btn sm danger" data-act="fire" data-id="${s.id}">Despedir</button>`}</div></div>`;
};
/* resumen del equipo con los números que se leen de un vistazo */
if(S==null)try{renderStart();}catch(e){console.error(e);}
