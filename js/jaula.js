"use strict";
/* La Jaula · fases y pantallas. Las fases usan el motor de jaula-motor.js */
const KEY='gaffer.jaula';
let G=null,V={t:'inicio'},CLUBS=[];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const guardar=()=>{try{localStorage.setItem(KEY,JSON.stringify({G,V}));}catch(e){}};
const cargar=()=>{try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.G&&j.G.v===1){G=j.G;V=j.V;}}catch(e){}};
const btn=(txt,a,v,cls)=>`<button class="b ${cls||''}" data-a="${a}" data-v="${v===undefined?'':esc(v)}">${txt}</button>`;
const card=(h,body)=>`<section class="c">${h?`<h2>${h}</h2>`:''}${body}</section>`;
const FASES=['Origen','La Puerta','Liguilla','Duelos','Los Cinco','Sub-20','Liga de Estilos','Mundo'];

/* ---------- flujo ---------- */
function ir(t,extra){V=Object.assign({t},extra||{});}
function aviso(titulo,texto,sig){ir('aviso',{titulo,texto,sig});}
function empezarFase(f){
  G.fase=f;G.paso=0;JA.nuevaSemana(G);G.tabla={g:0,notas:0,j:0,dg:0,derr:0};
  const T={1:['La Puerta','Doce juveniles en un cuarto y un balón. Quien quede marcado al terminar el turno 8 se va. El balón avisa a quién persigue.'],
   2:['Liguilla','Cuatro partidos. Pasas con 2 victorias y nota media de 6.5, o con 1 victoria y nota media de 7.4.'],
   3:['Duelos','Primero tu reto individual. Luego 2v2, 3v3 y 4v4: al ganar robas un compañero. Dos derrotas seguidas te eliminan.'],
   4:['Los Cinco','Un partido contra estrellas y tres de prueba. Solo quedan los 35 mejores del ranking.'],
   5:['Selección Sub-20','El partido que miran los ojeadores. Ocho jugadas.'],
   6:['Liga de Estilos','Elige una escuela. Cinco jornadas y, después de cada una, los clubes pujan por ti.'],
   7:['Mundo','Copa continental Sub-20, Intercontinental y Mundial Sub-20. Luego firmas tu debut.']}[f];
  if(f===6)return ir('escuela',{texto:T[1]});
  aviso(T[0],T[1],f===1?'puerta':f===3?'reto':'semana');
}
function siguienteRival(){
  const f=G.fase,p=G.paso;
  if(G.sotano)return {titulo:`El Sótano · partido ${p+1} de 7`,rival:53};
  if(f===2)return {titulo:`Liguilla · partido ${p+1} de 4`,rival:55+p};
  if(f===3)return {titulo:['2v2','3v3','4v4'][G.tabla.g]||'4v4',rival:58+G.tabla.g*2,n:4+G.tabla.g};
  if(f===4)return p===0?{titulo:'Contra las cinco estrellas',rival:68}:{titulo:`Prueba ${p} de 3`,rival:63};
  if(f===5)return {titulo:G.rank<=60?'Sub-20 continental · titular':'Sub-20 continental · entras de cambio',rival:68,n:G.rank<=60?8:5};
  if(f===6)return {titulo:`${G.escuela} · jornada ${p+1} de 5`,rival:67+p};
  return {titulo:['Copa continental Sub-20','Intercontinental','Mundial Sub-20'][p],rival:70+p*2,n:8};
}
function eliminar(motivo){
  if(G.repechaje||G.dif==='dura'){G.fin='Te eliminaron. '+motivo;return ir('fin');}
  G.faseCaida=G.fase;G.sotano=1;G.paso=0;G.meta={notas:0,acc:0,j:0};JA.nuevaSemana(G);
  const chicos=CLUBS.filter(c=>c.division>=3&&c.pais===G.pais),c=JA.pick(chicos.length?chicos:CLUBS.filter(c=>c.division>=3));
  G.club=c||{nombre:'Atlético del Barrio',slug:''};
  aviso('Eliminado… al Sótano',`${motivo} Fichas por ${G.club.nombre}. Siete partidos: cumple 2 de 3 metas (nota media 6.6, 3 goles o asistencias o 8 acciones ganadas, química media 35) y regresas. Solo hay un repechaje.`,'semana');
}
function trasPartido(r){
  G.tabla=G.tabla||{g:0,notas:0,j:0,derr:0};const t=G.tabla;
  if(G.sotano){
    G.meta.j++;G.meta.notas+=r.nota;G.meta.acc+=r.goles*3+r.asis*3+(r.nota>=6.6?1:0);G.paso++;
    if(G.paso<7)return ir('semana');
    const n=(G.meta.notas/7>=6.6)+(G.meta.acc>=8)+(JA.quimMedia(G)>=35);G.sotano=0;G.repechaje=true;
    if(n>=2){G.trazos.length<3&&G.trazos.push('El Sótano');G.ini=300;G.pts=15;JA.rank(G);const f=G.faseCaida;empezarFase(f<2?2:f);V.texto='Volviste del Sótano con el rasgo de supervivencia. Entras al fondo del ranking. '+V.texto;return;}
    G.fin=`Cumpliste ${n} de 3 metas. No vuelves a La Jaula, pero haces carrera en ${G.club.nombre}: el capitán que nadie vio venir.`;return ir('fin');
  }
  t.j++;t.notas+=r.nota;G.paso++;
  if(G.fase===2){
    if(r.gana)t.g++;
    if(G.paso<4)return ir('semana');
    const media=t.notas/4;
    if((t.g>=2&&media>=6.5)||(media>=7.4&&t.g>0))return empezarFase(3);
    return eliminar(`Liguilla: ${t.g} victorias y nota media ${media.toFixed(1)}.`);
  }
  if(G.fase===3){
    if(r.gana){t.g++;t.derr=0;const x=JA.pick(JA.RIVALES)[0];JA.quim(G,x,10);G.robado=x;if(t.g>=3)return empezarFase(4);return aviso('Ganaste el duelo',`Robas a ${x} para tu equipo.`,'semana');}
    if(++t.derr>=2)return eliminar('Dos derrotas seguidas en los duelos.');
    const socio=Object.keys(G.quim).find(k=>G.quim[k]>=70);
    if(socio){JA.ego(G,G.pers==='lider'?-10:10);G.quim[socio]-=20;return aviso('Te robaron a un socio',`${socio} se va con el otro equipo. Tienes una oportunidad más.`,'semana');}
    return aviso('Derrota','Una más seguida y te vas.','semana');
  }
  if(G.fase===4){
    if(G.paso<4)return ir('semana');
    if(G.rank<=corte())return empezarFase(5);
    return eliminar(`Quedaste #${G.rank}; el corte era #${corte()}.`);
  }
  if(G.fase===5)return empezarFase(6);
  if(G.fase===6){G.ofertas=ofertas(3);return ir('ofertas',{parcial:G.paso<5});}
  if(G.paso<3)return ir('semana');
  G.ofertas=ofertas(4);ir('ofertas',{final:true});
}
const corte=()=>G.dif==='historia'?90:G.dif==='dura'?35:50;
function ofertas(n){
  const nivel=G.rank<=10?1:G.rank<=50?2:3,media=G.tabla.j?G.tabla.notas/G.tabla.j:6.5;
  const factor=Math.min(2.2,Math.max(.6,(1+(50-G.rank)/100)*(media/6.5)*(1+G.fama/250)));
  const ligas=nivel===1?['España','Inglaterra','Italia','Alemania','Francia']:null;
  let pool=CLUBS.filter(c=>nivel===3?c.division<=2:c.division===1&&(!ligas||ligas.includes(c.pais)));
  const out=[];
  while(out.length<n&&pool.length){const c=JA.pick(pool);pool=pool.filter(x=>x!==c);
    const base=(c.division===1?(['España','Inglaterra','Italia','Alemania','Francia'].includes(c.pais)?900:350):120);
    out.push({c,sueldo:Math.round(base*factor*(.8+JA.r()*.4))*100,rol:nivel===1?'Rotación':nivel===2?'Titular en proyecto':'Titular'});}
  return out;
}

