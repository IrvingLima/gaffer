"use strict";
/* La Jaula · motor (sin pantalla): reglas, fases y números. Guardado propio, no toca las partidas de Gaffer. */
const JA={};
JA.ATR=['velocidad','potencia','resistencia','salto','control','pase','regate','tiro','defensa','porteria','vision','temple'];
JA.ATRN={velocidad:'Velocidad',potencia:'Potencia',resistencia:'Resistencia',salto:'Salto',control:'Control',pase:'Pase',regate:'Regate',tiro:'Tiro',defensa:'Defensa',porteria:'Portería',vision:'Visión',temple:'Temple'};
/* posición: armas [nombre, atributo, atributo], situaciones [texto, atributo, segura, arma, ego, tipo si sale bien (arma/ego)] */
JA.POS={
 POR:{n:'Portero',clave:['porteria','salto'],armas:[['Reflejos','porteria','velocidad'],['Mando de área','salto','temple'],['Saque largo','pase','potencia']],ret:'Racha de tiros del portero virtual',
  sit:[['Disparo raso al primer palo','porteria','Bloquear al centro','Estirada de reflejo','Salir a achicar','atajada'],['Centro cerrado al área chica','salto','Quedarte en la línea','Salir a descolgar','Volar entre todos','alto'],['Mano a mano con el delantero','porteria','Aguantar de pie','Cubrir el ángulo','Lanzarte a sus pies','atajada'],['Balón en tus manos, rival desordenado','pase','Jugar en corto','Saque al extremo','Saque de área a área','saque'],['Penal en contra','temple','Ir a tu lado fuerte','Leer su carrera','Quedarte en el centro','atajada']]},
 DFC:{n:'Central',clave:['defensa','salto'],armas:[['Anticipación','defensa','vision'],['Juego aéreo','salto','potencia'],['Salida limpia','pase','control']],ret:'Aguantar oleadas de atacantes',
  sit:[['El nueve recibe de espaldas','defensa','Contenerlo','Anticipar','Barrida limpia','despeje'],['Córner en contra','salto','Marcar a tu hombre','Atacar el balón','Ganar y lanzar la contra','aereo'],['Contra rival, dos contra uno','velocidad','Retroceder','Cortar el pase','Ir al choque','despeje'],['Presión alta sobre ti','pase','Despejar lejos','Pase filtrado','Salir regateando','salida'],['Pelotazo largo a tu espalda','velocidad','Cubrir el hueco','Medir el salto','Dejarlo en fuera de juego','aereo']]},
 LAT:{n:'Lateral',clave:['velocidad','pase'],armas:[['Zancada','velocidad','resistencia'],['Centro','pase','control'],['Motor','resistencia','defensa']],ret:'Ida y vuelta contra reloj',
  sit:[['Tienes la banda libre','velocidad','Apoyar y tocar','Ganar la línea','Meterte al área','centro'],['El extremo rival te encara','defensa','Aguantar','Cerrarle su pierna buena','Robar de frente','duelo'],['Llegas al fondo','pase','Pase atrás','Centro tenso','Centro de rabona','centro'],['Cambio de juego hacia ti','control','Controlar y esperar','Control orientado','Volea de primeras','centro'],['Contra en tu banda','resistencia','Volver a tu zona','Carrera de cobertura','Anticipar arriba','duelo']]},
 MCD:{n:'Contención',clave:['defensa','vision'],armas:[['Robo','defensa','potencia'],['Lectura','vision','defensa'],['Pase de ruptura','pase','vision']],ret:'Cortar líneas de pase',
  sit:[['Su diez gira entre líneas','defensa','Temporizar','Robar limpio','Ir a morder','robo'],['Buscan un pase filtrado','vision','Cerrar el carril','Cortar el pase','Interceptar y salir','corte'],['Sales con balón bajo presión','control','Tocar atrás','Girar y superar línea','Caño al primero','corte'],['Segunda jugada en la frontal','potencia','Despejar','Ganar el rebote','Disparar de lejos','robo'],['Contraataque rival','velocidad','Replegar','Falta táctica a tiempo','Perseguir y robar','robo']]},
 MED:{n:'Medio',clave:['vision','pase'],armas:[['Visión','vision','pase'],['Control orientado','control','regate'],['Tiro lejano','tiro','potencia']],ret:'Circuito de pases con presión',
  sit:[['Recibes entre líneas','vision','Jugar a un toque','Pase al espacio','Pase sin mirar','pase'],['Te presionan dos','control','Proteger y tocar','Salir con el giro','Sombrero','pase'],['Balón suelto a 25 metros','tiro','Abrir a la banda','Tiro colocado','Misil a la escuadra','gol'],['Contra a favor','pase','Pausar el juego','Lanzar al delantero','Conducir y definir','pase'],['Pierden la salida','defensa','Ocupar tu zona','Robar arriba','Robar y disparar','recuperacion']]},
 EXT:{n:'Extremo',clave:['regate','velocidad'],armas:[['Regate','regate','control'],['Velocidad','velocidad','resistencia'],['Diagonal','tiro','regate']],ret:'Duelos 1v1 encadenados',
  sit:[['Uno contra uno en banda','regate','Frenar y apoyar','Encarar por fuera','Doble bicicleta','regate'],['Balón al espacio','velocidad','Controlar y esperar','Ganar en carrera','Picar sobre el portero','gol'],['Llegas a línea de fondo','pase','Retrasar','Centro al punto penal','Entrar y definir sin ángulo','asistencia'],['Recortas hacia dentro','tiro','Tocar al medio','Rosca al segundo palo','Romper la red','gol'],['Tres defensas te rodean','control','Proteger el balón','Pared y desmarque','Eliminar a los tres','asistencia']]},
 DEL:{n:'Delantero',clave:['tiro','potencia'],armas:[['Remate','tiro','control'],['Desmarque','velocidad','vision'],['Potencia','potencia','salto']],ret:'Meter goles contra reloj',
  sit:[['Centro al área','salto','Bajarla al compañero','Cabezazo picado','Chilena','gol'],['Quedas solo ante el portero','tiro','Asegurar al palo','Definir cruzado','Vaselina','gol'],['Recibes de espaldas','potencia','Descargar','Girar sobre el central','Autopase y disparo','gol'],['Corres al hueco','velocidad','Aguantar la línea','Desmarque de ruptura','Ir solo contra dos','gol'],['Rebote en la frontal','control','Tocar y moverte','Volea','Regatear a todos','gol']]}
};
JA.PUNTOS={gol:5,asistencia:4,regate:4,pase:4,recuperacion:4,robo:4,corte:4,centro:4,duelo:4,aereo:4,despeje:4,salida:4,atajada:4,alto:4,saque:4};
JA.OPC={s:{n:'Segura',mod:15,ok:.15,ko:-.25,ro:1,rk:0},a:{n:'De arma',mod:0,ok:.45,ko:-.30,ro:0,rk:0},e:{n:'De ego',mod:-15,ok:.90,ko:-.45,ro:5,rk:-3}};
JA.PERS={frio:['Frío','+temple · química sube más lento'],explosivo:['Explosivo','ego rápido · el trance pide ego 60'],estratega:['Estratega','+visión · −potencia'],lider:['Líder','química rápida · ego sube más lento']};
JA.PAISES=['México','Argentina','Brasil','Colombia','Uruguay','Chile','Perú','Ecuador','Paraguay','EE. UU.','Canadá','Costa Rica'];
JA.RIVALES=[['Dante Uribe','El Cuchillo'],['Renzo Paz','Zorro'],['Thiago Moura','Relámpago'],['Iker Salvatierra','El Muro'],['Caleb Stone','Iceman'],['Nahuel Ferreyra','Fiera']];
JA.ESCUELAS=['Española (pase)','Inglesa (ritmo)','Italiana (orden)','Alemana (presión)','Francesa (físico)'];

