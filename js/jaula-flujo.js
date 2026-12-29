"use strict";
/* La Jaula · flujo sin pantalla: fases, Sótano, eventos, subasta y carrera profesional. Cada función devuelve la vista siguiente. */
JA.CLUBS=[];
JA.FASES=['Pruebas Globales','La Puerta','Liguilla','Duelos','Los Cinco','Selección continental','Liga de Estilos','Mundial de Academias','Prueba Final'];
JA.SELLOS=['','Doce marcados en un cuarto y un balón. Quien quede marcado cuando el contador llegue a cero, se va.','Grupo de cinco, cuatro partidos. Pasas si quedas top 2, si eres el mejor de tu equipo o si promedias 7.4 sin quedar último.','Primero tu reto. Luego 2v2, 3v3 y 4v4 con robo de compañero. Dos derrotas seguidas y fuera.','Un partido contra cinco estrellas y tres de prueba. Solo sigue el corte del ranking de tu academia.','La Sub-20 de tu continente. Manda el ranking continental: de él depende que seas titular.','Filosofía contra filosofía. Cinco jornadas ante otras academias, con semanas de dos bloques.','Copa entre academias de todo el mundo. Tres partidos.','Cumples 18. Tres partidos ante ojeadores de clubes reales, con pujas en vivo después de cada uno.'];
JA.VIVOS=[300,300,240,170,100,60,45,30,20];
JA.corte=g=>g.dif==='historia'?70:g.dif==='dura'?25:35;
JA.BIG=['España','Inglaterra','Italia','Alemania','Francia'];

JA.empezar=function(g){
  if(g.pos2)JA.POS[g.pos2].clave.forEach(a=>{if(a!=='porteria')g.atr[a]=Math.min(72,g.atr[a]+3);});
  g.fase=0;return {t:'pruebas'};
};
JA.fase=function(g,f){
  g.fase=f;g.paso=0;JA.nuevaSemana(g);JA.evolucionar(g);g.tabla={g:0,notas:0,j:0,derr:0};
  if(f>1)JA.eliminados(g,JA.VIVOS[f]);
  g.hitos.push(`Fase ${f}: ${JA.FASES[f]} · ranking #${g.rank}`);
  if(f===2){const eq=['Celda Norte','Bloque Sur','Ala Este','Ala Oeste'];g.grupo={t:[{n:'Tu equipo',pts:0,yo:true},...eq.map(n=>({n,pts:0}))],mates:JA.barajar(g.rivales).slice(0,4).map(x=>({n:x.n,nota:0}))};}
  return {t:'sello',fase:f,texto:JA.SELLOS[f],sig:f};
};
JA.seguirSello=function(g){
  if(g.fase===1)return {t:'puerta',q:{turno:1,mio:false,a:JA.pick(g.rivales).n,msg:'El balón cae en el centro del cuarto.',marc:0}};
  if(g.fase===3&&g.paso===0&&g.arma2===null)return {t:'arma2'};
  return {t:'semana'};
};
JA.arma2=function(g,i){g.arma2=i;const a=JA.POS[g.pos].armas[i];g.atr[a[1]]=Math.min(g.pot,g.atr[a[1]]+4);g.atr[a[2]]=Math.min(g.pot,g.atr[a[2]]+4);return {t:'reto',x:{i:0,ok:0}};};

/* Puerta: 8 turnos */
JA.puerta=function(g,q,op){
  const a=g.atr;let p;
  if(q.mio){p=op==='pega'?a.control+18:a.tiro;if(JA.r()*100<p){q.mio=false;q.msg='Te la quitaste de encima.';if(op==='mejor'){JA.ego(g,10);g.pts+=8;q.msg='Se la estrellaste al favorito. El cuarto enmudece.';}}else q.msg='Fallas. Sigues marcado.';}
  else{p=op==='lejos'?a.velocidad+22:op==='quieto'?a.temple+18:45;if(op==='pedir'){JA.ego(g,6);g.pts+=4;}
    if(JA.r()*100>p){q.mio=true;q.msg='El balón te alcanza. Estás marcado.';}else q.msg=op==='pedir'?'La pides y nadie se atreve.':'Sigues libre.';}
  q.turno++;q.a=JA.pick(g.rivales).n;
  if(q.turno<=8)return {t:'puerta',q};
  JA.rank(g);
  if(q.mio)return JA.eliminar(g,'Quedaste marcado en La Puerta.');
  const v=JA.fase(g,2);v.texto='Sobreviviste a La Puerta: ocho turnos y no te quedaste marcado. '+v.texto;return v;
};
JA.reto=function(g,x,tope){
  const k=JA.POS[g.pos].armas[g.arma][1],ok=JA.r()*100<g.atr[k]+(tope?-10:10);x.i++;
  if(ok){x.ok++;if(tope){g.pts+=6;JA.ego(g,4);}}x.msg=ok?'Dentro.':'Fallas.';JA.rank(g);
  if(x.i<5)return {t:'reto',x};
  return x.ok>=2?{t:'aviso',titulo:'Reto superado',texto:`${x.ok} de 5. Pasas a los duelos.`,sig:{t:'semana'}}:JA.eliminar(g,`Solo ${x.ok} de 5 en el reto individual.`);
};