/* ---------- pantallas ---------- */
const escudo=(c,t)=>`<span class="es" style="--t:${t||40}px"><b>${esc((c.nombre||'?').slice(0,2).toUpperCase())}</b>${c.slug?`<img src="escudos/${c.slug}.png" alt="" onerror="this.remove()">`:''}</span>`;
function avatar(p,pelo,t){return `<svg width="${t}" height="${t}" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="#0e3b41" stroke="#c9a227" stroke-width="2"/><path d="M13 56q3-16 17-16t17 16z" fill="#00c8b4"/><circle cx="30" cy="27" r="13" fill="${p}"/><path d="M16 27q-2-19 14-19t14 19q-5-9-14-10t-14 10z" fill="${pelo}"/><circle cx="25" cy="28" r="1.8" fill="#111"/><circle cx="35" cy="28" r="1.8" fill="#111"/></svg>`;}
const barra=(n,v,cls)=>`<div class="br"><span>${n}</span><i><u class="${cls||''}" style="width:${Math.min(100,v)}%"></u></i><em>${Math.round(v)}</em></div>`;
function cabecera(){
  if(!G||V.t==='crear'||V.t==='inicio')return '';
  return `<div class="hud">${avatar(G.piel,G.pelo,44)}<div><b>${esc(G.nombre)}</b><small>${JA.POS[G.pos].n} · ${esc(JA.POS[G.pos].armas[G.arma][0])} N${G.nivel}</small></div>
  <div class="rk"><b>#${G.rank}</b><small>#${JA.rankPos(G)} en tu puesto</small></div></div>
  <div class="hud2">${barra('Ego',G.ego,'eg')}${barra('Fatiga',G.fat,G.fat>60?'al':'')}<small>${G.sotano?'El Sótano':FASES[G.fase]}</small></div>`;
}
let F=null;
function formNuevo(){F={nombre:'',apodo:'',pais:'México',num:9,pos:'DEL',arma:0,pers:'frio',dif:'normal',altura:178,pie:'Derecho',cel:'Puño al cielo',piel:'#c99468',pelo:'#2b2018',extra:{}};ir('crear');}
const sel=(id,lista,v)=>`<select id="f_${id}">${lista.map(o=>{const [k,n]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(n)}</option>`;}).join('')}</select>`;
const campo=(t,h)=>`<label><span>${t}</span>${h}</label>`;
const restantes=()=>30-Object.values(F.extra).reduce((a,b)=>a+b,0);
function vCrear(){
  const p=JA.POS[F.pos];
  return card('Tu jugador',`<div class="av">${avatar(F.piel,F.pelo,96)}</div>
  ${campo('Nombre',`<input id="f_nombre" maxlength="24" value="${esc(F.nombre)}">`)}${campo('Apodo',`<input id="f_apodo" maxlength="18" value="${esc(F.apodo)}">`)}
  <div class="g2">${campo('País',sel('pais',JA.PAISES,F.pais))}${campo('Número',`<input id="f_num" type="number" min="1" max="99" value="${F.num}">`)}
  ${campo('Posición',sel('pos',Object.entries(JA.POS).map(([k,x])=>[k,x.n]),F.pos))}${campo('Arma',sel('arma',p.armas.map((a,i)=>[i,a[0]]),F.arma))}
  ${campo('Personalidad',sel('pers',Object.entries(JA.PERS).map(([k,x])=>[k,x[0]]),F.pers))}${campo('Pierna',sel('pie',['Derecho','Izquierdo','Ambidiestro'],F.pie))}
  ${campo('Estatura (cm)',`<input id="f_altura" type="number" min="160" max="200" value="${F.altura}">`)}${campo('Celebración',sel('cel',['Puño al cielo','Silencio a la grada','Deslizada de rodillas','Salto y giro','Señalar el escudo'],F.cel))}
  ${campo('Piel',sel('piel',[['#f0cfb0','Clara'],['#c99468','Media'],['#9a6440','Morena'],['#5e3b27','Oscura']],F.piel))}${campo('Pelo',sel('pelo',[['#2b2018','Negro'],['#6b4423','Castaño'],['#d9b25c','Rubio'],['#a8432a','Rojo'],['#e8e8e8','Platinado'],['#2f6fd0','Azul']],F.pelo))}</div>
  <p class="s">${JA.PERS[F.pers][1]}</p>
  ${campo('Dificultad',sel('dif',[['historia','Historia'],['normal','Normal'],['dura','Sin segunda oportunidad']],F.dif))}`)
  +card(`Puntos libres: ${restantes()}`,JA.ATR.filter(a=>F.pos==='POR'||a!=='porteria').map(a=>`<div class="st"><span>${JA.ATRN[a]}</span>${btn('−','menos',a,'mini')}<em>+${F.extra[a]||0}</em>${btn('+','mas',a,'mini')}</div>`).join('')+'<p class="s">Ningún atributo pasa de 72 al crear.</p>')
  +btn('Entrar a la historia','crear','','pr');
}
const ACC=[['fisico','Físico','+atributo físico · fatiga +15'],['tecnica','Técnica','+atributo técnico · fatiga +15'],['arma','Arma','+15 puntos de arma · fatiga +15'],['video','Video del rival','+radar · fatiga +5'],['conv','Convivencia','química y eventos'],['descanso','Descanso','baja la fatiga'],['extra','Entrenar extra','doble efecto · fatiga +35']];
function vSemana(){
  const max=JA.bloques(G),libres=max-G.bloques,o=siguienteRival(),p=JA.POS[G.pos],w=p.armas[G.arma];
  const ficha=[...new Set([...p.clave,w[1],w[2],'control','vision','temple','resistencia'])].map(a=>barra(JA.ATRN[a],G.atr[a])).join('');
  const quim=JA.RIVALES.map(([n,a])=>barra(`${n} «${a}»`,G.quim[n])).join('');
  return (V.msg?`<p class="msg">${esc(V.msg)}</p>`:'')
  +(libres>0?card(`Tu semana · ${libres} ${libres===1?'bloque':'bloques'}`,ACC.filter(a=>!(a[0]==='conv'&&G.sinConv)).map(a=>btn(`<b>${a[1]}</b><small>${a[2]}</small>`,'accion',a[0])).join('')):'')
  +btn(`Jugar: ${esc(o.titulo)}`,'jugar','','pr')
  +`<details><summary>Ficha y relaciones</summary>${card('Atributos',ficha)}${card('Química',quim)}<p class="s">Tu trance despierta cuando ${JA.detonante(G)}. Fama ${G.fama}. Rasgos: ${G.trazos.join(', ')||'ninguno'}.</p></details>`;
}
function vPartido(){
  const m=V.m,marc=`<div class="mk"><span>${esc(m.titulo)}</span><b>${m.mio} – ${m.suyo}</b><span>Nota ${Math.max(1,Math.min(10,m.nota)).toFixed(1)}</span></div>`;
  if(m.i>=m.n)return marc+card('Fin de las jugadas',`<p>${esc(m.hist[m.hist.length-1])}</p>${btn('Ver resultado','final','','pr')}`);
  const s=JA.POS[G.pos].sit[m.sits[m.i]],r=JA.radar(G,m),pA=JA.prob(G,m,'a');
  const pista=r===0?'':r===1?'Radar: algo se mueve a tu favor o en tu contra… '+(pA>=50?'ves hueco.':'está cerrado.'):`Radar: la jugada de arma ronda el ${Math.round(pA/10)*10} %.`;
  const ops=[['s',s[2]],['a',s[3]],['e',s[4]]].map(([k,t])=>btn(`<b>${esc(t)}</b><small>${JA.OPC[k].n}${r===2?' · ~'+Math.round(JA.prob(G,m,k)/10)*10+' %':''}</small>`,'opcion',k,'op-'+k)).join('');
  return marc+(m.hist.length?`<p class="msg">${esc(m.hist[m.hist.length-1])}</p>`:(m.lesion?'<p class="msg">Llegas tocado por la fatiga: juegas con molestias.</p>':''))
  +card(`Jugada ${m.i+1} de ${m.n}${m.trance>0?' · TRANCE':''}`,`<p class="sit">${esc(s[0])}</p><p class="s">Te acompaña ${esc(m.companero)}; enfrente, ${esc(m.rivalNombre)}.</p>${pista?`<p class="rad">${pista}</p>`:''}${ops}`);
}
function vPuerta(){
  const q=V.q;
  return card(`La Puerta · turno ${q.t} de 8`,`<p class="sit">${q.mio?'⚠️ ¡El balón es tuyo! Estás marcado.':`El balón persigue a ${esc(q.a)}.`}</p>${q.msg?`<p class="s">${esc(q.msg)}</p>`:''}
  ${q.mio?btn('<b>Pegarle al más cercano</b><small>control</small>','puerta','pega')+btn('<b>Tiro potente al mejor</b><small>tiro · arriesgado, sube ego</small>','puerta','mejor')
        :btn('<b>Alejarte</b><small>velocidad</small>','puerta','lejos')+btn('<b>Quedarte quieto</b><small>temple</small>','puerta','quieto')+btn('<b>Pedir el balón</b><small>ego puro</small>','puerta','pedir')}`);
}
function jugarPuerta(op){
  const q=V.q,a=G.atr;let p=0;
  if(q.mio){p=op==='pega'?a.control+15:a.tiro-5;if(JA.r()*100<p){q.mio=false;q.msg='Te la quitaste de encima.';if(op==='mejor'){JA.ego(G,10);G.pts+=8;}}else q.msg='Fallaste. Sigues marcado.';}
  else{p=op==='lejos'?a.velocidad+20:op==='quieto'?a.temple+15:45;if(op==='pedir'){JA.ego(G,6);G.pts+=4;}
    if(JA.r()*100>p){q.mio=true;q.msg='El balón te alcanza.';}else q.msg='Sigues libre.';}
  q.t++;q.a=JA.pick(JA.RIVALES)[0];
  if(q.t>8){JA.rank(G);if(q.mio)return eliminar('Quedaste marcado en La Puerta.');return aviso('Pasaste La Puerta','Ya eres parte de La Jaula. Te asignan el cuarto del fondo.','intro2');}
}
const ORIGEN=[['Tu entrenador juvenil te deja en la banca.',['Entrenar solo hasta noche',{atr:'resistencia',ego:5}],['Preguntarle qué te falta',{atr:'vision'}]],
 ['Final del torneo local, último minuto.',['Jugártela tú',{ego:8,atr:'tiro'}],['Jugar con el equipo',{atr:'pase'}]],
 ['Un visor te observa desde la grada.',['Lucirte',{fama:8,ego:5}],['Jugar como siempre',{atr:'temple'}]],
 ['Llega una carta negra: La Jaula te espera.',['Aceptar sin pensarlo',{ego:8}],['Hablarlo en casa',{atr:'temple'}]]];
function vista(){
  switch(V.t){
  case 'inicio':return card('La Jaula','<p>Trescientos juveniles del continente. Un programa. Tú llegas casi al fondo del ranking.</p>'+(G?btn(`Continuar con ${esc(G.nombre)}`,'continuar','','pr'):'')+btn('Nuevo jugador','nuevo','',G?'':'pr'));
  case 'crear':return vCrear();
  case 'origen':{const e=ORIGEN[G.paso];return card(`Origen · ${G.paso+1} de 4`,`<p class="sit">${e[0]}</p>${btn(e[1][0],'origen',1)}${btn(e[2][0],'origen',2)}`);}
  case 'aviso':return card(V.titulo,`<p>${esc(V.texto)}</p>${btn('Seguir','seguir','','pr')}`);
  case 'puerta':return vPuerta();
  case 'reto':{const x=V.x;return card(`Reto individual · ${JA.POS[G.pos].ret}`,`<p class="sit">Intento ${x.i+1} de 5 · aciertos ${x.ok} (necesitas 2)</p>${x.msg?`<p class="s">${x.msg}</p>`:''}${btn('<b>Con calma</b><small>más fácil</small>','reto','calma')}${btn('<b>A tope</b><small>difícil, vale ranking y ego</small>','reto','tope')}`);}
  case 'semana':return vSemana();
  case 'evento':{const e=JA.EVENTOS[V.e];return card('Convivencia',`<p class="sit">${esc(e[0].replace('{r}',V.r))}</p>${e.slice(1).map((o,i)=>btn(esc(o[0].replace('{r}',V.r)),'evento',i+1)).join('')}`);}
  case 'partido':return vPartido();
  case 'resultado':{const r=V.r;return card(r.gana?'Victoria':r.empate?'Empate':'Derrota',`<div class="big">${r.mio} – ${r.suyo}</div><p>Nota <b>${r.nota}</b> · ${r.goles} goles · ${r.asis} asistencias</p><p>Ranking ${r.pts>=0?'subes':'bajas'} ${Math.abs(r.pts)} puntos: ahora <b>#${G.rank}</b>.</p>${btn('Seguir','seguirR','','pr')}`);}
  case 'escuela':return card('Liga de Estilos',`<p>${esc(V.texto)}</p>${JA.ESCUELAS.map(e=>btn(e,'escuela',e)).join('')}`);
  case 'ofertas':return card(V.final?'Tu debut: elige club':'Pujas de la jornada',(G.ofertas||[]).map((o,i)=>`<div class="of">${escudo(o.c,48)}<div><b>${esc(o.c.nombre)}</b><small>${esc(o.c.pais)} · ${o.rol} · $${o.sueldo.toLocaleString('es-MX')}/sem</small></div>${V.final?btn('Firmar','firmar',i,'mini'):''}</div>`).join('')||'<p>Nadie pujó esta vez.</p>')
    +(V.final?'':btn(V.parcial?'Esperar otra jornada':'Ir al Mundo','esperar','','pr'));
  case 'fin':return card(G.firmado?'¡Debut firmado!':'Fin del camino',(G.firmado?`<div class="av">${escudo(G.firmado.c,120)}</div><p class="sit">${esc(G.nombre)} «${esc(G.apodo)}», #${G.num} de ${esc(G.firmado.c.nombre)}.</p>`:`<p class="sit">${esc(G.fin||'')}</p>`)+`<p class="s">${G.partidos} partidos · ${G.goles} goles · ranking final #${G.rank}</p>${btn('Nuevo jugador','nuevo','','pr')}`);
  }
  return '';
}
function pintar(){$('app').innerHTML=cabecera()+vista();guardar();}

