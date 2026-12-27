"use strict";
/* La Jaula · pantallas (variante La Celda). Las reglas viven en jaula-motor.js y jaula-flujo.js */
const KEY='gaffer.jaula';
let G=null,V={t:'inicio'},TAB='celda',RK='acad',RKP='',F=null,PREV=null,FX='';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const num=n=>Math.round(n).toLocaleString('es-MX');
const btn=(txt,a,v,cls)=>`<button class="b ${cls||''}" data-a="${a}" data-v="${v===undefined?'':esc(v)}">${txt}</button>`;
const card=(h,body,cls)=>`<section class="c ${cls||''}">${h?`<h2>${h}</h2>`:''}${body}</section>`;
const msg=t=>t?`<p class="msg">${esc(t)}</p>`:'';
const barra=(n,v,cls)=>`<div class="br"><span>${n}</span><i><u class="${cls||''}" style="width:${Math.max(0,Math.min(100,v))}%"></u></i><em>${Math.round(v)}</em></div>`;
function guardar(){try{localStorage.setItem(KEY,JSON.stringify({G,V:V.t==='inicio'?PREV:V}));}catch(e){}}
/* partidas de la v1: entran a una academia al azar sin perder avance */
function migrar(o){
  const g=JA.nuevo(o);Object.assign(g,{atr:o.atr,pot:o.pot,ego:o.ego,fat:o.fat,fama:o.fama,ap:o.ap,nivel:o.nivel,ini:o.ini,rank:o.rank,partidos:o.partidos,goles:o.goles,repechaje:o.repechaje});
  g.rivales.forEach(x=>{if(o.quim&&o.quim[x.n]!=null)x.quim=o.quim[x.n];});
  const pts=o.pts;JA.firmarAcademia(g,{slug:JA.pick(JA.ACADEMIAS).slug,rank:g.rank});g.pts=pts;g.rank=o.rank;return g;
}
function cargar(){
  try{const j=JSON.parse(localStorage.getItem(KEY));if(!j||!j.G)return;
    if(j.G.v===3){G=j.G;PREV=j.V;}
    else{G=migrar(j.G);PREV=JA.fase(G,Math.max(1,Math.min(8,j.G.fase||1)));PREV.texto='Tu jugador pasó al nuevo programa de academias. '+PREV.texto;}
  }catch(e){}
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
    l.forEach(x=>{f.append(t.slice(k,x.index));const i=document.createElement('img');i.className='mini-es';i.src=m.get(x[0]);i.alt='';i.onerror=()=>i.remove();const s=document.createElement('span');s.className='nm';s.append(i,x[0]);f.append(s);k=x.index+x[0].length;});
    f.append(t.slice(k));
    const caja=document.createElement('span');caja.append(f);n.replaceWith(caja);
  });
}
function tinte(){
  const a=G&&!G.pro&&JA.acad(V.t==='firma'?V.slug:G.acad),st=document.body.style;
  if(!a){['--fase','--teal','--ink'].forEach(k=>st.removeProperty(k));return;}
  const [r,g,b]=[1,3,5].map(i=>parseInt(a.color.slice(i,i+2),16)),claro=document.documentElement.dataset.theme==='light';
  const osc=.299*r+.587*g+.114*b<125;
  st.setProperty('--fase',a.color);st.setProperty('--ink',osc?'#fff':'#04211f');
  st.setProperty('--teal',claro?`rgb(${r*.62|0},${g*.62|0},${b*.62|0})`:a.color);
  if(claro)st.setProperty('--ink','#fff');
}
const ticker=items=>items.length?`<div class="tk sincrest"><div>${items.concat(items).map(x=>`<span>${esc(x)}</span>`).join('')}</div></div>`:'';

/* ---------- identidad del jugador ---------- */
const tres=()=>`<div class="tres">${[['acad','Academia'],['cont',JA.CONT[JA.miCont(G)]],['global','Global']].map(([k,n])=>`<button data-a="verRk" data-v="${k}"><small>${n}</small><b>#${num(JA.pos(G,k))}</b></button>`).join('')}</div>`;
function tarjeta(){
  const a=JA.acad(G.acad),p=JA.POS[G.pos];
  return `<article class="card-md"><div class="num">${G.num}</div>${a?acEsc(a.slug,132,'grande'):''}<small>${p.n}${G.pro?' · '+G.pro.edad+' años':''}</small><h1>${esc(G.nombre)}</h1><p>«${esc(G.apodo)}»</p>
  <div class="med"><b>${JA.media(G)}</b><small>media</small><span class="sincrest">${a?esc(a.nombre):'Sin academia'}</span></div>${a&&!G.pro?tres():''}</article>`;
}
const perks=()=>{const n=G.rank<=35?3:G.rank<=100?2:G.rank<=200?1:0;return card('Lo que te da tu puesto',[['Cuarto',['Litera compartida','Cuarto de cuatro','Cuarto doble','Cuarto propio']],['Comedor',['Turno final','Segundo turno','Primer turno','Menú a medida']],['Gimnasio',['Horario libre que sobre','Dos sesiones','Preparador de grupo','Preparador propio']]].map(([t,l])=>`<div class="obj"><span>${t}</span><b>${l[n]}</b></div>`).join(''));};

