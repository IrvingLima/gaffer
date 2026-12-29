"use strict";
/* La Jaula · pantallas (variante La Celda). Las reglas viven en jaula-motor.js y jaula-flujo.js */
let RANURA='1';try{if(localStorage.getItem('gaffer.jaula.ranura')==='2')RANURA='2';}catch(e){}
const KEY='gaffer.jaula'+(RANURA==='2'?'.2':'');
let REAL=null,SINGUARDAR=false,ROTO=false,ULTIMA='',G=null,V={t:'inicio'},TAB='celda',RK='acad',RKP='',F=null,PREV=null,FX='';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const num=n=>Math.round(n).toLocaleString('es-MX');
const btn=(txt,a,v,cls)=>`<button type="button" class="btn ${cls||''}" data-a="${a}" data-v="${v===undefined?'':esc(v)}">${txt}</button>`;
const rotulo=(n,t,s)=>`<div class="lower"><i>${n}</i><b>${t}</b>${s?`<span>${s}</span>`:''}</div>`;
const card=(h,body,cls)=>`<section class="panel ${cls||''}">${h?`<div class="hd"><h2>${h}</h2></div>`:''}${body}</section>`;
const msg=t=>t?`<p class="msg">${esc(t)}</p>`:'';
const barra=(n,v,cls)=>`<div class="br"><span>${n}</span><i><u class="${cls||''}" style="width:${Math.max(0,Math.min(100,v))}%"></u></i><em>${Math.round(v)}</em></div>`;
/* azar con estado dentro de la partida: recargar no vuelve a tirar los dados */
JA.r=()=>{if(!G)return Math.random();let t=G.rs=((G.rs===undefined?G.seed:G.rs)+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
function guardar(){
  if(ROTO||(G&&G.reto))return;if(!['inicio','crear','ajustes'].includes(V.t))PREV=V;
  try{localStorage.setItem(KEY,JSON.stringify({G,V:PREV,F:V.t==='crear'?F:undefined}));}
  catch(e){if(!SINGUARDAR){SINGUARDAR=true;avisar('No se pudo guardar','El teléfono no deja guardar la partida. Exporta una copia desde Ajustes.');}}
}
/* partidas de la v1: entran a una academia al azar sin perder avance */
function migrar(o){
  const g=JA.nuevo(o);Object.assign(g,{atr:o.atr,pot:o.pot,ego:o.ego,fat:o.fat,fama:o.fama,ap:o.ap,nivel:o.nivel,ini:o.ini,rank:o.rank,partidos:o.partidos,goles:o.goles,repechaje:o.repechaje});
  g.rivales.forEach(x=>{if(o.quim&&o.quim[x.n]!=null)x.quim=o.quim[x.n];});
  const pts=o.pts;JA.firmarAcademia(g,{slug:JA.pick(JA.ACADEMIAS).slug,rank:g.rank});g.pts=pts;g.rank=o.rank;return g;
}
function cargar(){
  let raw;try{raw=localStorage.getItem(KEY);}catch(e){return;}
  const j=raw&&JSON.parse(raw);if(!j)return;
  if(j.F){F=j.F;V={t:'crear'};}
  if(!j.G)return;
  if(j.G.v===3){G=j.G;PREV=j.V;}
  else{G=migrar(j.G);PREV=JA.fase(G,Math.max(1,Math.min(8,j.G.fase||1)));PREV.texto='Tu jugador pasó al nuevo programa de academias. '+PREV.texto;}
}
/* partida ilegible: no se pisa, se puede sacar una copia y borrar solo La Jaula */
function rescate(e){
  console.error(e);ROTO=true;
  $('app').innerHTML=`<div class="col">${card('No se pudo abrir tu partida','<p class="s">El guardado de La Jaula está dañado. No se ha borrado nada y tus partidas de técnico no se tocan.</p><button type="button" class="btn pri wide" id="rx">Descargar copia</button><button type="button" class="btn wide" id="rv">Volver a la copia anterior</button><button type="button" class="btn wide" id="rr">Reintentar</button><button type="button" class="btn wide" id="rb">Borrar solo La Jaula</button>')}</div>`;
  let bak=null;try{bak=localStorage.getItem(KEY+'.bak');}catch(x){}
  if(!bak||bak===localStorage.getItem(KEY))$('rv').remove();else $('rv').onclick=()=>{localStorage.setItem(KEY,bak);location.reload();};
  $('rx').onclick=()=>A.exportar();$('rr').onclick=()=>location.reload();
  $('rb').onclick=()=>{if(confirm('Se borra tu jugador de La Jaula. No se puede deshacer.')){try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'.bak');}catch(x){}location.reload();}};
}