JA.r=Math.random;
JA.pick=a=>a[Math.floor(JA.r()*a.length)];
JA.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
JA.media=g=>{const p=JA.POS[g.pos],w=p.armas[g.arma];const k=[...p.clave,w[1],w[2],'temple','vision','control','resistencia'];return Math.round(k.reduce((s,a)=>s+g.atr[a],0)/k.length);};

JA.nuevo=function(o){
  const atr={};JA.ATR.forEach(a=>atr[a]=50+Math.floor(JA.r()*6));
  if(o.pos!=='POR')atr.porteria=30;
  const w=JA.POS[o.pos].armas[o.arma];atr[w[1]]+=8;atr[w[2]]+=8;
  Object.entries(o.extra||{}).forEach(([a,n])=>atr[a]+=n);
  const alto=JA.clamp(((o.altura||178)-178)/22,-1,1),def=o.pos==='POR'||o.pos==='DFC',ban=o.pos==='EXT'||o.pos==='LAT';
  atr.salto+=Math.round(alto*(def?10:5));atr.velocidad-=Math.round(alto*(ban?10:5));
  if(o.pers==='frio')atr.temple+=6;if(o.pers==='estratega'){atr.vision+=6;atr.potencia-=5;}
  JA.ATR.forEach(a=>atr[a]=JA.clamp(atr[a],25,72));
  const g={v:1,nombre:o.nombre||'Sin nombre',apodo:o.apodo||'El Nuevo',pais:o.pais||'México',num:o.num||9,pos:o.pos,arma:o.arma,pers:o.pers||'frio',dif:o.dif||'normal',
    altura:o.altura||178,pie:o.pie||'Derecho',cel:o.cel||'Puño al cielo',piel:o.piel||'#c99468',pelo:o.pelo||'#2b2018',
    atr,pot:75+Math.floor(JA.r()*21),ego:30,fat:0,fama:0,ap:0,nivel:1,trazos:[],pts:0,fase:0,paso:0,bloques:0,subida:0,usados:{},quim:{},devora:{},eventos:[],log:[],sotano:0,repechaje:false,partidos:0,goles:0,video:false};
  JA.RIVALES.forEach(x=>g.quim[x[0]]=20+Math.floor(JA.r()*15));
  g.ini=g.dif==='dura'?280+Math.floor(JA.r()*21):JA.clamp(Math.round(300-(JA.media(g)-50)*7),220,300);
  g.rank=g.ini;return g;
};
JA.rank=g=>g.rank=JA.clamp(Math.round(g.ini-g.pts),1,300);
JA.rankPos=g=>Math.max(1,Math.ceil(g.rank*(g.pos==='POR'?32:g.pos==='DEL'?56:42)/300));
JA.quimMedia=g=>Object.values(g.quim).reduce((a,b)=>a+b,0)/6;

