"use strict";
/* La Jaula · pantallas nuevas (rankings, progreso, vida, decisiones) y lo que da espectáculo: héroes, modal, sonido y confeti. */

/* ---------- recursos ilustrados: se usan solo los que estén en fondos/lista.json ---------- */
let ARTE=new Set();
async function cargarArte(){try{const r=await fetch('fondos/lista.json',{cache:'no-cache'});if(r.ok)ARTE=new Set(await r.json());}catch(e){}}
const OBJ_ICO={telefono:'M7 2h10v20H7zM11 18h2',avion:'M2 13l20-8-7 17-3-7z',comida:'M6 3v18M4 3v5a2 2 0 004 0V3M17 3c-3 2-3 9 0 11v7',camara:'M3 7h4l2-3h6l2 3h4v13H3zm9 3a4 4 0 100 8 4 4 0 000-8z',pizarra:'M3 4h18v13H3zM8 21l4-4 4 4M7 9l3 3M10 9l-3 3M15 9h2v2',botines:'M3 9h6l3 4 8 2v4H3zM6 19v2M11 19v2M17 19v2',silbato:'M3 10h11l7-3v5h-4a6 6 0 11-14-2zM9 14h.01',hielo:'M12 2v20M3 7l18 10M21 7L3 17M9 3l3 2 3-2M9 21l3-2 3 2',contrato:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5',venda:'M4 14L14 4l6 6-10 10zM9 9l6 6M12 12h.01',balon:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5l4 3-1.500 5h-5L8 11zM12 3v5M16 11l5-2M14.500 16l3 4M9.500 16l-3 4M8 11L3 9',firma:'M3 20h18M5 16l10-10 3 3L8 19H5z',camiseta:'M8 3l-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4a5 4 0 01-8 0z',microfono:'M9 3h6v10H9zM5 11a7 7 0 0014 0M12 18v4',radar:'M12 3a9 9 0 109 9M12 7a5 5 0 105 5M12 12l8-8',llave:'M14 4a6 6 0 11-5 8l-6 6v3h4v-3h3v-3l2-2M16 8h.01',maleta:'M3 8h18v12H3zM9 8V4h6v4',pesa:'M2 12h20M5 7v10M8 5v14M16 5v14M19 7v10',cronometro:'M12 6a8 8 0 100 16 8 8 0 000-16zm0 4v4l3 2M10 2h4M12 2v4',llama:'M12 2c1 5 7 7 7 13a7 7 0 01-14 0c0-4 3-5 3-8 2 1 3 3 3 5 2-2 2-6 1-10z',trofeo:'M7 3h10v6a5 5 0 01-10 0zM7 5H3c0 4 2 6 5 6M17 5h4c0 4-2 6-5 6M12 14v4M8 21h8M9 18h6'};
const objeto=(k,t)=>ARTE.has(`objetos/${k}.png`)?`<img class="obimg" src="objetos/${k}.png" alt="" style="--t:${t||48}px">`:`<span class="obimg trazo" style="--t:${t||48}px"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${OBJ_ICO[k]||OBJ_ICO.balon}"/></svg></span>`;
/* escena protagonista: fondo ilustrado si existe; si no, el estadio de La Jaula. Siempre con un dato gigante. */
function heroe(claves,o){
  const f=[].concat(claves).map(k=>`fondos/${k}.webp`).find(x=>ARTE.has(x));
  return `<section class="heroe ${o.cls||''}">${f?`<img class="hfondo" src="${f}" alt="">`:`<svg class="hfondo" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${estadio()}${hierba()}</svg>`}
  <div class="hin">${o.escudo||''}${o.dato!==undefined?`<b class="hdato" ${typeof o.dato==='number'?`data-n="${o.dato}" data-p="${o.pre||''}"`:''}>${o.pre||''}${typeof o.dato==='number'?num(o.dato):o.dato}</b>`:''}<span class="hlbl">${o.label||''}</span>${o.sub?`<small>${o.sub}</small>`:''}</div></section>`;
}
function animarDatos(){
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.hdato[data-n]').forEach(e=>{const n=+e.dataset.n,p=e.dataset.p;if(quieto||n<5)return;let t0;const de=n*.6;const f=t=>{t0=t0||t;const k=Math.min(1,(t-t0)/700);e.textContent=p+num(de+(n-de)*(1-(1-k)*(1-k)));if(k<1&&e.isConnected)requestAnimationFrame(f);};requestAnimationFrame(f);});
}