function accion(a,v){
  if(a==='nuevo'){if(G&&V.t==='inicio'&&!confirm('Se reemplaza tu jugador actual de La Jaula. ¿Seguro?'))return;formNuevo();}
  else if(a==='continuar'){ir(V.prev?V.prev.t:'semana',V.prev||{});}
  else if(a==='mas'){if(restantes()>0)F.extra[v]=(F.extra[v]||0)+2>30?30:(F.extra[v]||0)+Math.min(2,restantes());}
  else if(a==='menos'){F.extra[v]=Math.max(0,(F.extra[v]||0)-2);}
  else if(a==='crear'){G=JA.nuevo(F);G.paso=0;ir('origen');}
  else if(a==='origen'){const e=ORIGEN[G.paso][+v];JA.aplicar(G,e[1],JA.RIVALES[0][0]);G.subida=0;G.usados={};G.paso++;if(G.paso>3)empezarFase(1);}
  else if(a==='seguir'){const s=V.sig;if(s==='puerta')ir('puerta',{q:{t:1,a:JA.RIVALES[1][0],mio:false,msg:''}});else if(s==='reto')ir('reto',{x:{i:0,ok:0}});else if(s==='intro2')empezarFase(2);else ir('semana');}
  else if(a==='puerta')jugarPuerta(v);
  else if(a==='reto'){const x=V.x,k=JA.POS[G.pos].clave[0],ok=JA.r()*100<G.atr[k]+(v==='tope'?-12:8);x.i++;if(ok){x.ok++;if(v==='tope'){G.pts+=6;JA.ego(G,4);}}x.msg=ok?'¡Dentro!':'Fallaste.';JA.rank(G);
    if(x.i>=5){if(x.ok>=2)aviso('Reto superado',`${x.ok} de 5. Pasas a los duelos.`,'semana');else eliminar(`Solo ${x.ok} de 5 en el reto individual.`);}}
  else if(a==='accion'){
    if(v==='conv'){G.bloques++;let e;do{e=Math.floor(JA.r()*JA.EVENTOS.length);}while(G.eventos.includes(e)&&G.eventos.length<JA.EVENTOS.length);
      if(G.eventos.length>=JA.EVENTOS.length)G.eventos=[];G.eventos.push(e);ir('evento',{e,r:JA.pick(JA.RIVALES)[0]});}
    else ir('semana',{msg:JA.accion(G,v,G.bloques===JA.bloques(G)-1)});}
  else if(a==='evento'){const o=JA.EVENTOS[V.e][+v];ir('semana',{msg:JA.aplicar(G,o[1],V.r)||'Nada cambia.'});}
  else if(a==='jugar')ir('partido',{m:JA.partido(G,siguienteRival())});
  else if(a==='opcion'){if(V.m.i<V.m.n)JA.jugar(G,V.m,v);}
  else if(a==='final')ir('resultado',{r:JA.fin(G,V.m)});
  else if(a==='seguirR'){const r=V.r;JA.nuevaSemana(G);trasPartido(r);}
  else if(a==='escuela'){G.escuela=v.split(' ')[0];const at={Española:'pase',Inglesa:'velocidad',Italiana:'defensa',Alemana:'resistencia',Francesa:'potencia'}[G.escuela];if(at)G.atr[at]=Math.min(99,G.atr[at]+3);ir('semana',{msg:`Escuela ${G.escuela}: ${JA.ATRN[at]} +3.`});}
  else if(a==='esperar'){if(V.parcial)ir('semana');else empezarFase(7);}
  else if(a==='firmar'){G.firmado=G.ofertas[+v];ir('fin');}
  pintar();if(a!=='mas'&&a!=='menos')scrollTo(0,0);
}
function leerForm(){
  if(!F||V.t!=='crear')return;
  for(const k of ['nombre','apodo','pais','num','pos','arma','pers','dif','altura','pie','cel','piel','pelo']){const e=$('f_'+k);if(e)F[k]=['num','arma','altura'].includes(k)?+e.value:e.value;}
  F.altura=Math.max(160,Math.min(200,F.altura||178));F.num=Math.max(1,Math.min(99,F.num||9));
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;leerForm();accion(b.dataset.a,b.dataset.v);});
document.addEventListener('change',e=>{if(V.t!=='crear'||!e.target.id.startsWith('f_'))return;const k=e.target.id.slice(2);leerForm();if(k==='pos'){F.arma=0;F.extra={};}if(['pos','piel','pelo','pers'].includes(k))pintar();});
async function arrancar(){
  cargar();if(G&&V.t!=='inicio'&&V.t!=='crear')V={t:'inicio',prev:V};else if(V.t!=='inicio')V={t:'inicio'};
  pintar();
  try{CLUBS=(await (await fetch('clubes-gaffer.json')).json()).clubes;}catch(e){}
}
arrancar();