/* ---------- semana ---------- */
JA.subir=function(g,a,n){
  if(g.subida>=3)return 0;
  const media=JA.media(g);
  if(g.usados[a])n=n/2;
  if(g.atr[a]>=media+10)n=g.usados[a]?.5:1;
  if(g.atr[a]>=70&&g.pot>=95)n*=2;
  n=Math.min(n,3-g.subida,(g.fase<6?g.pot:99)-g.atr[a]);
  if(n<=0)return 0;
  g.atr[a]+=n;g.subida+=n;g.usados[a]=1;return n;
};
JA.arma=function(g,n){g.ap+=n;const nv=g.ap>=220?3:g.ap>=80?2:1;if(nv>g.nivel){g.nivel=nv;return ' ¡Tu arma subió a nivel '+nv+'!';}return '';};
JA.quim=function(g,quien,n){if(n>0&&g.pers==='lider')n*=1.25;if(n>0&&g.pers==='frio')n*=.85;const max=100-10*g.trazos.length;g.quim[quien]=Math.round(JA.clamp(g.quim[quien]+n,0,max));};
JA.ego=function(g,n){if(n>0&&g.pers==='explosivo')n*=1.25;if(n>0&&g.pers==='lider')n*=.85;g.ego=Math.round(JA.clamp(g.ego+n,0,100));};
JA.bloques=g=>g.fase===6?2:3;
JA.accion=function(g,id,ultimo){
  const p=JA.POS[g.pos],w=p.armas[g.arma];let msg='';
  const entreno=(lista,doble)=>{const a=JA.pick(lista),n=JA.subir(g,a,(JA.r()<.5?1:2)*(doble?2:1));return n?`${JA.ATRN[a]} +${+n.toFixed(1)}.`:'Sin mejora: llegaste al tope de la semana.';};
  if(id==='fisico'){msg=entreno(['velocidad','potencia','resistencia','salto']);g.fat+=15;}
  if(id==='tecnica'){msg=entreno([...p.clave,w[1],w[2],'control','temple']);g.fat+=15;}
  if(id==='arma'){msg='Puntos de arma +15.'+JA.arma(g,15);g.fat+=15;}
  if(id==='extra'){msg=entreno([...p.clave,w[1],w[2]],true)+' '+(entreno([...p.clave,'control'],true));g.fat+=35;g.sinConv=true;}
  if(id==='video'){g.video=true;msg='Estudiaste al rival: tu radar sube un nivel.';g.fat+=5;}
  if(id==='descanso'){const n=ultimo?25:15;g.fat-=n;msg='Fatiga −'+n+'.';}
  g.fat=JA.clamp(g.fat,0,100);g.bloques++;return msg;
};
JA.nuevaSemana=function(g){g.bloques=0;g.subida=0;g.usados={};g.sinConv=false;g.fat=Math.max(0,g.fat-8);};