/* ---------- modal propio (nada de diálogos del navegador) ---------- */
function modal(titulo,cuerpo,botones){
  cerrarModal();
  const d=document.createElement('div');d.className='velo';d.innerHTML=`<div class="panel caja" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="hd"><h2>${titulo}</h2></div>${cuerpo}${botones.map((b,i)=>`<button type="button" class="btn wide ${b.cls||''}" data-m="${i}">${b.t}</button>`).join('')}</div>`;
  d.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){const x=botones[+b.dataset.m];cerrarModal();if(x.fn){x.fn();FX='in';pintar();scrollTo(0,0);}}else if(e.target===d)cerrarModal();});
  document.body.appendChild(d);d.querySelector('button').focus();
}
function cerrarModal(){const v=document.querySelector('.velo');if(v)v.remove();}
const preguntar=(titulo,texto,si,fn)=>modal(titulo,`<p class="sit">${texto}</p>`,[{t:si,cls:'pri',fn},{t:'Cancelar'}]);
const avisar=(titulo,texto)=>modal(titulo,`<p class="sit">${texto}</p>`,[{t:'Entendido',cls:'pri'}]);

/* ---------- sonido y confeti ---------- */
const SND={ctx:null,on:(()=>{try{return localStorage.getItem('gaffer.jaula.snd')!=='0';}catch(e){return true;}})()};
function sonar(k){
  if(!SND.on)return;
  try{
    const C=SND.ctx||(SND.ctx=new (window.AudioContext||window.webkitAudioContext)()),t=C.currentTime;C.resume();
    const tono=(f,ini,dur,tipo,vol,f2)=>{const o=C.createOscillator(),g=C.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t+ini);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+ini+dur);g.gain.setValueAtTime(vol,t+ini);g.gain.exponentialRampToValueAtTime(.001,t+ini+dur);o.connect(g).connect(C.destination);o.start(t+ini);o.stop(t+ini+dur);};
    const ruido=(ini,dur,vol,frec)=>{const b=C.createBuffer(1,C.sampleRate*dur,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/d.length);const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=frec;f.Q.value=.7;g.gain.value=vol;s.connect(f).connect(g).connect(C.destination);s.start(t+ini);};
    if(k==='silbato'){tono(2300,0,.18,'square',.05);tono(2350,.24,.4,'square',.05);}
    if(k==='gol'){ruido(0,1.6,.45,900);tono(392,.05,.2,'triangle',.12);tono(523,.2,.2,'triangle',.12);tono(784,.35,.5,'triangle',.12);}
    if(k==='bien'){tono(660,0,.09,'triangle',.1);tono(990,.08,.14,'triangle',.1);}
    if(k==='mal'){tono(220,0,.25,'sawtooth',.06,110);}
    if(k==='sello'){tono(140,0,.25,'sine',.4,60);ruido(0,.12,.5,300);}
    if(k==='toque'){tono(520,0,.04,'square',.03);}
  }catch(e){}
}
function confeti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const d=document.createElement('div');d.className='confeti';d.setAttribute('aria-hidden','true');
  d.innerHTML=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#2fbf84','#e8c468','#f3ecda','#2aa9a0'][i%4]};animation-delay:${Math.random()*.5}s;animation-duration:${1.6+Math.random()*1.4}s;transform:rotate(${Math.random()*360}deg)"></i>`).join('');
  document.body.appendChild(d);setTimeout(()=>d.remove(),3500);
}

/* ---------- gráfica de línea ---------- */
function linea(vals,o){
  if(vals.length<2)return '';
  const min=Math.min(...vals),max=Math.max(...vals),r=max-min||1,X=i=>8+i*(304/(vals.length-1)),Y=v=>{const k=(v-min)/r;return 12+(o.inv?k:1-k)*66;};
  const pts=vals.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' '),a=vals[0],b=vals[vals.length-1],d=+(b-a).toFixed(1),mejor=o.inv?d<0:d>0;
  return `<div class="graf"><div class="gtop"><span>${o.t}</span><b>${o.pre||''}${num1(b)}</b><em class="${d===0?'':mejor?'good':'bad'}">${d===0?'=':`${mejor?'▲':'▼'} ${Math.abs(d)}`}</em></div>
  <svg viewBox="0 0 320 90" role="img" aria-label="${o.t}: de ${a} a ${b}"><path d="M8 78H312M8 45H312M8 12H312"/><polygon points="8,86 ${pts} 312,86"/><polyline points="${pts}" pathLength="1"/><circle cx="${X(vals.length-1)}" cy="${Y(b)}" r="4"/></svg></div>`;
}
const num1=v=>Number.isInteger(v)?num(v):(+v).toFixed(1);
const meta=(m)=>`<div class="metap"><div><b>${esc(m.t)}</b><small>${m.d}</small></div><div class="bar acc"><i style="width:${Math.max(3,Math.min(100,m.v/m.max*100))}%"></i></div></div>`;

