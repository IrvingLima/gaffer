"use strict";
/* La Jaula · motor (sin pantalla): jugador, semana, partido por jugadas y ranking. Guardado propio. */
var JA={};
JA.ATR=['velocidad','potencia','resistencia','salto','control','pase','regate','tiro','defensa','porteria','vision','temple'];
JA.ATRN={velocidad:'Velocidad',potencia:'Potencia',resistencia:'Resistencia',salto:'Salto',control:'Control',pase:'Pase',regate:'Regate',tiro:'Tiro',defensa:'Defensa',porteria:'Portería',vision:'Visión',temple:'Temple'};
/* armas [nombre, atributo, atributo, reto] · situaciones [texto, atributo, segura, arma, ego, tipo] */
JA.POS={
 POR:{n:'Portero',pl:'porteros',cupo:30,clave:['porteria','salto'],armas:[['Reflejos','porteria','velocidad','Racha de tiros a quemarropa'],['Mando de área','salto','temple','Lluvia de centros'],['Saque','pase','potencia','Saques a blancos móviles']],
  sit:[['Disparo raso al primer palo','porteria','Bloquear al centro','Estirada de reflejo','Salir a achicar','atajada'],['Centro cerrado al área chica','salto','Quedarte en la línea','Salir a descolgar','Volar entre todos','alto'],['Mano a mano con el delantero','porteria','Aguantar de pie','Cubrir el ángulo','Lanzarte a sus pies','atajada'],['Balón en tus manos, rival desordenado','pase','Jugar en corto','Saque al extremo','Saque de área a área','saque'],['Penal en contra','temple','Ir a tu lado fuerte','Leer su carrera','Quedarte en el centro','atajada'],['Tiro libre por encima de la barrera','porteria','Ordenar y esperar','Volar al ángulo','Adivinar antes','atajada']]},
 DFC:{n:'Central',pl:'centrales',cupo:45,clave:['defensa','salto'],armas:[['Anticipación','defensa','vision','Cortar antes del control'],['Juego aéreo','salto','potencia','Duelo aéreo sin descanso'],['Salida limpia','pase','control','Salir con dos encima']],
  sit:[['El nueve recibe de espaldas','defensa','Contenerlo','Anticipar','Barrida limpia','despeje'],['Córner en contra','salto','Marcar a tu hombre','Atacar el balón','Ganar y lanzar la contra','aereo'],['Contra rival, dos contra uno','velocidad','Retroceder','Cortar el pase','Ir al choque','despeje'],['Presión alta sobre ti','pase','Despejar lejos','Pase filtrado','Salir regateando','salida'],['Pelotazo largo a tu espalda','velocidad','Cubrir el hueco','Medir el salto','Dejarlo en fuera de juego','aereo']]},
 LAT:{n:'Lateral',pl:'laterales',cupo:40,clave:['velocidad','pase'],armas:[['Zancada','velocidad','resistencia','Carril completo contra reloj'],['Centro','pase','control','Centros a la carrera'],['Resistencia','resistencia','defensa','Ida y vuelta hasta reventar']],
  sit:[['Tienes la banda libre','velocidad','Apoyar y tocar','Ganar la línea','Meterte al área','centro'],['El extremo rival te encara','defensa','Aguantar','Cerrarle su pierna buena','Robar de frente','duelo'],['Llegas al fondo','pase','Pase atrás','Centro tenso','Centro de rabona','centro'],['Cambio de juego hacia ti','control','Controlar y esperar','Control orientado','Volea de primeras','centro'],['Contra en tu banda','resistencia','Volver a tu zona','Carrera de cobertura','Anticipar arriba','duelo']]},
 MCD:{n:'Contención',pl:'contenciones',cupo:40,clave:['defensa','vision'],armas:[['Robo','defensa','potencia','Rondo en inferioridad'],['Lectura','vision','defensa','Adivinar el pase'],['Ruptura','pase','vision','Romper dos líneas']],
  sit:[['Su diez gira entre líneas','defensa','Temporizar','Robar limpio','Ir a morder','robo'],['Buscan un pase filtrado','vision','Cerrar el carril','Cortar el pase','Interceptar y salir','corte'],['Sales con balón bajo presión','control','Tocar atrás','Girar y superar línea','Caño al primero','corte'],['Segunda jugada en la frontal','potencia','Despejar','Ganar el rebote','Disparar de lejos','robo'],['Contraataque rival','velocidad','Replegar','Falta táctica a tiempo','Perseguir y robar','robo']]},
 MED:{n:'Medio',pl:'medios',cupo:55,clave:['vision','pase'],armas:[['Visión','vision','pase','Pases a ciegas'],['Control orientado','control','regate','Recibir y girar'],['Tiro lejano','tiro','potencia','Blancos desde 25 metros']],
  sit:[['Recibes entre líneas','vision','Jugar a un toque','Pase al espacio','Pase sin mirar','pase'],['Te presionan dos','control','Proteger y tocar','Salir con el giro','Sombrero','pase'],['Balón suelto a 25 metros','tiro','Abrir a la banda','Tiro colocado','Misil a la escuadra','gol'],['Contra a favor','pase','Pausar el juego','Lanzar al delantero','Conducir y definir','pase'],['Pierden la salida','defensa','Ocupar tu zona','Robar arriba','Robar y disparar','recuperacion']]},
 EXT:{n:'Extremo',pl:'extremos',cupo:28,clave:['regate','velocidad'],armas:[['Regate','regate','control','Uno contra uno en cadena'],['Velocidad','velocidad','resistencia','Carrera al espacio'],['Diagonal','tiro','regate','Recorte y rosca']],
  sit:[['Uno contra uno en banda','regate','Frenar y apoyar','Encarar por fuera','Doble bicicleta','regate'],['Balón al espacio','velocidad','Controlar y esperar','Ganar en carrera','Picar sobre el portero','gol'],['Llegas a línea de fondo','pase','Retrasar','Centro al punto penal','Definir sin ángulo','asistencia'],['Recortas hacia dentro','tiro','Tocar al medio','Rosca al segundo palo','Romper la red','gol'],['Tres defensas te rodean','control','Proteger el balón','Pared y desmarque','Eliminar a los tres','asistencia']]},
 DEL:{n:'Delantero',pl:'delanteros',cupo:62,clave:['tiro','potencia'],armas:[['Remate','tiro','control','Goles contra reloj'],['Desmarque','velocidad','vision','Romper el fuera de juego'],['Potencia','potencia','salto','Ganar de espaldas']],
  sit:[['Centro al área','salto','Bajarla al compañero','Cabezazo picado','Chilena','gol'],['Quedas solo ante el portero','tiro','Asegurar al palo','Definir cruzado','Vaselina','gol'],['Recibes de espaldas','potencia','Descargar','Girar sobre el central','Autopase y disparo','gol'],['Corres al hueco','velocidad','Aguantar la línea','Desmarque de ruptura','Ir solo contra dos','gol'],['Rebote en la frontal','control','Tocar y moverte','Volea','Regatear a todos','gol']]}
};
/* más variedad: que un partido no repita siempre las mismas jugadas */
for(const [p,l] of Object.entries({"POR":[["Mano a mano con el nueve","porteria","Aguantar de pie","Achicar en cruz","Lanzarte a los pies","atajada"],["Te la devuelven con presión encima","control","Despejar fuera","Jugar al lateral","Regatear al nueve","salida"],["Tiro libre al borde del área","vision","Cubrir tu palo","Leer al cobrador","Adelantarte a la barrera","atajada"]],"DFC":[["Pelota larga a tu espalda","velocidad","Temporizar","Cruzar a tiempo","Irte con todo al suelo","despeje"],["El árbitro tarda y ellos sacan rápido","temple","Replegarte","Ordenar la línea","Tirar el fuera de juego","despeje"],["Córner a favor en el último minuto","salto","Cuidar la contra","Atacar el primer palo","Exigir el balón al segundo","aereo"]],"LAT":[["Te doblan por fuera","vision","Cerrar por dentro","Darle el carril en el momento justo","Seguir solo sin mirar","centro"],["Contra a campo abierto","resistencia","Guardar la posición","Cabalgar toda la banda","Acabarla tú","asistencia"],["Segundo palo sin marca","salto","Devolverla al área","Cabecear abajo","Volea de primera","duelo"]],"MCD":[["Contra rival con superioridad","vision","Retrasar la jugada","Cortar la línea de pase","Barrida por detrás","corte"],["Balón dividido en el círculo","potencia","Asegurar la falta táctica","Ganar el choque","Robar y salir regateando","robo"],["Tus centrales te piden salida","control","Devolver de primera","Girar y romper líneas","Caño al que presiona","corte"]],"MED":[["El extremo arranca solo","pase","Jugar al pie","Balón largo al desmarque","Trivela de cuarenta metros","asistencia"],["Rechace a la frontal","tiro","Abrir a la banda","Colocarla","Zurdazo a la escuadra","gol"],["Van perdiendo la cabeza","temple","Calmar el ritmo","Pedir todas","Ir por el partido tú solo","pase"]],"EXT":[["El lateral ya tiene amarilla","regate","Jugar atrás","Encararlo otra vez","Buscar la segunda amarilla","regate"],["Centro pasado al segundo palo","salto","Bajarla","Cabecear cruzado","Chilena","gol"],["Libre directo en tu lado","tiro","Centrar al área","Buscar el palo del portero","Por debajo de la barrera","gol"]],"DEL":[["El central te tiene agarrado","potencia","Forzar la falta","Girarte con el cuerpo","Zafarte y definir","gol"],["El portero sale mal","vision","Controlar y asociarte","Picarla por encima","Desde medio campo","gol"],["El extremo llega a línea de fondo","velocidad","Esperar el rechace","Atacar el primer palo","Taconazo en carrera","gol"]]}))JA.POS[p].sit.push(...l);
JA.FALLOS={gol:['El portero la saca con la punta.','Se va por encima del travesaño.','El central se cruza justo a tiempo.','Pega en el poste y sale.'],asistencia:['El centro pasa de largo.','El defensa la intercepta.','Se te va por la línea de fondo.'],pase:['El pase se queda corto.','Te cortan la línea.','Sale largo, saque de meta.'],regate:['Te esperó y te la quitó.','Se te va larga.','Te cierran entre dos.'],centro:['Centro al primer defensa.','Se te va detrás del arco.'],atajada:['La tocas pero entra la segunda jugada.','No llegas al palo.'],alto:['Te ganan el salto.','Sales en falso.'],saque:['El saque cae en pies rivales.'],despeje:['Despeje corto, segunda jugada rival.','Llegas tarde al cruce.'],aereo:['Cabecea el nueve antes que tú.'],salida:['Te roban en la salida.'],robo:['Te gira y se va.','Falta tuya, amonestación verbal.'],corte:['El pase te pasa entre las piernas.'],recuperacion:['Saltas tarde a la presión.'],duelo:['Te gana por fuera.','El extremo te dobla.'],x:['Te ganan el duelo.','Se te escapa por centímetros.','Te leen la intención.']};
JA.ACIERTOS={gol:['Remate limpio que obliga al portero.','Ganas el área.'],asistencia:['Pase atrás medido.','El centro cae perfecto.'],pase:['Rompes una línea con el pase.','Balón al pie, sin esfuerzo.'],regate:['Lo dejas clavado.','Sales por fuera con ventaja.'],centro:['Centro tenso al punto penal.'],atajada:['¡Manos firmes!','Vuelas y la sacas.'],alto:['Descuelgas el centro entre todos.'],despeje:['Despeje limpio y respira el equipo.'],aereo:['Ganas por arriba.'],salida:['Sales jugando y se abre la cancha.'],robo:['Robo limpio, la grada lo canta.'],corte:['Adivinas el pase.'],recuperacion:['Recuperas en campo rival.'],duelo:['Ganas el mano a mano.'],x:['Ganas la jugada.','La grada ruge.','Sale perfecto.']};
/* valor de cada acción por posición (tope +15 por partido) */
JA.VAL={DEL:{gol:6,asistencia:4},EXT:{gol:5,asistencia:5,regate:2},MED:{gol:5,asistencia:4,pase:3,recuperacion:2},MCD:{robo:3,corte:3},LAT:{centro:3,duelo:2,asistencia:4},DFC:{aereo:3,despeje:2,salida:2},POR:{atajada:3,alto:2,saque:3}};
JA.OPC={s:{n:'Segura',ok:.20,ko:-.12,rk:0,rf:0},a:{n:'De arma',ok:.45,ko:-.30,rk:0,rf:0},e:{n:'De ego',ok:1.6,ko:-.36,rk:6,rf:-2}};
JA.PERS={frio:['Frío','Más temple','La química sube 15% más lento','vas perdiendo'],explosivo:['Explosivo','El ego sube 25% más rápido','El trance pide ego 60','vienes de fallar'],estratega:['Estratega','Más visión','Menos potencia','ya estudiaste al rival'],lider:['Líder','La química sube 25% más rápido','El ego sube 15% más lento','tu química media pasa de 40']};
JA.DIF={historia:['Historia','Rivales −4 · corte de Los Cinco #70'],normal:['Normal','Corte de Los Cinco #35 · un repechaje en El Sótano'],dura:['Sin segunda oportunidad','Sin Sótano: caer desde los Duelos acaba tu carrera · −5% en cada jugada · empiezas entre #280 y #300 · corte #25']};