/* ---------- partidos ---------- */
JA.partido=function(g,o){
  const riv=o.rival+(g.dif==='historia'?-4:0);
  const n=o.n||6,sit=JA.POS[g.pos].sit;
  const orden=[...sit.keys()].sort(()=>JA.r()-.5);
  return {titulo:o.titulo,n,i:0,riv,nota:6,acc:0,goles:0,asis:0,egoRank:0,racha:{},seguidas:0,fallos:0,trance:0,tranceUsado:false,graves:0,mio:0,suyo:0,
    sits:Array.from({length:n},(_,k)=>orden[k%orden.length]),companero:JA.pick(JA.RIVALES)[0],rivalNombre:JA.pick(JA.RIVALES)[0],
    base:{mio:JA.r(),suyo:JA.r()},hist:[],lesion:g.fat>80&&JA.r()<.08};
};
JA.detonante=g=>({frio:'vas perdiendo',explosivo:'vienes de un fallo',estratega:'ya estudiaste al rival',lider:'tu química media pasa de 40'})[g.pers];
JA.puedeTrance=function(g,m,p){
  if(m.tranceUsado||m.trance||p<40||p>60||g.ego<(g.pers==='explosivo'?60:50))return false;
  return g.pers==='frio'?m.suyo>m.mio:g.pers==='explosivo'?m.fallos>0:g.pers==='estratega'?g.video:JA.quimMedia(g)>40;
};
JA.prob=function(g,m,op){
  const s=JA.POS[g.pos].sit[m.sits[m.i]],o=JA.OPC[op];let mod=o.mod;
  if(op==='s'&&m.seguidas>=2)mod=5;
  if(op==='a')mod+=(g.nivel-1)*4-(g.ego>=80&&['pase','asistencia','centro','saque','salida'].includes(s[5])?5:0);
  if(op!=='s')mod-=Math.max(0,(m.racha[op]||0)-1)*5;
  if(m.trance>0)mod+=15;
  let p=50+(g.atr[s[1]]-m.riv)*1.2+mod+g.quim[m.companero]/10-Math.max(0,g.fat-60)/3;
  if(g.fat>80)p-=10;if(m.lesion)p-=10;if(g.dif==='dura')p-=5;
  return JA.clamp(Math.round(p),10,90);
};
JA.radar=function(g,m){return JA.clamp((g.atr.vision>=m.riv+6?2:g.atr.vision>=m.riv-4?1:0)+(g.video?1:0),0,2);};
JA.jugar=function(g,m,op){
  const s=JA.POS[g.pos].sit[m.sits[m.i]],o=JA.OPC[op];
  let p=JA.prob(g,m,op),txt='';
  if(JA.puedeTrance(g,m,p)){m.trance=g.pos&&m.mio-m.suyo>=2?2:3;m.tranceUsado=true;p=JA.prob(g,m,op);txt='Entras en TRANCE. ';}
  const ok=JA.r()*100<p;
  if(m.trance>0)m.trance--;
  m.nota+=ok?o.ok:o.ko;m.egoRank+=ok?o.ro:o.rk;m.racha[op]=(m.racha[op]||0)+1;
  if(op==='s'){m.seguidas++;if(m.seguidas>=2)JA.ego(g,-4);}else m.seguidas=0;
  if(op==='e'){JA.ego(g,ok?8:-5);if(g.ego>=80)JA.quim(g,m.companero,-1);}
  if(ok){
    let tipo=s[5];
    if(op==='s'&&tipo==='gol')tipo='asistencia_no';
    if(tipo==='gol'){m.goles++;m.mio++;g.goles++;txt+=`¡GOL! ${g.apodo} celebra: ${g.cel.toLowerCase()}.`;}
    else if(tipo==='asistencia'&&op!=='s'){m.asis++;m.mio++;txt+='Asistencia tuya: acaba en gol.';}
    else txt+='Sale bien.';
    m.acc+=op==='s'?0:(JA.PUNTOS[tipo]||0);
    if(op==='a')JA.arma(g,4);
    if(op==='e'){const k=m.rivalNombre;g.devora[k]=(g.devora[k]||0)+1;if(g.devora[k]===2&&g.trazos.length<3){g.trazos.push(k);const a=JA.pick(JA.POS[g.pos].clave);g.atr[a]=Math.min(99,g.atr[a]+3);txt+=` Devoras a ${k}: ${JA.ATRN[a]} +3.`;}}
    JA.quim(g,m.companero,2);
  }else{
    m.fallos++;if(op==='a')JA.arma(g,1);
    txt+='No sale.';
    const def=['POR','DFC','LAT','MCD'].includes(g.pos);
    if(def&&JA.r()<(op==='e'?.5:.3)){m.suyo++;txt+=' Cuesta un gol.';if(op==='e')m.graves++;}
  }
  m.hist.push(txt);m.i++;return {ok,txt,p};
};
JA.fin=function(g,m){
  /* el marcador depende de la nota, no de la posición: defender bien vale lo mismo que atacar bien */
  const adv=(m.nota-6)*1.1+(m.base.mio-m.base.suyo)*2.6+(70-m.riv)/25;
  m.mio=Math.max(m.goles+m.asis,Math.round(m.base.mio*1.6+.6+Math.max(0,adv)));
  m.suyo=Math.max(m.suyo,m.mio-Math.round(adv),0);
  let nota=JA.clamp(m.nota,1,10);const gana=m.mio>m.suyo,def=g.pos==='POR'||g.pos==='DFC'||g.pos==='LAT';
  if(gana&&def&&!m.graves)nota=Math.max(6.3,nota);
  const pts=Math.round((nota-6)*20+(gana?10:0)+Math.min(15,m.acc)+m.egoRank);
  g.pts=Math.max(g.ini-299,g.pts+pts);JA.rank(g);g.partidos++;g.video=false;
  g.fat=JA.clamp(g.fat+12-(g.atr.resistencia-50)/8,0,100);
  g.fama=JA.clamp(Math.round(g.fama+(nota-6.3)*6+m.goles*2),0,100);
  if(g.ego<g.fama/2)g.fama=Math.max(0,g.fama-3);
  return {nota:+nota.toFixed(1),pts,gana,empate:m.mio===m.suyo,mio:m.mio,suyo:m.suyo,goles:m.goles,asis:m.asis,lesion:m.lesion};
};