JA.eliminar=function(g,motivo){
  JA.tic(g,`Eliminado: ${g.nombre} (${JA.POS[g.pos].n})`);
  const chicos=JA.CLUBS.filter(c=>c.division>=3&&c.pais===g.pais),todos=JA.CLUBS.filter(c=>c.division>=3);
  const club=JA.pick(chicos.length?chicos:todos.length?todos:[{nombre:'Atlético del Barrio',slug:'',division:3,pais:g.pais,colores:['#444444','#dddddd']}]);
  if(g.dif==='dura'&&g.fase>=3)return {t:'aviso',titulo:'Fin en La Jaula',texto:`${motivo} Sin segunda oportunidad: aquí termina tu carrera.`,sig:{t:'fuera'}};
  if(g.repechaje||g.dif==='dura')return {t:'aviso',titulo:'Fin en La Jaula',texto:`${motivo} La puerta se cierra. ${club.nombre} te ofrece tu primer contrato: la carrera sigue desde abajo.`,sig:{t:'bajo',club}};
  g.faseCaida=Math.max(1,g.fase);g.sotano=1;g.paso=0;g.meta={notas:0,acc:0,j:0};g.club=club;JA.nuevaSemana(g);g.hitos.push(`Cayó al Sótano en ${JA.FASES[g.fase]}`);
  return {t:'aviso',sotano:true,titulo:'Al Sótano',texto:`${motivo} Fichas por ${club.nombre}. Siete partidos y tres metas: nota media 6.6, 10 jugadas de arma o ego ganadas, y 55 de relación con el técnico. Con 2 de 3 juegas el repechaje. Solo hay uno.`,sig:{t:'semana'}};
};
JA.metas=g=>[['Nota media 6.6',g.meta.j?(g.meta.notas/g.meta.j).toFixed(1):'–',g.meta.j&&g.meta.notas/g.meta.j>=6.6],['10 jugadas ganadas',g.meta.acc,g.meta.acc>=10],['Técnico 55',g.dt,g.dt>=55]];

JA.rivalDe=function(g){
  const f=g.fase,p=g.paso;
  if(g.pro)return JA.proRival(g);
  if(g.sotano)return {titulo:`El Sótano · partido ${p+1} de 7`,rival:52};
  if(f===2)return {titulo:`Liguilla · vs ${g.grupo.t[p+1].n}`,rival:55+p};
  if(f===3)return {titulo:`Duelo ${['2v2','3v3','4v4'][g.tabla.g]}`,rival:58+g.tabla.g*2,n:6};
  if(f===4)return p===0?{titulo:'Contra las cinco estrellas',rival:68,tipo:'final',n:8}:{titulo:`Prueba ${p} de 3`,rival:63};
  if(f===5){const tit=JA.titularCont(g);return {titulo:`Selección de ${JA.CONT[JA.miCont(g)]} · ${tit?'titular':'entras de cambio'}`,rival:67,n:tit?8:5,tipo:'final'};}
  if(f===6){const a=JA.liga(g)[p];return {titulo:`Jornada ${p+1} de 5 · vs ${a.nombre}`,vs:a.slug,rival:66+p};}
  if(f===7){const a=JA.mundial(g)[p];return {titulo:`Mundial de Academias · vs ${a.nombre}`,vs:a.slug,rival:69+p*2,n:8,tipo:'final'};}
  return {titulo:`Prueba Final · partido ${p+1} de 3`,rival:70+p*2,n:8,tipo:'final'};
};
JA.titularCont=g=>JA.puesto(g,'cont')<=11*JA.ambito(g,'cont').K;
JA.liga=function(g){const m=JA.miCont(g),l=JA.ACADEMIAS.filter(a=>a.slug!==g.acad);return l.filter(a=>a.cont===m).concat(l.filter(a=>a.cont!==m)).slice(0,5);};
JA.mundial=function(g){const m=JA.miCont(g),l=JA.ACADEMIAS.filter(a=>a.cont!==m);return [0,1,2].map(i=>l[JA.hash(g.seed,900+i*5)%(l.length-3)+i]);};
JA.calendario=function(g){
  if(g.pro)return g.pro.cal.map((k,i)=>({t:k.n,hecho:i<g.pro.i,hoy:i===g.pro.i}));
  const n=g.sotano?7:[0,0,4,3,4,1,5,3,3][g.fase],hechos=g.fase===3&&!g.sotano?g.tabla.g:g.paso;
  const extra={2:'Cumpleaños de '+g.rivales[1].n,3:'Visita de ojeadores',4:'Evaluación del director',7:'Ojeadores de todo el mundo',8:'Puja en vivo tras cada partido'};
  const out=Array.from({length:n},(_,i)=>({t:g.sotano?`Partido ${i+1}`:g.fase===3?`Duelo ${['2v2','3v3','4v4'][i]}`:g.fase===6?`Jornada ${i+1}`:g.fase===7?['Octavos','Semifinal','Final'][i]:`Partido ${i+1}`,hecho:i<hechos,hoy:i===hechos}));
  if(!g.sotano&&extra[g.fase])out.push({t:extra[g.fase],nota:true});
  return out;
};