/* ---------- progreso ---------- */
function vProgreso(){
  const log=G.log||[],pj=log.filter(x=>x.n!==undefined),P=G.pro;
  const media=pj.length?pj.reduce((s,x)=>s+x.n,0)/pj.length:0,gan=pj.filter(x=>x.w===1).length;
  const a0=G.atr0||G.atr,atrs=JA.ATR.filter(a=>G.pos==='POR'||a!=='porteria').map(a=>({a,v:G.atr[a],d:+(G.atr[a]-a0[a]).toFixed(1)})).sort((x,y)=>y.v-x.v);
  const rk=log.filter(x=>x.r).map(x=>x.r);
  return `<div class="tiles">${[['Media',JA.media(G)],['Partidos',G.partidos],['Goles',G.goles],['Asistencias',P?P.total.a+P.st.a:G.asis||0],['Nota media',G.partidos?(G.notas/G.partidos).toFixed(1):'—'],['Ganados',pj.length?`${gan}/${pj.length}`:'—']].map(([t,v])=>`<div class="tile"><small>${t}</small><b>${v}</b></div>`).join('')}</div>`
    +card('Lo siguiente',JA.metasCerca(G).map(meta).join(''))
    +card('Tu evolución',linea(log.map(x=>x.m),{t:'Media'})+(rk.length?linea(rk,{t:'Ranking de academia',inv:true,pre:'#'}):'')+(pj.length?linea(pj.map(x=>x.n),{t:'Nota por partido'}):''))
    +card('Atributos · cambio desde que llegaste',atrs.map(x=>`<div class="atrd"><span>${JA.ATRN[x.a]}</span><div class="bar ${x.v>=65?'':x.v>=55?'mid':'low'}"><i style="width:${x.v}%"></i></div><b>${num1(x.v)}</b><em class="${x.d>0?'good':x.d<0?'bad':''}">${x.d>0?'+'+x.d:x.d<0?x.d:'='}</em></div>`).join(''))
    +(pj.length?card('Últimos partidos',pj.slice(-6).reverse().map(x=>`<div class="kv"><span><i class="res ${x.w===1?'v':x.w===0?'e':'d'}">${x.w===1?'G':x.w===0?'E':'P'}</i> ${esc(x.e)}</span><b>${x.n}${x.g?` · ${x.g} gol${x.g>1?'es':''}`:''}${x.a?` · ${x.a} asist.`:''}</b></div>`).join('')):'');
}