JA.r=Math.random;
JA.pick=a=>a[Math.floor(JA.r()*a.length)];
JA.int=(a,b)=>a+Math.floor(JA.r()*(b-a+1));
JA.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
JA.barajar=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(JA.r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
JA.media=g=>{const p=JA.POS[g.pos],w=p.armas[g.arma];const k=[...new Set([...p.clave,w[1],w[2],'temple','vision','control','resistencia'])];return Math.round(k.reduce((s,a)=>s+g.atr[a],0)/k.length);};

JA.nuevo=function(o){
  const atr={};JA.ATR.forEach(a=>atr[a]=o.base?o.base[a]:50+JA.int(0,5));
  if(o.pos!=='POR')atr.porteria=30;
  const w=JA.POS[o.pos].armas[o.arma];atr[w[1]]+=8;atr[w[2]]+=8;
  let libres=30+(o.legado||0);for(const [a,n] of Object.entries(o.extra||{})){const v=Math.max(0,Math.min(n,libres));atr[a]+=v;libres-=v;}
  const alto=JA.clamp(((o.altura||178)-178)/22,-1,1),def=o.pos==='POR'||o.pos==='DFC',ban=o.pos==='EXT'||o.pos==='LAT';
  atr.salto+=Math.round(alto*(def?12:6));atr.velocidad-=Math.round(alto*(ban?12:6));
  const masa=JA.clamp(((o.peso||72)-((o.altura||178)-106))/12,-1,1);atr.potencia+=Math.round(masa*4);atr.resistencia-=Math.round(masa*4);
  if(o.pers==='frio')atr.temple+=6;if(o.pers==='estratega'){atr.vision+=6;atr.potencia-=5;}
  JA.ATR.forEach(a=>atr[a]=JA.clamp(atr[a],25,72));
  const g={v:3,acad:null,sinAcademia:true,pruebas:[],segunda:false,seed:JA.int(1,99999),nombre:o.nombre||'Sin nombre',apodo:o.apodo||'El Nuevo',pais:o.pais||'México',ciudad:o.ciudad||'',num:o.num||9,pos:o.pos,pos2:o.pos2||'',arma:o.arma,arma2:null,pers:o.pers||'frio',dif:o.dif||'normal',
    altura:o.altura||178,peso:o.peso||72,pie:o.pie||'Derecho',cel:o.cel||'Puño al cielo',piel:o.piel||'#c99468',pelo:o.pelo||'#2b2018',peinado:o.peinado||'corto',cuerpo:o.cuerpo||'Atlético',botas:o.botas||'#00c8b4',
    atr,pot:JA.int(75,95),crecio:true,ego:30,fat:0,fama:0,ap:0,nivel:1,dt:50,temp:0,trazos:[],pts:0,fase:0,paso:0,bloques:0,subida:0,usados:{},usadosEv:{},devora:{},partidos:0,goles:0,asis:0,notas:0,video:0,
    ticker:[],hitos:[],vivos:300,sotano:0,repechaje:false,pro:null,fin:null};
  const otros=JA.barajar(Object.keys(JA.POS).filter(k=>k!==g.pos));
  JA.equipar(g,o);
  g.ini=g.dif==='dura'?JA.int(280,300):JA.clamp(Math.round(300-(JA.media(g)-50)*7),220,280);g.rank=g.ini;
  g.rivales=JA.RIVALES.map((r,i)=>({n:r[0],apodo:r[1],frase:r[3],pos:i<2?g.pos:(r[2]!==g.pos?r[2]:otros[i-2]),media:JA.media(g)+JA.int(-3,3),quim:JA.int(20,34),dif:JA.int(-30,30)}));
  return g;
};
JA.rank=g=>g.rank=JA.clamp(Math.round(g.ini-g.pts),1,300);
JA.rankPos=g=>Math.max(1,Math.ceil(g.rank*JA.POS[g.pos].cupo/300));
JA.quimMedia=g=>g.rivales.reduce((a,x)=>a+x.quim,0)/g.rivales.length;
JA.relacion=x=>x.quim>=70?'socio':x.quim>=45?'amigo':'rival';
JA.socio=g=>g.rivales.filter(x=>x.quim>=70).sort((a,b)=>b.quim-a.quim)[0];
JA.rival=(g,n)=>g.rivales.find(x=>x.n===n);
JA.evolucionar=g=>g.rivales.forEach(x=>x.media=Math.min(94,x.media+JA.int(0,2)));

/* ---------- efectos ---------- */
JA.ego=function(g,n){if(n>0)n*=1+JA.bono(g,'ego')/100;if(n>0&&g.pers==='explosivo')n*=1.25;if(n>0&&g.pers==='lider')n*=.85;g.ego=Math.round(JA.clamp(g.ego+n,0,100));};
JA.quim=function(g,x,n){if(typeof x==='string')x=JA.rival(g,x);if(!x)return;if(n>0)n*=1+JA.bono(g,'quim')/100;if(n>0&&g.pers==='lider')n*=1.25;if(n>0&&g.pers==='frio')n*=.85;if(n>0&&g.qlento)n*=.85;x.quim=Math.round(JA.clamp(x.quim+n,0,100-10*g.trazos.length));};
JA.arma=function(g,n){g.ap+=n;const nv=g.ap>=220?3:g.ap>=80?2:1;if(nv>g.nivel){g.nivel=nv;return ' Tu arma subió a nivel '+nv+'.';}return '';};
/* techo: nadie supera su potencial antes de la fase 6 */
JA.techo=g=>g.pro?Math.min(99,g.pot+2):g.fase>=6?99:g.pot;
JA.subir=function(g,a,n){
  if(g.subida>=(g.pro&&g.pro.liga&&g.pro.liga.total?2:3))return 0;
  if(g.usados[a])n=n/2;
  if(g.atr[a]>=JA.media(g)+10)n=g.usados[a]?(JA.r()<.5?.5:0):1;
  if(g.atr[a]>=70&&g.pot>=90)n*=2;
  n=Math.min(n,3-g.subida,JA.techo(g)-g.atr[a]);
  if(n<=0)return 0;
  g.atr[a]+=n;g.subida+=n;g.usados[a]=1;return n;
};
JA.fx=function(g,codigo,quien){
  const t=[],signo=n=>(n>0?'+':'−')+Math.abs(n);
  for(const c of codigo.split(',')){
    const k=c[0],n=+c.slice(1);
    if(k==='e'){JA.ego(g,n);t.push('ego '+signo(n));}
    else if(k==='q'){const x=quien||JA.pick(g.rivales);JA.quim(g,x,n);t.push(`química con ${x.n} ${signo(n)}`);}
    else if(k==='f'){g.fat=JA.clamp(g.fat+n,0,100);t.push('fatiga '+signo(n));}
    else if(k==='p'){t.push('arma +'+n+JA.arma(g,n));}
    else if(k==='m'){g.fama=JA.clamp(g.fama+n,0,100);t.push('fama '+signo(n));}
    else if(k==='d'){g.dt=JA.clamp(g.dt+n,0,100);t.push('técnico '+signo(n));}
    else if(k==='t'){g.temp+=n;t.push(`${n>0?'inspirado':'tocado'} (${signo(n)}% próximo partido)`);}
    else if(k==='a'){const a=c.slice(2),m=JA.subir(g,a,1);t.push(m?`${JA.ATRN[a]} +${+m.toFixed(1)}`:`${JA.ATRN[a]} en su tope`);}
  }
  return t.join(' · ');
};

/* ---------- semana ---------- */
JA.bloques=g=>g.fase===6&&!g.pro?2:3;
JA.accion=function(g,id){
  const p=JA.POS[g.pos],w=p.armas[g.arma],ultimo=g.bloques===JA.bloques(g)-1;let msg='';
  const entreno=(lista,doble)=>{const a=JA.pick(lista),n=JA.subir(g,a,JA.int(1,2)*(doble?2:1));return n?`${JA.ATRN[a]} +${+n.toFixed(1)}. `:'Sin mejora: tope alcanzado. ';};
  if(id==='fisico'){msg=entreno(['velocidad','potencia','resistencia','salto']);g.fat+=15;}
  if(id==='tecnica'){msg=entreno([...p.clave,w[1],w[2],'control','temple']);g.fat+=15;}
  if(id==='arma'){msg='Puntos de arma +15.'+JA.arma(g,15);g.fat+=15;}
  if(id==='extra'){msg=entreno([...p.clave,w[1],w[2]],true)+entreno([...p.clave,'control'],true);g.fat+=35;g.sinConv=true;}
  if(id==='video'){g.video=Math.min(2,g.video+1);msg='Estudiaste al rival: tu radar sube un nivel.';g.fat+=5;}
  if(id==='habilidad'){const h=JA.hab(g.foco);if(!h)return 'Elige primero qué habilidad quieres entrenar.';const nueva=JA.progreso(g,h.id,20);msg=nueva?`¡Aprendiste ${h.n}!`:`${h.n}: ${Math.round(g.prog[h.id])}%.`;g.fat+=12;}
  if(id==='descanso'){const n=ultimo?25:15;g.fat-=n;msg='Fatiga −'+n+'.';}
  g.fat=JA.clamp(g.fat,0,100);g.bloques++;return msg;
};
JA.nuevaSemana=function(g){g.bloques=0;g.subida=0;g.usados={};g.sinConv=false;g.fat=Math.max(0,g.fat-(g.recupera?12:8));};

/* dureza: cuánto suben los rivales y cuánto suma en promedio el resto del ranking por partido */
JA.DURO=10;JA.MEDIA_RESTO=30;JA.RESTO_POS={POR:-4,DFC:-6,LAT:-3,MCD:-2,MED:2,EXT:5,DEL:14}; /* calibrado con playtest/jaula-cal.js */JA.AJUSTE={POR:4,DFC:-3.2,LAT:-.2,MCD:-.2,MED:-4.3,EXT:.9,DEL:0};
/* ---------- partido ---------- */
JA.partido=function(g,o){
  const riv=o.rival+(g.pro||o.tipo==='prueba'?0:JA.DURO+JA.AJUSTE[g.pos]+(g.dif==='historia'?-4:0)),n=o.n||6,sit=JA.sits(g);
  const extra=sit.length<n?JA.barajar(JA.EXTRA_SIT).slice(0,n-sit.length):[];sit.push(...extra);
  const orden=JA.barajar([...sit.keys()]);
  const comp=JA.pick(g.rivales),enf=JA.pick(g.rivales.filter(x=>x!==comp));
  const minutos=Array.from({length:n},(_,i)=>Math.round((i+.3+JA.r()*.6)*90/n));
  /* goles del resto del equipo, según la fuerza de cada lado; todos caen antes de tu última jugada y se narran */
  const fondo=[],k=g.pro&&g.pro.cal[g.pro.i],d=k?(JA.nivelClub(g.pro.club)-k.r)/10-.4:(JA.media(g)+6-riv)/25;
  if(o.tipo!=='prueba')for(const [lado,l] of [['mio',JA.clamp(1.4+d*.5,.4,2.4)],['suyo',JA.clamp(1-d*.5,.3,2.2)]])for(let i=0;i<3;i++)if(JA.r()<l/3)fondo.push([JA.int(1,minutos[n-1]),lado]);
  const posibles=['nota','acciones','ego','quim','limpio'];
  const m={titulo:o.titulo,tipo:o.tipo||'',lista:o.lista||null,vs:o.vs||'',n,i:0,riv,nota:6,acc:0,exitos:0,goles:0,asis:0,egoRank:0,ult:'',rep:0,fallos:0,trance:0,tranceUsado:false,graves:0,mio:0,suyo:0,minutos,fondo,
    lista2:Array.from({length:n},(_,k)=>sit[orden[k%orden.length]]),sits:[],comp:comp.n,enf:enf.n,enfPos:enf.pos,objs:JA.barajar(posibles).slice(0,2),ego0:g.ego,quim0:comp.quim,
    huecos:Array.from({length:n},()=>JA.barajar(['s','a','e']).slice(0,2)),hist:[],lesion:g.fat>80&&JA.r()<.08*(1-JA.bono(g,'les')/100),temp:g.temp,ojo:''};
  g.temp=0;JA.trance(g,m);return m;
};
JA.OBJ={nota:['Nota de 7 o más',(g,m)=>(m.final||m.nota)>=7],acciones:['2 jugadas de arma o ego con éxito',(g,m)=>m.exitos>=2],ego:['No perder ego',(g,m)=>g.ego>=m.ego0],quim:['No perder química con tu socio de partido',(g,m)=>JA.rival(g,m.comp).quim>=m.quim0],limpio:['Sin errores que cuesten gol',(g,m)=>!m.graves]};
/* el trance se decide antes de enseñar los %: lo que ves es lo que se tira */
JA.puedeTrance=function(g,m){
  if(m.tranceUsado||m.trance||m.i>=m.n||g.ego<(g.pers==='explosivo'?60:50))return false;
  const [a,b]=JA.marcador(m);
  return g.pers==='frio'?b>a:g.pers==='explosivo'?m.fallos>0:g.pers==='estratega'?g.video>0:JA.quimMedia(g)>40;
};
JA.trance=function(g,m){if(JA.puedeTrance(g,m)&&JA.r()<.3){const [a,b]=JA.marcador(m);m.trance=a-b>=2?2:3;m.tranceUsado=true;}};
JA.EXTRA_SIT=[['Te cae un rechace con la grada en pie','control','Asegurar la posesión','Acomodarla y decidir','Jugarla de primera','x'],['Saque de banda rápido del rival','vision','Volver al puesto','Leer al receptor','Adelantarte a todos','x'],['Último minuto y balón dividido','temple','No arriesgar','Ir con todo','Ganarlo y salir solo','x'],['Carrera de cuarenta metros tras pérdida','resistencia','Trotar y ordenar','Volver a fondo','Cazarlo tú solo','x']];
JA.sit=(g,m)=>m.lista?m.lista[m.i]:m.lista2?m.lista2[m.i]:JA.sits(g)[m.sits[m.i]];
JA.PASE=['pase','asistencia','centro','saque','salida'];
JA.HUECO=18;
JA.prob=function(g,m,op,aCiegas){
  const s=JA.sit(g,m);let mod=0;if(!aCiegas&&m.huecos[m.i])mod+=m.huecos[m.i][0]===op?JA.HUECO:m.huecos[m.i][1]===op?-JA.HUECO:0;
  const rep=m.ult===op?m.rep+1:1;
  if(op==='s')mod=rep>=3?5:15;
  else{mod=op==='a'?g.nivel*5+(g.arma2!==null?2:0):-15;if(rep>=3)mod-=(rep-2)*5;if(g.ego>=80&&JA.PASE.includes(s[5]))mod-=5;}
  if(m.trance>0)mod+=15;
  let p=50+(g.atr[s[1]]-m.riv)*1.2+mod+JA.rival(g,m.comp).quim/10-Math.max(0,g.fat-60)/3+m.temp+JA.bonoJugada(g,m,s,op);
  if(g.fat>80)p-=10;if(m.lesion)p-=10;if(g.dif==='dura')p-=5;
  return JA.clamp(Math.round(p),10,90);
};
JA.radar=function(g,m){const lect=/Lectura|Visión/.test(JA.POS[g.pos].armas[g.arma][0])?5:0;return JA.clamp((g.atr.vision+lect>=m.riv+6?2:g.atr.vision+lect>=m.riv-4?1:0)+(g.video?1:0)+JA.bono(g,'radar'),0,2);};
JA.minuto=m=>m.i>=m.n?90:m.minutos[m.i];
JA.marcador=function(m){const min=m.i===0?0:m.minutos[m.i-1];let a=m.mio,b=m.suyo;for(const [t,l] of m.fondo)if(t<=(m.i>=m.n?90:min))l==='mio'?a++:b++;return [a,b];};
JA.jugar=function(g,m,op){
  const s=JA.sit(g,m),o=JA.OPC[op],x=JA.rival(g,m.comp);
  let p=JA.prob(g,m,op),txt=m.trance>0?'TRANCE. ':'',gol=false;
  const ok=JA.r()*100<p;
  m.rep=m.ult===op?m.rep+1:1;m.ult=op;
  if(m.trance>0)m.trance--;
  const especial=op==='e'&&g.ego>=60?.15:0;
  m.nota+=ok?o.ok+especial:o.ko*(1-JA.bono(g,'err')/100);if(ok)JA.aprender(g,s[1]);m.egoRank+=ok?o.rk:o.rf;
  if(op==='s'&&m.rep>=2)JA.ego(g,-4);
  if(op==='e'){JA.ego(g,ok?8:-5);if(g.ego>=80)JA.quim(g,x,-1);}
  const pareja=x.quim>=70;
  if(ok){
    const tipo=s[5];
    if(tipo==='gol'&&op!=='s'){m.goles++;m.mio++;if(m.tipo!=='prueba')g.goles++;if(g.pro)JA.ego(g,2);gol=true;txt+=`GOL de ${g.apodo}. ${g.cel}.`;}
    else if(tipo==='asistencia'&&op!=='s'){m.asis++;m.mio++;g.asis++;txt+=`Asistencia tuya: ${x.n} la empuja.`;}
    else if(tipo==='gol'&&op==='s'&&m.tipo!=='prueba'&&JA.r()<.4){m.asis++;m.mio++;g.asis++;txt+=`La cedes y ${x.n} marca: asistencia tuya.`;}
    else{txt+=JA.pick(JA.ACIERTOS[tipo]||JA.ACIERTOS.x);if(op!=='s'&&m.tipo!=='prueba'&&JA.r()<.25){m.mio++;txt+=' La jugada acaba en gol de tu equipo.';}}
    if(op!=='s'){m.exitos++;m.acc+=JA.VAL[g.pos][tipo]||0;}
    if(op==='a')JA.arma(g,4);
    if(op==='e'&&m.enfPos===g.pos){const k=m.enf;g.devora[k]=(g.devora[k]||0)+1;if(g.devora[k]===2&&g.trazos.length<3){g.trazos.push(k);const a=JA.pick(JA.POS[g.pos].clave);g.atr[a]=Math.min(99,g.atr[a]+3);g.rivales.forEach(r=>r.quim=Math.min(r.quim,100-10*g.trazos.length));txt+=` Devoras a ${k}: ${JA.ATRN[a]} +3.`;}}
    JA.quim(g,x,pareja?5:2);
  }else{
    const tipoDe=s[5];m.fallos++;if(op==='a')JA.arma(g,1);if(pareja)JA.quim(g,x,-4);
    txt+=JA.pick(JA.FALLOS[tipoDe]||JA.FALLOS.x);
    const def=['POR','DFC','LAT','MCD'].includes(g.pos);
    if(def&&JA.r()<(op==='e'?.4:op==='a'?.22:.15)){m.suyo++;txt+=' Cuesta un gol.';if(op==='e')m.graves++;}
    else if(!def&&op==='e'&&m.tipo!=='prueba'&&JA.r()<.15){m.suyo++;txt+=' La pérdida acaba en gol del rival.';}
  }
  if(op==='e'&&m.tipo==='prueba'){JA.quim(g,x,ok?-1:-3);txt+=ok?` ${x.n} aplaude a medias: la querías tú solo (química −1).`:` ${x.n} te reclama: estaba libre (química −3).`;}
  const min=JA.minuto(m),desde=m.i?m.minutos[m.i-1]:0;
  m.fondo.filter(([t])=>t>desde&&t<=min).sort((a,b)=>a[0]-b[0]).forEach(([t,l])=>txt+=` ${t}': gol ${l==='mio'?'de tu equipo':'del rival'}.`);
  m.i++;m.hist.push({min,txt,ok,atr:s[1],op,p:Math.round(p)});JA.trance(g,m);return {ok,txt,p,gol};
};
JA.fin=function(g,m){
  const [mio,suyo]=(m.i=m.n,JA.marcador(m));
  const gana=mio>suyo,dg=JA.desglose(g,m,gana);let nota=dg.nota;m.partes=dg.partes;m.final=nota;const def=['POR','DFC','LAT'].includes(g.pos);
  if(gana&&def&&!m.graves)nota=Math.max(6.6,nota);
  const objs=m.objs.map(k=>[JA.OBJ[k][0],!!JA.OBJ[k][1](g,m)]);
  const cumplidos=objs.filter(x=>x[1]).length;
  g.dt=JA.clamp(g.dt+cumplidos*4-(2-cumplidos)*2+(nota>=7.8?2:0),0,100);
  const pts=Math.round((nota-6)*14+(gana?10:0)+Math.min(15,m.acc)+m.egoRank+cumplidos*5+JA.bono(g,'rank')-JA.MEDIA_RESTO-JA.RESTO_POS[g.pos]);
  const antes=g.rank;
  if(!g.pro)JA.crecer(g,JA.ptsPartido(nota));
  if(!g.pro){g.pts=Math.max(g.ini-299,g.pts+pts);JA.rank(g);}
  g.partidos++;g.notas+=nota;g.video=0;
  g.fat=JA.clamp(g.fat+12+(g.pesada?3:0)-(g.atr.resistencia-50)/8-JA.bono(g,'fis'),0,100);
  g.fama=JA.clamp(Math.round(g.fama+(nota-6.8)*5+m.goles*2+JA.bono(g,'fama')),0,100);
  if(g.ego<g.fama/2)g.fama=Math.max(0,g.fama-3);
  const herido=m.lesion;JA.despertar(g,nota);const nuevas=g.nuevas||[];g.nuevas=[];
  return {titulo:m.titulo,tipo:m.tipo,nota:+nota.toFixed(1),pts,antes,despues:g.rank,gana,empate:mio===suyo,mio,suyo,goles:m.goles,asis:m.asis,exitos:m.exitos,lesion:herido,objs,nuevas};
};

/* jugar también desarrolla: según la nota, sube atributos de los que forman tu media (aparte del entrenamiento) */
JA.ptsPartido=nota=>nota>=8.8?2:nota>=7?1:0;
JA.crecer=function(g,n){
  const p=JA.POS[g.pos],w=p.armas[g.arma],k=[...new Set([...p.clave,w[1],w[2],'temple','vision','control','resistencia'])];
  for(let i=0;i<n;i++){const l=k.filter(a=>g.atr[a]<JA.techo(g));if(!l.length)break;g.atr[JA.pick(l)]+=1;}
};
/* ---------- ranking: 300 juveniles generados a partir de la semilla ---------- */
JA.hash=(a,b)=>{let x=(a*2654435761+b*40503)>>>0;x^=x>>>13;x=Math.imul(x,1274126177)>>>0;return (x^(x>>>16))>>>0;};
JA.NPOS=Object.keys(JA.POS);
JA.juvenil=(g,i)=>{const h=JA.hash(g.seed,i),j=JA.hash(g.seed+7,i);let r=j%300,k=0;for(const p of JA.NPOS){if(r<JA.POS[p].cupo){k=p;break;}r-=JA.POS[p].cupo;}return {n:JA.NOM[h%JA.NOM.length]+' '+JA.APE[(h>>>8)%JA.APE.length],pos:k||'MED',pais:JA.PAISES[(h>>>16)%JA.PAISES.length]};};
JA.tic=function(g,txt){g.ticker.unshift(txt);g.ticker.length=Math.min(g.ticker.length,12);};
JA.eliminados=function(g,n){
  for(let i=0;i<4;i++){const x=JA.juvenil(g,g.vivos-1-i*3);JA.tic(g,`Eliminado: ${x.n} (${JA.POS[x.pos].n})`);}
  g.vivos=n;const x=JA.juvenil(g,JA.int(0,40));JA.tic(g,`Sube: ${x.n} entra al top ${JA.int(5,30)}`);
};