/* ---------- escudos ---------- */
const crest=(src,nombre,t,cls)=>`<span class="es ${cls||''}" style="--t:${t||40}px"><b>${esc((nombre||'?').slice(0,2).toUpperCase())}</b>${src?`<img src="${src}" alt="" onload="this.previousElementSibling.hidden=true" onerror="this.remove()">`:''}</span>`;
const escudo=(c,t,cls)=>crest(c&&c.slug?`escudos/${c.slug}.png`:'',c&&c.nombre,t,cls);
const acEsc=(slug,t,cls)=>{const a=JA.acad(slug);return a?crest(`academias/${slug}.png`,a.nombre,t,cls):'';};
/* toda mención de una academia o de un club de tu historia lleva su escudo */
function sellar(){
  if(!G)return;
  const m=new Map();JA.ACADEMIAS.forEach(a=>m.set(a.nombre,`academias/${a.slug}.png`));
  const P=G.pro,cl=[G.club,P&&P.club,P&&P.cedidoDe,...(V.ofertas||[]).map(o=>o.c),V.sig&&V.sig.club];
  if(P)P.hist.forEach(h=>cl.push(JA.CLUBS.find(c=>c.nombre===h.club)));
  G.hitos.forEach(h=>{const x=/(?:Debut con|fichó por) (.+)$/.exec(h);if(x)cl.push(JA.CLUBS.find(c=>c.nombre===x[1]));});
  cl.forEach(c=>{if(c&&c.slug&&c.nombre)m.set(c.nombre,`escudos/${c.slug}.png`);});
  const re=new RegExp([...m.keys()].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  const w=document.createTreeWalker($('app'),NodeFilter.SHOW_TEXT),nodos=[];while(w.nextNode())nodos.push(w.currentNode);
  nodos.forEach(n=>{
    const p=n.parentElement;if(!p||p.closest('select,option,.es,.sincrest'))return;
    const t=n.nodeValue,l=[...t.matchAll(re)];if(!l.length)return;
    const f=document.createDocumentFragment();let k=0;
    l.forEach(x=>{f.append(t.slice(k,x.index).replace(/ $/,'\u00a0'));const i=document.createElement('img');i.className='mini-es';i.src=m.get(x[0]);i.alt='';i.onerror=()=>i.remove();const s=document.createElement('span');s.className='nm';s.append(i,x[0]);f.append(s);k=x.index+x[0].length;});
    f.append(t.slice(k));
    const caja=document.createElement('span');caja.append(f);n.replaceWith(caja);
  });
}
function tinte(){
  const a=G&&!G.pro&&JA.acad(V.t==='firma'?V.slug:G.acad),st=document.body.style;
  if(!a){['--acc','--acc-ink'].forEach(k=>st.removeProperty(k));return;}
  const [r,g,b]=[1,3,5].map(i=>parseInt(a.color.slice(i,i+2),16));
  const osc=.299*r+.587*g+.114*b<125;
  st.setProperty('--acc',a.color);st.setProperty('--acc-ink',osc?'#fff':'#04211f');

}
const ticker=items=>items.length?`<div class="tk sincrest"><div>${items.concat(items).map(x=>`<span>${esc(x)}</span>`).join('')}</div></div>`:'';

/* ---------- identidad del jugador ---------- */
const tres=()=>`<div class="tres">${[['acad','Academia'],['cont',JA.CONT[JA.miCont(G)]],['global','Global']].map(([k,n])=>`<button data-a="verRk" data-v="${k}"><small>${n}</small><b>#${num(JA.pos(G,k))}</b></button>`).join('')}</div>`;
const bandera=p=>typeof flag==='function'&&JA.CC&&JA.CC[p]?flag(JA.CC[p],16):'';
const rango=g=>['bronze','silver','gold'][JA.tier(g)];
const insignias=(g,t,max)=>`<div class="hbs">${JA.activas(g).slice(0,max||99).map(h=>`<button data-a="hab" data-v="${h.id}" title="${esc(h.n)}" aria-label="${esc(h.n)}, ${JA.TIER[JA.tier(g)]}">${insignia(h,JA.tier(g),t)}</button>`).join('')}</div>`;
/* carta del jugador: sube de bronce a plata y oro con la media */
function carta(g,extra){
  const a=JA.acad(g.acad);
  return `<article class="pc ${rango(g)}"><div class="pc-top"><div class="pc-ovr"><b>${JA.media(g)}</b><span>${JA.rolCod(g)}</span>${bandera(g.pais)}</div>
  <div class="pc-mid">${g.pro?escudo(g.pro.club,86):a?acEsc(a.slug,86):`<span class="pc-num">${g.num||''}</span>`}</div></div>
  <h2>${esc(g.nombre||'Tu jugador')}</h2><p>${g.apodo?`«${esc(g.apodo)}» · `:''}#${g.num} · ${esc(JA.rolN(g))}</p>
  <div class="pc-st">${JA.grupos(g).map(x=>`<span><b>${x.v}</b>${x.k}</span>`).join('')}</div>${insignias(g,34,6)}${extra||''}</article>`;
}
function tarjeta(){const a=JA.acad(G.acad);return carta(G,`<div class="pc-ac sincrest">${G.pro?esc(G.pro.club.nombre):a?esc(a.nombre):'Sin academia'}</div>`+(a&&!G.pro?tres():''));}
const perks=()=>{const n=G.rank<=35?3:G.rank<=100?2:G.rank<=200?1:0;return card('Lo que te da tu puesto',[['Cuarto',['Litera compartida','Cuarto de cuatro','Cuarto doble','Cuarto propio']],['Comedor',['Turno final','Segundo turno','Primer turno','Menú a medida']],['Gimnasio',['Horario que sobre','Dos sesiones','Preparador de grupo','Preparador propio']]].map(([t,l])=>`<div class="kv"><span>${t}</span><b>${l[n]}</b></div>`).join(''));};

/* mismo jugador y mismos dados para una misma fecha; nunca toca la partida guardada */
function retoDelDia(dia){
  let s=1;for(const c of dia)s=(s*31+c.charCodeAt(0))%2147483646;s++;
  const r=JA.r,f=F,v=V;JA.r=()=>(s=(s*16807)%2147483647)/2147483647;
  formNuevo();const o=F;o.legado=0;o.rol=JA.pick(Object.keys(JA.ROLES));o.pos=JA.ROLES[o.rol].f;
  const g=JA.nuevo(o);g.apodo=o.apodo;g.reto=dia;g.rs=s;F=f;V=v;JA.r=r;return g;
}

/* ---------- marco ---------- */
const TABS=[['celda','Academia','M3 11l9-7 9 7v9H3z'],['partido','Partido','M12 3a9 9 0 100 18 9 9 0 000-18zm0 5l4 3-1.5 5h-5L8 11z'],['semana','Semana','M4 5h16v15H4zM4 10h16M9 3v4m6-4v4'],['vida','Vida','M12 21S3 14.500 3 8.500a4.500 4.500 0 019-1 4.500 4.500 0 019 1C21 14.500 12 21 12 21z'],['ranking','Ranking','M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z'],['carrera','Carrera','M12 4a4 4 0 110 8 4 4 0 010-8zM4 21c1-9 15-9 16 0z']];
const rail=()=>`<nav class="jnav">${TABS.map(([k,n,d])=>`<button data-a="tab" data-v="${k}" class="${TAB===k?'on':''}"${TAB===k?' aria-current="page"':''}><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${k==='vida'&&G&&JA.soc(G).buzon.length?`<em class="badge">${JA.soc(G).buzon.length}</em>`:''}<span>${G&&G.pro&&k==='celda'?'Club':G&&G.pro&&k==='ranking'?'Liga':n}</span></button>`).join('')}</nav>`;
const posTxt=()=>`#${JA.rankPos(G)} de ${JA.POS[G.pos].cupo} ${JA.POS[G.pos].pl}`;
function hud(){
  if(!G||['inicio','fuera','crear','ajustes','partido','pruebas','informe','mini','ofertas','firma','retofin'].includes(V.t))return '';
  const P=G.pro,a=JA.acad(G.acad);
  return `<div class="hud">${P?escudo(P.club,44):a?acEsc(a.slug,44):''}<div><b>${esc(G.nombre)}</b><small>#${G.num} · ${esc(JA.rolN(G))}</small><small>Media <b class="gold">${JA.media(G)}</b></small></div>
  <div class="rk">${P?`<b>${P.edad}</b><small>años · temp. ${P.temp}</small>`:`<b>#${JA.pos(G,'acad')}</b><small>${a?`${JA.CONT[a.cont]} #${num(JA.pos(G,'cont'))} · Global #${num(JA.pos(G,'global'))}`:posTxt()}</small>`}</div></div>
  <div class="hud2">${barra('Ego',G.ego,G.ego>=60?'al':'ne')}${barra('Fatiga',G.fat,G.fat>60?'eg':G.fat>30?'al':'ne')}<small class="seal">${P?esc(P.club.nombre):G.sotano?'El Sótano':JA.FASES[G.fase]}</small></div>`;
}

/* ---------- creación ---------- */
const PASOS=['Identidad','Posición','Atributos','Estilo','Tu carta'];
const az=(l,f)=>l.slice().sort((a,b)=>f(a).localeCompare(f(b),'es'));
const CELEB=az(['Puño al cielo','Silencio a la grada','Deslizada de rodillas','Salto y giro','Señalar el escudo','Brazos cruzados','Beso al anillo','Corazón con las manos'],x=>x);
function formNuevo(){
  const base={};JA.ATR.forEach(a=>base[a]=50+JA.int(0,5));
  F={paso:0,nombre:'',apodo:'',pais:'México',ciudad:'',num:9,pie:'Derecho',cel:CELEB[0],altura:178,peso:72,rol:'DC',pos:'DEL',rol2:'',arma:0,pers:'frio',dif:'normal',hab:'',extra:{},base,ver:''};
  try{const l=JSON.parse(localStorage.getItem('gaffer.jaula.legado'));if(l){F.legado=Math.min(6,l.logros);F.mentor=l.nombre;}}catch(e){}
  F.ciudad=JA.pick(JA.CIUDADES[F.pais]);F.nombre=JA.nombreAzar(F.pais);F.apodo=JA.pick(JA.APODOS);V={t:'crear'};
}
const selPais=v=>`<select id="f_pais">${Object.entries(JA.CONT).map(([c,n])=>`<optgroup label="${n}">${JA.PAISES.filter(p=>(JA.PAIS_CONT[p]||'EU')===c).map(p=>`<option${p===v?' selected':''}>${esc(p)}</option>`).join('')}</optgroup>`).join('')}</select>`;
const sel=(id,lista,v)=>`<select id="f_${id}">${lista.map(o=>{const [k,n]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(n)}</option>`;}).join('')}</select>`;
const campo=(t,h)=>`<label class="field"><span class="lbl">${t}</span>${h}</label>`;
const texto=(id,max,v)=>`<input id="f_${id}" maxlength="${max}" value="${esc(v)}" autocomplete="off">`;
const dado=(a,n)=>`<button type="button" class="btn dado" data-a="${a}" aria-label="${n}">${icono('dado',22)}</button>`;
const rangoIn=(id,a,b,v,u)=>`<label class="field"><span class="lbl">${id==='altura'?'Estatura':'Peso'} · <b id="o_${id}">${v} ${u}</b></span><input type="range" id="f_${id}" min="${a}" max="${b}" value="${v}" data-u="${u}"></label>`;
const restan=()=>30+(F.legado||0)-Object.values(F.extra).reduce((a,b)=>a+b,0);
const previo=()=>{const r=JA.r;let s=7;JA.r=()=>(s=(s*16807)%2147483647)/2147483647;const g=JA.nuevo(F);JA.r=r;g.apodo=F.apodo;return g;};
function opcion(sel_,a,v,titulo,sub){return `<button type="button" class="optc ${sel_?'on':''}" data-a="${a}" data-v="${v}" aria-pressed="${sel_}"><b>${titulo}</b>${sub}</button>`;}
function vCrear(){
  const k=F.paso,g=previo(),rol=JA.ROLES[F.rol];let h='';
  if(k===0)h=card('',`${campo('Nacionalidad',`<div class="conbtn">${bandera(F.pais)}${selPais(F.pais)}</div>`)}
    ${campo('Nombre',`<div class="conbtn">${texto('nombre',28,F.nombre)}${dado('azarNombre','Nombre al azar de tu país')}</div>`)}
    ${campo('Apodo',`<div class="conbtn">${texto('apodo',18,F.apodo)}${dado('azarApodo','Apodo al azar')}</div>`)}
    <div class="g2">${campo('Ciudad',sel('ciudad',JA.ciudades(F.pais),F.ciudad))}${campo('Dorsal',`<input id="f_num" type="number" inputmode="numeric" min="1" max="99" value="${F.num}">`)}${campo('Pierna hábil',sel('pie',['Ambidiestro','Derecho','Izquierdo'],F.pie))}${campo('Celebración',sel('cel',CELEB,F.cel))}</div>`);
  if(k===1){const sec=az(Object.entries(JA.ROLES).filter(x=>x[0]!==F.rol&&x[0]!=='POR'),x=>x[1].n).map(([c,r])=>[c,`${r.n} (${c})`]);
    h=(F.rol==='POR'?'<p class="msg">Portero es otra carrera: atributos, jugadas, habilidades y pruebas cambian, y no hay posición secundaria.</p>':'')+canchaPosiciones(F.rol,F.rol2)+card(`${rol.n}`,`<p>${rol.d}</p>${Object.keys(rol.b).length?`<p class="sub">Extra: ${Object.entries(rol.b).map(([a,n])=>`${JA.ATRN[a].toLowerCase()} ${n>0?'+':''}${n}`).join(' · ')}</p>`:''}
    <p class="sub">Atributos clave: ${JA.POS[rol.f].clave.map(a=>JA.ATRN[a].toLowerCase()).join(' y ')}</p>${F.rol==='POR'?'':campo('Posición secundaria (+3 a sus atributos clave)',sel('rol2',[['','Ninguna'],...sec],F.rol2))}`);}
  if(k===2){
    const atrs=az(JA.ATR.filter(a=>g.pos==='POR'||a!=='porteria'),a=>JA.ATRN[a]);
    h=card('',radarSVG(JA.grupos(g))+`<p class="formula">${JA.grupos(g).map(x=>`<span><b>${x.k}</b> ${g.pos==='POR'?x.n:''} = ${({RIT:'velocidad + resistencia',TIR:'tiro + potencia',PAS:'pase + visión',REG:'regate + control',DEF:'defensa + salto',MEN:'temple',ATA:'portería',AER:'salto + temple',SAQ:'pase + potencia',AGI:'velocidad + control',COL:'visión + defensa',FIS:'resistencia + regate'})[x.k]}</span>`).join('')}</p><p class="sub">Cada sigla es el promedio de esos atributos. Cada toque en + gasta 2 puntos y sube 2 (tope 72 al ingresar).</p><div class="g2">${rangoIn('altura',160,200,F.altura,'cm')}${rangoIn('peso',55,100,F.peso,'kg')}</div><p class="sub">Alto: más salto, menos velocidad. Pesado: más potencia, menos resistencia.</p>`)
    +card(`Reparte tus puntos · quedan <span class="gold">${restan()}</span>`,atrs.map(a=>{const x=JA.influye(g,a),abierto=F.ver===a;
      return `<div class="atr ${x.clave?'clave':''}"><button type="button" class="atr-n" data-a="ver" data-v="${a}" aria-expanded="${abierto}">${JA.ATRN[a]}${x.clave?' <i>clave</i>':''}</button><div class="bar ${g.atr[a]>=65?'':g.atr[a]>=55?'mid':'low'}"><i style="width:${g.atr[a]}%"></i></div><b class="num">${g.atr[a]}</b>${btn('−','menos',a,'sm')}${btn('+','mas',a,'sm')}
      ${abierto?`<div class="atr-d">${JA.ATRI[a]}<br>${x.jugadas.length?`<b>Decide en tus jugadas:</b> ${x.jugadas.slice(0,3).map(esc).join(' · ')}`:'Casi no aparece en tus jugadas.'}${x.armas.length?`<br><b>Alimenta las armas:</b> ${x.armas.join(', ')}`:''}</div>`:''}</div>`;}).join('')+'<p class="sub">Toca el nombre de un atributo para ver en qué influye.</p>');}
  if(k===3){const p=JA.POS[g.pos],ini=JA.iniciales(g.pos),h0=JA.hab(F.hab)||ini[0];F.hab=h0.id;
    h=card('Tu primera habilidad',`<div class="hgrid">${ini.map(x=>`<button type="button" class="hcell ${x.id===h0.id?'on':''}" data-a="fhab" data-v="${x.id}" aria-pressed="${x.id===h0.id}">${insignia(x,x.id===h0.id?0:0,50)}<span>${x.n}</span></button>`).join('')}</div>
      <div class="hdet"><b>${h0.n}</b><p>${JA.desc(h0,0)}</p><p class="sub">Plata desde media 68: ${JA.desc(h0,1)}. Oro desde 80: ${JA.desc(h0,2)}.</p></div><p class="sub">Las demás se ganan entrenando, jugando o por talento natural. Para tu posición hay ${JA.paraMi(g).length}.</p>`)
    +card('Tu arma',az(p.armas.map((a,i)=>[a,i]),x=>x[0][0]).map(([a,i])=>opcion(F.arma===i,'farma',i,`${icono(['Tiro','Físico','Mente'][i],18)} ${a[0]}`,`<small>${JA.ATRN[a[1]]} y ${JA.ATRN[a[2]]} +8 · reto: ${a[3]}</small>`)).join(''))
    +card('Personalidad',az(Object.entries(JA.PERS),x=>x[1][0]).map(([c,x])=>opcion(F.pers===c,'fpers',c,x[0],`<small class="good">${x[1]}</small><small class="bad">${x[2]}</small>`)).join(''))
    +card('Dificultad',Object.entries(JA.DIF).map(([c,x])=>opcion(F.dif===c,'fdif',c,x[0],`<small>${x[1]}</small>`)).join(''));}
  if(k===4){const w=JA.POS[g.pos].armas[F.arma];
    h=carta(g)+card('Ficha de ingreso',radarSVG(JA.grupos(g))+[['País',F.pais],['Arma',w[0]],['Personalidad',JA.PERS[F.pers][0]],['Cuerpo',`${F.altura} cm · ${F.peso} kg · ${F.pie}`],['Secundaria',F.rol2?JA.ROLES[F.rol2].n:'Ninguna'],['Talentos naturales','3 ocultos']].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${esc(b)}</b></div>`).join(''));}
  return rotulo(`${k+1}/5`,PASOS[k])+(k===2&&F.legado?msg(`Herencia de ${F.mentor}: +${F.legado} puntos.`):'')+`<div class="steps">${PASOS.map((n,i)=>`<i class="${i<=k?'on':''}"></i>`).join('')}</div>`
    +(k>0&&k<4?`<div class="mini-pc ${rango(g)}"><b>${JA.media(g)}</b><span>${esc(F.nombre||'Tu jugador')}<small>${JA.rolCod(g)} · ${esc(F.pais)}</small></span></div>`:'')+h
    +`<div class="pie">${k===2?`<p class="restan" aria-live="polite">Te quedan <b>${restan()}</b> puntos</p>`:''}${btn(k?'Atrás':'Cancelar','atras')}${btn(k<4?'Siguiente':'Ir a las Pruebas',k<4?'sig':'crear','','pri')}</div>`;
}

/* ---------- hub ---------- */
function vCelda(){
  if(G.pro)return vClub();
  const o=JA.rivalDe(G),P=G.pro,a=JA.acad(G.acad),metas=JA.metasCerca(G).slice(0,2),an=JA.animo(G);
  return msg(V.msg)+heroe([a&&`academia-${a.slug}`,`fase-${G.fase}`].filter(Boolean),{cls:'bajo',escudo:P?escudo(P.club,62):a?acEsc(a.slug,62):'',dato:String(JA.media(G)),label:P?esc(P.club.nombre):a?a.nombre:'El Sótano',sub:a&&!P?esc(JA.sede(a.slug)):''})
    +card(P?'Siguiente partido':G.sotano?'El Sótano':`Fase ${G.fase} · ${JA.FASES[G.fase]}`,`<div class="cartel">${a&&!P?acEsc(G.acad,46):''}<i>VS</i>${o.vs?acEsc(o.vs,46):objeto('balon',46)}</div><p class="sit c2">${esc(o.titulo)}</p>`
      +(G.sotano?`<p class="s">${esc(G.club.nombre)}</p>`+JA.metas(G).map(m=>`<div class="obj ${m[2]?'si':''}"><span>${m[0]}</span><b>${m[1]}</b></div>`).join(''):'')
      +btn(G.bloques<JA.bloques(G)?`Planear semana (${JA.bloques(G)-G.bloques} libres)`:'Semana completa','tab','semana')+btn('Jugar partido','tab','partido','pri wide'))
    +card('Tu progreso',metas.map(meta).join('')+`<div class="kv"><span>Ánimo</span><b>${an} · ${animoTxt(an)}</b></div>`+btn('Ver todo mi progreso','verProg','','wide'))
    +(P?'':ticker(G.ticker))+tarjeta()+(P||G.sotano||!a?'':card('Tu academia',fichaAcademia(a))+perks());
}
function fichaAcademia(a){return `<div class="of">${acEsc(a.slug,64)}<div><b class="sincrest">${a.nombre}</b><small>${JA.CONT[a.cont]} · ${a.filo}</small></div></div><div class="obj si"><span>Bonus</span><b>${JA.bonusTxt(a)}</b></div><div class="obj no"><span>Precio</span><b>${JA.precioTxt(a)}</b></div><p class="s">${JA.sede(a.slug)} · Director: ${a.director}.</p>`;}
function vPrevia(){
  const o=JA.rivalDe(G),p=JA.POS[G.pos];
  return rotulo('VS','Previa')+heroe(['partido-noche'],{cls:'bajo',escudo:G.acad&&!G.pro?acEsc(G.acad,62):'',dato:String(JA.media(G)),label:'Tu media',sub:esc(o.titulo)})+card('',`<div class="kv"><span>Jugadas clave</span><b>${o.n||6}</b></div><div class="kv"><span>Nivel rival estimado</span><b>${Math.round((o.rival+(G.pro||o.tipo==='prueba'?0:JA.DURO+JA.AJUSTE[G.pos]+(G.dif==='historia'?-4:0)))/5)*5}</b></div><div class="kv"><span>Tu arma</span><b>${p.armas[G.arma][0]} N${G.nivel}</b></div>
  <p class="sub">Tu trance despierta cuando ${JA.PERS[G.pers][3]}, con ego ${G.pers==='explosivo'?60:50}+. Ahora: ${G.ego}.</p><div class="lbl">Habilidades que llevas</div>${insignias(G,44)}<div class="lbl">¿Cómo sales a jugar?</div>${JA.PLAN_PARTIDO.map(([k,t,d])=>`<button type="button" class="optc ${(V.plan||G.plan||'seguro')===k?'on':''}" data-a="plan_p" data-v="${k}"><b>${t}</b><small>${d}</small></button>`).join('')}${btn('Saltar a la cancha','jugar','','pri lg wide')}${G.pro?btn('<b>Simular</b><small>Entrena y juega solo, con tu plan</small>','simular','','wide'):''}`);
}
const ACCOBJ={fisico:'pesa',tecnica:'balon',arma:'llama',habilidad:'trofeo',video:'pizarra',conv:'comida',descanso:'hielo',extra:'cronometro'};
const ACC=[['fisico','Físico','+1 a +2 físico · fatiga +15'],['tecnica','Técnica','+1 a +2 técnica · fatiga +15'],['arma','Arma','+15 puntos de arma · fatiga +15'],['habilidad','Habilidad','+20% en la habilidad que elijas · fatiga +12'],['video','Video del rival','+1 de radar · fatiga +5'],['conv','Convivencia','química y eventos'],['descanso','Descanso','−15, o −25 si es el último bloque'],['extra','Entrenar extra','doble efecto · fatiga +35 · sin convivencia']];
function vSemana(){
  const max=JA.bloques(G),libres=max-G.bloques;
  return msg(V.msg)+card('Calendario',`<ol class="cal">${JA.calendario(G).map(d=>`<li class="${d.hecho?'ok':d.hoy?'hoy':d.nota?'nota':''}">${esc(d.t)}</li>`).join('')}</ol>`)
  +card(`Tu semana · ${libres} de ${max} bloques`,`<div class="blk">${Array.from({length:max},(_,i)=>`<i class="${i<G.bloques?'on':''}"></i>`).join('')}</div>`
    +(libres>0?ACC.filter(a=>!(a[0]==='conv'&&G.sinConv)).map(a=>{const f=a[0]==='habilidad'&&JA.hab(G.foco);return a[0]==='habilidad'&&!f?btn(`${objeto(ACCOBJ.habilidad,40)}<span><b>Habilidad</b><small>Elige cuál quieres entrenar</small></span>`,'vhab','','opt carta-sem'):btn(`${objeto(ACCOBJ[a[0]],40)}<span><b>${a[1]}${f?': '+f.n:''}</b><small>${f?Math.round(G.prog[f.id]||0)+'% · ':''}${a[2]}</small></span>`,'accion',a[0],'opt carta-sem');}).join(''):`<p class="s">Semana completa. A jugar.</p>${btn('Ir al partido','tab','partido','pri wide')}`));
}
/* colección de habilidades */
function vHabs(){
  const t=JA.tier(G),todas=JA.paraMi(G),cats=[...new Set(todas.map(h=>h.cat))].sort((a,b)=>a.localeCompare(b,'es')),cat=cats.includes(V.cat)?V.cat:'Mías';
  const lista=(cat==='Mías'?JA.activas(G):todas.filter(h=>h.cat===cat)).slice().sort((a,b)=>a.n.localeCompare(b.n,'es'));
  const det=JA.hab(V.sel)||lista[0];
  let h=rotulo(JA.activas(G).length+'/'+todas.length,'Habilidades')+`<p class="sub">Las habilidades suben la probabilidad de cada jugada (máximo +18% juntas). Tu nivel: <b class="gold">${JA.TIER[t]}</b> (media ${JA.media(G)})</p>`+`<div class="subnav">${['Mías',...cats].map(c=>`<button data-a="hcat" data-v="${c}" class="${c===cat?'on':''}">${c}</button>`).join('')}</div>`;
  if(det){const mia=JA.tiene(G,det.id),talento=(G.talentos||[]).includes(det.id),puede=JA.puede(G,det),pr=Math.round(G.prog[det.id]||0);
    h+=card('',`<div class="of">${insignia(det,mia?t:-1,72)}<div><b>${det.n}</b><small>${mia?JA.TIER[t]:'Sin aprender'} · ${det.cat}</small></div></div>${mia?`<p class="rad">${JA.impactoTxt(G,det)}</p>`:''}
      ${[0,1,2].map(i=>`<div class="kv ${mia&&i===t?'activo':''}"><span>${JA.TIER[i]}${i?` (media ${i===1?68:80}+)`:''}</span><b>${JA.desc(det,i)}</b></div>`).join('')}
      ${mia?'':`<div class="kv"><span>Requisito</span><b class="${puede?'good':'bad'}">${JA.ATRN[det.atr]} ${det.req} (tienes ${G.atr[det.atr]})${talento&&pr?' · talento natural':''}</b></div><div class="bar acc"><i style="width:${pr}%"></i></div><p class="sub">${pr}% aprendido. Avanza entrenándola o ganando jugadas de ${JA.ATRN[det.atr].toLowerCase()}.</p>
        ${puede?btn(G.foco===det.id?'Es tu entrenamiento actual':'Entrenar esta','foco',det.id,G.foco===det.id?'wide':'pri wide'):''}`}`);}
  h+=card('',lista.length?`<div class="hgrid">${lista.map(x=>{const mia=JA.tiene(G,x.id),pr=Math.round(G.prog[x.id]||0);return `<button type="button" class="hcell ${det&&x.id===det.id?'on':''} ${mia?'':'off'}" data-a="hsel" data-v="${x.id}">${insignia(x,mia?t:JA.puede(G,x)?0:-1,46)}<span>${x.n}</span>${mia?'':pr?`<em>${pr}%</em>`:''}</button>`;}).join('')}</div>`:'<p class="sub">Aún nada aquí.</p>');
  return h+btn('Volver','volverHab','','wide');
}
function ficha(){
  const w=JA.POS[G.pos].armas[G.arma];
  return card('Habilidades',insignias(G,48)+btn(`Ver las ${JA.paraMi(G).length} habilidades`,'vhab','','wide'))+card('Ficha',`<p class="s">${esc(G.apodo)} · #${G.num} · ${esc([G.ciudad,G.pais].filter(Boolean).join(', '))} · ${G.altura} cm · ${G.peso} kg · ${G.pie}</p>`
    +radarSVG(JA.grupos(G))+[...JA.ATR].filter(a=>G.pos==='POR'||a!=='porteria').sort((a,b)=>JA.ATRN[a].localeCompare(JA.ATRN[b],'es')).map(a=>barra(JA.ATRN[a],G.atr[a])).join('')
    +`<div class="obj"><span>Puntos de arma</span><b>${G.ap} · nivel ${G.nivel}</b></div>${G.arma2!==null?`<div class="obj"><span>Segunda arma</span><b>${JA.POS[G.pos].armas[G.arma2][0]}</b></div>`:''}<div class="obj"><span>Trance</span><b>ego ${G.ego}/${G.pers==='explosivo'?60:50}</b></div>${barra('Trance',Math.min(100,Math.round(G.ego/(G.pers==='explosivo'?60:50)*100)),'eg')}
    <div class="obj"><span>Fama</span><b>${G.fama}</b></div><div class="obj"><span>Técnico</span><b>${G.dt}</b></div><div class="obj"><span>Devorados</span><b>${esc(G.trazos.join(', '))||'nadie aún'}</b></div>${G.superviviente?'<div class="obj si"><span>Rasgo</span><b>Superviviente</b></div>':''}`);
}
const relaciones=()=>card('Relaciones',G.rivales.map(x=>`<div class="rel">${barra(`${esc(x.n)} «${esc(x.apodo)}»`,x.quim)}<small class="${JA.relacion(x)}">${JA.relacion(x)} · ${JA.POS[x.pos].n} · media ${x.media}. ${esc(x.frase)}</small></div>`).join(''));
function vHistorial(){
  const P=G.pro;
  return card('Trayectoria',P.hist.length?P.hist.slice().reverse().map(h=>`<div class="hi"><b>T${h.temp} · ${esc(h.club)}</b><small>${h.edad} años · ${h.pj} PJ · ${h.g} G · ${h.a} A · nota ${h.nota} · ${h.puesto}º · media ${h.media}</small>${h.titulos.length?`<small class="ok">${esc(h.titulos.join(', '))}</small>`:''}</div>`).join(''):'<p class="s">Tu primera temporada está en juego.</p>')
  +card('Palmarés',P.palmares.concat(P.premios).map(x=>`<div class="obj si"><span>${esc(x)}</span></div>`).join('')||'<p class="s">Vitrina vacía, por ahora.</p>');
}
function vCarrera(){
  const P=G.pro,sub=V.sub||'progreso';
  const nav=`<div class="subnav">${[['progreso','Progreso'],['jugador','Jugador'],...(G.pro?[['gen','Generación']]:[]),['historia','Historia']].map(([k,n])=>`<button type="button" data-a="sub" data-v="${k}" class="${sub===k?'on':''}">${n}</button>`).join('')}</div>`;
  if(sub==='progreso')return msg(V.msg)+nav+vProgreso();
  if(sub==='gen'&&G.pro)return nav+vGen();
  if(sub==='jugador')return nav+ficha()+(G.acad&&!P?relaciones():'');
  let h=msg(V.msg)+nav;
  if(!P)return h+card('Historia',G.hitos.slice().reverse().map(x=>`<p class="s">${esc(x)}</p>`).join(''))+btn('Ajustes y guardado','ajustes');
  h+=card('Club',`<div class="of">${escudo(P.club,64)}<div><b>${esc(P.club.nombre)}</b><small>$${num(P.sueldo)}/sem · contrato ${Math.max(0,P.contrato)} años</small></div></div>`
    +barra('Técnico',G.dt)+barra('Capitán',P.capitan)+barra('Moral',P.moral)+`<p class="s">Rival de puesto: ${esc(P.puesto.n)} (media ${P.puesto.media}). ${JA.titular(G)?'Hoy eres titular.':'Hoy entras de cambio.'}</p>`);
  const fl=JA.flujo(G);h+=card(`Vida fuera · $${num(P.dinero)}`,`<p class="s">Por partido: sueldo $${num(fl.bruto)} · agente −$${num(fl.agente)} · gastos −$${num(fl.gastos)} · patrocinio +$${num(fl.marca)}</p>`+Object.entries(JA.VIDA).map(([k,x])=>{const n=P.vida[k];return n<3?btn(`<b>${x[1][n]}</b><small>$${num(x[2][n])} · ${x[3]}</small>`,'comprar',k):`<div class="obj si"><span>${x[0]}</span><b>completo</b></div>`;}).join(''));
  return h+relaciones()+vHistorial()+(P.edad>=32?btn('Anunciar retiro','retirar'):'')+btn('Ajustes y guardado','ajustes');
}

/* ---------- partido ---------- */
function marcador(m){
  const [a,b]=JA.marcador(m),nota=Math.max(1,Math.min(10,m.nota)).toFixed(1);
  if(m.tipo==='prueba')return `<div class="bug"><div class="top"><span>Pruebas Globales · ${esc(m.titulo)}</span><span>${m.i}/${m.n}</span></div><div class="mid"><em>Ganadas</em><b>${m.hist.filter(x=>x.ok).length}</b><em>Ego ${G.ego}</em></div></div>`;
  return `<div class="bug"><div class="top"><span>${esc(m.titulo)}</span><span>${m.i?m.hist[m.i-1].min:0}'</span></div><div class="mid"><em>Tú</em><b>${a} – ${b}</b><em>Rival</em></div>
  <div class="bot"><span>Nota <b>${nota}</b></span><span>Ego <b>${G.ego}</b></span><span>Fatiga <b>${Math.round(G.fat)}</b></span></div></div>`
  +ticker([`${m.titulo}: ${a}-${b}`,...(G.pro?[`${G.pro.club.nombre} en juego`]:G.ticker.slice(0,3)),`Con ${m.comp} · enfrente ${m.enf}`,...(m.vs?[`Enfrente: ${JA.acad(m.vs).nombre}`]:[])])+(m.vs?`<div class="vs">${acEsc(G.acad,48)}<span>contra</span>${acEsc(m.vs,48)}</div>`:'');
}
const objetivos=m=>`<div class="objs">${m.objs.map(k=>`<div class="obj ${JA.OBJ[k][1](G,m)&&m.i?'si':''}"><span>${JA.OBJ[k][0]}</span></div>`).join('')}</div>`;
function vPartido(){
  const m=V.m;
  if(m.i>=m.n)return marcador(m)+card('Pitazo final',`<p>${esc(m.hist[m.n-1].txt)}</p>${btn(m.tipo==='prueba'?'Ver informe':'Ver resultado','final','','pri lg wide')}`);
  const s=JA.sit(G,m),r=JA.radar(G,m),h=m.huecos[m.i],ult=m.hist[m.i-1];
  const nombres={s:s[2],a:s[3],e:s[4]},rep=m.rep>=2?m.ult:'';
  const pista=r===0?'':r===1?`Radar: hay hueco para ${h[0]==='s'?'lo seguro':h[0]==='a'?'tu arma':'el ego'}… o eso parece.`:`Radar: hueco en «${nombres[h[0]]}», cerrado «${nombres[h[1]]}».`;
  const ops=['s','a','e'].map((k,i)=>{const especial=k==='e'&&G.ego>=60,bono=JA.bonoJugada(G,m,s,k),p=Math.round(JA.prob(G,m,k,r<2)/5)*5;
    return `<button type="button" class="jug op-${k} ${especial?'sp':''}" data-a="opcion" data-v="${k}"><i>${'ABC'[i]}</i><span><b>${esc(nombres[k])}</b><small>${especial?'Especial de ego':JA.OPC[k].n}${bono?` · <em>${JA.detalleHab(G,m,s,k).map(x=>x[0].n).join(' + ')} +${bono}%${bono>=18?' (tope)':''}</em>`:''}${rep===k?' · te están leyendo':''}</small><small class="premio">Sale: ${k==='s'&&s[5]==='gol'?'posible asistencia · ':k!=='s'&&s[5]==='gol'?'<em>GOL</em> · ':k!=='s'&&s[5]==='asistencia'?'<em>asistencia</em> · ':''}nota +${(JA.OPC[k].ok+(especial?.15:0)+(k!=='s'&&s[5]==='gol'?.6:k!=='s'&&s[5]==='asistencia'?.45:0)).toFixed(2)}${k==='e'?' · ego +8 · ranking +6':''} <br>Falla: nota −${Math.abs(JA.OPC[k].ko).toFixed(2)}${k==='e'?' · ego −5 · ranking −2':''}</small></span><u style="--p:${p}">${r===2?'':'≈'}${p}%</u></button>`;}).join('');
  return marcador(m)+(ult?`<p class="outcome ${ult.ok?'ok':'ko'}">${esc(ult.txt)}${m.tipo==='prueba'&&ult.p!=null?`<small class="porq">${ult.ok?'Salió':'No salió'}: tenías ${ult.p}% de que saliera (depende de tu ${JA.ATRN[ult.atr].toLowerCase()}).</small>`:''}</p>`:`<p class="outcome">${m.lesion?'Llegas tocado por la fatiga: juegas con molestias.':'Rueda el balón.'}</p>`)
  +`<section class="panel jugada ${m.trance>0?'trance':''}">${cancha(G,s,r===2?h:null)}${JA.caliente(m)?'<p class="caliente">Momento decisivo: lo que hagas pesa doble en la crónica</p>':''}${JA.racha(m)>=2?`<p class="enracha">En racha: +${Math.min(9,JA.racha(m)*3)}% en tus jugadas</p>`:''}<p class="sit">${esc(s[0])}</p><p class="sub">Jugada ${m.i+1} de ${m.n} · decide tu ${JA.ATRN[s[1]].toLowerCase()} (${G.atr[s[1]]})${m.trance>0?' · TRANCE':''}</p>${pista?`<p class="rad">${esc(pista)}</p>`:''}${ops}</section>`+(m.tipo==='prueba'?`<p class="sub c2">El % es la probabilidad de que salga. No es un reto de reflejos: eliges el riesgo.</p>`+btn('↺ Reiniciar visoría','reiniciaV','','reinicia'):objetivos(m));
}
function vResultado(){
  const r=V.r,d=r.antes-r.despues;
  return heroe(['partido-noche'],{cls:r.gana?'gana':'',dato:`${r.mio} – ${r.suyo}`,label:r.gana?'Victoria':r.empate?'Empate':'Derrota',sub:esc(r.titulo)})+card('Tu partido',`<div class="rnota"><div class="aro" style="--p:${r.nota*10}"><div><b>${r.nota}</b><small>nota</small></div></div><p class="cronica">${r.cronica?`«${esc(r.cronica)}»`:esc(r.titulo)}</p></div>
    <div class="rtres"><div><b>${r.goles}</b><small>${r.goles===1?'gol':'goles'}</small></div><div><b>${r.asis}</b><small>${r.asis===1?'asistencia':'asistencias'}</small></div><div><b>${r.exitos}</b><small>${r.exitos===1?'jugada ganada':'jugadas ganadas'}</small></div></div>
    ${r.partes?`<details class="plegable"><summary>Cómo sale tu ${r.nota}</summary><div class="desg">${r.partes.filter(x=>x[1]).map((x,i)=>`<div class="kv"><span>${x[0]}</span><b class="${x[1]<0?'bad':i?'good':''}">${i?(x[1]>0?'+':'−'):''}${Math.abs(x[1]).toFixed(1)}</b></div>`).join('')}</div></details>`:''}
    ${r.habs&&r.habs.length?`<details class="plegable"><summary>${r.habs.length} habilidad${r.habs.length>1?'es':''} en acción</summary>${r.habs.map(x=>`<div class="kv"><span>${JA.hab(x.id).n} · ${x.u} jugada${x.u>1?'s':''}</span><b class="good">+${Math.round(x.p/x.u*100)}%</b></div>`).join('')}</details>`:''}`
    +r.objs.map(o=>`<div class="obj ${o[1]?'si':'no'}"><span>${o[0]}</span><b>${o[1]?'cumplido':'fallado'}</b></div>`).join('')
    +(G.pro?'':`<p class="sit c2">Ranking ${d>0?'sube '+d:d<0?'baja '+-d:'sin cambio'}</p><div class="count" data-de="${r.antes}" data-a="${r.despues}">#${r.antes}</div>`)+(r.nuevas&&r.nuevas.length?`<div class="lbl">Habilidad nueva</div>${r.nuevas.map(id=>{const h=JA.hab(id);return `<div class="of nueva">${insignia(h,JA.tier(G),64)}<div><b>${h.n}</b><small>${JA.desc(h,JA.tier(G))}</small></div></div>`;}).join('')}`:'')+(r.cambios&&r.cambios.length?`<div class="lbl">Qué cambió</div><div class="chips">${r.cambios.map(([n,v])=>`<span class="chip ${v>0?'bien':'mal'}">${n} ${v>0?'+':'−'}${Math.abs(v)}</span>`).join('')}</div>`:'')+(r.mensajes?`<p class="msg">${r.mensajes>1?r.mensajes+' mensajes nuevos':'Un mensaje nuevo'} en Vida.</p>`:'')+btn('Seguir','seguirR','','pri wide'));
}

/* ---------- resto de pantallas ---------- */
function oferta(o,i,botones){return `<div class="ofc" style="--i:${i}"><div class="of">${escudo(o.c,52)}<div><b class="sincrest">${esc(o.c.nombre)}</b><small>${esc(o.c.pais)} · división ${o.c.division}</small><small>${o.anual?JA.dolar(o.anual)+' al año':'$'+num(o.sueldo)+'/sem'} · ${esc(o.min||'Fichaje')}${o.renovar?' · renovación':''}${o.motivo?' · '+esc(o.motivo):''}</small></div></div>${o.res?`<p class="s">${esc(o.res)}</p>`:''}${botones}</div>`;}
function vSubasta(){
  if(!G.puja)V.ofertas=JA.pujas(G,4,null);
  const C=JA.cotizados(G),R=JA.rend(G),p=R.partes,antes=V.ofertas.length;
  const fila=(o,i)=>{const d=o.antes?o.anual-o.antes:0;return `<div class="ofc" style="--i:${i}"><div class="of">${escudo(o.c,52)}<div><b class="sincrest">${esc(o.c.nombre)}</b><small>${esc(o.c.pais)} · división ${o.c.division}</small><small class="rolof">${o.min}</small></div></div>
    <div class="puja"><b>${JA.dolar(o.anual)}</b><small>al año${o.nuevo?' · <em class="good">entra a la puja</em>':d>0?` · <em class="good">▲ ${JA.dolar(d)}</em>`:d<0?` · <em class="bad">▼ ${JA.dolar(-d)}</em>`:''}</small></div>${btn(V.final?'Firmar':'Firmar ya','firmar',i)}</div>`;};
  return `<div class="bug"><div class="top"><span>${V.final?'Cierre de la subasta':'Prueba Final · partido '+V.jornada+' de 3'}</span><span>EN VIVO</span></div><div class="mid"><em>Tu puja</em><b>${JA.dolar(C.mio)}</b><em>#${C.pos} de La Jaula</em></div></div>`+msg(V.msg)
    +ticker(V.ofertas.map(o=>`${o.c.nombre} ofrece ${JA.dolar(o.anual)}`).concat((G.puja.salen||[]).map(n=>`${n} se retira`)))
    +card('Los más cotizados',`<ol class="cotiza">${C.top.map((x,i)=>`<li class="${x.yo?'yo':''}"><i>${i+1}</i><span>${esc(x.n)}<small>media ${x.media}</small></span><b>${JA.dolar(x.monto)}</b></li>`).join('')}${C.pos>8?`<li class="yo"><i>${C.pos}</i><span>${esc(G.nombre)}<small>media ${JA.media(G)}</small></span><b>${JA.dolar(C.mio)}</b></li>`:''}</ol>`)
    +card('Por qué pujan eso',[['Tu media',p.media],[`Tus notas (promedio ${R.prom.toFixed(1)})`,p.nota],[`Goles y asistencias (${R.gol.toFixed(1)} por partido)`,p.goles],['Fama',p.fama],['Ranking y títulos',p.extra]].map(([t,v],i)=>`<div class="kv"><span>${t}</span><b>${i&&v>=0?'+':''}${v}</b></div>`).join('')+`<div class="kv"><span><b>Valor</b></span><b>${R.total}</b></div>`)
    +card(V.final?`Elige tu club · ${V.ofertas.length} pujas`:`Pujas en vivo · ${V.ofertas.length}`,V.ofertas.map(fila).join('')+(V.final?'':btn('<b>Seguir jugando</b><small>Juega bien y suben; juega mal y se bajan</small>','esperar','','pri wide')));
}
function vLiga(){
  const P=G.pro,t=JA.tabla_(G),g=JA.pichichi(G);
  return rotulo(t.findIndex(x=>x.yo)+1+'º','Liga',`Jornada ${P.liga.jornada} de ${P.liga.total||P.liga.t.length-1}`)
    +card('Tabla',`<table class="tliga sincrest"><tr><th>#</th><th>Club</th><th>PJ</th><th>DG</th><th>Pts</th></tr>${t.map((x,i)=>`<tr class="${x.yo?'mia':''}"><td>${i+1}</td><td>${escudo({slug:x.slug,nombre:x.n},20)} <span>${esc(x.n)}</span></td><td>${x.j}</td><td>${x.gf-x.gc}</td><td><b>${x.pts}</b></td></tr>`).join('')}</table>`)
    +card('Goleadores',g.map((x,i)=>`<div class="kv ${x.yo?'activo':''}"><span>${i+1}. ${esc(x.n)}<small> · ${esc(x.club)}</small></span><b>${x.g}</b></div>`).join(''))
    +vHistorial();
}
function vClub(){
  const P=G.pro,o=JA.rivalDe(G),t=JA.tabla_(G),pos=t.findIndex(x=>x.yo)+1,m=P.metas,prom=P.st.pj?P.st.sum/P.st.pj:0,k=P.cal[P.i];
  const rivalC=P.liga.t.find(x=>x.n===k.liga);
  return msg(V.msg)+heroe(['partido-noche'],{cls:'bajo',escudo:escudo(P.club,70),dato:String(JA.media(G)),label:esc(P.club.nombre),sub:`Temporada ${P.temp} · ${JA.titular(G)?'Titular':'Suplente'}`})
    +card('Siguiente partido',`<div class="cartel">${escudo(P.club,46)}<i>VS</i>${rivalC?escudo({slug:rivalC.slug,nombre:rivalC.n},46):'<span class="es" style="--t:46px"><b>?</b></span>'}</div><p class="sit c2">${esc(o.titulo)}</p>`
      +btn(G.bloques<JA.bloques(G)?`Planear semana (${JA.bloques(G)-G.bloques} libres)`:'Semana completa','tab','semana')+btn('Jugar partido','tab','partido','pri wide')+btn('<b>Simular</b><small>Entrena y juega solo, con tu plan</small>','simular','','wide'))
    +card('Lo que pide la directiva',[[`${m.g} goles esta temporada`,`${P.st.g}/${m.g}`,P.st.g>=m.g],[`Nota media ${m.nota} o más`,prom?prom.toFixed(1):'—',prom>=m.nota],[`Liga: ${m.pos}º o mejor`,`${pos}º`,P.liga.jornada>0&&pos<=m.pos]].map(([a,b,ok])=>`<div class="obj ${ok?'si':''}"><span>${a}</span><b>${b}</b></div>`).join('')+btn('Ver la tabla','tab','ranking','wide'))
    +card('Tu temporada',`<div class="tiles"><div class="tile"><small>Partidos</small><b>${P.st.pj}</b></div><div class="tile"><small>Goles</small><b>${P.st.g}</b></div><div class="tile"><small>Asist.</small><b>${P.st.a}</b></div></div><div class="kv"><span>Entrenador</span><b>${esc(P.coach)}</b></div><div class="kv"><span>Sueldo</span><b>${JA.dolar(P.sueldo*52)} al año</b></div>`)
    +card('Hablar con el club',JA.puedeCharla(G)?JA.CHARLAS.map(([k,t,d])=>btn(`<b>${t}</b><small>${d}</small>`,'charla',k,'wide')).join(''):`<p class="s">${P.salida?'Pediste salir: el próximo mercado traerá más clubes. ':''}Podrás volver a hablar en unos partidos.</p>`)
    +tarjeta();
}
function vGen(){
  const l=JA.generacion(G).map(x=>({...x})).concat({n:G.nombre,ap:G.apodo,pos:G.pos,m:JA.media(G),club:G.pro.club.nombre,slug:G.pro.club.slug,tot:G.pro.total.g+G.pro.st.g,tit:G.pro.palmares.length,bo:G.pro.premios.filter(x=>x.startsWith('Balón de Oro')).length,yo:true}).sort((a,b)=>b.m-a.m);
  return card('Tu generación',`<p class="s">Los que salieron contigo de La Jaula. Si coinciden en tu liga, hay reencuentro.</p><ol class="cotiza">${l.map((x,i)=>`<li class="${x.yo?'yo':''}"><i>${i+1}</i>${escudo({slug:x.slug,nombre:x.club},28)}<span class="sincrest">${esc(x.n)}<small>«${esc(x.ap)}» · ${x.pos} · ${esc(x.club)}</small><small>${x.tot||0} goles · ${x.tit||0} título${x.tit===1?'':'s'}${x.bo?` · ${x.bo} Balón de Oro`:''}</small></span><b>${x.m}</b></li>`).join('')}</ol>`)+(G.pro.galas&&G.pro.galas.length?card('Balón de Oro',G.pro.galas.map(x=>`<div class="kv"><span>T${x.temp} · ${esc(x.n)}<small> · ${esc(x.club)}</small></span><b>tú, ${x.pos}º</b></div>`).join('')):'');
}
function vista(){
  if(V.t==='inicio')return `<section class="portada"><svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${cesped()}</svg><div class="kicker">Gaffer · Modo jugador</div><h1>La Jaula</h1><p>De juvenil libre a leyenda. Gánate una academia, escala tres rankings y firma con un club.</p>
      <div class="chips">${['15 posiciones',JA.HAB.length+' habilidades',JA.ACADEMIAS.length+' academias'].map(x=>`<span class="chip">${x}</span>`).join('')}</div></section>`
    +(G?rotulo('1','Tu carrera')+carta(G)+btn(`Continuar · ${G.pro?esc(G.pro.club.nombre):JA.FASES[G.fase]}`,'continuar','','pri lg wide'):'')+btn('Nuevo jugador','nuevo','',G?'wide':'pri lg wide')+btn('Reto del día','retoDia','','wide')+btn('Ajustes y guardado','ajustes','','wide ghost');
  switch(V.t){
  case 'fuera':return card('Se acabó',`<p class="sit">${esc(G.nombre)} «${esc(G.apodo)}» se queda fuera de La Jaula. ${G.partidos} partidos, ${G.goles} goles.</p>${btn('Nuevo jugador','nuevo','','pri wide')}`)+carta(G);
  case 'crear':return vCrear();
  case 'pruebas':{const i=G.pruebas.length,lista=JA.PRUEBAS,P=lista[i],ic=['Físico','Pase','Portería','Tiro'];
    const desc=[JA.MINI[0].d,JA.MINI[1].d,'Seis jugadas de tu posición: decide bien delante de las academias.',`Cinco intentos: ${JA.POS[G.pos].armas[G.arma][3].toLowerCase()}.`];
    const extra=G.pruebas.slice(4);
    return msg(V.msg)+rotulo('PG','Pruebas Globales')+`<div class="tests">${lista.map((x,k)=>`<div class="test ${k<i?'hecha':k===i?'now':''}">${icono(ic[k],28)}<b>${x.n}</b><span>${k<i?G.pruebas[k].score:k===i?'Ahora':'Bloqueada'}</span></div>`).join('')}${extra.map(p=>`<div class="test hecha">${icono('Portería',28)}<b>Segunda visoría</b><span>${p.score}</span></div>`).join('')}</div>`
      +(P?card(P.n,`<p>${desc[i]}</p>${i===2?btn('Empezar prueba','explica','','pri lg wide'):btn('Empezar prueba','mini',i,'pri lg wide')+btn('Resolver con mis atributos','auto',i,'wide ghost')}`)
         :heroe(['fase-0'],{dato:JA.puntaje(G),label:'Puntaje final de 100',sub:'Las visorías pesan doble'})+informeOjeador()+btn('Ver ofertas','ofertas','','pri lg wide'))+carta(G);}
  case 'explica':return rotulo('PG','Partido de visoría')+card('Cómo se juega',`<div class="teclas"><b class="verde">A</b><b class="oro">B</b><b class="rojo">C</b></div><ol class="pasos"><li>Son 6 jugadas. En cada una eliges una opción.</li><li><b>A</b> es la segura, <b>B</b> usa tu arma y <b>C</b> es de ego: la más arriesgada.</li><li>El % de cada opción es la probabilidad de que salga, según tu atributo.</li></ol><p class="obj1 c2">Puntúa cada jugada que sale. B vale más que A, y C más que B. Si falla, no suma.</p>${btn('Empezar','prueba',2,'pri lg wide')}${btn('Volver','verPruebas','','wide')}`);
  case 'mini':return rotulo('PG',JA.PRUEBAS[V.i].n)+card('','<div id="mj"></div>','mj');
  case 'habs':return vHabs();
  case 'informe':{const p=G.pruebas[V.i];return heroe(['fase-0'],{dato:p.score,label:p.n,sub:p.score>=70?'Las academias se levantan de la silla':p.score>=45?'Toman nota':'Se miran entre ellos'})
    +card('Lo que vieron',p.informe.map(x=>`<div class="atr ver"><span>${JA.ATRN[x.a]}${x.n?` <i class="muestra">${x.n} ${x.n>1?'retos':'reto'}</i>`:''}</span><div class="bar ${x.v>=.7?'':x.v<.35?'low':'mid'}"><i style="width:${Math.round(x.v*100)}%"></i></div><b class="${x.v>=.7?'good':x.v<.35?'bad':'warn'}">${x.v>=.7?'destacado':x.v<.35?'flojo':'correcto'}</b></div>`).join(''))
    +card('En la grada',reaccionan(p).map(([a,sube])=>`<div class="of dir">${acEsc(a.slug,42)}<div><b class="sincrest">${esc(a.nombre)}</b><small>${esc(a.director)} · ${esc(JA.sede(a.slug))}</small></div><em class="${sube?'good':'bad'}">${sube?'▲ sube su interés':'▼ se enfría'}</em></div>`).join('')+`<p class="provoca">«${esc(provoca(p))}»<small>— ${esc(G.rivales[V.i%6].n)} «${esc(G.rivales[V.i%6].apodo)}», que va #${Math.max(1,G.rank-7-V.i*3)}. Tú, #${G.rank}.</small></p>`+btn('Seguir','verPruebas','','pri lg wide')+(G.ofertas?'':btn('↺ Repetir esta prueba','repetir',V.i,'wide')));}
  case 'ofertas':return msg(V.msg)+heroe(['fase-0'],{dato:V.ofertas.length,label:'academias te quieren',sub:`Puntaje ${JA.puntaje(G)}/100 · cada una tiene un bonus y un precio`})
      +V.ofertas.map((o,i)=>{const a=JA.acad(o.slug);return `<section class="panel ofa" style="border-top-color:${a.color}">${fichaAcademia(a)}<p class="razon">${esc(o.razon)}</p><div class="obj"><span>Ranking inicial ofrecido</span><b>#${o.rank}</b></div><div class="obj"><span>Rol prometido</span><b>${o.rol}</b></div>${o.lejos?'<div class="obj"><span>Otro continente</span><b>fama +8 · química −8</b></div>':''}${btn(`Firmar con ${a.nombre}`,'fichaAc',i,'pri wide')}</section>`;}).join('')
      +(V.repechaje?'':(G.segunda?'':btn('<b>Esperar la segunda ronda</b><small>Otra visoría: puede mejorar tus ofertas, con riesgo de lesión o bajón</small>','segunda'))+btn('<b>Rechazar todo</b><small>Al Sótano: un club real pequeño y un repechaje</small>','rechazar'));
  case 'firma':{const a=JA.acad(V.slug);return heroe([`academia-${a.slug}`],{cls:'firma',escudo:acEsc(a.slug,170,'grande'),dato:G.num,label:`<span class="sincrest">${a.nombre}</span>`,sub:`Contrato firmado · ${esc(JA.sede(a.slug))}`})+`<div class="centro"><p class="sit c2">${esc(G.nombre)} «${esc(G.apodo)}» · #${G.num}</p></div>`+ticker(G.ticker)+card('',`<p class="s">${V.lejos?'Lejos de casa: más fama, y tendrás que adaptarte al grupo.':'Juegas en tu continente.'}</p>${btn('Entrar a la academia','entrar','','pri wide')}`);}
  case 'sello':return heroe([`fase-${V.fase}`],{cls:'firma',escudo:G.acad?acEsc(G.acad,96,'grande'):'',dato:V.fase,pre:'Fase ',label:JA.FASES[V.fase],sub:`Ranking #${G.rank} · media ${JA.media(G)}`})+msg(V.msg)+card('',`<p>${esc(V.texto)}</p>${btn('Entrar','seguirSello','','pri wide')}`)+ticker(G.ticker);
  case 'aviso':return card(V.titulo,`<p class="sit">${esc(V.texto)}</p>${btn('Seguir','seguirAviso','','pri wide')}`,V.sotano?'sotano':'');
  case 'puerta':{const q=V.q;return card('La Puerta',`<div class="clock ${q.mio?'al':''}">${9-q.turno}<small>turnos</small></div><p class="sit">${q.mio?'El balón es tuyo. Estás marcado.':'El balón persigue a '+esc(q.a)+'.'}</p><p class="s">${esc(q.msg)}</p>`
      +(q.mio?btn('<b>Pegarle al más cercano</b><small>control</small>','puerta','pega')+btn('<b>Cañonazo al favorito</b><small>tiro · arriesgado, sube ego y ranking</small>','puerta','mejor')
        :btn('<b>Alejarte</b><small>velocidad</small>','puerta','lejos')+btn('<b>Quedarte quieto</b><small>temple</small>','puerta','quieto')+btn('<b>Pedir el balón</b><small>ego puro</small>','puerta','pedir')),q.mio?'sotano':'');}
  case 'arma2':return card('Segunda arma',`<p>Para sobrevivir a los duelos necesitas algo más.</p>${JA.POS[G.pos].armas.map((a,i)=>i===G.arma?'':btn(`<b>${a[0]}</b><small>${JA.ATRN[a[1]]} y ${JA.ATRN[a[2]]} +4 · tus jugadas de arma +2%</small>`,'arma2',i)).join('')}`);
  case 'reto':{const x=V.x;return card(`Reto · ${JA.POS[G.pos].armas[G.arma][3]}`,`<p class="sit">Intento ${x.i+1} de 5 · aciertos ${x.ok} (necesitas 2)</p><p class="s">${x.msg||''}</p>${btn('<b>Con calma</b><small>más fácil</small>','reto','')}${btn('<b>A tope</b><small>difícil; vale ranking y ego</small>','reto','1')}`);}
  case 'evento':{const e=JA.EVENTOS[V.cat][V.i];return card({conv:'Convivencia',rival:'Rivalidad',presion:'Presión',prensa:'Prensa y redes',vida:'Cuerpo y familia',pro:'Vestidor'}[V.cat],`<p class="sit">${esc(JA.textoEv(V,e.t))}</p>${e.o.map((o,i)=>btn(esc(JA.textoEv(V,o[0])),'evento',i)).join('')}`);}
  case 'prensa':{const [q,...o]=JA.PRENSA[V.i].split('|');return card('Rueda de prensa',`<p class="sit">${q}</p>${o.map((x,i)=>btn(x.split('>')[0],'prensa',i)).join('')}`);}
  case 'partido':return vPartido();
  case 'resultado':return vResultado();
  case 'robo':return card('Duelo ganado',`<p class="sit">Elige a quién te llevas.</p>${V.op.map(n=>{const x=JA.rival(G,n);return btn(`<b>${esc(n)} «${esc(x.apodo)}»</b><small>${JA.POS[x.pos].n} · química ${x.quim} · ${JA.relacion(x)}</small>`,'robar',n);}).join('')}`);
  case 'subasta':return vSubasta();
  case 'debut':return `<div class="sello firma"><small>Firma oficial</small>${escudo(G.pro.club,190,'grande')}<h1 class="sincrest">${esc(G.pro.club.nombre)}</h1></div>`+ticker([`${G.nombre} firma con ${G.pro.club.nombre}`,`Sueldo $${num(G.pro.sueldo)}/sem`,`Dorsal ${G.num}`])+card('',`<p class="sit c2">${esc(G.nombre)} «${esc(G.apodo)}», #${G.num}</p><p class="s c2">El salto cuesta: −2 en cada atributo. Media de entrada ${JA.media(G)}.</p>${btn('Empezar carrera','carrera','','pri wide')}`);
  case 'balance':{const r=V.resumen;return msg(r.msg)+card('Fin de temporada',`<div class="obj"><span>Partidos</span><b>${r.st.pj}</b></div><div class="obj"><span>Goles · asistencias</span><b>${r.st.g} · ${r.st.a}</b></div><div class="obj"><span>Nota media</span><b>${r.st.nota}</b></div><div class="obj"><span>Liga</span><b>${r.puesto}º</b></div><div class="obj ${r.sube>=0?'si':'no'}"><span>Media</span><b>${r.sube>=0?'+':''}${r.sube}</b></div>${r.titulos.map(t=>`<div class="obj si"><span>${esc(t)}</span></div>`).join('')}${r.gala?'':btn('Seguir','seguirB','','pri wide')}`)+(r.gala?card(`Balón de Oro · quedaste ${r.gala.pos}º`,`<ol class="cotiza">${r.gala.top.concat(r.gala.pos>10?[r.gala.yo]:[]).map((x,i)=>`<li class="${x.yo?'yo':''}"><i>${x.yo?r.gala.pos:i+1}</i>${escudo({slug:x.slug,nombre:x.club},26)}<span class="sincrest">${esc(x.n)}<small>${x.ap&&!x.yo?`«${esc(x.ap)}», de tu generación · `:''}${esc(x.club)} · media ${x.m} · nota ${x.nota}</small></span><b>${x.g} G</b></li>`).join('')}</ol>${btn('Seguir','seguirB','','pri wide')}`):'');}
  case 'invierno':return rotulo('EN','Mercado de invierno')+card('Te quieren ya',`<p class="s">Si firmas, te vas hoy: terminas el curso allá. Tus goles cuentan; la tabla es la de tu nuevo club.</p>`+V.ofertas.map((o,i)=>oferta(o,i,btn('Fichar ahora','ficharInv',i))).join('')+btn(`Seguir en ${esc(G.pro.club.nombre)}`,'quedarse','','pri wide'));
  case 'mercado':return card('Mercado',`<p class="s">Tu agente puede pedir una mejora por oferta. Pedir de más puede costarla.</p>`+V.ofertas.map((o,i)=>o.caida?oferta(o,i,''):oferta(o,i,(o.pedido?'':`<div class="g3">${btn('+ sueldo','neg',i+':sueldo','mini')}${btn('+ minutos','neg',i+':minutos','mini')}${btn('Cláusula','neg',i+':clausula','mini')}</div>`)+btn(o.renovar?'Renovar':'Fichar','fichar',i))).join('')+(V.puedeRetirar?btn('Retirarme','retirar'):''));
  case 'retiro':{const P=G.pro;return `<div class="sello"><small>${P.edad} años</small><h1>Retiro</h1></div>`+card('',`<p class="sit">${esc(G.nombre)} «${esc(G.apodo)}» cuelga los botines: ${P.total.pj} partidos, ${P.total.g} goles, ${P.total.a} asistencias, ${P.palmares.length} título${P.palmares.length===1?"":"s"} y ${P.premios.length} premio${P.premios.length===1?"":"s"}.</p>${btn('Ser entrenador','dt','','pri wide')}${btn('Nuevo jugador','nuevo')}`)+vHistorial();}
  case 'retofin':return card('Reto del día',`<div class="nota">${V.nota}</div><p class="sit c2">${V.marcador} · ${V.goles} goles · ${V.asis} asistencias</p><p class="sub c2">Tu mejor nota de hoy: ${V.mejor}. El mismo jugador y el mismo partido para todos; cambia mañana.</p>${btn('Repetir','retoDia','','pri wide')}${btn('Volver','salirReto','','wide')}`);
  case 'ajustes':return card('Tu partida',G?`<div class="kv"><span>Jugador</span><b>${esc(G.nombre)}</b></div><div class="kv"><span>Ciudad</span><b>${esc([G.ciudad,G.pais].filter(Boolean).join(', '))}</b></div><div class="kv"><span>Avance</span><b>${G.pro?`Temporada ${G.pro.temp}`:JA.FASES[G.fase]} · ${G.partidos} partidos</b></div><p class="sub">Ranura ${RANURA} de 2. Se guarda solo en este teléfono después de cada acción: jugador, ranking, relaciones, decisiones y carrera. Exporta para tener copia.</p>`:`<p class="sub">Ranura ${RANURA} vacía.</p>`)
    +card('Ajustes',btn(`Cambiar a la ranura ${RANURA==='1'?2:1}`,'ranura')+btn(`Sonido: ${SND.on?'activado':'apagado'}`,'sonido')+btn('Cambiar tema claro / oscuro','tema')+btn('Exportar partida','exportar')+`<label class="btn wide">Importar partida<input type="file" id="imp" accept=".json,application/json"></label>`+(G?btn('Borrar mi jugador','borrar'):'')+btn('Volver','volver','','pri wide'));
  }
  return '';
}
function pintar(){try{dibujar();}catch(e){rescate(e);}}
function dibujar(){
  if(V.t==='inicio'&&REAL){[G,PREV]=REAL;REAL=null;}
  const hub=V.t==='semana';
  document.body.dataset.fase=G?(G.pro?'pro':G.sotano?'s':0):0;
  const dec=hub&&JA.pendiente(G);
  let h=dec?vDecision():hub?{celda:vCelda,partido:vPrevia,ranking:vRanking,semana:vSemana,carrera:vCarrera,vida:vVida}[TAB]():vista();
  document.body.dataset.v=V.t;
  const fx=document.activeElement,foco=fx&&fx.dataset&&fx.dataset.a?`[data-a="${fx.dataset.a}"][data-v="${CSS.escape(fx.dataset.v||'')}"]`:'';
  $('app').innerHTML=(hub&&!dec?rail():'')+`<div class="col ${FX}">${dec||TAB!=='semana'&&hub?'':hud()}${h}</div>`+(V.gol?`<div class="goal" aria-live="polite"><b>GOL</b><h2>${esc(G.nombre)} · #${G.num}</h2><span>${esc(G.cel)}</span></div>`:'');
  tinte();sellar();animarDatos();
  if(foco){const f=document.querySelector(foco);if(f)f.focus({preventScroll:true});}
  const clave=V.t+(V.t==='resultado'?V.r.titulo+G.partidos:'');if(clave!==ULTIMA){ULTIMA=clave;if(V.t==='firma'){sonar('sello');confeti();}if(V.t==='resultado'&&V.r.gana){sonar('gol');confeti();}if(V.t==='sello'||V.t==='partido')sonar('silbato');}
  if(V.t==='mini')minijuego(G,V.i,res=>{ir(repuesta(G,V.rep0,JA.finMini(G,V.i,res)));FX='in';pintar();scrollTo(0,0);});
  document.body.classList.toggle('rl',hub);
  if(V.gol){delete V.gol;sonar('gol');confeti();setTimeout(()=>{const e=document.querySelector('.goal');if(e)e.remove();},1700);}
  const c=document.querySelector('.count');
  if(c){const a=+c.dataset.de,b=+c.dataset.a,quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;let t0;const f=t=>{t0=t0||t;const k=quieto?1:Math.min(1,(t-t0)/900);c.textContent='#'+Math.round(a+(b-a)*k);if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);}
  if(V.t==='retiro')try{const P=G.pro;localStorage.setItem('gaffer.jaula.legado',JSON.stringify({nombre:G.nombre,logros:P.palmares.length+P.premios.length}));}catch(e){}
  guardar();
}
function ir(v){V=v;if(v.t==='semana')TAB=v.msg?'semana':'celda';}
/* lo que pasa en la grada tras cada prueba */
function repuesta(g,k,vista){
  if(k==null)return vista;const n=g.pruebas.pop();n.i=g.pruebas[k].i;g.pruebas[k]=n;g.fat=Math.max(0,g.fat-6);return {t:'informe',i:k};
}
function reaccionan(p){
  const nota={};p.informe.forEach(x=>nota[x.a]=x.v);
  const l=JA.ACADEMIAS.map(a=>[a,a.bonus.reduce((s,b)=>s+(nota[b]!==undefined?nota[b]-.5:0),0)+(a.cont===(JA.PAIS_CONT[G.pais]||'AM')?.05:0)+(JA.hash(G.seed+p.i,a.slug.length*31+a.slug.charCodeAt(0))%100)/1000]).sort((x,y)=>y[1]-x[1]);
  return p.score>=45?[[l[0][0],true],[l[1][0],true],[l[2][0],p.score>=70]]:[[l[0][0],true],[l[l.length-1][0],false]];
}
const provoca=p=>p.score>=70?'Bonito. Hazlo otra vez cuando yo esté enfrente.':p.score>=45?'No está mal. Para ser tú.':'¿Eso era todo? Me guardas sitio en la grada.';
function informeOjeador(){
  const v=JA.visto(G);if(!v.length)return '';
  const virt=v.slice(0,3),def=v[v.length-1],nota={};v.forEach(x=>nota[x.a]=x.v);const w=JA.POS[G.pos].armas[G.arma];
  const enc=JA.ACADEMIAS.map(a=>{const b=a.bonus.filter(x=>nota[x]!==undefined).sort((x,y)=>nota[y]-nota[x])[0];return [a,a.bonus.reduce((s,x)=>s+(nota[x]||0)+(w[1]===x||w[2]===x?.6:0),0)+(a.cont===(JA.PAIS_CONT[G.pais]||'AM')?.25:0),b];}).sort((x,y)=>y[1]-x[1]).slice(0,3);
  return card('Informe del ojeador',`<div class="lbl">Virtudes</div>${virt.map(x=>`<div class="obj si"><span>${JA.ATRN[x.a]} · ${G.atr[x.a]}</span><b>${Math.round(x.v*100)}/100</b></div>`).join('')}<div class="lbl">A trabajar</div><div class="obj no"><span>${JA.ATRN[def.a]} · ${G.atr[def.a]}</span><b>${Math.round(def.v*100)}/100</b></div><div class="lbl">Donde mejor encajas</div>${enc.map(([a,,b])=>`<div class="of dir">${acEsc(a.slug,42)}<div><b class="sincrest">${esc(a.nombre)}</b><small>${b?`Buscan ${JA.ATRN[b].toLowerCase()}: la tuya salió ${Math.round(nota[b]*100)}`:esc(a.filo)}</small></div></div>`).join('')}`);
}
const A={
  nuevo(){if(!G)return formNuevo();preguntar('Nuevo jugador','Se reemplaza tu jugador actual de La Jaula.','Empezar de cero',formNuevo);},
  continuar(){ir(PREV||{t:'semana'});},
  azarNombre(){F.nombre=JA.nombreAzar(F.pais);},azarApodo(){F.apodo=JA.pick(JA.APODOS.filter(x=>x!==F.apodo));},
  frol(v){if(F.rol!==v){if(v==='POR'&&+F.num===9)F.num=1;else if(F.rol==='POR'&&+F.num===1)F.num=9;if(JA.ROLES[v].f!==F.pos){F.arma=0;F.hab='';F.extra={};}F.rol=v;F.pos=JA.ROLES[v].f;if(F.rol2===v||v==='POR')F.rol2='';}},
  ver(v){F.ver=F.ver===v?'':v;},fhab(v){F.hab=v;},
  mini(v){V={t:'mini',i:+v};},auto(v){ir(JA.autoMini(G,+v));},
  vhab(){V={t:'habs',de:V,tab:TAB};},hab(v){if(!G||V.t==='crear'||V.t==='inicio')return;V={t:'habs',de:V.t==='habs'?V.de:V,tab:TAB,sel:v};},
  hcat(v){V.cat=v;delete V.sel;},hsel(v){V.sel=v;},foco(v){G.foco=v;},
  volverHab(){TAB=V.tab||'carrera';V=V.de||{t:'semana'};},
  sig(){if(F.paso===0&&!F.nombre.trim())F.nombre=JA.nombreAzar(F.pais);
    if(F.paso===2&&restan()>0){const n=restan();return modal('Te sobran puntos',`<p class="sit">Quedan ${n} sin repartir. Después no se recuperan.</p>`,[{t:'Seguir repartiendo',cls:'pri'},{t:'Avanzar de todos modos',fn:()=>{F.paso++;}}]);}
    F.paso++;},atras(){if(F.paso)F.paso--;else V={t:'inicio'};},
  farma(v){F.arma=+v;},fpers(v){F.pers=v;},fdif(v){F.dif=v;},
  mas(v){const n=Math.min(2,restan());if(n>0&&previo().atr[v]<72)F.extra[v]=(F.extra[v]||0)+n;},menos(v){F.extra[v]=Math.max(0,(F.extra[v]||0)-2);},
  crear(){F.pos2=F.rol2?JA.ROLES[F.rol2].f:'';G=JA.nuevo(F);ir(JA.empezar(G));JA.foto(G,'Llegada');},
  prueba(v){const i=+v;V={t:'partido',m:JA.partidoPrueba(G,i)};},
  verPruebas(){V={t:'pruebas'};},explica(){V={t:'explica'};},
  reiniciaV(){const rep=V.m.rep0;V={t:'partido',m:JA.partidoPrueba(G,2)};V.m.rep0=rep;},
  repetir(v){const k=+v,p=G.pruebas[k];if(!p||G.ofertas)return;const i=p.i>=4?2:p.i;if(i===2){V={t:'partido',m:JA.partidoPrueba(G,2)};V.m.rep0=k;}else V={t:'mini',i,rep0:k};},
  ofertas(){if(!G.ofertas)G.ofertas=JA.ofertasAcademia(G);V={t:'ofertas',ofertas:G.ofertas};},
  segunda(){G.segunda=true;G.ofertas=null;
    if(JA.r()<.15){const k=JA.ATR[JA.int(0,4)];G.atr[k]=Math.max(30,G.atr[k]-3);G.fat=Math.min(100,G.fat+25);avisar('Molestia en la espera',`Te resentiste: ${JA.ATRN[k]} −3 y más fatiga.`);}
    V={t:'explica'};},
  fichaAc(v){const o=V.ofertas[+v],a=JA.acad(o.slug);modal('Contrato',`<div class="contrato">${acEsc(a.slug,96,'grande')}<b class="sincrest">${esc(a.nombre)}</b><small>${esc(JA.sede(a.slug))}</small><div class="kv"><span>Rol</span><b>${o.rol}</b></div><div class="kv"><span>Ranking de entrada</span><b>#${o.rank}</b></div><div class="kv"><span>Bonus</span><b>${JA.bonusTxt(a)}</b></div><div class="kv"><span>Precio</span><b>${JA.precioTxt(a)}</b></div><p class="rubrica">${esc(G.nombre)}</p></div>`,[{t:'Firmar',cls:'pri lg',fn:()=>{V=JA.firmarAcademia(G,o);JA.foto(G,'Firma');}},{t:'Todavía no'}]);},
  entrar(){ir(JA.fase(G,G.faseCaida||1));},
  rechazar(){preguntar('Rechazar todo','Te vas al Sótano con un club pequeño y un solo repechaje.','Rechazar las academias',()=>ir(JA.eliminar(G,'Rechazaste todas las ofertas.')));},
  verRk(v){RK=v;TAB='ranking';V={t:'semana'};},
  seguirSello(){ir(JA.seguirSello(G));},
  seguirAviso(){const s=V.sig;if(s.t==='bajo')ir(JA.desdeAbajo(G,s.club));else ir(s);},
  puerta(v){ir(JA.puerta(G,V.q,v));},
  arma2(v){ir(JA.arma2(G,+v));},
  reto(v){ir(JA.reto(G,V.x,!!v));},
  tab(v){TAB=v;delete V.msg;delete V.sub;delete V.rk;},rk(v){RK=v;delete V.rk;},rkpos(v){RKP=v;},fila(v){V.rk=V.rk===+v?0:+v;},sub(v){V.sub=v;},
  verProg(){TAB='carrera';V={t:'semana'};},
  plan(v){const t=JA.plan(G,v);V={t:'semana',msg:t};TAB='vida';},
  plan_p(v){G.plan=v;},
  decidir(v){const t=JA.decidir(G,+v);if(t)V.msg=t;},
  chat(v){V.chat=V.chat===v?'':v;delete V.msg;},
  responder(v){const [i,o]=v.split(':');V.msg=JA.responder(G,+i,+o);},
  renombrar(v){const e=$('nom_'+v);if(e){JA.renombrar(G,v,e.value);V.msg='Nombre guardado.';}},
  sonido(){SND.on=!SND.on;try{localStorage.setItem('gaffer.jaula.snd',SND.on?'1':'0');}catch(e){}if(SND.on)sonar('bien');},
  accion(v){const s=JA.semana(G,v);if(s.t==='semana'){V=s;TAB='semana';}else V=s;},
  evento(v){ir(JA.elegirEv(G,V,+v));},prensa(v){ir(JA.prensa(G,V,+v));},
  jugar(){const m=JA.partido(G,JA.rivalDe(G));m.plan=G.plan||'seguro';if(m.plan==='equipo')JA.aplicar(G,{quim:3});V={t:'partido',m};},
  opcion(v){if(V.m.i<V.m.n){const r=JA.jugar(G,V.m,v);if(r.gol)V.gol=true;if(navigator.vibrate)navigator.vibrate(r.gol?[60,40,120]:20);}},
  salirReto(){V={t:'inicio'};},
  retoDia(){const d=new Date(),dia=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;if(!REAL)REAL=[G,PREV];G=retoDelDia(dia);
    V={t:'partido',m:JA.partido(G,{titulo:'Reto del día',rival:55,n:6,tipo:'reto'})};},
  final(){if(G.reto){const m=V.m,[a,b]=JA.marcador(m),nota=+Math.max(1,Math.min(10,m.nota)).toFixed(1);let mejor=nota;
      try{const x=JSON.parse(localStorage.getItem('gaffer.jaula.reto'));if(x&&x.dia===G.reto)mejor=Math.max(x.nota,nota);localStorage.setItem('gaffer.jaula.reto',JSON.stringify({dia:G.reto,nota:mejor}));}catch(e){}
      V={t:'retofin',nota,mejor,marcador:`${a} – ${b}`,goles:m.goles,asis:m.asis};return;}V=V.m.tipo==='prueba'?repuesta(G,V.m.rep0,JA.finPrueba(G,V.m)):{t:'resultado',r:JA.fin(G,V.m)};},
  seguirR(){const r=V.r;JA.nuevaSemana(G);ir(JA.tras(G,r));},
  robar(v){ir(JA.robar(G,v,V.ultimo));},
  firmar(v){const o=V.ofertas[+v];preguntar('Contrato profesional',`Firmas con ${esc(o.c.nombre)} y sales de La Jaula.`,'Firmar',()=>{ir(JA.debutar(G,o));sonar('sello');confeti();});},
  esperar(){ir(V.sig);},
  carrera(){V={t:'semana'};TAB='celda';},
  seguirB(){const s=V.sig;if(s.t==='nueva'){JA.temporada(G);ir({t:'semana',msg:'Nueva temporada a préstamo.'});}else ir(s);},
  neg(v){const [i,k]=v.split(':');JA.negociar(G,V,+i,k);},
  fichar(v){ir(JA.fichar(G,V.ofertas[+v]));},
  ficharInv(v){const o=V.ofertas[+v];preguntar('Fichaje de invierno',`Dejas ${esc(G.pro.club.nombre)} y firmas con ${esc(o.c.nombre)} hoy mismo.`,'Firmar',()=>{TAB='celda';ir(JA.ficharInvierno(G,o));sonar('sello');confeti();});},
  quedarse(){TAB='celda';ir({t:'semana',msg:'Te quedas. La grada lo agradece.'});},
  charla(v){V.msg=JA.charla(G,v);},
  simular(){if(!G.pro||JA.pendiente(G))return;V={t:'resultado',r:JA.simular(G)};},
  comprar(v){V.msg=JA.comprar(G,v);},
  retirar(){preguntar('Retiro','No hay vuelta atrás.','Colgar los botines',()=>{V={t:'retiro'};});},
  dt(){const P=G.pro,c=P.hist.length?JA.CLUBS.find(x=>x.nombre===P.hist[0].club):P.club;try{localStorage.setItem('gaffer.jaula.dt',JSON.stringify({nombre:G.nombre,slug:(c||P.club).slug,club:(c||P.club).nombre,fama:G.fama,titulos:P.palmares.length,premios:P.premios.length}));}catch(e){}location.href='index.html';},
  ajustes(){if(V.t!=='ajustes')V={t:'ajustes',de:V,tab:TAB};},
  volver(){TAB=V.tab||'celda';V=V.de||{t:'inicio'};},
  tema(){const d=document.documentElement;d.dataset.theme=d.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('gaffer.theme',d.dataset.theme);}catch(e){}},
  ranura(){try{localStorage.setItem('gaffer.jaula.ranura',RANURA==='1'?'2':'1');location.reload();}catch(e){avisar('No se pudo cambiar','El navegador no deja guardar.');}},
  exportar(){const blob=new Blob([localStorage.getItem(KEY)||'{}'],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='la-jaula.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);},
  borrar(){preguntar('Borrar jugador','Se pierde todo su avance.','Borrar',()=>{G=null;PREV=null;V={t:'inicio'};try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'.bak');}catch(e){}});}
};
function leerForm(){
  if(!F||V.t!=='crear')return;
  for(const k of ['nombre','apodo','pais','ciudad','num','pie','cel','altura','peso','rol2']){const e=$('f_'+k);if(e)F[k]=['num','altura','peso'].includes(k)?+e.value:e.value;}
  F.altura=Math.max(160,Math.min(200,F.altura||178));F.peso=Math.max(55,Math.min(100,F.peso||72));F.num=Math.max(1,Math.min(99,F.num||9));
}
document.addEventListener('pointerdown',()=>{const g=document.querySelector('.goal');if(g)g.remove();},true);
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]');if(!b)return;leerForm();
  const a=b.dataset.a,antes=V.t,paso=F&&F.paso,tab=TAB;mjParar();
  if(a==='opcion'&&V.t==='partido'&&!V.vuelo){const v=V;V.vuelo=true;lanzar(b.dataset.v,()=>{delete v.vuelo;if(V!==v)return;A.opcion(b.dataset.v);FX='';pintar();});return;}if(V.vuelo)return;
  if(!A[a]){avisar('Botón sin función',`Avisa de este error: ${esc(a)}.`);return;}
  if(V.t==='inicio'&&a==='ajustes'){V={t:'ajustes',de:{t:'inicio'}};}else A[a](b.dataset.v);
  FX=antes!==V.t||tab!==TAB?'in':'';pintar();
  if(antes!==V.t||tab!==TAB||(F&&paso!==F.paso)||a==='opcion')scrollTo(0,0);
});
document.addEventListener('change',e=>{
  if(e.target.id==='imp'){const f=e.target.files[0];if(!f)return;f.text().then(t=>{let j;try{j=JSON.parse(t);}catch(x){}
    if(!j||!j.G||j.G.v!==3){avisar('No se pudo importar','Ese archivo no es una partida de La Jaula.');return;}const antes=[G,PREV,V];G=j.G;PREV=j.V;V={t:'inicio'};try{dibujar();}catch(x){[G,PREV,V]=antes;pintar();avisar('No se pudo importar','Ese archivo está dañado.');}});return;}
  if(V.t!=='crear'||!e.target.id.startsWith('f_'))return;const k=e.target.id.slice(2);leerForm();
  if(k==='pais'){F.nombre=JA.nombreAzar(F.pais);F.ciudad=JA.pick(JA.CIUDADES[F.pais]||['']);}if(['pais','altura','peso','rol2'].includes(k))pintar();
});
async function arrancar(){try{await iniciar();}catch(e){rescate(e);}}
async function iniciar(){
  try{document.documentElement.dataset.theme=localStorage.getItem('gaffer.theme')||'dark';}catch(e){}
  try{JA.CLUBS=(await (await fetch('clubes-gaffer.json')).json()).clubes;}catch(e){}
  await cargarArte();
  cargar();
  if(G&&!G.hab){const i=JA.iniciales(G.pos)[0].id;G.rol=JA.rolCod(G);G.hab=[i];G.prog={};G.foco=null;G.nuevas=[];G.talentos=JA.barajar(JA.paraMi(G).filter(x=>x.id!==i&&x.req>=62)).slice(0,3).map(x=>x.id);}
  if(G){if(G.acad&&G.localesDe!==G.acad){JA.locales(G);if(PREV&&PREV.m)PREV={t:'semana'};if(PREV&&['robo','evento'].includes(PREV.t))PREV={t:'semana'};}
    if(G.acad&&!G.pro&&!G.tickerLocal)JA.ticLocal(G);
    if(!G.crecio){ // partidas anteriores: se abona una vez el desarrollo de los partidos ya jugados
      const jugados=(G.log||[]).filter(x=>x.n!=null);const pts=G.pro?0:jugados.length?jugados.reduce((s,x)=>s+JA.ptsPartido(x.n),0):G.partidos*2;
      const antes=JA.media(G);JA.crecer(G,pts);G.crecio=true;
      if(JA.media(G)>antes){G.hitos.push(`Desarrollo por partidos jugados: media ${antes} → ${JA.media(G)}`);if(G.atr0)JA.foto(G,'Desarrollo acumulado');}
    }
    if(!G.atr0){G.atr0=Object.assign({},G.atr);G.log=[];JA.foto(G,'Hoy');}
    if(!G.soc&&(G.acad||G.pro)){const u=(G.log||[]).filter(x=>x.n!=null).pop();if(u)JA.llegan(G,{goles:u.g||0,asis:u.a||0,nota:u.n,gana:u.w===1});}
    if(G.pro&&!G.pro.v2){const st=G.pro.st;JA.temporada(G);G.pro.st=st;const u=JA.recientes(G);if(u.length&&u.reduce((s,x)=>s+x.n,0)/u.length>=7){G.dt=Math.max(G.dt,65);G.pro.puesto.media=Math.min(G.pro.puesto.media,JA.media(G)+2);}if(PREV&&PREV.m)PREV={t:'semana'};if(PREV&&['evento','prensa','robo'].includes(PREV.t))PREV={t:'semana'};}
    if(!G.pro&&G.fase>=8&&!G.puja&&PREV&&PREV.t==='subasta'){PREV.ofertas=JA.pujas(G,4,null);}
    if(!G.ciudad&&JA.CIUDADES[G.pais])G.ciudad=JA.CIUDADES[G.pais][0];}
  if(PREV&&PREV.t==='mini')PREV={t:'pruebas'};if(PREV&&PREV.m)delete PREV.vuelo;
  pintar();
  if(!ROTO&&G)try{localStorage.setItem(KEY+'.bak',localStorage.getItem(KEY));}catch(e){}
  history.pushState({j:1},'');
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(!JA.CLUBS.length)avisar('Faltan los clubes','No se pudo cargar la lista de clubes. Revisa la conexión y recarga antes de firmar contratos.');
}
/* Atrás del teléfono: retrocede dentro del juego; desde el inicio, sale */
addEventListener('popstate',()=>{
  if(document.querySelector('.velo'))cerrarModal();
  else if(ROTO||V.t==='inicio'){history.back();return;}
  else{if(V.t==='crear'){leerForm();A.atras();}else if(V.t==='habs')A.volverHab();else if(V.t==='ajustes')A.volver();else V={t:'inicio'};mjParar();pintar();scrollTo(0,0);}
  history.pushState({j:1},'');
});
addEventListener('keydown',e=>{if(e.key==='Escape')cerrarModal();});
arrancar();