/* ---------- eventos ---------- */
JA.evento=function(g,cat,sig){
  const l=JA.EVENTOS[cat],u=g.usadosEv[cat]||(g.usadosEv[cat]=[]);
  if(u.length>=l.length)u.length=0;
  let i;do{i=JA.int(0,l.length-1);}while(u.includes(i));u.push(i);
  const [a,b]=JA.barajar(g.rivales);
  return {t:'evento',cat,i,a:a.n,b:b.n,sig:sig||{t:'semana'}};
};
JA.textoEv=(v,s)=>s.replace(/\{r2\}/g,v.b).replace(/\{r\}/g,v.a);
JA.elegirEv=function(g,v,k){
  const e=JA.EVENTOS[v.cat][v.i],[txt,ef]=e.o[k];let cod=ef;
  /* elegir su tema acerca más: la primera respuesta amistosa vale +8 */
  const res=JA.fx(g,cod,JA.rival(g,v.a));
  if(k===2&&!ef.includes('q')&&v.cat==='conv'){JA.quim(g,v.a,-6);}
  return Object.assign({},v.sig,{msg:`${JA.textoEv(v,txt)}: ${res||'nada cambia'}`});
};
JA.semana=function(g,id){
  if(id==='conv'){g.bloques++;return JA.evento(g,g.pro?'pro':'conv',{t:'semana'});}
  return {t:'semana',msg:JA.accion(g,id)};
};
JA.despuesDe=function(g,r,sig){
  if(!sig||sig.t!=='semana'&&sig.t!=='subasta'&&sig.t!=='sello')return sig;
  if(r.tipo==='final'&&JA.r()<.8)return {t:'prensa',i:JA.int(0,JA.PRENSA.length-1),sig};
  if(JA.r()>.5)return sig;
  const x=JA.r(),cat=g.pro?(x<.6?'pro':x<.8?'prensa':'vida'):x<.1?'vida':(r.nota<6.3||(g.rank>150&&x<.45))?'presion':(x<.35&&g.fama>10)?'prensa':'rival';
  return JA.evento(g,cat,sig);
};
JA.prensa=function(g,v,k){const [,...o]=JA.PRENSA[v.i].split('|'),[txt,ef]=o[k].split('>');const res=JA.fx(g,ef);return Object.assign({},v.sig,{msg:`${txt} ${res}`});};