/* ---------- marco ---------- */
const TABS=[['celda','Academia','M3 11l9-7 9 7v9H3z'],['partido','Partido','M12 3a9 9 0 100 18 9 9 0 000-18zm0 5l4 3-1.5 5h-5L8 11z'],['ranking','Rankings','M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z'],['semana','Semana','M4 5h16v15H4zM4 10h16M9 3v4m6-4v4'],['carrera','Carrera','M12 4a4 4 0 110 8 4 4 0 010-8zM4 21c1-9 15-9 16 0z']];
const rail=()=>`<nav class="rail">${TABS.map(([k,n,d])=>`<button data-a="tab" data-v="${k}" class="${TAB===k?'on':''}"${TAB===k?' aria-current="page"':''}><svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${n}</span></button>`).join('')}</nav>`;
const posTxt=()=>`#${JA.rankPos(G)} de ${JA.POS[G.pos].cupo} ${JA.POS[G.pos].pl}`;
function hud(){
  if(!G||['inicio','crear','ajustes','partido','pruebas','informe','ofertas','firma'].includes(V.t))return '';
  const P=G.pro,a=JA.acad(G.acad);
  return `<div class="hud">${P?escudo(P.club,44):a?acEsc(a.slug,44):''}<div><b>${esc(G.nombre)}</b><small>#${G.num} · ${JA.POS[G.pos].n} · media ${JA.media(G)}</small></div>
  <div class="rk">${P?`<b>${P.edad}</b><small>años · temp. ${P.temp}</small>`:`<b>#${JA.pos(G,'acad')}</b><small>${a?`${JA.CONT[a.cont]} #${num(JA.pos(G,'cont'))} · Global #${num(JA.pos(G,'global'))}`:posTxt()}</small>`}</div></div>
  <div class="hud2">${barra('Ego',G.ego,'eg')}${barra('Fatiga',G.fat,G.fat>60?'al':'')}<small class="seal">${P?esc(P.club.nombre):G.sotano?'El Sótano':JA.FASES[G.fase]}</small></div>`;
}

/* ---------- creación ---------- */
const PASOS=['Identidad','Cuerpo','Juego','Puntos'];
function formNuevo(){F={paso:0,nombre:'',apodo:'',pais:'México',ciudad:'',num:9,pie:'Derecho',cel:'Puño al cielo',altura:178,peso:72,pos:'DEL',pos2:'',arma:0,pers:'frio',dif:'normal',extra:{}};V={t:'crear'};}
const sel=(id,lista,v)=>`<select id="f_${id}">${lista.map(o=>{const [k,n]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(n)}</option>`;}).join('')}</select>`;
const campo=(t,h)=>`<label><span>${t}</span>${h}</label>`;
const texto=(id,max,v)=>`<input id="f_${id}" maxlength="${max}" value="${esc(v)}">`;
const numero=(id,a,b,v)=>`<input id="f_${id}" type="number" inputmode="numeric" min="${a}" max="${b}" value="${v}">`;
const restan=()=>30-Object.values(F.extra).reduce((a,b)=>a+b,0);
function vCrear(){
  const p=JA.POS[F.pos],k=F.paso;let h='';
  if(k===0)h=campo('Nombre',texto('nombre',24,F.nombre))+campo('Apodo (así te llaman rivales y prensa)',texto('apodo',18,F.apodo))+`<div class="g2">${campo('País',sel('pais',JA.PAISES,F.pais))}${campo('Ciudad',texto('ciudad',20,F.ciudad))}${campo('Número',numero('num',1,99,F.num))}${campo('Pierna hábil',sel('pie',['Derecho','Izquierdo','Ambidiestro'],F.pie))}${campo('Celebración',sel('cel',['Puño al cielo','Silencio a la grada','Deslizada de rodillas','Salto y giro','Señalar el escudo','Brazos cruzados'],F.cel))}</div>`;
  if(k===1)h=`<div class="g2">${campo('Estatura (cm)',numero('altura',160,200,F.altura))}${campo('Peso (kg)',numero('peso',55,100,F.peso))}</div><p class="s">Más altura: más salto y menos velocidad (hasta ±6; en portero y central el salto cuenta doble, en extremo y lateral la velocidad cuenta doble). Más peso: más potencia y menos resistencia.</p>`;
  if(k===2)h=`<div class="g2">${campo('Posición',sel('pos',Object.entries(JA.POS).map(([k,x])=>[k,x.n]),F.pos))}${campo('Secundaria',sel('pos2',[['','Ninguna'],...Object.entries(JA.POS).filter(x=>x[0]!==F.pos&&x[0]!=='POR').map(([k,x])=>[k,x.n])],F.pos2))}</div>`
    +`<div class="lbl">Arma</div>${p.armas.map((a,i)=>btn(`<b>${a[0]}</b><small>${JA.ATRN[a[1]]} y ${JA.ATRN[a[2]]} +8 · reto: ${a[3]}</small>`,'farma',i,F.arma===i?'on':'')).join('')}`
    +`<div class="lbl">Personalidad</div>${Object.entries(JA.PERS).map(([k,x])=>btn(`<b>${x[0]}</b><small class="ok">${x[1]}</small><small class="ko">${x[2]}</small>`,'fpers',k,F.pers===k?'on':'')).join('')}`
    +`<div class="lbl">Dificultad</div>${Object.entries(JA.DIF).map(([k,x])=>btn(`<b>${x[0]}</b><small>${x[1]}</small>`,'fdif',k,F.dif===k?'on':'')).join('')}`;
  if(k===3)h=`<p class="s">Puntos libres: <b>${restan()}</b> · ningún atributo pasa de 72.</p>`+JA.ATR.filter(a=>F.pos==='POR'||a!=='porteria').map(a=>`<div class="st"><span>${JA.ATRN[a]}</span>${btn('−','menos',a,'mini')}<em>+${F.extra[a]||0}</em>${btn('+','mas',a,'mini')}</div>`).join('');
  return `<div class="steps">${PASOS.map((n,i)=>`<i class="${i<=k?'on':''}">${n}</i>`).join('')}</div>`+card(PASOS[k],h)+`<div class="g2">${btn(k?'Atrás':'Cancelar','atras')}${btn(k<3?'Siguiente':'Ir a las Pruebas',k<3?'sig':'crear','','pr')}</div>`;
}

/* ---------- hub ---------- */
function vCelda(){
  const o=JA.rivalDe(G),P=G.pro;
  return msg(V.msg)+tarjeta()+(P?'':ticker(G.ticker))
  +card(P?'Siguiente':G.sotano?'El Sótano':`Fase ${G.fase} · ${JA.FASES[G.fase]}`,`<p class="sit">${esc(o.titulo)}</p>`
    +(G.sotano?`<p class="s">${esc(G.club.nombre)}</p>`+JA.metas(G).map(m=>`<div class="obj ${m[2]?'si':''}"><span>${m[0]}</span><b>${m[1]}</b></div>`).join(''):'')
    +(!P&&!G.sotano&&G.fase===4?`<p class="s">Corte de Los Cinco: #${JA.corte(G)} o mejor en tu academia.</p>`:'')
    +btn(G.bloques<JA.bloques(G)?`Planear semana (${JA.bloques(G)-G.bloques} libres)`:'Semana completa','tab','semana')+btn('Jugar partido','tab','partido','pr'))
  +(P||G.sotano?'':(G.acad?card('Tu academia',fichaAcademia(JA.acad(G.acad))):'')+perks());
}
function fichaAcademia(a){return `<div class="of">${acEsc(a.slug,64)}<div><b class="sincrest">${a.nombre}</b><small>${JA.CONT[a.cont]} · ${a.filo}</small></div></div><div class="obj si"><span>Bonus</span><b>${JA.bonusTxt(a)}</b></div><div class="obj no"><span>Precio</span><b>${JA.precioTxt(a)}</b></div><p class="s">Director: ${a.director}.</p>`;}
function vPrevia(){
  const o=JA.rivalDe(G),p=JA.POS[G.pos];
  return card('Previa',`<p class="sit">${esc(o.titulo)}</p><div class="obj"><span>Jugadas clave</span><b>${o.n||6}</b></div><div class="obj"><span>Nivel rival estimado</span><b>${Math.round((o.rival+(G.pro?0:JA.DURO+JA.AJUSTE[G.pos]))/5)*5}</b></div><div class="obj"><span>Tu arma</span><b>${p.armas[G.arma][0]} N${G.nivel}</b></div>
  <p class="s">Tu trance despierta cuando ${JA.PERS[G.pers][3]}, con ego ${G.pers==='explosivo'?60:50}+. Ahora: ${G.ego}.</p>${btn('Saltar a la cancha','jugar','','pr')}`);
}
const ACC=[['fisico','Físico','+1 a +2 físico · fatiga +15'],['tecnica','Técnica','+1 a +2 técnica · fatiga +15'],['arma','Arma','+15 puntos de arma · fatiga +15'],['video','Video del rival','+1 de radar · fatiga +5'],['conv','Convivencia','química y eventos'],['descanso','Descanso','−15, o −25 si es el último bloque'],['extra','Entrenar extra','doble efecto · fatiga +35 · sin convivencia']];
function vSemana(){
  const max=JA.bloques(G),libres=max-G.bloques;
  return msg(V.msg)+card('Calendario',`<ol class="cal">${JA.calendario(G).map(d=>`<li class="${d.hecho?'ok':d.hoy?'hoy':d.nota?'nota':''}">${esc(d.t)}</li>`).join('')}</ol>`)
  +card(`Tu semana · ${libres} de ${max} bloques`,`<div class="blk">${Array.from({length:max},(_,i)=>`<i class="${i<G.bloques?'on':''}"></i>`).join('')}</div>`
    +(libres>0?ACC.filter(a=>!(a[0]==='conv'&&G.sinConv)).map(a=>btn(`<b>${a[1]}</b><small>${a[2]}</small>`,'accion',a[0])).join(''):`<p class="s">Semana completa. A jugar.</p>${btn('Ir al partido','tab','partido','pr')}`));
}
function vRanking(){
  if(G.pro)return vHistorial();
  if(!G.acad)return card('Rankings','<p class="s">Los rankings se abren cuando firmas con una academia.</p>')+ticker(G.ticker);
  const R=JA.filas(G,RK,RKP);let prev=0,h='';
  R.filas.forEach(x=>{if(x.r>prev+1&&prev)h+='<li class="gap">···</li>';prev=x.r;
    h+=`<li class="${x.yo?'yo':x.riv?'riv':x.fuera?'out':''}"><b>${num(x.r)}</b>${acEsc(x.acad,26)}<span>${esc(x.n)}<small>${JA.POS[x.pos].n}</small></span></li>`;});
  const tabs=[['acad','Academia'],['cont','Continente'],['global','Global']];
  return card('Rankings',`<div class="g3">${tabs.map(([k,n])=>btn(n,'rk',k,'mini '+(RK===k?'on':''))).join('')}</div>`
    +`<label><span>Posición</span><select id="rkpos"><option value="">Todas</option>${Object.entries(JA.POS).map(([k,x])=>`<option value="${k}"${RKP===k?' selected':''}>${x.n}</option>`).join('')}</select></label>`
    +`<div class="yo-pin">${acEsc(G.acad,32)}<span>Tú · #${num(R.mio)} de ${num(R.total)}</span><b>#${JA.puesto(G,RK)} ${JA.POS[G.pos].pl}</b></div><ol class="rank">${h}</ol>`)+ticker(G.ticker);
}
function ficha(){
  const w=JA.POS[G.pos].armas[G.arma];
  return card('Ficha',`<p class="s">${esc(G.apodo)} · #${G.num} · ${esc([G.ciudad,G.pais].filter(Boolean).join(', '))} · ${G.altura} cm · ${G.peso} kg · ${G.pie}</p>`
    +[...new Set([...JA.POS[G.pos].clave,w[1],w[2],'control','vision','temple','resistencia','velocidad','pase'])].map(a=>barra(JA.ATRN[a],G.atr[a])).join('')
    +`<div class="obj"><span>Puntos de arma</span><b>${G.ap} · nivel ${G.nivel}</b></div>${G.arma2!==null?`<div class="obj"><span>Segunda arma</span><b>${JA.POS[G.pos].armas[G.arma2][0]}</b></div>`:''}<div class="obj"><span>Trance</span><b>ego ${G.ego}/${G.pers==='explosivo'?60:50}</b></div>${barra('Trance',G.ego/(G.pers==='explosivo'?60:50)*100,'eg')}
    <div class="obj"><span>Fama</span><b>${G.fama}</b></div><div class="obj"><span>Técnico</span><b>${G.dt}</b></div><div class="obj"><span>Devorados</span><b>${esc(G.trazos.join(', '))||'nadie aún'}</b></div>${G.superviviente?'<div class="obj si"><span>Rasgo</span><b>Superviviente</b></div>':''}`);
}
const relaciones=()=>card('Relaciones',G.rivales.map(x=>`<div class="rel">${barra(`${esc(x.n)} «${esc(x.apodo)}»`,x.quim)}<small class="${JA.relacion(x)}">${JA.relacion(x)} · ${JA.POS[x.pos].n} · media ${x.media}. ${esc(x.frase)}</small></div>`).join(''));
function vHistorial(){
  const P=G.pro;
  return card('Trayectoria',P.hist.length?P.hist.slice().reverse().map(h=>`<div class="hi"><b>T${h.temp} · ${esc(h.club)}</b><small>${h.edad} años · ${h.pj} PJ · ${h.g} G · ${h.a} A · nota ${h.nota} · ${h.puesto}º · media ${h.media}</small>${h.titulos.length?`<small class="ok">${esc(h.titulos.join(', '))}</small>`:''}</div>`).join(''):'<p class="s">Tu primera temporada está en juego.</p>')
  +card('Palmarés',P.palmares.concat(P.premios).map(x=>`<div class="obj si"><span>${esc(x)}</span></div>`).join('')||'<p class="s">Vitrina vacía, por ahora.</p>');
}
function vCarrera(){
  const P=G.pro;
  let h=msg(V.msg)+ficha();
  if(!P)return h+(G.acad?relaciones():'')+card('Historia',G.hitos.slice().reverse().map(x=>`<p class="s">${esc(x)}</p>`).join(''))+btn('Ajustes y guardado','ajustes');
  h+=card('Club',`<div class="of">${escudo(P.club,64)}<div><b>${esc(P.club.nombre)}</b><small>$${num(P.sueldo)}/sem · contrato ${Math.max(0,P.contrato)} años</small></div></div>`
    +barra('Técnico',G.dt)+barra('Capitán',P.capitan)+barra('Moral',P.moral)+`<p class="s">Rival de puesto: ${esc(P.puesto.n)} (media ${P.puesto.media}). ${JA.titular(G)?'Hoy eres titular.':'Hoy entras de cambio.'}</p>`);
  h+=card(`Vida fuera · $${num(P.dinero)}`,Object.entries(JA.VIDA).map(([k,x])=>{const n=P.vida[k];return n<3?btn(`<b>${x[1][n]}</b><small>$${num(x[2][n])} · ${x[3]}</small>`,'comprar',k):`<div class="obj si"><span>${x[0]}</span><b>completo</b></div>`;}).join(''));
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
  if(m.i>=m.n)return marcador(m)+card('Pitazo final',`<p>${esc(m.hist[m.n-1].txt)}</p>${btn(m.tipo==='prueba'?'Ver informe':'Ver resultado','final','','pr')}`);
  const s=JA.sit(G,m),r=JA.radar(G,m),h=m.huecos[m.i],ult=m.hist[m.i-1];
  const nombres={s:s[2],a:s[3],e:s[4]},rep=m.rep>=2?m.ult:'';
  const pista=r===0?'':r===1?`Radar: hay hueco para ${h[0]==='s'?'lo seguro':h[0]==='a'?'tu arma':'el ego'}… o eso parece.`:`Radar: hueco en «${nombres[h[0]]}», cerrado «${nombres[h[1]]}».`;
  const ops=['s','a','e'].map(k=>{const especial=k==='e'&&G.ego>=60;return btn(`<b>${esc(nombres[k])}</b><small>${especial?'Especial de ego':JA.OPC[k].n}${r===2?` · ~${Math.round(JA.prob(G,m,k)/10)*10}%`:''}${rep===k?' · te están leyendo':''}</small>`,'opcion',k,'op op-'+k+(especial?' sp':''));}).join('');
  return marcador(m)+(ult?msg(ult.txt):msg(m.lesion?'Llegas tocado por la fatiga: juegas con molestias.':'Rueda el balón.'))
  +card(`Jugada ${m.i+1} de ${m.n}${m.trance>0?' · TRANCE':''}`,`<p class="sit">${esc(s[0])}</p>${pista?`<p class="rad">${esc(pista)}</p>`:''}${ops}`,m.trance>0?'trance':'')+(m.tipo==='prueba'?'':objetivos(m));
}
function vResultado(){
  const r=V.r,d=r.antes-r.despues;
  return card(r.gana?'Victoria':r.empate?'Empate':'Derrota',`<div class="big">${r.mio} – ${r.suyo}</div>${r.extra?`<p class="s c2">Con ${r.extra===1?'un gol':r.extra+' goles'} de tu equipo en el descuento.</p>`:''}<div class="nota">${r.nota}</div><p class="s c2">${r.goles} goles · ${r.asis} asistencias · ${r.exitos} jugadas ganadas</p>`
    +r.objs.map(o=>`<div class="obj ${o[1]?'si':'no'}"><span>${o[0]}</span><b>${o[1]?'cumplido':'fallado'}</b></div>`).join('')
    +(G.pro?'':`<p class="sit c2">Ranking ${d>0?'sube '+d:d<0?'baja '+-d:'sin cambio'}</p><div class="count" data-de="${r.antes}" data-a="${r.despues}">#${r.antes}</div>`)+btn('Seguir','seguirR','','pr'));
}

/* ---------- resto de pantallas ---------- */
function oferta(o,i,botones){return `<div class="ofc" style="--i:${i}"><div class="of">${escudo(o.c,52)}<div><b>${esc(o.c.nombre)}</b><small>${esc(o.c.pais)} · división ${o.c.division}</small><small>$${num(o.sueldo)}/sem · ${o.renovar?'Renovación':esc(o.min||'Fichaje')}${o.motivo?' · '+esc(o.motivo):''}</small></div></div>${o.res?`<p class="s">${esc(o.res)}</p>`:''}${botones}</div>`;}
function vista(){
  if(V.t==='inicio')return `<div class="hero"><h1>LA<br>JAULA</h1><p>Empiezas libre. Gánate una academia.</p></div>`
    +(G?btn(`<b>Continuar con ${esc(G.nombre)}</b><small>${G.pro?esc(G.pro.club.nombre):JA.FASES[G.fase]+(G.acad?' · #'+G.rank:'')}</small>`,'continuar','','pr'):'')+btn('Nuevo jugador','nuevo','',G?'':'pr')+btn('Ajustes y guardado','ajustes');
  switch(V.t){
  case 'crear':return vCrear();
  case 'pruebas':{const i=G.pruebas.length,P=JA.PRUEBAS[i];
    return msg(V.msg)+card('Pruebas Globales',`<p class="s">Tienes ${G.pais==='México'?'15':'16'} años, eres libre y las academias miran. Cuatro pruebas.</p>`+JA.PRUEBAS.map((x,k)=>`<div class="obj ${k<i?'si':''}"><span>${k+1}. ${x.n}</span><b>${k<i?G.pruebas[k].score+'/100':k===i?'ahora':''}</b></div>`).join(''))
      +(P?card(P.n,`<p>${P.d}</p>${btn('Empezar prueba','prueba',i,'pr')}`):card('Fin de las pruebas',`<p class="sit">Puntaje ${JA.puntaje(G)}/100</p>${btn('Ver ofertas','ofertas','','pr')}`));}
  case 'informe':{const p=G.pruebas[V.i];return card('Lo que vieron las academias',`<p class="sit">${esc(p.n)} · ${p.score}/100</p>`+p.informe.map(x=>`<div class="obj ${x.v>=.7?'si':x.v<.35?'no':''}"><span>${JA.ATRN[x.a]}</span><b>${x.v>=.7?'destacado':x.v<.35?'flojo':'correcto'}</b></div>`).join('')+btn('Seguir','verPruebas','','pr'));}
  case 'ofertas':return msg(V.msg)+card('Tus ofertas',`<p class="s">Puntaje ${JA.puntaje(G)}/100 · ${V.ofertas.length} academias. Cada una tiene un bonus y un precio.</p>`)
      +V.ofertas.map((o,i)=>{const a=JA.acad(o.slug);return `<section class="c ofa" style="border-top-color:${a.color}">${fichaAcademia(a)}<p class="razon">${esc(o.razon)}</p><div class="obj"><span>Ranking inicial ofrecido</span><b>#${o.rank}</b></div><div class="obj"><span>Rol prometido</span><b>${o.rol}</b></div>${o.lejos?'<div class="obj"><span>Otro continente</span><b>fama +8 · química −8</b></div>':''}${btn(`Firmar con ${a.nombre}`,'fichaAc',i,'pr')}</section>`;}).join('')
      +(V.repechaje?'':(G.segunda?'':btn('<b>Esperar la segunda ronda</b><small>Otra visoría: puede mejorar tus ofertas, con riesgo de lesión o bajón</small>','segunda'))+btn('<b>Rechazar todo</b><small>Al Sótano: un club real pequeño y un repechaje</small>','rechazar'));
  case 'firma':{const a=JA.acad(V.slug);return `<div class="sello firma"><small>Firma oficial</small>${acEsc(a.slug,190,'grande')}<h1 class="sincrest">${a.nombre}</h1><p>${esc(G.nombre)} «${esc(G.apodo)}» · #${G.num}</p></div>`+ticker(G.ticker)+card('',`<p class="s">${V.lejos?'Lejos de casa: más fama, y tendrás que adaptarte al grupo.':'Juegas en tu continente.'}</p>${btn('Entrar a la academia','entrar','','pr')}`);}
  case 'sello':return `<div class="sello">${G.acad?acEsc(G.acad,110,'grande'):''}<small>Fase ${V.fase}</small><h1>${JA.FASES[V.fase]}</h1></div>`+msg(V.msg)+card('',`<p>${esc(V.texto)}</p>${btn('Entrar','seguirSello','','pr')}`)+ticker(G.ticker);
  case 'aviso':return card(V.titulo,`<p class="sit">${esc(V.texto)}</p>${btn('Seguir','seguirAviso','','pr')}`,V.sotano?'sotano':'');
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
  case 'subasta':return `<div class="bug"><div class="top"><span>${V.final?'Cierre de mercado':'Prueba Final · partido '+V.jornada+' de 3'}</span><span>EN VIVO</span></div><div class="mid"><em>Global</em><b>#${num(JA.pos(G,'global'))}</b><em>Fama ${G.fama}</em></div></div>`+msg(V.msg)+ticker(V.ofertas.map(o=>`Puja: ${o.c.nombre} $${num(o.sueldo)}/sem`))
      +card(V.final?'Elige tu club':'Pujas en vivo',V.ofertas.map((o,i)=>oferta(o,i,`<div class="obj"><span>Cláusula</span><b>$${num(o.clausula)}</b></div>`+btn(V.final?'Firmar':'Firmar ya','firmar',i))).join('')+(V.final?'':btn('<b>Rechazar y seguir jugando</b><small>Las pujas pueden subir o desaparecer</small>','esperar','','pr')));
  case 'debut':return `<div class="sello firma"><small>Firma oficial</small>${escudo(G.pro.club,190,'grande')}<h1 class="sincrest">${esc(G.pro.club.nombre)}</h1></div>`+ticker([`${G.nombre} firma con ${G.pro.club.nombre}`,`Sueldo $${num(G.pro.sueldo)}/sem`,`Dorsal ${G.num}`])+card('',`<p class="sit c2">${esc(G.nombre)} «${esc(G.apodo)}», #${G.num}</p><p class="s c2">El salto cuesta: −5 en tus atributos. Media de entrada ${JA.media(G)}.</p>${btn('Empezar carrera','carrera','','pr')}`);
  case 'balance':{const r=V.resumen;return msg(r.msg)+card('Fin de temporada',`<div class="obj"><span>Partidos</span><b>${r.st.pj}</b></div><div class="obj"><span>Goles · asistencias</span><b>${r.st.g} · ${r.st.a}</b></div><div class="obj"><span>Nota media</span><b>${r.st.nota}</b></div><div class="obj"><span>Liga</span><b>${r.puesto}º</b></div><div class="obj ${r.sube>=0?'si':'no'}"><span>Media</span><b>${r.sube>=0?'+':''}${r.sube}</b></div>${r.titulos.map(t=>`<div class="obj si"><span>${esc(t)}</span></div>`).join('')}${btn('Seguir','seguirB','','pr')}`);}
  case 'mercado':return card('Mercado',`<p class="s">Tu agente puede pedir una mejora por oferta. Pedir de más puede costarla.</p>`+V.ofertas.map((o,i)=>o.caida?oferta(o,i,''):oferta(o,i,(o.pedido?'':`<div class="g3">${btn('+ sueldo','neg',i+':sueldo','mini')}${btn('+ minutos','neg',i+':minutos','mini')}${btn('Cláusula','neg',i+':clausula','mini')}</div>`)+btn(o.renovar?'Renovar':'Fichar','fichar',i))).join('')+(V.puedeRetirar?btn('Retirarme','retirar'):''));
  case 'retiro':{const P=G.pro;return `<div class="sello"><small>${P.edad} años</small><h1>Retiro</h1></div>`+card('',`<p class="sit">${esc(G.nombre)} «${esc(G.apodo)}» cuelga los botines: ${P.total.pj} partidos, ${P.total.g} goles, ${P.total.a} asistencias, ${P.palmares.length} títulos y ${P.premios.length} premios.</p>${btn('Ser entrenador','dt','','pr')}${btn('Nuevo jugador','nuevo')}`)+vHistorial();}
  case 'ajustes':return card('Ajustes y guardado',btn('Cambiar tema claro / oscuro','tema')+btn('Exportar partida','exportar')+`<label class="b">Importar partida<input type="file" id="imp" accept=".json,application/json"></label>`+(G?btn('Borrar mi jugador','borrar'):'')+btn('Volver','volver','','pr'))+card('Escudos con detalles',`<p class="s">${JA.CORTADOS.length} escudos importados todavía traen un borde cortado o doble. Se muestran sin estirar:</p><p class="s slugs">${JA.CORTADOS.join(' · ')}</p>`);
  }
  return '';
}
function pintar(){
  const hub=V.t==='semana';
  document.body.dataset.fase=G?(G.pro?'pro':G.sotano?'s':0):0;
  let h=hub?{celda:vCelda,partido:vPrevia,ranking:vRanking,semana:vSemana,carrera:vCarrera}[TAB]():vista();
  $('app').innerHTML=(hub?rail():'')+`<div class="col ${FX}">${hud()}${h}</div>`+(V.gol?`<div class="goal" aria-live="polite"><b>GOL</b><h2>${esc(G.nombre)} · #${G.num}</h2><span>${esc(G.cel)}</span></div>`:'');
  tinte();sellar();
  document.body.classList.toggle('rl',hub);
  if(V.gol){delete V.gol;setTimeout(()=>{const e=document.querySelector('.goal');if(e)e.remove();},1700);}
  const c=document.querySelector('.count');
  if(c){const a=+c.dataset.de,b=+c.dataset.a,quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;let t0;const f=t=>{t0=t0||t;const k=quieto?1:Math.min(1,(t-t0)/900);c.textContent='#'+Math.round(a+(b-a)*k);if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);}
  guardar();
}
function ir(v){V=v;if(v.t==='semana')TAB=v.msg?'semana':'celda';}
const A={
  nuevo(){if(G&&!confirm('Se reemplaza tu jugador actual de La Jaula. ¿Seguro?'))return;formNuevo();},
  continuar(){ir(PREV||{t:'semana'});},
  sig(){F.paso++;},atras(){if(F.paso)F.paso--;else V={t:'inicio'};},
  farma(v){F.arma=+v;},fpers(v){F.pers=v;},fdif(v){F.dif=v;},
  mas(v){const n=Math.min(2,restan());if(n>0)F.extra[v]=(F.extra[v]||0)+n;},menos(v){F.extra[v]=Math.max(0,(F.extra[v]||0)-2);},
  crear(){G=JA.nuevo(F);ir(JA.empezar(G));},
  prueba(v){const i=+v;V={t:'partido',m:JA.partidoPrueba(G,i)};},
  verPruebas(){V={t:'pruebas'};},
  ofertas(){if(!G.ofertas)G.ofertas=JA.ofertasAcademia(G);V={t:'ofertas',ofertas:G.ofertas};},
  segunda(){G.segunda=true;G.ofertas=null;
    if(JA.r()<.15){const k=JA.ATR[JA.int(0,4)];G.atr[k]=Math.max(30,G.atr[k]-3);G.fat=Math.min(100,G.fat+25);alert(`Molestia en la espera: ${JA.ATRN[k]} −3.`);}
    V={t:'partido',m:JA.partidoPrueba(G,2)};},
  fichaAc(v){const o=V.ofertas[+v];if(!confirm(`¿Firmar con ${JA.acad(o.slug).nombre}?`))return;V=JA.firmarAcademia(G,o);},
  entrar(){ir(JA.fase(G,G.faseCaida||1));},
  rechazar(){if(confirm('¿Rechazar todas las academias?'))ir(JA.eliminar(G,'Rechazaste todas las ofertas.'));},
  verRk(v){RK=v;TAB='ranking';V={t:'semana'};},
  seguirSello(){ir(JA.seguirSello(G));},
  seguirAviso(){const s=V.sig;if(s.t==='bajo')ir(JA.desdeAbajo(G,s.club));else ir(s);},
  puerta(v){ir(JA.puerta(G,V.q,v));},
  arma2(v){ir(JA.arma2(G,+v));},
  reto(v){ir(JA.reto(G,V.x,!!v));},
  tab(v){TAB=v;delete V.msg;},rk(v){RK=v;},
  accion(v){const s=JA.semana(G,v);if(s.t==='semana'){V=s;TAB='semana';}else V=s;},
  evento(v){ir(JA.elegirEv(G,V,+v));},prensa(v){ir(JA.prensa(G,V,+v));},
  jugar(){V={t:'partido',m:JA.partido(G,JA.rivalDe(G))};},
  opcion(v){if(V.m.i<V.m.n){const r=JA.jugar(G,V.m,v);if(r.gol)V.gol=true;if(navigator.vibrate)navigator.vibrate(r.gol?[60,40,120]:20);}},
  final(){V=V.m.tipo==='prueba'?JA.finPrueba(G,V.m):{t:'resultado',r:JA.fin(G,V.m)};},
  seguirR(){const r=V.r;JA.nuevaSemana(G);ir(JA.tras(G,r));},
  robar(v){ir(JA.robar(G,v,V.ultimo));},
  firmar(v){const o=V.ofertas[+v];if(!confirm(`¿Firmar con ${o.c.nombre}? Sales de La Jaula.`))return;ir(JA.debutar(G,o));},
  esperar(){ir(V.sig);},
  carrera(){V={t:'semana'};TAB='celda';},
  seguirB(){const s=V.sig;if(s.t==='nueva'){JA.temporada(G);ir({t:'semana',msg:'Nueva temporada a préstamo.'});}else ir(s);},
  neg(v){const [i,k]=v.split(':');JA.negociar(G,V,+i,k);},
  fichar(v){ir(JA.fichar(G,V.ofertas[+v]));},
  comprar(v){V.msg=JA.comprar(G,v);},
  retirar(){if(confirm('¿Retirarte? No hay vuelta atrás.'))V={t:'retiro'};},
  dt(){const P=G.pro,c=P.hist.length?JA.CLUBS.find(x=>x.nombre===P.hist[0].club):P.club;try{localStorage.setItem('gaffer.jaula.dt',JSON.stringify({nombre:G.nombre,slug:(c||P.club).slug,club:(c||P.club).nombre,fama:G.fama}));}catch(e){}location.href='index.html';},
  ajustes(){if(V.t!=='ajustes')V={t:'ajustes',de:V,tab:TAB};},
  volver(){TAB=V.tab||'celda';V=V.de||{t:'inicio'};},
  tema(){const d=document.documentElement;d.dataset.theme=d.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('gaffer.theme',d.dataset.theme);}catch(e){}},
  exportar(){const blob=new Blob([localStorage.getItem(KEY)||'{}'],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='la-jaula.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);},
  borrar(){if(!confirm('¿Borrar tu jugador de La Jaula?'))return;G=null;PREV=null;V={t:'inicio'};try{localStorage.removeItem(KEY);}catch(e){}}
};
function leerForm(){
  if(!F||V.t!=='crear')return;
  for(const k of ['nombre','apodo','pais','ciudad','num','pie','cel','altura','peso','pos','pos2']){const e=$('f_'+k);if(e)F[k]=['num','altura','peso'].includes(k)?+e.value:e.value;}
  F.altura=Math.max(160,Math.min(200,F.altura||178));F.peso=Math.max(55,Math.min(100,F.peso||72));F.num=Math.max(1,Math.min(99,F.num||9));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]');if(!b)return;leerForm();
  const a=b.dataset.a,antes=V.t,paso=F&&F.paso,tab=TAB;
  if(V.t==='inicio'&&a==='ajustes'){V={t:'ajustes',de:{t:'inicio'}};}else A[a](b.dataset.v);
  FX=antes!==V.t||tab!==TAB?'in':'';pintar();
  if(antes!==V.t||tab!==TAB||(F&&paso!==F.paso)||a==='opcion')scrollTo(0,0);
});
document.addEventListener('change',e=>{
  if(e.target.id==='imp'){const f=e.target.files[0];if(!f)return;f.text().then(t=>{let j;try{j=JSON.parse(t);}catch(x){}
    if(!j||!j.G||j.G.v!==3){alert('Ese archivo no es una partida de La Jaula.');return;}G=j.G;PREV=j.V;V={t:'inicio'};pintar();});return;}
  if(e.target.id==='rkpos'){RKP=e.target.value;pintar();return;}
  if(V.t!=='crear'||!e.target.id.startsWith('f_'))return;const k=e.target.id.slice(2);leerForm();
  if(k==='pos'){F.arma=0;F.extra={};F.pos2='';}if(k==='pos')pintar();
});
async function arrancar(){
  try{document.documentElement.dataset.theme=localStorage.getItem('gaffer.theme')||'dark';}catch(e){}
  try{JA.CLUBS=(await (await fetch('clubes-gaffer.json')).json()).clubes;}catch(e){}
  cargar();pintar();
}
arrancar();