/* ---------- rankings ---------- */
const bandera2=p=>typeof flag==='function'&&JA.CC&&JA.CC[p]?flag(JA.CC[p],12):'';
function filaRk(x){
  const a=JA.acad(x.acad),abierta=V.rk===x.r;
  return `<li class="${x.yo?'yo':x.riv?'riv':x.fuera?'out':''}"><button type="button" data-a="fila" data-v="${x.r}" aria-expanded="${abierta}"><b>${num(x.r)}</b>${acEsc(x.acad,30)}<span class="quien">${esc(x.n)}<small>${bandera2(x.pais)} ${JA.POS[x.pos].n}${x.riv?' · compañero':''}</small></span><strong>${x.media}</strong>${x.yo?'<em>TÚ</em>':''}</button>
  ${abierta&&a?`<div class="ficha-rk"><b class="sincrest">${esc(a.nombre)}</b><span>${esc(JA.sede(a.slug))} · ${esc(a.filo)}</span><span>${esc(x.pais)} · media ${x.media} (${x.yo?'tú':x.media>JA.media(G)?`${x.media-JA.media(G)} más que tú`:`${JA.media(G)-x.media} menos que tú`})</span></div>`:''}</li>`;
}
function vRanking(){
  if(G.pro)return vLiga();
  if(!G.acad)return heroe(['fase-0'],{dato:'?',label:'Sin ranking todavía',sub:'Se abre cuando firmas con una academia.'})+ticker(G.ticker);
  const R=JA.filas(G,RK,RKP),a=JA.acad(G.acad);
  const titulo={acad:a.nombre,cont:JA.CONT[a.cont],global:'Mundo'}[RK];
  const log=(G.log||[]).filter(x=>x.r),sube=log.length>1?log[log.length-2].r-log[log.length-1].r:0,corte=JA.corte(G);
  const pct=r=>Math.max(1,Math.min(99,(1-(r-1)/(R.total-1))*100));
  let meta_='';
  if(RK==='acad'&&G.fase<=4)meta_=G.rank>corte?`Sube <b>${G.rank-corte}</b> puestos para entrar al corte de Los Cinco (#${corte}).`:`Dentro del corte de Los Cinco. Te quedan <b>${corte-G.rank}</b> de margen.`;
  else meta_=R.mio===1?'Vas primero.':R.mio<=10?'Estás entre los diez mejores.':`Te faltan <b>${num(R.mio-10)}</b> puestos para el top 10.`;
  const top=R.filas.slice(0,3),resto=R.filas.filter(x=>x.r>3&&Math.abs(x.r-R.mio)<=5),cabeza=R.filas.filter(x=>x.r>3&&x.r<=10&&Math.abs(x.r-R.mio)>5);
  return `<div class="seg3">${[['acad','Academia'],['cont','Continente'],['global','Mundial']].map(([k,n])=>`<button type="button" data-a="rk" data-v="${k}" class="${RK===k?'on':''}">${n}<small>#${num(JA.pos(G,k))}</small></button>`).join('')}</div>`
    +heroe([`academia-${a.slug}`],{cls:'bajo',escudo:RK==='acad'?acEsc(a.slug,58):'',dato:R.mio,pre:'#',label:`de ${num(R.total)} · ${esc(titulo)}`,sub:`Puesto ${R.puesto} entre los ${JA.POS[G.pos].pl}${sube?` · ${sube>0?'▲ subiste':'▼ bajaste'} ${Math.abs(sube)} en el último partido`:''}`})
    +card('',`<div class="regla"><i style="width:${pct(R.mio)}%"></i>${RK==='acad'&&G.fase<=4?`<u style="left:${pct(corte)}%"><span>corte</span></u>`:''}<b style="left:${pct(R.mio)}%">TÚ</b></div><div class="rlbl"><span>#${num(R.total)}</span><span>#1</span></div><p class="metatxt">${meta_}</p>`)
    +`<p class="sub c2">El puesto se gana con puntos en tus partidos. La media es el nivel de atributos: por eso no van en orden exacto.</p>`
    +`<div class="subnav">${[['','Todos'],...Object.entries(JA.POS).map(([k,x])=>[k,x.pl[0].toUpperCase()+x.pl.slice(1)])].map(([k,n])=>`<button type="button" data-a="rkpos" data-v="${k}" class="${RKP===k?'on':''}">${n}</button>`).join('')}</div>`
    +`<div class="podio">${[1,0,2].map(i=>{const x=top[i];return x?`<button type="button" class="p${i+1}" data-a="fila" data-v="${x.r}">${acEsc(x.acad,i?38:50)}<span>${esc(x.n.split(' ')[0])}<br>${esc(x.n.split(' ').slice(1).join(' '))}</span><small>${bandera2(x.pais)} ${x.media}</small><i>${x.r}º</i></button>`:'';}).join('')}</div>`
    +(top.some(x=>x.r===V.rk)?`<ol class="rank2">${filaRk(top.find(x=>x.r===V.rk))}</ol>`:'')
    +(resto.length?card('Tu zona',`<div class="rhead"><span>Puesto · jugador</span><span>Media</span></div><ol class="rank2">${resto.map(filaRk).join('')}</ol>`):'')
    +(cabeza.length?card('La parte de arriba',`<ol class="rank2">${cabeza.map(filaRk).join('')}</ol>`):'')
    +card('Tus compañeros',JA.lugares(G).map((r,i)=>[G.rivales[i],r]).sort((a,b)=>a[1]-b[1]).map(([x,r])=>{return `<div class="kv"><span>${bandera2(x.pais)} ${esc(x.n)} «${esc(x.apodo)}»</span><b class="${r<G.rank?'bad':'good'}">#${r} · ${r<G.rank?'te supera':'detrás de ti'}</b></div>`;}).join(''))
    +ticker(G.ticker);
}