/* ---------- eventos de convivencia: [texto, [opción, efectos]...] ---------- */
JA.EVENTOS=[
 ['{r} dice en el comedor que no vas a durar.',['Responderle en la cancha',{ego:6}],['Sentarte con él',{quim:8}],['Ignorarlo',{quim:-6,fat:-5}]],
 ['{r} te pide que le ayudes a entrenar de noche.',['Ir con él',{quim:8,fat:12,ap:8}],['Decirle que mañana',{quim:3}],['No, es competencia',{ego:5,quim:-6}]],
 ['Se acaba el agua caliente del baño y hay fila.',['Ceder tu turno',{quim:6,ego:-3}],['Colarte',{ego:6,quim:-6}],['Ducha fría',{atr:'temple',fat:3}]],
 ['La transmisión quiere una entrevista.',['«Voy a ser el mejor»',{ego:8,fama:8}],['Hablar del equipo',{quim:5,fama:3}],['No salir',{fat:-8}]],
 ['{r} no puede dormir y quiere platicar.',['Escucharlo',{quim:8,fat:5}],['Darle un consejo rápido',{quim:3}],['Dormir',{fat:-10,quim:-6}]],
 ['Carta de casa: te extrañan.',['Contestarla',{atr:'temple',fat:-6}],['Guardarla para después',{ego:3}],['Contársela a {r}',{quim:8}]],
 ['Reto de penales por el postre.',['Aceptar y apostar doble',{ego:7,atr:'tiro'}],['Jugar normal',{quim:4}],['Pasar',{fat:-6}]],
 ['{r} te roba tu lugar en el gimnasio.',['Retarlo ahí mismo',{ego:6,fat:8,ap:6}],['Compartir la máquina',{quim:8}],['Irte a video',{atr:'vision'}]],
 ['Día libre en la ciudad.',['Salir con {r}',{quim:10,fat:-10}],['Quedarte entrenando',{fat:10,ap:10,ego:3}],['Dormir todo el día',{fat:-20}]],
 ['Un video tuyo se hace viral.',['Aprovecharlo',{fama:12,ego:5}],['Reírte con todos',{quim:6,fama:5}],['Apagar el teléfono',{atr:'temple'}]],
 ['Sientes una molestia en la pierna.',['Avisar al médico',{fat:-15,ego:-3}],['Aguantar',{ego:5,fat:8}],['Vendarte y entrenar suave',{fat:-5}]],
 ['{r} cuestiona tu puesto frente al director.',['Defenderte con datos',{atr:'vision',ego:3}],['Proponer un duelo',{ego:8,fat:6}],['Darle la razón en algo',{quim:8,ego:-5}]]
];
JA.aplicar=function(g,ef,r){
  const t=[];
  if(ef.ego){JA.ego(g,ef.ego);t.push('ego '+(ef.ego>0?'+':'−')+Math.abs(ef.ego));}
  if(ef.quim){JA.quim(g,r,ef.quim);t.push('química con '+r+' '+(ef.quim>0?'+':'−')+Math.abs(ef.quim));}
  if(ef.fat){g.fat=JA.clamp(g.fat+ef.fat,0,100);t.push('fatiga '+(ef.fat>0?'+':'−')+Math.abs(ef.fat));}
  if(ef.ap){JA.arma(g,ef.ap);t.push('arma +'+ef.ap);}
  if(ef.fama){g.fama=JA.clamp(g.fama+ef.fama,0,100);t.push('fama +'+ef.fama);}
  if(ef.atr){const n=JA.subir(g,ef.atr,1);if(n)t.push(JA.ATRN[ef.atr]+' +'+(+n.toFixed(1)));}
  return t.join(' · ');
};
if(typeof module!=='undefined')module.exports=JA;