/* ---------- tras cada partido ---------- */
JA.tras=function(g,r){return JA.despuesDe(g,r,JA.avanzar(g,r));};
JA.avanzar=function(g,r){
  if(g.pro)return JA.proTras(g,r);
  const t=g.tabla;
  if(g.sotano){
    g.meta.j++;g.meta.notas+=r.nota;g.meta.acc+=r.exitos;g.paso++;
    if(g.paso<7)return {t:'semana'};
    const n=JA.metas(g).filter(m=>m[2]).length;g.sotano=0;g.repechaje=true;
    if(n>=2&&g.sinAcademia){g.atr.temple=Math.min(99,g.atr.temple+4);g.superviviente=true;g.ofertas=JA.ofertasAcademia(g).slice(0,2).map(o=>Object.assign(o,{rank:300,rol:'Último de la fila'}));return {t:'ofertas',ofertas:g.ofertas,repechaje:true,msg:'Repechaje ganado: dos academias te abren la puerta, como último.'};}
    if(n>=2){g.atr.temple=Math.min(99,g.atr.temple+4);g.superviviente=true;g.ini=300;g.pts=20;JA.rank(g);
      const v=JA.fase(g,Math.max(2,g.faseCaida));v.texto='Repechaje ganado. Vuelves al fondo del ranking con el rasgo Superviviente (temple +4). '+v.texto;return v;}
    return {t:'aviso',titulo:'No hay regreso',texto:`Cumpliste ${n} de 3 metas. ${g.club.nombre} no te suelta: aquí eres el que volvió de La Jaula. Tu carrera empieza aquí.`,sig:{t:'bajo',club:g.club}};
  }
  t.j++;t.notas+=r.nota;g.paso++;
  if(g.fase===2){
    const T=g.grupo.t,op=T[g.paso],yo=T[0];
    if(r.gana){yo.pts+=3;}else if(r.empate){yo.pts++;op.pts++;}else op.pts+=3;
    for(const [a,b] of [[[1,2],[3,4]],[[1,3]],[[2,4],[1,4]],[[2,3]]][g.paso-1]){const x=JA.r();if(x<.4)T[a].pts+=3;else if(x<.8)T[b].pts+=3;else{T[a].pts++;T[b].pts++;}}
    g.grupo.mates.forEach(m=>m.nota+=5.6+JA.r()*1.8);
    if(g.paso<4)return {t:'semana'};
    const media=t.notas/4,pos=1+T.slice(1).filter(x=>x.pts>yo.pts).length,ultimo=T.slice(1).every(x=>x.pts>yo.pts),mejor=g.grupo.mates.every(m=>media>m.nota/4);
    if(pos<=2||mejor||(media>=7.4&&!ultimo)){const v=JA.fase(g,3);v.texto=`Quedaste ${pos}º del grupo con ${media.toFixed(1)} de media. `+v.texto;return v;}
    return JA.eliminar(g,`Liguilla: ${pos}º del grupo y ${media.toFixed(1)} de nota media.`);
  }
  if(g.fase===3){
    if(r.gana){t.g++;t.derr=0;return {t:'robo',op:JA.barajar(g.rivales.filter(x=>!g.hitos.includes(`Robó a ${x.n} en duelos`))).slice(0,3).map(x=>x.n),ultimo:t.g>=3};}
    if(!r.empate&&++t.derr>=2)return JA.eliminar(g,'Dos derrotas seguidas en los duelos.');
    const s=JA.socio(g);
    if(s&&!r.empate){const d=g.pers==='lider'||g.pers==='estratega'?-10:10;JA.ego(g,d);s.quim-=20;return {t:'aviso',titulo:'Te robaron a tu socio',texto:`${s.n} se va con el otro equipo. Ego ${d>0?'+':'−'}10.`,sig:{t:'semana'}};}
    return {t:'semana',msg:r.empate?'Empate: se repite el duelo.':'Una derrota más seguida y te vas.'};
  }
  if(g.fase===4){
    if(g.paso<4)return {t:'semana'};
    if(g.rank<=JA.corte(g))return JA.fase(g,5);
    return JA.eliminar(g,`Quedaste #${g.rank}; el corte de Los Cinco era #${JA.corte(g)}.`);
  }
  if(g.fase===5)return JA.fase(g,6);
  if(g.fase===6)return g.paso<5?{t:'semana'}:JA.fase(g,7);
  if(g.fase===7)return g.paso<3?{t:'semana'}:JA.fase(g,8);
  if(g.paso>=3)return {t:'subasta',ofertas:JA.pujas(g,4,r),final:true};
  let riesgo='';
  if(g.paso===2&&JA.r()<.12){g.fat=JA.clamp(g.fat+30,0,100);g.bajon=(g.bajon||1)*.9;riesgo='Esperar tuvo precio: molestia muscular y tu valor baja 10%.';}
  return {t:'subasta',ofertas:JA.pujas(g,3,r),jornada:g.paso,msg:riesgo,sig:{t:'semana'}};
};
JA.robar=function(g,n,ultimo){
  const x=JA.rival(g,n),fijo=JA.relacion(x)==='rival';JA.quim(g,x,14);g.hitos.push(`Robó a ${n} en duelos`);
  if(ultimo){const v=JA.fase(g,4);v.texto=`Te llevas a ${n}. Ya son cinco. `+v.texto;return v;}
  if(fijo){JA.ego(g,5);return {t:'aviso',titulo:'Historia de rivalidad',texto:`${n} no quería venir. «Voy a jugar contigo hasta que pueda jugar contra ti». Ego +5.`,sig:{t:'semana'}};}
  return {t:'semana',msg:`${n} ahora juega contigo.`};
};
/* ---------- subasta ---------- */
JA.NECESITA={POR:'un portero',DFC:'un central',LAT:'un lateral',MCD:'un contención',MED:'un medio',EXT:'un extremo',DEL:'un delantero'};
/* ---------- carrera profesional ---------- */
JA.proRival=function(g){const P=g.pro,k=P.cal[P.i],t=JA.titular(g);return {titulo:`${k.n} · ${t?'titular':'entras de cambio'}`,rival:Math.round(k.r+Math.max(0,JA.media(g)-66)*.85),n:t?(k.tipo==='final'?8:6):4,tipo:k.tipo};};
JA.proTras=function(g,r){
  const P=g.pro,k=P.cal[P.i];P.st.pj++;P.st.g+=r.goles;P.st.a+=r.asis;P.st.sum+=r.nota;P.i++;
  if(k.copa&&r.gana)P.copa=true;if(k.cont&&r.gana)P.cont=true;
  if(k.sel&&!g.hitos.includes('Debut en selección'))g.hitos.push('Debut en selección');
  P.moral=JA.clamp(P.moral+(r.nota>=7?5:r.nota<6?-6:0),0,100);P.capitan=JA.clamp(P.capitan+(r.gana?3:-1),0,100);
  if(r.lesion||(g.fat>85&&JA.r()<.3)){const n=JA.int(1,2),de=P.i;P.i=Math.min(P.cal.length,P.i+n);JA.perdidos(g,de,P.i);g.fat=40;const parte=JA.pick(['desgarro leve','esguince de tobillo','sobrecarga en el aductor','golpe en la rodilla']);
    if(P.i<P.cal.length)return {t:'aviso',titulo:'Parte médico',texto:`${parte[0].toUpperCase()+parte.slice(1)}: te pierdes ${n} ${n>1?'partidos clave':'partido clave'} y vuelves de forma progresiva.`,sig:{t:'semana'}};}
  return P.i<P.cal.length?{t:'semana'}:JA.cierre(g);
};
/* agente: cada petición puede salir o enfriar la oferta */
JA.negociar=function(g,v,i,k){
  const o=v.ofertas[i];if(o.pedido)return v;o.pedido=true;
  const ok=JA.r()<(k==='sueldo'?.55:k==='minutos'?.65:.5)+(g.fama-30)/300;
  if(ok){if(k==='sueldo'){o.sueldo=Math.round(o.sueldo*1.2/100)*100;o.res='Aceptan subir 20%.';}if(k==='minutos'){o.minutos=true;o.res='Prometen minutos de titular.';}if(k==='clausula'){o.clausula=true;o.res='Cláusula alta firmada: tu fama sube al firmar.';}}
  else if(!o.renovar&&JA.r()<.3){o.caida=true;o.res='Se molestan y retiran la oferta.';}else o.res='No ceden.';
  return v;
};
JA.VIDA={casa:['Casa',['Departamento propio','Casa para tu familia','Residencia con cancha'],[400000,1500000,6000000],'moral +12'],coche:['Coche',['Compacto','Deportivo','Edición de colección'],[150000,900000,3000000],'fama +8, moral +4'],fund:['Fundación',['Escuelita en tu barrio','Becas','Fundación continental'],[600000,2000000,8000000],'fama +10, capitán +8']};
JA.comprar=function(g,k){
  const P=g.pro,n=P.vida[k],costo=JA.VIDA[k][2][n];if(n>=3||P.dinero<costo)return 'No te alcanza.';
  P.dinero-=costo;P.vida[k]++;
  if(k==='casa')P.moral=Math.min(100,P.moral+12);if(k==='coche'){g.fama=Math.min(100,g.fama+8);P.moral=Math.min(100,P.moral+4);}if(k==='fund'){g.fama=Math.min(100,g.fama+10);P.capitan=Math.min(100,P.capitan+8);}
  return `${JA.VIDA[k][1][n]}: ${JA.VIDA[k][3]}.`;
};