/* ---------- vida personal ---------- */
const animoTxt=n=>n>=85?'En las nubes':n>=65?'Bien':n>=45?'Normal':n>=25?'Bajo':'Muy mal';
function vVida(){
  if(G.pro)JA.GENTE[6][1]='Tu entrenador';else JA.GENTE[6][1]='Director de la academia';
  const v=JA.vida(G),an=JA.animo(G),ef=Math.round((an-60)/10);
  const S=JA.soc(G),buzon=S.buzon;
  const mensajes=card(buzon.length?`Mensajes · ${buzon.length}`:'Mensajes',buzon.length?buzon.map((x,i)=>{const d=JA.MSJ.find(z=>z[0]===x.id);return `<div class="msj"><small>${esc(JA.nombreChat(G,x.k,x.q))}</small><p class="globo">${esc(x.t)}</p>${d[4].map((o,j)=>`<button type="button" class="resp" data-a="responder" data-v="${i}:${j}">${esc(JA.txt(G,o[0],x.c,x.q))}<span class="chips">${JA.efTxt(o[1]).map(chip).join('')}</span></button>`).join('')}</div>`;}).join('')+'<p class="sub c2">Si no contestas en tres partidos, se enfría.</p>':'<p class="sub">Nada nuevo. Te escriben según lo que pasa en la cancha.</p>');
  return msg(V.msg)+mensajes+heroe([`cuarto-${G.pro||G.rank<=35?4:G.rank<=100?3:G.rank<=200?2:1}`],{dato:an,label:`Ánimo · ${animoTxt(an)}`,sub:ef?`${ef>0?'+':'−'}${Math.abs(ef)}% en todas tus jugadas`:'Sin efecto en tus jugadas'})
    +`<div class="tiles"><div class="tile"><small>Dinero</small><b>${v.dinero>=1e6?JA.dolar(v.dinero):'$'+num(v.dinero)}</b></div><div class="tile"><small>Seguidores</small><b>${num(v.seg)}</b></div><div class="tile"><small>Tiempo libre</small><b>${v.libres}/2</b></div></div>`
    +card('Tu tiempo libre',`<div class="planes">${JA.PLANES.map(p=>`<button type="button" class="plan" data-a="plan" data-v="${p[0]}" ${v.libres<1||v.dinero<p[2]?'disabled':''}>${objeto(p[3],40)}<span><b>${p[1]}</b><small>${p[2]?`$${p[2]} · `:''}${JA.efTxt(p[4]).join(' · ')}</small></span></button>`).join('')}</div>`)
    +card('Tu gente · toca para ver la conversación',JA.GENTE.map(([k,rol,grupo])=>{const n=v.rel[k],nom=JA.nombreRel(G,k),h=S.hist[k]||[],etapa=n>=85?'Inseparables':n>=65?'Muy cerca':n>=45?'Bien':n>=25?'Distantes':'Rota';return `<button type="button" class="persona" data-a="chat" data-v="${k}" aria-expanded="${V.chat===k}"><span class="ini">${esc(nom.replace(/^Tu /,'').slice(0,2).toUpperCase())}</span><div><b>${esc(nom)}</b><small>${k==='mama'||k==='papa'?grupo:rol} · ${etapa}</small><div class="bar ${n>=60?'':n>=35?'mid':'low'}"><i style="width:${n}%"></i></div></div><em>${n}</em></button>${V.chat===k?`<div class="hilo">${h.length?h.slice(-10).map(x=>`<p class="globo ${x.yo?'yo':''}">${x.q&&!x.yo?`<small>${esc(x.q)}</small>`:''}${esc(x.t)}</p>`).join(''):'<p class="sub">Todavía no hay mensajes.</p>'}${k!=='mentor'?`<div class="renom"><input id="nom_${k}" maxlength="18" value="${esc(v.nom[k]||nom)}" aria-label="Nombre de este contacto">${btn('Guardar nombre','renombrar',k,'')}</div>`:''}</div>`:''}`;}).join(''))
    +((G.decisiones||[]).length?card('Lo que has decidido',G.decisiones.slice(0,6).map(x=>`<p class="s">${esc(x)}</p>`).join('')):'');
}
function vDecision(){
  const v=JA.vida(G),p=v.pend,d=JA.DECIS.find(x=>x[0]===p.id),quien=JA.nombreRel(G,d[1]);
  if(p.tipo==='eco'){const e=d[4][p.op][3];return rotulo('!','Consecuencia',`Por lo que decidiste`)+card('',`<div class="dec">${objeto(d[2],84)}<p class="sit">${esc(JA.textoD(G,e[1]))}</p><div class="chips">${JA.efTxt(e[2]).map(chip).join('')}</div></div>${btn('Seguir','decidir','0','pri lg wide')}`);}
  return rotulo('?','Decide',esc(quien))+card('',`<div class="dec">${objeto(d[2],84)}<p class="sit">${esc(JA.textoD(G,d[3]))}</p></div>${d[4].map((o,i)=>`<button type="button" class="eleccion" data-a="decidir" data-v="${i}"><b>${esc(JA.textoD(G,o[0]))}</b><span class="chips">${JA.efTxt(o[1]).map(chip).join('')}${o[3]?'<span class="chip luego">puede volver más tarde</span>':''}</span></button>`).join('')}`);
}
const chip=t=>`<span class="chip ${/−|baja/.test(t)!==/Fatiga/.test(t)?'mal':'bien'}">${t}</span>`;
