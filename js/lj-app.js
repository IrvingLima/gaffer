"use strict";
/* ================= La Jaula · pantallas y recorrido ================= */
(function(){
const $=i=>document.getElementById(i),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let RAN='';try{const r=+localStorage.getItem('gaffer.jaula.ranura')||1;if(r>1&&r<=6)RAN='.'+r;}catch(e){}
const KEY='gaffer.jaula3'+RAN,OLD='gaffer.jaula'+RAN;
let G=null,V=null,CAMPO=null,CR=null,AV='';
const num=n=>Math.round(n).toLocaleString('es-MX'),din=n=>{const a=Math.abs(n);return (n<0?'−':'')+'€'+(a>=1e6?(a/1e6).toFixed(a>=1e7?1:2)+' M':a>=1e3?Math.round(a/1e3)+' mil':Math.round(a));};
function guarda(){if(!G)return;try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){aviso('Este teléfono no deja guardar la partida.');}}
function carga(){let r=null;try{r=JSON.parse(localStorage.getItem(KEY));}catch(e){}if(r&&r.v===5){G=r;return;}
  try{const o=JSON.parse(localStorage.getItem(OLD));if(o&&o.G&&o.G.nombre&&!localStorage.getItem(KEY+'.no')){G=LJ.migra(o.G);guarda();V={t:'migrado'};}}catch(e){console.error(e);}}
const bt=(t,a,v,c,x)=>`<button type="button" class="b ${c||''}" data-a="${a}" data-v="${esc(v==null?'':v)}" ${x||''}>${t}</button>`;
const tx=s=>esc(s).replace(/\{num\}/g,G?G.num:'').replace(/\{n\}/g,G?esc(G.apodo):'').replace(/\{nombre\}/g,G?esc(G.nombre):'').replace(/\{v\}/g,G&&G.vic?LJ.G9(G.vic).n:'');
const med=v=>`<i class="med"><u style="width:${LJ.cl(v,0,100)}%"></u></i>`;
const fondo=f=>`style="--f:url('${new URL(`fondos/${f}.webp`,document.baseURI).href}')"`;
/* retrato: la ilustración si existe; si no, su número como cartel */
function cara(id,cls){const p=LJ.G9(id);if(!p)return '';const r=`personajes/${id}.webp`;return `<span class="cara ${cls||''}" style="--c:${p.col}">${RECURSOS.has(r)?`<img src="recursos/${r}" alt="${esc(p.n)}">`:`<b>${p.num||p.n[0]}</b><small>${esc(p.ap)}</small>`}</span>`;}
const vin=k=>{const r=`jaula/${k}.webp`;return RECURSOS.has(r)?`<img class="vinimg" src="recursos/${r}" alt="">`:'';};
LJ.sinE=(im,s)=>{const c=LJ.CLUB[s],i=document.createElement('i');i.className='sesc';i.style.cssText=`width:${im.width}px;height:${im.height}px;font-size:${Math.max(8,Math.round(im.width*.34))}px`;i.textContent=(c?c.n:s).replace(/^(FC|FK|CD|CA|AS|SK|IF|NK|HNK|SC) /,'').slice(0,3).toUpperCase();im.replaceWith(i);};
const escC=(s,t)=>`<img class="esq" src="escudos/${s}.png" width="${t}" height="${t}" alt="" onerror="LJ.sinE(this,'${s}')">`,escA=(s,t)=>`<img class="esq" src="academias/${s}.png" width="${t}" height="${t}" alt="" onerror="this.style.visibility='hidden'">`;
const ban=(p,t)=>LJ.CC[p]&&typeof flag==='function'?flag(LJ.CC[p],t||16):'';
const act=a=>`<div class="acc">${a}</div>`;
let _at;function aviso(t){AV=t;const d=$('aviso');d.textContent=t;d.classList.add('on');clearTimeout(_at);_at=setTimeout(()=>d.classList.remove('on'),2600);}
const pide=(t,s,si,f)=>{V={t:'pide',ti:t,s,si,f,ant:V};pinta();};
const cambios=l=>l.length?`<div class="cam">${l.map(([k,n])=>`<span class="${n>0?'m':'n'}">${esc(k)} ${typeof n==='number'&&Math.abs(n)>=1000?din(n):(n>0?'+':'−')+Math.abs(n)}</span>`).join('')}</div>`:'';

/* ---------- barra superior ---------- */
function cab(){
  if(!G||['menu','crear','migrado','escuela'].includes(V&&V.t))return '';
  const P=G.pro,m=LJ.media(G);
  return `<div class="cab"><button data-a="perfil" class="yo"><b>${P?G.dorsal:G.num}</b><span>${esc(G.apodo)}<small>${LJ.ROL[G.rol].c} · media ${m}</small></span></button>
   ${P?`<div class="pu">${escC(P.club,34)}</div>`:`<button data-a="ranking" class="pu"><small>puesto</small><b>${G.puesto}</b></button>`}
   <div class="mds"><span>Hambre ${med(G.hambre)}</span><span>Energía ${med(G.energia)}</span></div></div>`;
}
const nav=()=>!G?'':`<nav class="nv">${[['seguir','Seguir'],['llavero','Armas'],['libreta','Libreta'],['gente',G.pro?'Gente':'Celda'],['perfil','Tú']].map(([a,t])=>`<button data-a="${a}" class="${(a==='seguir'&&!V)||(V&&V.t===a)?'on':''}">${t}${a==='perfil'&&G.pts?`<i>${G.pts}</i>`:''}</button>`).join('')}</nav>`;

/* ---------- menú y creación ---------- */
function vMenu(){
  return `<section class="portada" ${fondo('partido-noche')}><div class="reja"></div><h1><span>LA</span>JAULA</h1><p class="lema">Doscientos cuarenta entran.<br>La puerta solo se abre por dentro.</p>${RECURSOS.has('personajes/axel.webp')?`<div class="tiras" aria-hidden="true">${['bastian','axel','marta'].map(i=>`<i style="background-image:url(recursos/personajes/${i}.webp)"></i>`).join('')}</div>`:''}
   <div class="pie">${G?`<div class="sig"><b>${G.pro?G.dorsal:G.num}</b><div><strong>${esc(G.nombre)}</strong><small>${G.pro?`${esc(LJ.CLUB[G.pro.club].n)} · temporada ${G.pro.temp}`:`Puesto ${G.puesto} de ${G.vivos} · ${esc((LJ.ACTOS[LJ.acto(G)]||['El principio'])[0])}`}</small></div></div>${bt('Seguir','seguir','','p g')}${bt('Empezar otro jugador','nuevo','','')}`:bt('Empezar','nuevo','','p g')}
   <div class="tres">${bt('Cómo se juega','ayuda','','l')}${bt(LJ.SND.on?'Sonido: sí':'Sonido: no','sonido','','l')}${bt('Mis partidas','ranura','','l')}</div></div></section>`;
}
/* nombre del país elegido (genName necesita el motor de Gaffer, que aquí no se carga: por eso siempre salían los mismos) */
const HIS2=['España','México','Argentina','Colombia','Chile','Uruguay','Perú','Ecuador','Paraguay','Bolivia','Venezuela'];
const NOMP=()=>{const cc=LJ.CC[CR.pais],P=typeof NAT!=='undefined'&&NAT[cc]&&POOLS[NAT[cc].pool];if(!P)return 'Bruno Salas';const a=LJ.pk(P[0]);let b=LJ.pk(P[1]),n=0;while(b===CR.uap&&n++<5)b=LJ.pk(P[1]);CR.uap=b;return a+' '+b+(HIS2.includes(CR.pais)&&Math.random()<.3?' '+LJ.pk(P[1].filter(x=>x!==b)):'');};
function vCrear(){
  const c=CR,R=LJ.ROL[c.rol];
  if(c.p===0)return `<section class="pag"><h1>¿Quién eres?</h1><label>País<select id="c_pais">${Object.keys(LJ.CC).sort((a,b)=>a.localeCompare(b,'es')).map(p=>`<option ${p===c.pais?'selected':''}>${esc(p)}</option>`).join('')}</select></label>
    <label>Nombre<span class="dos"><input id="c_nombre" maxlength="28" value="${esc(c.nombre)}">${bt('Otro','azar','','')}</span></label><label>Tu dorsal soñado<input id="c_dorsal" type="number" min="1" max="99" value="${c.dorsal}"></label><p class="sb">El apodo no lo eliges tú. Te lo pondrán ahí dentro, cuando te vean jugar.</p>${act(bt('Volver','menu','')+bt('Siguiente','cpaso',1,'p'))}</section>`;
  if(c.p===1)return `<section class="pag"><h1>¿Dónde juegas?</h1><div class="cancha">${[['DC',50,10],['EXT',85,22],['MCO',50,30],['MC',30,46],['MCD',62,58],['LAT',12,66],['DFC',50,76],['POR',50,92]].map(([k,x,y])=>`<button data-a="crol" data-v="${k}" class="${c.rol===k?'on':''}" style="left:${x}%;top:${y}%">${LJ.ROL[k].c}</button>`).join('')}</div>
    <div class="fic"><h2>${R.n}</h2><p>${R.d}</p><small>${R.m[2]?'Paras disparos con el dedo.':R.m[1]>=.7?'Casi siempre defenderás: robar, tapar, bloquear. En los córners, subes.':R.m[1]>0?'Unas veces atacas y otras defiendes.':'Siempre atacas: regates, pases y goles.'}</small></div>${act(bt('Volver','cpaso',0)+bt('Siguiente','cpaso',2,'p'))}</section>`;
  return `<section class="pag"><h1>Tu primera arma</h1><p>Todos aquí tienen una. Las demás tendrás que ganarlas o quitárselas a alguien.</p><div class="armas">${R.ar.map(a=>`<button data-a="carma" data-v="${a}" class="arma ${c.arma===a?'on':''}"><b>${LJ.ARMA[a][0]}</b><span>${LJ.ARMA[a][1]}</span></button>`).join('')}</div>${act(bt('Volver','cpaso',1)+bt('Entrar','crear','','p'))}</section>`;
}
/* ---------- escena: viñetas que se van abriendo ---------- */
function vEsc(){
  let id=LJ.nodo(G)[1];if(id==='carta')id=G.tuto?'carta_si':'carta_no';if(G.escAlt)id=G.escAlt;const E=LJ.esc(id),k=G.vk||0,l=E.p.slice(0,k+1),fin=k>=E.p.length-1;
  const lin=([q,t],i)=>{const nw=i===k?'nw':'',Q=q==='{V}'?G.vic:q;if(!Q)return `<div class="vi nar ${nw}">${tx(t)}</div>`;if(Q==='yo')return `<div class="vi yo ${nw}">${tx(t)}</div>`;const p=LJ.G9(Q);return `<div class="vi dic ${nw} ${i%2?'der':''}">${cara(Q)}<div><strong>${esc(p.n)}</strong><p>${tx(t)}</p></div></div>`;};
  return `<section class="esc" ${fondo(E.fondo)} data-a="${fin&&!G.eres?'':'mas'}"><h1>${esc(E.t)}</h1><div class="vins">${l.map(lin).join('')}${G.eres?`<div class="vi nar nw">${tx(G.eres.t)}</div>${cambios(G.eres.c)}`:''}</div>
   ${fin?(G.eres||!E.op?act(bt('Seguir','sigue','','p')):`<div class="ops">${E.op.map((o,i)=>bt(tx(o[0]),'op',i,'')).join('')}</div>`):'<p class="toca">Toca para seguir</p>'}</section>`;
}
/* ---------- campo ---------- */
const AYU={ataque:[['Arrastra el dedo','para correr. Tú eres el círculo amarillo; los cuadrados rojos te la quitan.'],['PASAR','la da al mejor colocado. Si no la tienes, el botón dice PEDIR.'],['Mantén TIRAR','y suelta cuando la raya esté en lo amarillo.'],['Cambia de dirección','justo antes de chocar: así se regatea.']],defensa:[['Arrastra el dedo','para ponerte entre el rojo y tu portería, la de arriba.'],['Choca de frente','para quitársela.'],['ENTRADA','te lanza al suelo. Úsala solo de cerca: si fallas, te quedas fuera.']],arco:[['Mira la flecha','antes del tiro: dice hacia dónde mira, pero a veces miente.'],['Toca el punto de la portería','al que quieres volar. Solo tienes un intento.']]};
const ayuda=m=>`<ol class="ayu">${AYU[m].map(([a,b])=>`<li><b>${a}</b> ${b}</li>`).join('')}</ol>`;
const mandos=(m,x)=>m==='ataque'?`<div class="mandos"><button data-a="nada9" id="bpase" class="pas"><b>PASAR</b><small>al mejor colocado</small></button><button data-a="nada9" id="btiro" class="tir"><b>TIRAR</b><small>mantén y suelta</small></button></div>`:m==='defensa'?`<div class="mandos uno"><button data-a="barre" id="bentra" class="ent"><b>ENTRADA</b><small>de cerca</small></button></div>`:'';
function vCampo(){
  const J=G.J,M=G.M,u=(M&&M.usos)||{},w=J.modo==='ataque'?'a':J.modo==='defensa'?'d':'p',l=G.eq.filter(id=>LJ.ARMA[id][2].includes(w)),e=(J.modo==='arco'?LJ.ARC:J.modo==='defensa'?LJ.DEF:LJ.ESC)[J.esc],vis=(G.vis=G.vis||{})[J.modo]===2;
  return `<section class="campo ${J.trance?'tr':''}"><div class="cc"><b>${esc(e.n)}</b><span id="guia">${esc(e.d)}</span></div><div class="lienzo"><canvas id="cv"></canvas><div id="golpe"></div>${vis?'':`<div class="tapa"><h2>${J.modo==='ataque'?'Te toca atacar':J.modo==='defensa'?'Te toca defender':'Eres el portero'}</h2>${ayuda(J.modo)}${LJ.quedan(J.modo)?bt('Practicar primero','escuela',J.modo,'p g')+bt('Ya sé, jugar','ya','',''):bt('Jugar','ya','','p g')}</div>`}</div>
   <div class="pies">${mandos(J.modo)}${l.length&&M?`<div class="arsenal">${l.map(id=>`<button data-a="usa" data-v="${id}" ${(u[id]||0)<=0?'disabled':''}><b>${LJ.ARMA[id][0]}</b><small>${u[id]||0}</small></button>`).join('')}</div>`:''}</div></section>`;
}
const golpe9=(t,c)=>{const g=$('golpe');if(!g)return;g.className='';g.innerHTML=`<b>${t}</b>`;void g.offsetWidth;g.className='on '+c;};
/* conecta los botones y la frase de guía con el campo */
function conecta(C,guia){
  const p=$('bpase'),t=$('btiro');
  if(p)p.addEventListener('pointerdown',e=>{e.preventDefault();C.pasa();});
  if(t){t.addEventListener('pointerdown',e=>{e.preventDefault();try{t.setPointerCapture(e.pointerId);}catch(x){}C.tiraIni(e.clientX);t.classList.add('on');});t.addEventListener('pointermove',e=>C.tiraMueve(e.clientX));['pointerup','pointercancel'].forEach(k=>t.addEventListener(k,()=>{t.classList.remove('on');C.suelta();}));t.addEventListener('contextmenu',e=>e.preventDefault());}
  let ult='',up='';C.op.guia=S=>{const g=$('guia');if(g&&guia){const x=LJ.guia(S);if(x&&x!==ult){ult=x;g.textContent=x;}}if(p&&S.modo==='ataque'){const q=S.b.d===S.yo?'PASAR':'PEDIR';if(q!==up){up=q;p.querySelector('b').textContent=q;p.querySelector('small').textContent=q==='PASAR'?'al mejor colocado':'que te la den';}}};
}
function arranca(){
  const J=G.J,M=G.M,cv=$('cv');if(!cv)return;const vis=G.vis[J.modo]===2;
  const cfg=LJ.cfg(G,M||{niv:J.niv||44},J.modo,J.esc,Object.assign({trance:J.trance},J.x||{}));
  CAMPO=new LJ.Campo(cv,cfg,f=>{CAMPO=null;f.esc=J.esc;const por=f.por;termina(f);if(por&&G.res&&!G.res.bien){G.res.por=por;guarda();pinta();}},{pausa:!vis,golpe:golpe9});conecta(CAMPO,LJ.PREF.guia);
}
/* ---------- escuela: una cosa cada vez, sin reloj ---------- */
function vEscuela(){
  if(V.i==null)return `<section class="pag escu"><h1>Aprende a jugar</h1><p>Lecciones de diez segundos. Sin reloj y sin nada que perder.</p>${Object.keys(LJ.LEC).map(m=>{const X=LJ.LEC[m],q=LJ.quedan(m);return `<h2>${X.n}</h2><div class="lecs">${X.l.map((x,i)=>`<button data-a="lec" data-v="${m}:${i}" class="${LJ.PREF.lec.has(x.id)?'ok':''}"><i>${LJ.PREF.lec.has(x.id)?'✓':i+1}</i><b>${x.n}</b></button>`).join('')}</div>`;}).join('')}${act(bt(G&&G.J?'Volver al partido':'Volver','cierra','','p'))}</section>`;
  const X=LJ.LEC[V.m],L=X.l[V.i],ult=V.i>=X.l.length-1;
  return `<section class="campo escu"><div class="cc"><small>Lección ${V.i+1} de ${X.l.length}</small><b>${L.n}</b><span>${L.t}</span></div><div class="lienzo"><canvas id="cv"></canvas><div id="golpe"></div>${V.st==='bien'?`<div class="tapa fin"><h2>¡Eso es!</h2><p>${ult?'Ya sabes lo que hace falta aquí.':`Ahora: ${X.l[V.i+1].n.toLowerCase()}.`}</p>${ult?bt('Terminar','lecfin','','p g'):bt('Siguiente','lec',`${V.m}:${V.i+1}`,'p g')}${bt('Repetir','lec',`${V.m}:${V.i}`,'l')}</div>`:V.st==='mal'?`<div class="tapa fin"><h2>Otra vez</h2><p>${esc(L.mal)}</p>${bt('Repetir','lec',`${V.m}:${V.i}`,'p g')}${ult?'':bt('Saltar esta','lec',`${V.m}:${V.i+1}`,'l')}</div>`:''}</div>
   <div class="pies">${mandos(V.m)}${bt('Salir de las lecciones','lecfin','','l')}</div></section>`;
}
function arrancaLec(){
  const L=LJ.LEC[V.m].l[V.i],cv=$('cv'),W=V;if(!cv)return;const fin=V.st!=='juega';
  CAMPO=new LJ.Campo(cv,L.c(),f=>{CAMPO=null;const b=f.r==='lec'||!!(L.ok&&L.ok(f));if(V!==W)return;V.st=b?'bien':'mal';if(b)LJ.hecha(L.id);pinta();},{pausa:fin,golpe:golpe9,marca:L.marca,meta:L.meta?S=>L.meta(S,L.marca):null,mano:L.mano?S=>L.mano(S,L.marca):null});conecta(CAMPO,false);
  [['bpase',['a3','a4','a6']],['btiro',['a5','a6']],['bentra',['d3']]].forEach(([b,l])=>{const e=$(b);if(e&&!l.includes(L.id))e.disabled=true;});
  if(L.boton&&!fin){const b=$(L.boton);if(b){b.classList.add('late');b.addEventListener('pointerdown',()=>b.classList.remove('late'));}}
}
/* fin de una ocasión: según de dónde venía */
function termina(f){
  const J=G.J,M=G.M;G.J=null;
  if(J.de==='tuto'){G.tuto=['gol','asistencia','golmio','corteyo','corte','aguantas'].includes(f.r)||(J.modo==='arco'&&f.r==='parada')?1:0;G.hambre+=G.tuto?4:8;G.res={tuto:1,r:J.modo==='arco'&&f.r==='parada'?'paradayo':f.r,bien:G.tuto};}
  else if(J.de==='entreno'){const b=['gol','asistencia','golmio','corteyo','corte','aguantas'].includes(f.r)||(J.modo==='arco'&&f.r==='parada');const T=G.dia.ent;T.k++;if(b)T.b++;G.res={ent:1,r:J.modo==='arco'&&f.r==='parada'?'paradayo':f.r,bien:b};}
  else{const x=LJ.cierra(G,M,J.modo,f);G.res=x;if(x.r==='corteyo'&&M.t!=='piso'&&M.t!=='puerta'&&!J.contra&&LJ.ROL[G.rol].m[0]>0&&Math.random()<.45)x.contra=1;}
  guarda();pinta();
}
const TIT={gol:'¡GOL!',asistencia:'¡ASISTENCIA!',golmio:'¡DENTRO!',corteyo:'¡MÍO!',corte:'¡CORTADO!',aguantas:'AGUANTAS',paradayo:'¡NO PASA!',encajado:'GOL EN CONTRA',robo:'TE LA QUITAN',parada:'PARADÓN',palo:'¡AL PALO!',fuera:'FUERA',bloqueo:'BLOQUEADO',tiempo:'TARDE'};
function vRes(){
  const x=G.res,M=G.M,k={gol:'gol',asistencia:'asistencia',golmio:'gol',corteyo:'robo',corte:'robo',aguantas:'robo',paradayo:'parada'}[x.r]||'fallo',voz=x.voz||(x.voz=LJ.pk(LJ.VOZ[x.r]||LJ.VOZ.parada));
  return `<section class="res ${x.bien?'bien':'mal'}"><div class="rayos"></div>${vin(k)}<h1${(TIT[x.r]||x.r).length>9?' class="lar"':''}>${TIT[x.r]||x.r}</h1><p class="voz">${esc(voz)}</p>${x.por?`<p class="por"><b>Por qué</b> ${esc(x.por)}</p>`:''}${x.nuevas&&x.nuevas.length?x.nuevas.map(F=>`<div class="fnew"><small>Fórmula nueva</small><b>${F.n}</b><span>${F.d} +${F.x} punto${F.x>1?'s':''}</span></div>`).join(''):''}${x.rep&&x.rep.length?`<p class="rep">${x.rep.map(F=>F.n).join(' · ')}</p>`:''}
   ${M&&!x.ent&&!x.tuto?`<div class="mk"><span>${M.gm}</span><i>${M.t==='piso'?'Tú':'Nosotros'} · ${M.t==='piso'?'él':'ellos'}</i><span>${M.gr}</span></div>`:''}${act(x.contra?bt('¡Contraataque!','contra','','p g'):bt('Seguir','trasres','','p'))}</section>`;
}
/* ---------- partido ---------- */
const conPais=()=>!!(G.pro&&G.M&&G.M.t==='sel'),miN=()=>conPais()?G.pais:G.pro?LJ.CLUB[G.pro.club].n:LJ.acto(G)>=4&&G.acad?(LJ.acto(G)===5?'La Jaula':LJ.ACAD.find(a=>a.slug===G.acad).n):'Celda 9',miE=()=>conPais()?`<span class="ban9">${ban(G.pais,44)}</span>`:G.pro?escC(G.pro.club,64):LJ.acto(G)>=4&&G.acad?escA(G.acad,64):`<span class="num9">9</span>`;
const suE=M=>M.t==='sel'&&ban(M.riv,44)?`<span class="ban9">${ban(M.riv,44)}</span>`:M.slug?escC(M.slug,64):M.ac?escA(M.ac,64):M.cap?cara(M.cap,'s'):`<span class="num9 o">${esc((M.riv.match(/\d+/)||['?'])[0])}</span>`;
function previa(){
  const M=G.M,c=M.cap&&LJ.G9(M.cap),pq=M.pq||(M.pq=c?c.fr:LJ.pk(LJ.PIQUE));
  return `<section class="previa" ${fondo(M.fondo||'fase-2')}><p class="tit">${esc(M.tit||'')}</p><div class="vs"><div>${miE()}<b>${esc(miN())}</b></div><i>VS</i><div>${suE(M)}<b>${esc(M.riv)}</b></div></div>
   <div class="vi dic nw${c?'':' sola'}">${c?cara(M.cap):''}<div>${c?`<strong>${esc(c.n)}</strong>`:''}<p>${tx(pq)}</p></div></div>${M.lema?`<p class="lemita">${esc(M.lema)}</p>`:''}
   <div class="kvs"><span>Nivel rival</span><b>${M.niv}</b><span>Tu media</span><b>${LJ.media(G)}</b>${G.pro?`<span>Tu papel</span><b>${M.papel}</b>`:''}<span>Ocasiones para ti</span><b>${M.min.length}</b>${M.est?'<span>Lo has estudiado</span><b>sí</b>':''}</div>
   <h3>Llevas</h3>${equipo()}${act(bt('Al campo','salta','','p g')+(G.pro?bt('Simular','simula','','l'):''))}</section>`;
}
const equipo=()=>{const mx=LJ.ranuras(G),T=Object.keys(G.armas);return `<div class="eqs">${T.map(id=>`<button data-a="equipa" data-v="${id}" class="${G.eq.includes(id)?'on':''}">${LJ.ARMA[id][0]}<small>nv ${G.armas[id]}</small></button>`).join('')}</div>${T.length>mx?`<small class="nota">Puedes llevar ${mx}. Toca para cambiar.</small>`:''}`;};
function vPartido(){
  const M=G.M;if(M.fin)return vFin();if(!M.jug)return previa();
  if(M.k>=M.min.length){cierraPartido();return vFin();}
  const o=M.op||(M.op=LJ.opciones(G,M)),D=o.modo==='ataque'?LJ.ESC:o.modo==='defensa'?LJ.DEF:LJ.ARC,lleno=M.tr>=100;
  return `<section class="mom"><div class="mar"><div>${esc(miN())}</div><b>${M.gm} – ${M.gr}</b><div>${esc(M.riv)}</div></div>${M.nar?`<p class="nar2">${esc(M.nar)}</p>`:''}
   <div class="min"><b>${M.min[M.k]}'</b><span>${o.modo==='ataque'?(o.l.length>1?'¿Cómo la quieres?':'Es tuya'):o.modo==='defensa'?'Vienen por ti':'Disparan'}</span></div>
   <div class="cartas">${o.l.map(e=>`<button data-a="juega" data-v="${e}" class="ct ${o.modo}"><b>${D[e].n}</b><span>${D[e].d}</span></button>`).join('')}</div>
   <div class="tr9 ${lleno?'full':''}"><div class="row"><span>Trance</span><b>${Math.round(M.tr)}</b></div>${med(M.tr)}${lleno?bt(M.on?'Entrarás en trance':'Entrar en trance','trance','',M.on?'p':''):`<small>Regatea, roba y marca para llenarlo.</small>`}</div>
   <div class="puntos">${M.min.map((m,i)=>`<i class="${M.log[i]?(LJ.BIEN.includes(M.log[i].r)?'b':'m'):i===M.k?'h':''}">${m}'</i>`).join('')}</div>${bt('Que lo resuelva el instinto','auto','','l')}</section>`;
}
function cierraPartido(){
  const M=G.M;if(M.fin)return;const n=LJ.nodo(G);M.fin=LJ.acabaPartido(G,M);if(M.t==='piso')M.gan=!!M.gan2;
  if(M.t==='liga')LJ.jornada(G,n[1],M);if(M.t==='mundo'||M.t==='final'){const a=G.valor||LJ.tasa(G);G.valor=Math.round(LJ.tasa(G)*(M.gan?1.08:.95)/1e5)*1e5;M.dv=G.valor-a;G.fam=LJ.cl(G.fam+4+M.mg*2,0,100);}
  if(M.t==='final'&&M.gan){G.uno=1;G.puesto=1;G.mejor=1;}if(M.t==='pro')LJ.trasPro(G,M);if(M.t==='sel'){G.pro.sel++;G.pro.selg+=M.mg;}guarda();
}
function vFin(){
  const M=G.M,f=M.fin;return `<section class="fin ${M.gan?'g':M.gan===false?'p':''}"><h1>${M.gan?'GANAS':M.gan===false?'PIERDES':'EMPATE'}</h1><div class="mar gr"><div>${miE()}</div><b>${M.gm} – ${M.gr}</b><div>${suE(M)}</div></div>${M.pen?`<p class="c">${M.gan?'Ganan en los penales.':'Se decide en los penales. No fue su noche.'}</p>`:''}
   <div class="nota9"><b>${M.nota.toFixed(1)}</b><span>${M.mg?`${M.mg} gol${M.mg>1?'es':''} `:''}${M.ma?`${M.ma} asistencia${M.ma>1?'s':''} `:''}${M.mc?`${M.mc} robo${M.mc>1?'s':''} `:''}${M.mp?`${M.mp} parada${M.mp>1?'s':''}`:''}${!M.mg&&!M.ma&&!M.mc&&!M.mp?'Sin huella hoy':''}</span></div>
   <div class="kvs"><span>Experiencia</span><b>+${f.xp}</b>${f.pts?`<span>Puntos para mejorar</span><b>+${f.pts}</b>`:''}${!G.pro?`<span>Puesto</span><b>${f.mv>0?`sube ${f.mv}, eres el ${G.puesto}`:f.mv<0?`baja ${-f.mv}, eres el ${G.puesto}`:`sigues ${G.puesto}`}</b>`:''}${M.gan&&!G.pro?'<span>Llave</span><b>+1</b>':''}${M.dv!=null?`<span>Tu precio</span><b class="${M.dv>=0?'ok':'ko'}">${din(G.valor)}</b>`:''}</div>${act(bt('Seguir','trasfin','','p'))}</section>`;
}
/* ---------- día ---------- */
const RETO={vel:['Campo abierto',['contra','espacio']],reg:['Uno contra uno',['uno','banda']],tir:['Puntería',['solo','lejos','frontal']],pas:['Encuentra al libre',['superior','pared','linea']],def:['Que no pase',['cobertura','ultimo','bandaR']],men:['Bajo presión',['rodeado','presion']],ref:['Cien tiros',['cruzado','lejano','mano']]};
function vDia(){
  const D=G.dia||(G.dia={n:G.pro?1:2,h:[]});if(D.ent)return vEntreno();if(D.rato)return vRato();if(D.lib)return vLib();
  const p=sig(),L=[...new Set(G.equipo.concat(G.fich||[],G.pro?[]:LJ.acto(G)>=3?['axel']:[]))].filter(id=>LJ.RATO[id]&&(G.ratos[id]||0)<LJ.RATO[id].length),quien=D.q||(D.q=LJ.mez(L).slice(0,2));
  return `<section class="dia" ${fondo(G.pro?'cuarto-4':LJ.acto(G)>=4?'cuarto-3':'cuarto-2')}><h1>${G.pro?'La semana':D.n===2?'Mañana':'Noche'}</h1><p class="sb">${p?`Después: ${esc(p)}. `:''}Te queda${D.n>1?`n ${D.n} ratos`:' un rato'}.</p>
   <div class="plan"><button data-a="d" data-v="entrena"><b>Entrenar</b><span>Tres intentos en el campo. −12 energía</span></button>${quien.map(id=>`<button data-a="rato" data-v="${id}" class="cn">${cara(id,'s')}<div><b>${esc(LJ.G9(id).n.split(' ')[0])}</b><span>Pasar un rato juntos. Vínculo ${Math.round(G.vinc[id]||0)}</span></div></button>`).join('')}
    <button data-a="d" data-v="estudia" ${G.estudio?'disabled':''}><b>Estudiar al rival</b><span>${G.estudio?'Ya lo has hecho':'En el próximo partido te entrarán peor'}</span></button><button data-a="d" data-v="duerme"><b>Descansar</b><span>+28 energía${G.energia<45?'. Lo necesitas':''}</span></button></div>${bt('Dejar pasar el rato','d','nada','l')}</section>`;
}
const sig=()=>{if(G.pro){const q=G.pro.cal[G.pro.k];return q==='liga'?'partido de liga':q&&q.startsWith('copa')?'copa':q?'torneo continental':'';}for(let i=G.nodo+1;i<Math.min(LJ.GUION.length,G.nodo+4);i++){const n=LJ.GUION[i];if(n[0]==='liga')return `partido contra la ${LJ.CELDAS[n[1]].n}`;if(n[0]==='piso')return `piso ${n[1]+1}, ${LJ.G9(LJ.TORRE[n[1]]).ap}`;if(n[0]==='puerta')return 'La Puerta';if(n[0]==='mundo')return `partido ${n[1]+1} de 5 contra el mundo`;if(n[0]==='final')return 'la final';}return '';};
function vEntreno(){
  const T=G.dia.ent;if(!T.at){const w=LJ.ROL[G.rol].w;return `<section class="dia" ${fondo('fase-1')}><h1>¿Qué entrenas?</h1><div class="plan">${Object.keys(LJ.ATR).filter(k=>k==='ref'?G.rol==='POR':!(G.rol==='POR'&&!w[k])).map(k=>`<button data-a="enat" data-v="${k}"><b>${LJ.ATR[k]} ${G.at[k]}</b><span>${RETO[k][0]}${w[k]>=3?'. Clave en tu puesto':''}</span></button>`).join('')}</div>${bt('Mejor no','encancel','','l')}</section>`;}
  if(T.k>=3){const s=T.b>=3?2:T.b?1:0;return `<section class="dia" ${fondo('fase-1')}><h1>${T.b} de 3</h1><p class="sb">${T.b===3?'Hoy salía todo.':T.b===2?'Buen día.':T.b?'Una. Algo es algo.':'Nada. Pero mañana tus piernas se acordarán.'}</p><div class="kvs"><span>${LJ.ATR[T.at]}</span><b>${s?`+${s}`:'+8 de experiencia'}</b></div>${act(bt('Seguir','enfin','','p'))}</section>`;}
  return `<section class="dia" ${fondo('fase-1')}><h1>${RETO[T.at][0]}</h1><p class="sb">Intento ${T.k+1} de 3. ${T.b} conseguido${T.b===1?'':'s'}.</p>${T.at==='pas'?'<p>Vale el gol del compañero: encuéntralo.</p>':''}${act(bt('Al campo','enjuega','','p g')+bt('Entrenar sin jugarlo','enauto','','l'))}</section>`;
}
function vRato(){const D=G.dia,id=D.rato,r=LJ.RATO[id][G.ratos[id]||0];return `<section class="esc" ${fondo('cuarto-2')}><h1>${esc(LJ.G9(id).n)}</h1><div class="gran">${cara(id,'x')}</div><div class="vi nar">${tx(r[0])}</div>${D.rr?`<div class="vi nar nw">${tx(D.rr.t)}</div>${cambios(D.rr.c)}${act(bt('Seguir','ratofin','','p'))}`:`<div class="ops">${r[1].map((o,i)=>bt(tx(o[0]),'ratoop',i)).join('')}</div>`}</section>`;}
function vLib(){return '';}
/* ---------- la Puerta ---------- */
function vPuerta(){
  const T=G.pt||(G.pt={k:0,f:0}),q=7-Math.min(7,T.k*2+1),al=[100,74,48,22][T.k]||10;
  if(T.fuera)return `<section class="pag cen" ${fondo('fase-0')}><h1>El tren de vuelta</h1><p>La puerta baja del todo contigo dentro. Entregas la llave. En la ventanilla, tu reflejo no te mira.</p><p class="yoo">¿Y si hubiera recortado hacia el otro lado?</p>${act(bt('Volver a la Puerta','ptotra','','p g'))}</section>`;
  if(T.ok)return `<section class="pag cen" ${fondo('fase-1')}><h1>CRUZAS</h1><p>${T.k===0?'El primero. Te giras y ves siete caras mirando un hueco.':T.k===1?'La puerta ya va por el pecho.':'La puerta te roza la espalda.'}</p>${act(bt('Seguir','ptfin','','p'))}</section>`;
  return `<section class="puerta" ${fondo('fase-1')}><h1>${T.k<3?'La Puerta':'Quedan dos'}</h1><div class="hueco"><i style="height:${100-al}%"></i><b>${T.k<3?`${8-Math.min(6,T.k*2+(T.k?1:0))} dentro`:'2 dentro'}</b></div><p>${T.k===0?'Resuelve tu jugada y cruza. Tienes tres intentos antes de que solo quede uno.':T.k===1?'Dos han cruzado mientras te levantabas.':T.k===2?'Casi todos están al otro lado. Alguien grita tu número.':`Al otro lado del balón está ${LJ.G9(T.r).n}. «No me mires así. Uno se va.»`}</p>${act(bt('Jugar','ptjuega','','p g'))}</section>`;
}
/* ---------- celdas, torre, mundo ---------- */
/* el bautizo: tres compañeros, tres nombres; o ninguno */
function vBautizo(){
  if(!G.bau){const k=LJ.tocaApodo(G);G.bau={k,l:LJ.apodos(G,k===2?2:3)};guarda();}const B=G.bau;
  if(B.ok)return `<section class="esc baut" ${fondo(B.k===2?'fase-8':'cuarto-3')}><p class="desde">Desde hoy eres</p><h1 class="gg2" style="--n:${Math.max(6,G.apodo.length)}">${esc(G.apodo)}</h1><div class="vi nar">${esc(B.ok)}</div>${act(bt('Seguir','baufin','','p'))}</section>`;
  return `<section class="esc" ${fondo(B.k===2?'fase-8':'cuarto-3')}><h1>${B.k===2?'La prensa insiste':'Te falta un nombre'}</h1><div class="vi nar">${B.k===2?`Ya no te llaman solo ${esc(G.apodo)}. En la radio llevan una semana probando otros.`:`Luces apagadas. Alguien dice que el ${G.num} no es un nombre. Que hay que votar. Nadie te pregunta.`}</div>
   <div class="vins">${B.l.map((o,i)=>`<button class="bau" data-a="bauti" data-v="${i}">${cara(o.w)}<span><strong>${esc(o.n)}</strong><small>${esc(LJ.G9(o.w).n.split(' ')[0])}</small><em>${esc(o.t)}</em></span></button>`).join('')}</div>${act(bt(B.k===2?`Seguir siendo ${esc(G.apodo)}`:'No quiero apodo','bauti','no',''))}</section>`;
}
function vDecide(){const id=G.dec,p=LJ.G9(id);return `<section class="esc" ${fondo('cuarto-1')}><h1>Uno se va</h1><div class="gran">${cara(id,'x')}</div><div class="vi nar">Perdieron. La celda ganadora señala a ${esc(p.n)}. Ya tiene la mochila hecha: la hizo durante el descanso.</div><div class="vi dic nw">${cara(id)}<div><strong>${esc(p.n)}</strong><p>${esc(p.fr)}</p></div></div><div class="ops">${bt(`Usar una llave para que se quede (tienes ${G.llaves})`,'salva','',G.llaves?'p':'',G.llaves?'':'disabled')}${bt('Dejar que se vaya','suelta','')}</div></section>`;}
const tablaL=()=>`<table class="tb"><tr><th></th><th>Celda</th><th>Dif.</th><th>Pts</th></tr>${LJ.tablaLiga(G).map((x,i)=>`<tr class="${x.yo?'yo':''} ${i<2?'pa':''}"><td>${i+1}</td><td>${x.n}</td><td>${x.dg>0?'+':''}${x.dg}</td><td>${x.p}</td></tr>`).join('')}</table>`;
function vCorte(){const k=LJ.tablaLiga(G).findIndex(x=>x.yo)+1,pasa=k<=2;return `<section class="pag cen" ${fondo('fase-2')}><h1>${k}<sup class="ord">o</sup></h1>${tablaL()}<p>${pasa?'Las dos primeras pasan. Ustedes pasan.':'Pasan dos. Ustedes no están.'}</p>${act(bt('Seguir','cortefin',pasa?1:0,'p'))}</section>`;}
function vPremio(){const p=LJ.G9(G.prem),ar=p.arma==='eclipse'?'canon':p.arma,ok=LJ.sirve(G,ar);return `<section class="esc" ${fondo('fase-4')}><h1>Has ganado a ${esc(p.ap)}</h1><div class="gran">${cara(p.id,'x')}</div><div class="vi nar">Quien gana se queda con lo mejor del otro. ¿Qué te llevas?</div><div class="ops">
  ${ok?bt(`Su arma: ${LJ.ARMA[ar][0]}${G.armas[ar]?` (sube a nivel ${Math.min(4,G.armas[ar]+1)})`:''}<small>${LJ.ARMA[ar][1]}</small>`,'premio','arma',''):bt('Dos llaves<small>Su arma no te sirve en tu puesto</small>','premio','llaves','')}
  ${bt(`A ${esc(p.n.split(' ')[0])}<small>Se une a tu equipo: nivel ${p.niv}</small>`,'premio','fich','')}${bt('Nada. Ayudarlo a levantarse<small>+14 hambre, y un rival que te debe una</small>','premio','nada','')}</div></section>`;}
function vAcad(){const l=G.oa||(G.oa=LJ.ofertasAcad(G));return `<section class="pag" ${fondo('fase-6')}><h1>Te compran</h1><p>Cuatro academias han pujado por ti. Vestirás su camiseta contra el mundo.</p><div class="plan">${l.map((o,i)=>{const a=LJ.ACAD.find(x=>x.slug===o.slug);return `<button data-a="acad" data-v="${i}" class="cn">${escA(a.slug,58)}<div><b>${esc(a.n)}</b><span>${esc(a.filo)}. Dirige ${esc(a.dir)}</span><span>${LJ.ATR[o.at]} +${o.n} · pagan ${din(o.puja)}</span></div></button>`;}).join('')}</div></section>`;}
function vPizarra(){const l=LJ.pizarra(G),i=l.findIndex(x=>x.yo);return `<section class="pag" ${fondo('fase-6')}><h1>La pizarra</h1><p>Lo que pagarían hoy por cada uno.</p><table class="tb piz">${l.map((x,k)=>`<tr class="${x.yo?'yo':''}"><td>${k+1}</td><td>${esc(x.n)}</td><td>${din(x.v)}</td></tr>`).join('')}</table>${act(bt('Seguir','pizfin','','p'))}</section>`;}
function vSub(){const l=G.of||(G.of=LJ.ofertas(G,5,3));return `<section class="pag" ${fondo('fase-8')}><h1>${G.pro?'Ofertas':'La subasta'}</h1><p>${G.pro?'Tu teléfono no para.':'Cinco clubes de verdad. Una silla vacía en cada vestuario. ¿Cuál es la tuya?'}</p><div class="plan">${l.map((o,i)=>{const c=LJ.CLUB[o.slug];return `<button data-a="firma" data-v="${i}" class="cn">${escC(c.slug,58)}<div><b>${esc(c.n)}</b><span>${esc(c.pais)}, ${c.div}ª división · nivel ${LJ.nivelClub(c)}</span><span>${din(o.sueldo)} por semana · ${o.anos} años · ${o.rol}</span></div></button>`;}).join('')}</div>${G.pro&&G.pro.anos>0?bt(`Quedarme en ${esc(LJ.CLUB[G.pro.club].n)}`,'queda','',''):''}</section>`;}
/* ---------- profesional ---------- */
function vPro(){
  const P=G.pro;if(P.ret)return vRetiro();if(P.of)return vSub();if(P.cierre)return vCierre();if(P.vida!=null)return vVida();
  if(G.dia)return vDia();
  const c=LJ.CLUB[P.club],T=LJ.tablaPro(G),y=T.findIndex(x=>x.yo),a=Math.max(0,Math.min(y-2,T.length-5));
  return `<section class="pag prof"><div class="club">${escC(c.slug,72)}<div><h1>${esc(c.n)}</h1><small>Temporada ${P.temp} · ${P.edad} años · contrato ${P.anos} año${P.anos===1?'':'s'}</small></div></div>
   <div class="nums"><span><b>${P.pj}</b>partidos</span><span><b>${P.g}</b>goles</span><span><b>${P.a}</b>asist.</span><span><b>${P.ns.length?(P.ns.reduce((s,x)=>s+x,0)/P.ns.length).toFixed(1):'–'}</b>nota</span></div>
   <div class="kvs"><span>Papel</span><b>${LJ.papel(G)}</b><span>Confianza del entrenador</span>${med(P.ent)}<span>Sueldo</span><b>${din(P.sueldo)}/sem</b><span>Ahorros</span><b>${din(P.dinero)}</b></div>
   <table class="tb">${T.slice(a,a+5).map((x,i)=>`<tr class="${x.yo?'yo':''}"><td>${a+i+1}</td><td>${escC(x.s,20)} ${esc(LJ.CLUB[x.s].n)}</td><td>${x.p}</td></tr>`).join('')}</table>
   <div class="puntos">${P.cal.map((x,i)=>`<i class="${i<P.k?'b':i===P.k?'h':''}">${x==='liga'?'L':x.startsWith('copa')?'C':'I'}</i>`).join('')}</div>${act(bt(P.k===0?'Empezar la temporada':'Siguiente semana','semana','','p g'))}</section>`;
}
function vVida(){const e=LJ.VIDA[G.pro.vida],r=G.pro.vr;return `<section class="esc" ${fondo('cuarto-4')}><h1>${e[0]}</h1><div class="vi nar">${tx(e[1])}</div>${r?`<div class="vi nar nw">${tx(r.t)}</div>${cambios(r.c)}${act(bt('Seguir','vidafin','','p'))}`:`<div class="ops">${e[2].map((o,i)=>bt(tx(o[0]),'vida',i)).join('')}</div>`}</section>`;}
function vCierre(){const h=G.pro.cierre;return `<section class="pag cen" ${fondo('fase-8')}><h1>${h.pos}<sup class="ord">o</sup></h1><p>${esc(LJ.CLUB[h.c].n)}, temporada ${h.y}</p><div class="nums"><span><b>${h.pj}</b>partidos</span><span><b>${h.g}</b>goles</span><span><b>${h.a}</b>asist.</span><span><b>${h.nota}</b>nota</span></div>${h.tit.length?`<div class="fnew"><small>Título</small><b>Ganas ${h.tit.join(' y ')}</b></div>`:''}${h.prem.map(x=>`<div class="fnew"><small>Premio</small><b>${x}</b></div>`).join('')}<p>${h.ed>0?'Sigues creciendo. Se nota en cada arrancada.':h.ed<0?'El cuerpo empieza a llevar la cuenta.':'Estás en tu punto.'}</p>${act(bt('Seguir','cierrefin','','p')+(G.pro.edad>=33?bt('Colgar las botas','retira',''):''))}</section>`;}
function vRetiro(){const P=G.pro,l=[...new Set(P.hist.map(h=>h.c))];return `<section class="pag cen" ${fondo('partido-noche')}><h1>${esc(G.apodo)}</h1><p>Entró con el 231 al cuello. Se va con ${G.goles} goles, ${P.pal.length} título${P.pal.length===1?'':'s'} y ${P.prem.length} premio${P.prem.length===1?'':'s'}.</p><div class="tira">${l.map(s=>escC(s,46)).join('')}</div><div class="kvs"><span>Partidos</span><b>${G.pj}</b><span>Goles</span><b>${G.goles}</b><span>Asistencias</span><b>${G.asis}</b><span>Fórmulas</span><b>${Object.keys(G.form).length} de ${LJ.FORM.length}</b><span>Mejor puesto en La Jaula</span><b>${G.mejor}</b></div>${act(bt('Ser entrenador en Gaffer','dt','','p g')+bt('Otro jugador','nuevo',''))}</section>`;}
/* ---------- pestañas ---------- */
function vPerfil(){
  const P=G.pro,w=LJ.ROL[G.rol].w;return `<section class="pag"><div class="fich"><b>${P?G.dorsal:G.num}</b><div><h1>${esc(G.nombre)}</h1><small>${ban(G.pais)} ${esc(G.pais)} · ${LJ.ROL[G.rol].n}</small></div><strong>${LJ.media(G)}</strong></div>
   ${G.pts?`<p class="ptos">Tienes <b>${G.pts}</b> punto${G.pts>1?'s':''} para mejorar.</p>`:`<p class="sb">Faltan ${30-G.xp} de experiencia para el próximo punto.</p>`}
   <div class="ats">${Object.keys(LJ.ATR).filter(k=>k!=='ref'||G.rol==='POR').map(k=>`<div><span>${LJ.ATR[k]}${w[k]>=3?' <em>clave</em>':''}</span><b>${G.at[k]}</b>${med(G.at[k])}<button data-a="sube" data-v="${k}" ${G.pts<LJ.coste(G.at[k])?'disabled':''} aria-label="Mejorar ${LJ.ATR[k]}">+${LJ.coste(G.at[k])>1?`<small>${LJ.coste(G.at[k])}</small>`:''}</button></div>`).join('')}</div>
   <div class="nums"><span><b>${G.pj}</b>partidos</span><span><b>${G.goles}</b>goles</span><span><b>${G.asis}</b>asist.</span><span><b>${G.rol==='POR'?G.paradas:G.cortes}</b>${G.rol==='POR'?'paradas':'robos'}</span></div>
   ${P&&P.hist.length?`<h2>Temporadas</h2><table class="tb">${P.hist.slice().reverse().map(h=>`<tr><td>${h.y}</td><td>${escC(h.c,20)} ${esc(LJ.CLUB[h.c].n)}</td><td>${h.pos}º</td><td>${h.g} g</td></tr>`).join('')}</table>`:''}${P&&(P.pal.length||P.prem.length)?`<h2>Vitrina</h2><ul class="hit">${P.pal.concat(P.prem).map(x=>`<li>${esc(x.t)}${x.y?` · temporada ${x.y}`:''}</li>`).join('')}</ul>`:''}
   ${G.hitos.length?`<h2>Hitos</h2><ul class="hit">${G.hitos.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div class="tres">${bt('Cómo se juega','ayuda','','l')}${bt(LJ.SND.on?'Sonido: sí':'Sonido: no','sonido','','l')}${bt('Exportar','exporta','','l')}</div>${bt('Salir al menú','menu','','')}</section>`;
}
function vLlavero(){
  const T=LJ.tienda(G);return `<section class="pag"><h1>Armas</h1><p class="sb">${G.pro?`Tienes ${G.pts} puntos. Mejorar un arma cuesta 3.`:`Tienes <b>${G.llaves}</b> llave${G.llaves===1?'':'s'}. Cada victoria da una.`}</p>${equipo()}<div class="armas">${Object.keys(G.armas).map(id=>`<div class="arma on"><b>${LJ.ARMA[id][0]} <i>nivel ${G.armas[id]}</i></b><span>${LJ.ARMA[id][1]} ${1+Math.floor(G.armas[id]/2)} uso${G.armas[id]>1?'s':''} por partido.</span>${G.armas[id]<4?bt(G.pro?'Mejorar · 3 puntos':`Mejorar · ${G.armas[id]} llave${G.armas[id]>1?'s':''}`,'mejarma',id,'',(G.pro?G.pts>=3:G.llaves>=G.armas[id])?'':'disabled'):'<small>Al máximo</small>'}</div>`).join('')}</div>
   ${T.length?`<h2>Por aprender</h2><div class="armas">${T.map(id=>`<div class="arma"><b>${LJ.ARMA[id][0]}</b><span>${LJ.ARMA[id][1]}</span>${bt(G.pro?'Aprender · 4 puntos':'Aprender · 3 llaves','apr',id,'',(G.pro?G.pts>=4:G.llaves>=3)?'':'disabled')}</div>`).join('')}</div>`:''}</section>`;
}
const vLibreta=()=>`<section class="pag"><h1>Libreta</h1><p class="sb">${Object.keys(G.form).length} de ${LJ.FORM.length} fórmulas. Cada una que descubres te da puntos.</p><ul class="forms">${LJ.FORM.filter(F=>G.rol==='POR'?['segura','estirada','doble','penal','final','dosarmas'].includes(F.id):!['segura','estirada','doble','penal'].includes(F.id)).map(F=>{const n=G.form[F.id]||0;return `<li class="${n?'ok':''}"><b>${n?F.n:'?????'}</b><span>${F.d}</span><i>${n?`×${n}`:`+${F.x}`}</i></li>`;}).join('')}</ul></section>`;
const vGente=()=>`<section class="pag"><h1>${G.pro?'La gente de La Jaula':'Quién es quién'}</h1><div class="gent">${LJ.GENTE.filter(p=>p.num).map(p=>{const f=G.fuera.includes(p.id),c=G.equipo.includes(p.id)||(G.fich||[]).includes(p.id);return `<div class="${f?'fu':''}">${cara(p.id,'s')}<div><b>${esc(p.n)}</b><small>${LJ.ROL[p.rol].n}${f?' · entregó la llave':c?' · contigo':''}</small><p>${esc(p.q)}</p>${c?med(G.vinc[p.id]||0):''}</div></div>`;}).join('')}</div></section>`;
function vRanking(){const n=G.puesto,l=LJ.GENTE.filter(p=>p.num&&!G.fuera.includes(p.id)).map(p=>({n:p.ap,p:Math.max(1,Math.min(G.vivos-1,p.id==='axel'?(G.uno?2:1):Math.round(p.num*G.vivos/240)))})).filter(x=>x.p!==n).concat({n:G.apodo,p:n,yo:1}).sort((a,b)=>a.p-b.p);return `<section class="pag cen"><p>Tu puesto</p><h1 class="gg">${n}</h1><p>de ${G.vivos}. Lo mejor que has sido: ${G.mejor}.</p><table class="tb">${l.map(x=>`<tr class="${x.yo?'yo':''}"><td>${x.p}</td><td>${esc(x.n)}</td></tr>`).join('')}</table><p class="sb">Sube con tu media, tus notas recientes y las fórmulas que descubres.</p></section>`;}
const vAyuda=()=>`<section class="pag"><h1>Cómo se juega</h1>${bt(`Practicar en el campo<small>${Object.keys(LJ.LEC).some(LJ.quedan)?'Lecciones cortas, sin reloj':'Ya las hiciste todas. Puedes repetirlas'}</small>`,'escuela','','p g')}
  <h2>Ritmo</h2><div class="seg9">${LJ.RITMO.map((t,i)=>`<button data-a="ritmo" data-v="${i}" class="${LJ.PREF.ritmo===i?'on':''}" aria-pressed="${LJ.PREF.ritmo===i}">${t}</button>`).join('')}</div><p class="sb">${['El tiempo casi se detiene cuando tienes el balón y no tocas nada.','Todo va un poco más despacio que en la vida real.','Sin ayudas de tiempo.'][LJ.PREF.ritmo]}</p>
  ${bt(`Consejos durante la jugada: ${LJ.PREF.guia?'sí':'no'}`,'guia9','','')}
  <h2>Tu camino</h2><ol class="camino">${[['El pabellón','Entran 240. Aprendes la casa y llega la Puerta: de cada ocho, uno se va.'],['Cinco celdas','Una liga de cuatro partidos con tu celda. Si pierdes, alguien se va.'],['La Torre','Seis pisos, seis rivales. Uno contra uno.'],['El mundo mira','Eliges academia y juegas cinco partidos. Aquí sube tu precio.'],['La última cerradura','La final. Después, la subasta: los clubes pujan por ti.'],['Tu carrera','Liga, copas, selección, fichajes y premios, hasta que te retires.']].map(([a,b],i)=>`<li class="${G?((G.pro?6:Math.max(1,LJ.acto(G)))===i+1?'aqui':(G.pro?6:LJ.acto(G))>i+1?'ya':''):''}"><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
  <h2>Cada vuelta</h2><ol class="ayu"><li><b>Historia</b> Escenas cortas. A veces eliges qué decir y eso cambia tus vínculos.</li><li><b>Rato libre</b> Entrenas, descansas, estudias al rival o pasas tiempo con alguien.</li><li><b>Partido</b> Te llegan unas pocas ocasiones y las juegas tú. El resto del partido pasa solo.</li><li><b>Mejorar</b> Con los puntos subes tus atributos en «Tú».</li></ol>
  <h2>Con balón</h2>${ayuda('ataque')}<h2>Defendiendo</h2>${ayuda('defensa')}<h2>De portero</h2>${ayuda('arco')}<h2>Lo demás</h2><ol class="ayu"><li><b>Armas</b> Poderes con usos limitados por partido. Están bajo el campo.</li><li><b>Trance</b> Se llena regateando, robando y marcando. Dentro, el tiempo se frena y ves el hueco del portero.</li><li><b>Hambre</b> Con cuánta barra de trance empiezas.</li><li><b>Energía</b> Con poca, corres menos. Descansa.</li><li><b>Puesto</b> Tu lugar entre los que quedan. El 1 es el mejor.</li><li><b>Llaves</b> Se ganan venciendo. Compran armas o salvan a un compañero.</li></ol>${act(bt('Entendido','cierra','','p'))}</section>`;
function vActo(){const n=LJ.nodo(G)[1],[t,s]=LJ.ACTOS[n];return `<section class="acto" ${fondo(['','fase-0','fase-2','fase-4','fase-6','fase-7'][n])} data-a="sigue"><small>Acto ${n}</small><h1>${esc(t)}</h1><p>${esc(s)}</p><p class="toca">Toca para seguir</p></section>`;}

/* ---------- qué toca ---------- */
function nodo(){
  if(G.J)return vCampo();if(G.res)return vRes();if(G.dec)return vDecide();if(G.prem)return vPremio();if(G.escAlt)return vEsc();if(G.piz)return vPizarra();
  if(G.M)return vPartido();if(G.bau||LJ.tocaApodo(G))return vBautizo();
  const [t,x]=LJ.nodo(G);
  if(t==='esc')return vEsc();if(t==='acto')return vActo();if(t==='dia')return vDia();if(t==='puerta')return vPuerta();if(t==='corte')return vCorte();if(t==='acad')return vAcad();if(t==='subasta')return vSub();if(t==='pro')return vPro();
  if(t==='tuto')return `<section class="pag cen" ${fondo('partido-noche')}><h1>89'</h1><p>${G.rol==='POR'?'Contra suya. El nueve se planta delante de ti.':LJ.ROL[G.rol].m[1]>.6?'Contra suya. Solo quedas tú.':'Te llega el balón. No queda tiempo para dos ideas.'}</p>${act(LJ.quedan(LJ.ROL[G.rol].m[2]?'arco':LJ.ROL[G.rol].m[1]>.6?'defensa':'ataque')?bt('Aprender los controles','escuela',LJ.ROL[G.rol].m[2]?'arco':LJ.ROL[G.rol].m[1]>.6?'defensa':'ataque','p g')+bt('Ya sé, jugar la última','tuto','',''):bt('Jugar la última','tuto','','p g'))}</section>`;
  if(t==='liga'){if(!G.liga)LJ.iniLiga(G);const c=LJ.CELDAS[x];G.M=LJ.partido(G,{t:'liga',riv:c.n,niv:c.niv,extra:{cap:c.cap,otro:c.otro,lema:c.l,tit:`Liga interna · jornada ${x+1}`,fondo:'fase-2'}});}
  else if(t==='piso'){const p=LJ.G9(LJ.TORRE[x]);G.M=LJ.partido(G,{t:'piso',riv:p.ap,niv:p.niv-3,inst:5,extra:{cap:p.id,meta:LJ.ROL[G.rol].m[0]>.6?2:3,lema:LJ.PISO[p.id]+` Cinco jugadas. Resuelve ${LJ.ROL[G.rol].m[0]>.6?'dos':'tres'} y subes.`,tit:`La Torre · piso ${x+1}`,fondo:'fase-4',desempate:false}});}
  else if(t==='mundo'){const a=LJ.ACAD.find(q=>q.slug===LJ.rivMundo(G)[x]);G.M=LJ.partido(G,{t:'mundo',riv:a.n,niv:LJ.NIVM[x],extra:{ac:a.slug,lema:a.filo+'.',tit:`El mundo · partido ${x+1} de 5`,fondo:'academia-'+a.slug}});}
  else if(t==='final')G.M=LJ.partido(G,{t:'final',riv:'Selección absoluta',niv:77,inst:6,extra:{tit:'La última cerradura',lema:'Hoy Axel Vantour juega contigo.',fondo:'fase-7'}});
  guarda();return vPartido();
}
let ultV='';
function pinta(){
  if(CAMPO){CAMPO.quita();CAMPO=null;}let h;const T=V&&V.t;
  try{h=!V||!T?(G?nodo():vMenu()):T==='menu'?vMenu():T==='crear'?vCrear():T==='perfil'?vPerfil():T==='llavero'?vLlavero():T==='libreta'?vLibreta():T==='gente'?vGente():T==='ranking'?vRanking():T==='ayuda'?vAyuda():T==='escuela'?vEscuela():T==='migrado'?`<section class="pag cen" ${fondo('fase-0')}><h1>${esc(G.nombre)}</h1><p>La Jaula es otra: ahora cada ocasión la juegas tú en el campo.</p><p>Tu jugador sigue aquí, con sus goles y su carrera. ${G.pro?`Empieza temporada nueva en ${esc(LJ.CLUB[G.pro.club].n)}.`:'Retoma la historia en el punto equivalente.'}</p>${act(bt('Seguir con él','seguir','','p g')+bt('Empezar de cero','nuevo',''))}</section>`:T==='pide'?`<section class="pag cen"><h1>${esc(V.ti)}</h1><p>${esc(V.s)}</p>${act(bt('No','no','')+bt(V.si,'si','','p'))}</section>`:vMenu();}
  catch(e){console.error(e);h=`<section class="pag cen"><h1>Algo se rompió</h1><p>Tu partida está guardada. Puedes sacar una copia y volver a cargar.</p>${act(bt('Copiar partida','exporta','')+bt('Recargar','recarga','','p'))}</section>`;}
  const enL=T==='escuela'&&V.i!=null,enJ=(G&&G.J&&!V)||enL,k=(T||'')+(enL?V.m+V.i+V.st:'')+(G?G.nodo+'|'+!!G.J+!!G.res+(G.M?G.M.k+!!G.M.fin+!!G.M.jug:''):''),sc=k===ultV;const y=scrollY;
  $('app').innerHTML=(enJ?'':cab())+h;$('nav').innerHTML=!G||enJ||(G.J&&T==='escuela')||['menu','crear','migrado','pide'].includes(T)?'':nav();document.body.classList.toggle('jug',!!enJ);
  if(!sc)scrollTo(0,0);else scrollTo(0,y);ultV=k;const nw=document.querySelector('.vi.nw');if(nw&&G&&!V&&LJ.nodo(G)[0]==='esc'&&(G.vk||0)>1)nw.scrollIntoView({block:'nearest'});if(enL)arrancaLec();else if(enJ)arranca();
}
const sigue=()=>{G.vk=0;G.eres=null;LJ.avanza(G);guarda();};
/* juega una ocasión concreta */
function lanza(de,modo,e,o){const M=G.M;G.J=Object.assign({de,modo,esc:e,trance:!!(M&&M.on),x:{}},o||{});if(M&&M.on){M.on=0;LJ.son('trance');}guarda();}
function simulaUna(modo,e,M){const c=LJ.cfg(G,M||{niv:50},modo,e,{trance:false});const f=modo==='arco'?LJ.autoArco(c,.62):LJ.auto(c,.6);f.esc=e;return f;}
function trasMomento(){
  const M=G.M;G.res=null;if(!M)return;M.usadas=(M.usadas||[]).concat(M.op?M.op.l:[]).slice(-3);M.op=null;M.k++;M.nar='';
  if(M.t==='piso'){const w=M.log.filter(x=>LJ.BIEN.includes(x.r)).length,l=M.log.length-w;M.gm=w;M.gr=l;const meta=M.meta||3;if(w>=meta||l>5-meta)M.k=M.min.length;M.gan2=w>=meta;return;}
  if(M.k<M.min.length){const o=LJ.entre(G,M);M.nar=o.includes('mio')&&o.includes('riv')?'Un gol para cada uno mientras corrías sin balón.':o.includes('mio')?'Marcan los tuyos. No hizo falta que la tocaras.':o.includes('riv')?'Les marcan. El silencio dura tres segundos.':'';}
}
const A={
 bauti(v){const B=G.bau;if(v==='no'){if(B.k===2){G.apOk=2;G.bau=null;}else{G.apodo='Ninguno';G.apOk=1;B.ok='«¿Ninguno?», dice Dário. «Perfecto. Ninguno. Encantado, Ninguno.» Ya no hay quien lo pare.';G.vinc.dario=Math.min(100,(G.vinc.dario||0)+10);}}
  else{const o=B.l[+v];G.apodo=o.n;G.apOk=B.k===2?2:1;G.hambre=LJ.cl(G.hambre+6,0,100);G.vinc[o.w]=Math.min(100,(G.vinc[o.w]||0)+12);G.hitos.push(`${LJ.G9(o.w).n.split(' ')[0]} le puso «${o.n}»`);B.ok=B.k===2?'Mañana estará en todas las portadas. Y en alguna camiseta mal impresa.':'Alguien lo repite en voz baja. Luego otro. A la tercera ya no hay vuelta atrás.';}LJ.son('arma');guarda();},
 baufin(){G.bau=null;guarda();},
 menu(){V={t:'menu'};},seguir(){V=null;},perfil(){V={t:'perfil'};},llavero(){V={t:'llavero'};},libreta(){V={t:'libreta'};},gente(){V={t:'gente'};},ranking(){V={t:'ranking'};},ayuda(){V={t:'ayuda',a:V};},nada9(){return 1;},ritmo(v){LJ.ponPref('ritmo',+v);},guia9(){LJ.ponPref('guia',!LJ.PREF.guia);},
 escuela(m){V={t:'escuela',a:V};if(m){const i=LJ.LEC[m].l.findIndex(x=>!LJ.PREF.lec.has(x.id));Object.assign(V,{m,i:Math.max(0,i),st:'juega',dir:1});}},lec(v){const [m,i]=v.split(':');V={t:'escuela',a:V.a,dir:V.dir,m,i:+i,st:'juega'};},
 lecfin(){const a=V.a;if(V.dir){V=a||null;if(G&&G.J&&!V){G.vis=G.vis||{};G.vis[G.J.modo]=2;guarda();}}else V={t:'escuela',a};},cierra(){V=V&&V.a||null;},
 no(){V=V.ant;},si(){const f=V.f;V=V.ant;f();},recarga(){location.reload();},
 nuevo(){const f=()=>{CR={p:0,pais:G&&LJ.CC[G.pais]?G.pais:'México',nombre:'',apodo:'',dorsal:9,rol:'DC',arma:'canon'};CR.nombre=NOMP();V={t:'crear'};};if(G&&!(G.pro&&G.pro.ret))pide('¿Empezar otro jugador?',`${G.nombre} se borra de esta ranura al crear el nuevo.`,'Empezar',f);else f();},
 azar(){lee();CR.mio=0;CR.nombre=NOMP();},cpaso(v){lee();CR.p=+v;if(CR.p>=1&&!CR.nombre)CR.nombre=NOMP();if(CR.p===2&&!LJ.ROL[CR.rol].ar.includes(CR.arma))CR.arma=LJ.ROL[CR.rol].ar[0];},crol(v){CR.rol=v;CR.arma=LJ.ROL[v].ar[0];},carma(v){CR.arma=v;},
 crear(){G=LJ.nuevo(CR);V=null;try{localStorage.setItem(KEY+'.no','1');}catch(e){}guarda();},
 sonido(){LJ.SND.on=!LJ.SND.on;try{localStorage.setItem('gaffer.jaula.snd',LJ.SND.on?'1':'0');}catch(e){}LJ.son('ok');},ranura(){location.href='index.html';},
 exporta(){const b=new Blob([JSON.stringify(G)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='la-jaula.json';a.click();},
 mas(){const E=G.escAlt?LJ.esc(G.escAlt):LJ.esc(LJ.nodo(G)[1]==='carta'?(G.tuto?'carta_si':'carta_no'):LJ.nodo(G)[1]);if(!E)return;if((G.vk||0)<E.p.length-1){G.vk=(G.vk||0)+1;LJ.son('ok');}},
 op(v){let id=G.escAlt||LJ.nodo(G)[1];if(id==='carta')id=G.tuto?'carta_si':'carta_no';const o=LJ.esc(id).op[+v];G.eres={t:o[2],c:LJ.efectos(G,o[1])};guarda();},
 sigue(){if(G.escAlt){const a=G.escAlt;G.escAlt=null;G.vk=0;G.eres=null;if(a.startsWith('noche')){LJ.avanza(G);G.vivos=48;LJ.recalcula(G);}guarda();return;}sigue();},
 tuto(){const m=LJ.ROL[G.rol].m;lanza('tuto',m[2]?'arco':m[1]>.6?'defensa':'ataque',m[2]?'cruzado':m[1]>.6?'cobertura':'pared',{niv:43});},
 ya(){G.vis[G.J.modo]=2;guarda();const t=document.querySelector('.tapa');if(t)t.remove();if(CAMPO)CAMPO.pau=false;return 1;},
 usa(v){const M=G.M;if(!M||!CAMPO||CAMPO.pau||(M.usos[v]||0)<=0||CAMPO.S.fin)return 1;M.usos[v]--;CAMPO.S.usar(v,G.armas[v]);const b=document.querySelector(`[data-a=usa][data-v=${v}]`);if(b){b.querySelector('small').textContent=M.usos[v];b.disabled=M.usos[v]<=0;}return 1;},
 barre(){if(CAMPO&&!CAMPO.pau)CAMPO.S.entrada();return 1;},
 salta(){G.M.jug=1;guarda();},equipa(v){const i=G.eq.indexOf(v);if(i>=0){if(G.eq.length>1)G.eq.splice(i,1);}else{G.eq.push(v);if(G.eq.length>LJ.ranuras(G))G.eq.shift();}if(G.M&&!G.M.jug)G.M.usos=Object.fromEntries(G.eq.map(id=>[id,1+Math.floor((G.armas[id]||1)/2)]));guarda();},
 trance(){G.M.on=!G.M.on;},juega(v){lanza('partido',G.M.op.modo,v,{x:G.M.t==='piso'?{nr:G.M.op.modo==='ataque'?2:9}:{}});},
 auto(){const M=G.M,o=M.op,e=LJ.pk(o.l),f=simulaUna(o.modo,e,M);if(M.on&&Math.random()<.4&&['parada','fuera','palo','robo'].includes(f.r)&&o.modo==='ataque'){f.r='gol';f.tags.push('trance');M.tr=0;}M.on=0;G.res=LJ.cierra(G,M,o.modo,f);guarda();},
 simula(){const M=G.M;M.jug=1;let n=0;while(M.k<M.min.length&&n++<12){M.op=LJ.opciones(G,M);const e=LJ.pk(M.op.l);LJ.cierra(G,M,M.op.modo,simulaUna(M.op.modo,e,M));trasMomento();}cierraPartido();},
 contra(){const M=G.M;G.res=null;M.contra9=1;lanza('partido','ataque','contra',{contra:1});},
 trasres(){const x=G.res;if(x.tuto){G.res=null;sigue();}else if(x.ent)G.res=null;else if(LJ.nodo(G)[0]==='puerta'){G.res=null;const T=G.pt;G.M=null;if(x.bien)T.ok=1;else if(T.k>=3)T.fuera=1;else{T.k++;if(T.k===3)T.r=LJ.condenado(G);}}else trasMomento();guarda();},
 trasfin(){
  const M=G.M,n=LJ.nodo(G);G.M=null;
  if(M.t==='liga'){if(M.gan===false&&G.equipo.length>3)G.dec=LJ.condenado(G);sigue();}
  else if(M.t==='piso'){if(M.gan){G.prem=M.cap;G.piso=n[1]+1;G.vivos=Math.max(24,48-n[1]*5);G.hitos.push(`Piso ${n[1]+1} de la Torre: ganó a ${M.riv}`);LJ.recalcula(G);}else aviso('Repites el piso. Cambia algo antes de volver a subir.');if(!M.gan)G.dia=null;}
  else if(M.t==='mundo'){G.piz=1;}
  else if(M.t==='final'){if(M.gan){G.hitos.push('Ganó la última cerradura: puesto 1 de La Jaula');G.vivos=23;sigue();}else aviso('No se puede acabar así. Se juega otra vez.');}
  else if(M.t==='pro'){if(G.pro.k>=G.pro.cal.length)G.pro.cierre=LJ.cierreTemp(G);else if(Math.random()<.34)G.pro.vida=LJ.pk(LJ.VIDA.map((_,i)=>i).filter(i=>!(G.pro.vv||[]).slice(-5).includes(i)));}
  else if(M.t==='sel'){const S=G.pro.selT;S.k++;if(!M.gan||S.k>=3){if(M.gan){G.pro.pal.push({t:`Título con ${G.pais}`,y:G.pro.temp});G.hitos.push(`Campeón con ${G.pais}`);}G.pro.selT=null;ofertaVerano();}else partidoSel();}
  guarda();},
 pizfin(){G.piz=0;sigue();},salva(){G.llaves--;G.vinc[G.dec]=Math.min(100,(G.vinc[G.dec]||0)+25);aviso(`${LJ.G9(G.dec).n.split(' ')[0]} deshace la mochila sin mirarte.`);G.dec=null;guarda();},suelta(){LJ.echa(G,G.dec);G.hambre=LJ.cl(G.hambre+8,0,100);G.dec=null;guarda();},
 cortefin(v){if(+v){G.escAlt='noche_liga';}else{G.escAlt='noche_mal';G.equipo.slice().sort((a,b)=>(G.vinc[b]||0)-(G.vinc[a]||0)).slice(2).forEach(id=>LJ.echa(G,id));}G.vk=0;guarda();},
 premio(v){const p=LJ.G9(G.prem),ar=p.arma;if(v==='arma')LJ.aprende(G,ar);else if(v==='llaves')G.llaves+=2;else if(v==='fich'){G.fich=(G.fich||[]).concat(p.id);G.vinc[p.id]=30;}else{G.hambre=LJ.cl(G.hambre+14,0,100);G.vinc[p.id]=(G.vinc[p.id]||0)+20;}G.prem=null;sigue();},
 acad(v){const o=G.oa[+v];G.acad=o.slug;G.at[o.at]=Math.min(99,G.at[o.at]+o.n);G.oa=null;G.valor=o.puja;G.hitos.push(`Vistió la camiseta de ${LJ.ACAD.find(a=>a.slug===o.slug).n}`);sigue();},
 firma(v){const o=G.of[+v];if(!G.pro){LJ.firma(G,o);G.of=null;G.eq=G.eq.slice(0,3);sigue();LJ.temporada(G);}else{LJ.firma(G,o);G.of=null;G.pro.of=0;LJ.temporada(G);}guarda();},
 queda(){const P=G.pro;P.of=0;G.of=null;if(P.desc){}LJ.temporada(G);guarda();},
 /* puerta */
 ptjuega(){const T=G.pt,m=LJ.ROL[G.rol].m,mo=m[2]?'arco':m[1]>.6?'defensa':'ataque';G.M={t:'puerta',niv:T.k>=3?LJ.G9(T.r).niv:45+T.k,min:[10,20,30,40],k:T.k,gm:0,gr:0,nota:6,tr:20,usos:Object.fromEntries(G.eq.map(i=>[i,1])),log:[],formN:[],mg:0,ma:0,mc:0,mp:0,fallos:0,jug:1};lanza('puerta',mo,mo==='arco'?LJ.pk(['cruzado','lejano','mano']):mo==='defensa'?LJ.pk(['cobertura','ultimo']):LJ.pk(LJ.ROL[G.rol].esc),{});},
 ptotra(){G.pt=null;guarda();},ptfin(){G.vic=LJ.condenado(G);LJ.echa(G,G.vic);G.pt=null;G.vivos=228;LJ.recalcula(G);sigue();},
 /* días */
 d(v){const D=G.dia;if(v==='entrena'){D.ent={k:0,b:0};return;}if(v==='estudia'){G.estudio=1;aviso('Has visto sus últimos seis partidos. Dos veces.');}else if(v==='duerme'){G.energia=LJ.cl(G.energia+28,0,100);aviso('Duermes once horas.');}gasta();},
 rato(v){G.dia.rato=v;},ratoop(v){const D=G.dia,o=LJ.RATO[D.rato][G.ratos[D.rato]||0][1][+v],fx=Object.assign({},o[1]);if(typeof fx.v==='number')fx.v={[D.rato]:fx.v};D.rr={t:o[2],c:LJ.efectos(G,fx)};guarda();},ratofin(){const D=G.dia;G.ratos[D.rato]=(G.ratos[D.rato]||0)+1;D.rato=null;D.rr=null;D.q=null;gasta();},
 enat(v){G.dia.ent.at=v;},encancel(){G.dia.ent=null;},enjuega(){const k=G.dia.ent.at,e=LJ.pk(RETO[k][1]),m=k==='ref'?'arco':k==='def'?'defensa':'ataque';lanza('entreno',m,e,{niv:Math.max(42,LJ.media(G)-7),x:k==='tir'?{nr:2}:k==='reg'?{nr:2}:{}});},enauto(){G.dia.ent.k=3;G.dia.ent.b=1;},
 enfin(){const T=G.dia.ent,s=T.b>=3?2:T.b?1:0;if(s)G.at[T.at]=Math.min(99,G.at[T.at]+(G.at[T.at]>=84?1:s));else LJ.efectos(G,{x:8});G.energia=LJ.cl(G.energia-12,5,100);G.dia.ent=null;gasta();},
 /* carrera */
 semana(){G.dia={n:1,h:[]};guarda();},vida(v){const P=G.pro,o=LJ.VIDA[P.vida][2][+v];P.vr={t:o[2],c:LJ.efectos(G,o[1])};guarda();},vidafin(){const P=G.pro;P.vv=(P.vv||[]).concat(P.vida);P.vida=null;P.vr=null;guarda();},
 cierrefin(){const P=G.pro;P.cierre=null;if(LJ.toca(G)){P.selT={k:0};partidoSel();}else ofertaVerano();guarda();},
 retira(){pide('¿Colgar las botas?','Se acaba tu carrera de jugador. Podrás seguir como entrenador en Gaffer.','Retirarme',()=>{G.pro.cierre=null;G.pro.ret=1;guarda();});},
 dt(){const P=G.pro,c=LJ.CLUB[P.hist.length?P.hist[0].c:P.club];try{localStorage.setItem('gaffer.jaula.dt',JSON.stringify({nombre:G.nombre,slug:c.slug,club:c.n,fama:G.fam,titulos:P.pal.length,premios:P.prem.length}));}catch(e){}location.href='index.html';},
 sube(v){if(LJ.mejora(G,v)){LJ.son('ok');LJ.recalcula(G);guarda();}},mejarma(id){const n=G.armas[id];if(G.pro){if(G.pts<3)return;G.pts-=3;}else{if(G.llaves<n)return;G.llaves-=n;}G.armas[id]=n+1;LJ.son('arma');guarda();},apr(id){if(G.pro){if(G.pts<4)return;G.pts-=4;}else{if(G.llaves<3)return;G.llaves-=3;}LJ.aprende(G,id);LJ.son('arma');guarda();}
};
function gasta(){const D=G.dia;D.n--;if(D.n<=0){G.dia=null;if(G.pro)G.M=LJ.partidoPro(G);else LJ.avanza(G);}guarda();}
function ofertaVerano(){const P=G.pro;if(P.edad>=39){P.ret=1;return;}const l=LJ.ofertas(G,P.anos<=0?4:3,0);if(P.anos<=0||Math.random()<.75){G.of=l.concat(P.anos<=0?[{slug:P.club,sueldo:Math.round(LJ.sueldo(LJ.media(G),LJ.CLUB[P.club])/100)*100,anos:3,rol:LJ.papel(G),prima:0}]:[]);P.of=G.of.length?1:0;if(!P.of)LJ.temporada(G);}else LJ.temporada(G);}
function partidoSel(){const S=G.pro.selT,ps=LJ.mez(['Brasil','Argentina','Francia','España','Alemania','Italia','Inglaterra','Portugal','Uruguay','Países Bajos','Marruecos','Japón'].filter(p=>p!==G.pais)),r=S.r||(S.r=ps.slice(0,3));G.M=LJ.partido(G,{t:'sel',riv:r[S.k],niv:76+S.k*3,inst:4,extra:{tit:`Con ${G.pais} · ${['cuartos de final','semifinal','final'][S.k]}`,lema:'Un país entero apagando la tele de la cocina para oír mejor.',fondo:'fase-8',papel:'Titular'}});}
const lee=()=>{if(!CR||CR.p!==0)return;const g=i=>$('c_'+i);if(g('nombre')){CR.nombre=g('nombre').value.trim()||CR.nombre;CR.dorsal=LJ.cl(+g('dorsal').value||9,1,99);CR.pais=g('pais').value;}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||!b.dataset.a||!A[b.dataset.a])return;e.preventDefault();if(A[b.dataset.a](b.dataset.v)!==1)pinta();});
document.addEventListener('change',e=>{if(e.target.id==='c_nombre'){CR.mio=1;}if(e.target.id==='c_pais'){lee();if(!CR.mio)CR.nombre=NOMP();pinta();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)guarda();});
Object.assign(LJ,{app:{get G(){return G;},set G(v){G=v;},get V(){return V;},set V(v){V=v;},A,pinta,get campo(){return CAMPO;}}});
carga();if(!V)V={t:'menu'};if(location.hash==='#nuevo'){try{history.replaceState(null,'',location.pathname);}catch(e){}if(!G||V.t==='migrado')V={t:'menu'};A.nuevo();}pinta();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
