/* La Jaula · vida social, historias y lectura del partido */
(function(){
/* ---------- nota: los goles y asistencias pesan ---------- */
JA.desglose=function(g,m,gana){
  const l=[['Base',6]],jug=+(m.nota-6).toFixed(2);l.push(['Tus decisiones (aciertos y fallos)',jug]);
  if(m.goles)l.push([`${m.goles} ${m.goles>1?'goles':'gol'}`,+(m.goles*.6).toFixed(2)]);
  if(m.asis)l.push([`${m.asis} asistencia${m.asis>1?'s':''}`,+(m.asis*.45).toFixed(2)]);
  if(['POR','DFC','LAT','MCD'].includes(g.pos)&&m.exitos)l.push(['Trabajo defensivo',+(m.exitos*.25).toFixed(2)]);
  if(m.decisivo)l.push(['Momento decisivo',+(m.decisivo*.3).toFixed(2)]);
  if(gana)l.push(['Victoria',.2]);
  let n=l.reduce((s,x)=>s+x[1],0);
  const piso=m.goles>=4?9.5:m.goles===3?8.8:m.goles===2?8:m.goles+m.asis>=3?8.2:m.goles===1?6.8:m.asis?6.4:0;
  if(n<piso){l.push(['Actuación goleadora',+(piso-n).toFixed(2)]);n=piso;}
  return {nota:JA.clamp(n,1,10),partes:l};
};

/* ---------- el partido tiene contexto: racha y minutos calientes ---------- */
JA.racha=m=>{let n=0;for(let i=m.hist.length-1;i>=0&&m.hist[i].ok;i--)n++;return n;};
JA.caliente=m=>{if(m.i>=m.n||m.tipo==='prueba'||JA.minuto(m)<70)return false;const [a,b]=JA.marcador(m);return a<=b;};
const _probS=JA.prob;
JA.prob=(g,m,op,c)=>JA.clamp(_probS(g,m,op,c)+Math.min(9,JA.racha(m)*3),10,90);
const _jugar=JA.jugar;
JA.jugar=function(g,m,op){
  const hot=JA.caliente(m),antes=m.goles+m.asis,x=_jugar(g,m,op),h=m.hist[m.hist.length-1];
  if(hot&&x.ok&&op!=='s'){m.decisivo=(m.decisivo||0)+1;if(m.goles+m.asis>antes){h.txt+=' ¡En el momento que más pesaba!';x.txt=h.txt;m.gesta={min:h.min,gol:x.gol};}}
  if(x.gol&&m.goles===3){h.txt+=' ¡TRIPLETE!';x.txt=h.txt;}
  return x;
};

/* ---------- la crónica del partido ---------- */
JA.cronica=function(g,r,m){
  const a=g.pro?null:JA.acad(g.acad),lugar=g.pro?(g.pro.club.ciudad||g.pro.club.pais):a?JA.sede(a.slug).split(',')[0]:g.ciudad,n=g.apodo,v=[];
  if(r.goles>=4)v.push(`${n} se llevó el balón a casa: ${r.goles} goles en una sola tarde`,`Recital en ${lugar}: ${r.goles} veces ${n}`);
  else if(r.goles===3)v.push(`Triplete de ${n}. En ${lugar} ya corean su nombre`,`Tres de ${n} y la grada de pie`);
  else if(m.gesta)v.push(`${n} aparece en el ${m.gesta.min}' cuando más quemaba el balón`,`Minuto ${m.gesta.min}: el momento de ${n}`);
  else if(r.goles+r.asis>=2)v.push(`${n} participa en ${r.goles+r.asis} goles y manda en ${lugar}`);
  else if(r.gana&&r.nota>=7)v.push(`Trabajo serio de ${n} en la victoria`,`Sin fuegos artificiales, ${n} cumple`);
  else if(!r.gana&&r.nota>=7.5)v.push(`${n} no pudo solo: brilla en la derrota`);
  else if(r.nota<6)v.push(`Tarde para olvidar de ${n}`,`Los ojeadores esperaban más de ${n}`);
  else v.push(`${n}, discreto en ${lugar}`,`Partido gris para ${n}`);
  return v[(g.seed+g.partidos)%v.length];
};

/* ---------- mensajes: cada quien escribe según lo que pasó ---------- */
const R=(t,e,re)=>[t,e,re];
/* [id, quién, condición(g,c), texto, respuestas] · c = último partido */
JA.MSJ=[
 ['m1','mama',(g,c)=>c.goles>=2,'¡{goles} goles! Le grité tanto a la pantalla que vino la vecina. ¿Ya cenaste?',[R('Cuéntale cada gol',{mama:6,animo:5},'Me lo cuentas como cuando eras niño. No cambies.'),R('«Todo bien, ma, voy a dormir»',{mama:1,fat:-4},'Descansa, mi vida. Mañana me cuentas.'),R('Dedícale el siguiente',{mama:9,temp:2},'Ahora voy a estar nerviosa toda la semana.')]],
 ['m2','mama',(g,c)=>c.nota<6,'No vi el partido como querías, lo sé. ¿Cómo estás tú? No el futbolista: tú.',[R('Ser sincero: estás dolido',{mama:8,animo:9},'Gracias por decírmelo. Un mal día no borra quién eres.'),R('«Estoy bien»',{mama:-2},'Mmm. Aquí estoy cuando no lo estés.')]],
 ['m3','mama',g=>g.fat>=70,'Tu papá dice que te vio arrastrando las piernas. ¿Estás durmiendo?',[R('Prometer descansar',{mama:6,fat:-10},'Te tomo la palabra. A las diez, teléfono lejos.'),R('«Es lo que toca para llegar»',{mama:-6,ego:3},'Llegar roto no es llegar.')]],
 ['m4','mama',()=>true,'Hice tu comida favorita sin querer y puse un plato de más. ¿Qué comes allá?',[R('Mandarle foto del comedor',{mama:6,animo:4},'Eso no alimenta a nadie. Cuando vengas te desquito.'),R('Pedirle la receta',{mama:9,papa:3,animo:4},'Te la mando en audio. Son once minutos.')]],
 ['p1','papa',(g,c)=>c.goles>=1&&c.gana,'Vi el partido. El gol bien. En la primera jugada te precipitaste.',[R('Preguntarle qué habría hecho',{papa:9,vision:1},'Levanta la cabeza antes de recibir. Siempre te lo dije.'),R('«¿No puedes solo felicitarme?»',{papa:-6,ego:4},'…Felicidades. Me cuesta, pero felicidades.'),R('Agradecerle que te vea',{papa:6,animo:4},'No me pierdo uno, aunque no escriba.')]],
 ['p2','papa',(g,c)=>!c.gana,'Perder enseña, si no le echas la culpa a nadie.',[R('Revisar contigo mismo qué fallaste',{papa:7,temple:1},'Así se habla.'),R('«El equipo no ayudó»',{papa:-7,quim:-2},'Eso no lo aprendiste en mi casa.')]],
 ['p3','papa',g=>!g.pro&&g.acad&&g.rank<=10,'En el trabajo ya saben que eres el número {rank} de tu academia. No fui yo. Bueno, sí fui yo.',[R('Mandarle una camiseta para que presuma',{papa:12,dinero:-60},'La voy a usar los viernes. Y los demás días.'),R('«Todavía no he hecho nada»',{papa:5,temple:1},'Buena respuesta. Déjame presumir a mí.')]],
 ['h1','hermano',(g,c)=>c.goles>=1,'HICE TU CELEBRACIÓN EN LA ESCUELA Y ME CASTIGARON 😤 valió la pena',[R('Enseñarle una nueva en video',{hermano:12,animo:6},'OBVIO la voy a hacer mañana'),R('Pedirle que no se meta en líos',{hermano:3,mama:5},'ok papá número dos')]],
 ['h2','hermano',()=>true,'¿quién es mejor, tú o {rival}? tengo una apuesta con un amigo',[R('«Yo, ni lo dudes»',{hermano:6,ego:4},'LO SABÍA. me deben unas papas'),R('«Juntos somos mejores»',{hermano:3,quim:3},'qué aburrido. pero bonito'),R('«Todavía él. Dame un mes»',{hermano:5,temple:1},'tienes 30 días. voy contando')]],
 ['a1','amigo',(g,c)=>c.goles>=3,'¿{goles} GOLES? Yo te ganaba en la calle con los ojos cerrados. Ahora ni me contestas rápido, estrella.',[R('Picarlo de vuelta',{amigo:10,animo:6},'Ahí estás. Pensé que te habían cambiado por un robot.'),R('Mandarle unos botines',{amigo:14,dinero:-250},'…No sé ni qué decir. Me los pongo hoy.'),R('Ignorar la pulla',{amigo:-5},'Va. Cuando tengas tiempo.')]],
 ['a2','amigo',()=>true,'El barrio se juntó a ver tu partido en la tienda de la esquina. Somos {seguidores} fans, según yo.',[R('Grabarles un saludo',{amigo:8,seg:1,animo:5},'Lo pusieron tres veces. Don de la tienda lloró.'),R('Pagarles las bebidas la próxima',{amigo:9,dinero:-100},'Eres leyenda. Literal, ya pintaron tu nombre.')]],
 ['a3','amigo',g=>g.vida2.rel.amigo<40,'Oye. Ya ni sé si este sigue siendo tu número.',[R('Llamarlo y quedarse hablando',{amigo:18,animo:5,fat:3},'Bueno, sí eres tú. Te extrañaba, menso.'),R('«He estado ocupado»',{amigo:-6},'Claro. Suerte.')]],
 ['s1','pareja',(g,c)=>c.gana,'Te vi celebrar y buscaste a alguien en la grada. ¿A quién buscabas?',[R('«A ti, aunque no estabas»',{pareja:12,animo:7},'Eso fue trampa. Buena, pero trampa.'),R('«A la cámara»',{pareja:-4,ego:3},'Ajá. Saluda a la cámara de mi parte.')]],
 ['s0','pareja',g=>g.vida2.rel.pareja<15,'No iba a escribirte. Vi tu nombre en las noticias y… ¿sigues siendo tú?',[R('Pedir perdón por desaparecer',{pareja:22,animo:6,ego:-3},'No te prometo nada. Pero te contesto.'),R('«Ando muy ocupado»',{pareja:-5,animo:-3},'Eso pensé. Cuídate.')]],
 ['s2','pareja',()=>true,'Hoy pasé por donde nos conocimos. ¿Cómo va tu día, sin fútbol?',[R('Contar algo que no le has dicho a nadie',{pareja:14,animo:9},'Gracias por dejarme entrar.'),R('Preguntar por su día primero',{pareja:10,animo:4},'Larguísimo. Ya que preguntas, siéntate.'),R('Contestar en la noche',{pareja:-3,fat:-3},'Aquí sigo. Por ahora.')]],
 ['g1','agente',(g,c)=>c.goles>=2,'Con lo de hoy tengo dos marcas preguntando. ¿Entrevista o silencio?',[R('Dar la entrevista',{fama:5,seg:2,fat:6,agente:8},'Perfecto. Sonríe y no hables del director.'),R('Silencio: que hable la cancha',{temple:1,agente:-4,mentor:5},'Frío. Me gusta, aunque me cueste dinero.')]],
 ['g2','agente',g=>g.fama>=60,'Tu nombre ya vale. Puedo cobrar por una publicación. ¿Va?',[R('Publicar',{dinero:450,fama:2,seg:2,mentor:-4},'Dinero en camino.'),R('Solo si es algo que usarías',{dinero:200,fama:3,temple:1},'Exigente. Las marcas lo respetan.')]],
 ['d1','mentor',(g,c)=>c.nota>=8.5,'Nota de {nota}. No te lo diré delante de los demás: fue de otro nivel.',[R('Preguntar qué falta',{mentor:10,dt:5},'Que lo repitas cuando nadie esperaba menos.'),R('«Lo sé»',{ego:6,mentor:-7},'Cuidado con eso.')]],
 ['d2','mentor',(g,c)=>c.nota<6.5,'Mi oficina, mañana. No es un castigo.',[R('Ir preparado con tus errores',{mentor:11,dt:6,temple:1},'Ya hiciste la mitad del trabajo.'),R('Poner excusas',{mentor:-9,dt:-5},'Con excusas no puedo entrenarte.')]],
 ['c1','rival',(g,c)=>c.goles>=1,'Bonito gol. Mañana a las 6, tú y yo, penales. El que pierda carga los conos.',[R('Aceptar',{quim:6,fat:6,tiro:1},'Trae agua. Vas a sudar.'),R('«No necesito demostrarte nada»',{ego:6,quim:-6},'Todos necesitamos.')]],
 ['c2','rival',()=>true,'No puedo dormir. ¿Tú crees que de verdad vamos a llegar?',[R('«Sí. Los dos»',{quim:9,animo:6},'No le digas a nadie que pregunté.'),R('«Yo sí»',{ego:5,quim:-5},'Qué gran compañero.'),R('Contarle tus propias dudas',{quim:12,temple:1},'Pensé que eras de piedra.')]]
];
JA.soc=g=>g.soc||(g.soc={buzon:[],hist:{},usados:{}});
JA.rivalSocial=g=>g.rivales[(g.partidos+g.seed)%g.rivales.length];
JA.nombreChat=(g,k,n)=>k==='rival'?(n||JA.rivalSocial(g).n):JA.nombreRel(g,k);
JA.txt=function(g,s,c,quien){
  const v=JA.vida(g),P=g.pro,a=P?null:JA.acad(g.acad),d={nombre:g.nombre.split(' ')[0],apodo:g.apodo,ciudad:g.ciudad||g.pais,pais:g.pais,academia:P?P.club.nombre:a?a.nombre:'tu club',sede:P?(P.club.ciudad||P.club.pais):a?JA.sede(a.slug).split(',')[0]:g.ciudad,director:JA.nombreRel(g,'mentor'),
    goles:c?c.goles:g.goles,total:g.goles,nota:c?c.nota:'',rank:g.rank,rival:quien&&quien!==''?quien:JA.rivalSocial(g).n,seguidores:v.seg.toLocaleString('es-MX'),mama:JA.nombreRel(g,'mama'),papa:JA.nombreRel(g,'papa'),agente:JA.nombreRel(g,'agente'),pareja:JA.nombreRel(g,'pareja'),amigo:JA.nombreRel(g,'amigo'),hermano:JA.nombreRel(g,'hermano')};
  return s.replace(/\{(\w+)\}/g,(x,k)=>d[k]!==undefined?d[k]:x);
};
/* tras cada partido llegan hasta dos mensajes, de personas distintas y sin repetir pronto */
JA.llegan=function(g,c){
  const S=JA.soc(g);JA.vida(g);
  S.buzon=S.buzon.filter(x=>{if(g.partidos-x.en<3)return true;JA.aplicar(g,x.k==='rival'?{quim:-2}:{[x.k]:-4});return false;});
  const ya=new Set(S.buzon.map(x=>x.k));
  const posibles=JA.MSJ.filter(x=>(x[1]!=='pareja'||(x[0]==='s0')===(g.vida2.rel.pareja<15))&&!ya.has(x[1])&&x[2](g,c)&&(S.usados[x[0]]===undefined||g.partidos-S.usados[x[0]]>=14));
  /* primero quien lleva más sin escribirte y lo que solo pasa en ciertos partidos */
  const peso=x=>(S.usados[x[0]]===undefined?50:0)+(x[2](g,{goles:0,asis:0,nota:6.8,gana:false})?0:30)+JA.int(0,40);
  const orden=posibles.map(x=>[x,peso(x)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  let n=0;
  for(const x of orden){
    if(n>=2||S.buzon.length>=4)break;if(ya.has(x[1]))continue;
    const quien=JA.rivalSocial(g).n,t=JA.txt(g,x[3],c,quien);
    S.buzon.push({id:x[0],k:x[1],t,q:x[1]==='rival'?quien:'',en:g.partidos,c:{goles:c.goles,nota:c.nota}});S.usados[x[0]]=g.partidos;ya.add(x[1]);JA.anota(g,x[1],false,t,quien);n++;
  }
  return n;
};
JA.anota=function(g,k,yo,t,q){const S=JA.soc(g),h=S.hist[k]||(S.hist[k]=[]);h.push({yo,t,p:g.partidos,q:k==='rival'?q:undefined});if(h.length>14)h.splice(0,h.length-14);};
JA.responder=function(g,i,op){
  const S=JA.soc(g),m=S.buzon[i];if(!m)return '';
  const d=JA.MSJ.find(x=>x[0]===m.id),o=d&&d[4][op];if(!o)return '';
  S.buzon.splice(i,1);const t=JA.txt(g,o[0],m.c,m.q),re=JA.txt(g,o[2],m.c,m.q);
  JA.anota(g,m.k,true,t.replace(/[«»]/g,''),m.q);JA.anota(g,m.k,false,re,m.q);
  if(o[1].dinero<0&&JA.vida(g).dinero<-o[1].dinero){JA.aplicar(g,Object.assign({},o[1],{dinero:0}));}else JA.aplicar(g,o[1]);
  return `${JA.nombreChat(g,m.k,m.q)}: «${re}» · ${JA.efTxt(o[1]).join(' · ')}`;
};
JA.renombrar=function(g,k,nombre){const n=String(nombre||'').trim().slice(0,18);if(n&&k!=='mentor')JA.vida(g).nom[k]=n;};

const _finS=JA.fin;
JA.fin=function(g,m){
  const r=_finS(g,m);r.partes=m.partes;r.cronica=JA.cronica(g,r,m);
  if(g.acad&&!g.pro)JA.ticLocal&&JA.tic(g,r.cronica);
  r.mensajes=g.acad||g.pro?JA.llegan(g,r):0;
  return r;
};

/* ---------- historias por capítulos y decisiones según tu momento ---------- */
/* [id, quién, objeto, texto, opciones, condición] */
const D=(id,quien,obj,texto,ops,si)=>[id,quien,obj,texto,ops,si];
const tras=(id,n)=>(g,v)=>v.visto.includes(id)&&g.partidos>=(v.cuando[id]||0)+(n||2);
const eligio=(id,op,n)=>(g,v)=>v.eleccion[id]===op&&g.partidos>=(v.cuando[id]||0)+(n||2);
const o=(t,e,re,eco)=>eco?[t,e,re,eco]:[t,e,re];
JA.HISTORIAS=[
 /* hermano */
 D('he1','hermano','balon','{hermano} te manda un video: entrena solo en la calle de {ciudad} con una camiseta que le queda enorme. «¿Me ves futuro? Dime la verdad».',[o('Decirle la verdad, con cariño: le falta la zurda',{hermano:8,temple:1},'Se enoja diez minutos. Luego pregunta cómo se entrena.'),o('«Vas a ser mejor que yo»',{hermano:14,ego:-3},'Guarda el mensaje como fondo de pantalla.'),o('«Primero la escuela»',{hermano:-4,mama:10},'«Hablas como mamá».')],g=>g.partidos>=2),
 D('he2','hermano','botines','{hermano} rompió sus botines y no lo quiere decir en casa. Se enteró {mama}.',[o('Mandarle unos nuevos a escondidas',{dinero:-200,hermano:16},'Manda foto durmiendo abrazado a la caja.'),o('Mandarle los tuyos, usados',{hermano:20,animo:6},'Le quedan grandes. No se los quita.'),o('Que aprenda a cuidarlos',{hermano:-8,papa:6},'Juega en tenis una semana.')],tras('he1',3)),
 D('he3','hermano','trofeo','{hermano} tiene una final en su escuela a la misma hora que tu descanso. Quiere que la veas por videollamada.',[o('Verla completa y gritarle',{hermano:18,animo:12,fat:5},'Falla un penal y mete el siguiente. Te busca en el teléfono.'),o('Verla a ratos mientras estiras',{hermano:6},'«Te vi mirando para otro lado».'),o('Pedir el resultado después',{hermano:-12,fat:-6},'Ganó. Se lo contó a todos menos a ti.')],tras('he2',3)),
 /* pareja */
 D('pa1','pareja','telefono','{pareja} consiguió un trabajo que empieza temprano. La única hora para hablar sería a medianoche, hora de {sede}.',[o('Desvelarte dos veces por semana',{pareja:16,fat:10,animo:7},'Hablan hasta que alguien se queda dormido.'),o('Mandarse audios sin horario',{pareja:8,animo:3},'Se vuelven costumbre. Tienes cuarenta sin oír.'),o('«Hablamos cuando se pueda»',{pareja:-14,fat:-5},'«Se puede poco, parece».')],(g,v)=>g.partidos>=3&&v.rel.pareja>=20),
 D('pa2','pareja','maleta','{pareja} puede ir a {sede} un fin de semana. El pasaje es caro y cae antes de partido.',[o('Pagar el viaje',{dinero:-400,pareja:22,animo:14,temp:3},'Te ve desde la grada con un cartel horrible hecho a mano.'),o('Pedirle que venga después de la fase',{pareja:-6,temp:2},'«Después de la fase siempre hay otra fase».'),o('Que venga, pero tú no sales de la rutina',{pareja:5,animo:5,fat:4},'Se ven dos horas. Las aprovechan.')],(g,v)=>tras('pa1',3)(g,v)&&v.rel.pareja>=20),
 D('pa3','pareja','firma','{pareja}: «Si fichas lejos, ¿dónde quedo yo en ese plan?»',[o('«Contigo lo decidimos»',{pareja:20,animo:10},'Silencio largo. Luego: «Entonces sigo aquí».'),o('«No puedo prometer nada todavía»',{pareja:-4,temple:2},'«Gracias por no mentirme».'),o('«Primero la carrera»',{pareja:-28,ego:8,animo:-8},'«Ojalá la carrera te conteste de noche».')],(g,v)=>tras('pa2',4)(g,v)&&v.rel.pareja>=20),
 /* amigo */
 D('am1','amigo','telefono','{amigo} se quedó sin trabajo. No lo dice, pero te preguntó tres veces cuánto pagan de beca.',[o('Prestarle dinero sin que lo pida',{dinero:-300,amigo:16},'Tarda en contestar. «Te lo pago, en serio».'),o('Preguntarle directo cómo está',{amigo:12,animo:3},'Se suelta. Era peor de lo que pensabas.'),o('Hacerte el que no notó',{amigo:-10},'Deja de preguntar. De todo.')],g=>g.partidos>=5),
 D('am2','amigo','camiseta','{amigo} abrió un puesto de camisetas con tu apodo, «{apodo}». Sin avisarte.',[o('Apoyarlo y publicarlo',{amigo:18,seg:3,agente:-8},'Vende todo en un día.'),o('Pedirle un porcentaje',{dinero:250,amigo:-6},'«Claro, patrón».'),o('Pedirle que lo quite',{amigo:-18,agente:8},'Lo quita. No te contesta en semanas.')],tras('am1',4)),
 D('am3','amigo','balon','{amigo} junta al barrio para inaugurar un torneo en {ciudad}. Quiere ponerle tu nombre.',[o('Poner el premio y mandar un video',{dinero:-250,amigo:14,fama:5,animo:8},'Juegan dieciséis equipos. El trofeo tiene tu dorsal.'),o('Aceptar solo el nombre',{amigo:5,fama:2},'El primer «Torneo {apodo}» se juega con un balón ponchado.'),o('«Todavía no me lo gano»',{amigo:-3,temple:2},'«Te guardo el nombre para cuando sí».')],tras('am2',4)),
 /* familia */
 D('fa1','papa','firma','{papa} dobla turnos para mandar algo a tu cuenta, aunque ya recibes beca. {mama} te lo cuenta en secreto.',[o('Pedirle que pare y mandar tú dinero',{dinero:-300,papa:12,mama:10},'«Yo soy el que manda». Pero deja el turno de noche.'),o('Agradecerle y guardar cada peso para él',{papa:10,animo:5},'No lo sabe todavía. Lo sabrá.'),o('No tocar el tema',{papa:-4,mama:-6},'Sigue doblando turnos.')],g=>g.partidos>=4),
 D('fa2','mama','avion','Es el aniversario de la abuela. Toda la familia se junta en {ciudad} y preguntan si vas.',[o('Viajar un día',{dinero:-350,mama:20,papa:12,animo:14,fat:12},'Comes tres platos. Vuelves distinto.'),o('Entrar por videollamada a la comida',{mama:8,animo:5},'Te ponen en una silla, en un teléfono apoyado en la salsa.'),o('Faltar: hay entrenamiento',{mama:-14,dt:4,rank:3},'«Entendemos». No entienden.')],tras('fa1',4)),
 /* director y vestidor */
 D('di1','mentor','pizarra','{director} quiere probarte una semana en una posición que no es la tuya.',[o('Aceptar sin quejas',{mentor:12,vision:1,defensa:1},'Sufres. Aprendes a ver la cancha al revés.'),o('Aceptar, pero pedir minutos en la tuya',{mentor:5,dt:3},'Trato hecho.'),o('Negarte',{mentor:-12,ego:8},'«Anotado».')],g=>g.partidos>=3),
 D('di2','mentor','radar','{director} te enseña un video de hace años: es él, lesionado, cuando tenía tu edad. «Yo no supe parar».',[o('Preguntarle qué habría hecho distinto',{mentor:16,temple:2},'Habla una hora. No toma apuntes nadie más que tú.'),o('Decirle que contigo no pasará',{ego:6,mentor:-4},'«Eso dije yo».')],tras('di1',5)),
 D('ve1','mentor','comida','En el comedor humillan a un recién llegado por su acento. Todos miran el plato.',[o('Sentarte con él',{quim:6,temple:2,animo:5},'Al día siguiente ya son cuatro en la mesa.'),o('Frenar al que empezó',{quim:-6,mentor:12,ego:4},'Silencio. Alguien aplaude bajito.'),o('No meterte',{animo:-6},'Se fue una semana después.')],g=>g.partidos>=2),
 D('ve2','mentor','llave','Descubres que {rival} entrena a escondidas de madrugada con el tobillo vendado.',[o('Hablar con él primero',{quim:12,temple:1},'Te jura que irá al médico. Va.'),o('Avisar al director',{mentor:10,quim:-12},'Lo frenan a tiempo. Tarda en perdonarte.'),o('Guardar el secreto',{quim:6,mentor:-4},'Juegan juntos. Él, cojeando.')],g=>g.partidos>=6),
 /* según tu momento */
 D('mo1','agente','microfono','Llevas {total} goles. Un canal quiere hacer un reportaje: «El fenómeno de {ciudad}».',[o('Que graben en tu casa con tu familia',{fama:10,seg:4,mama:12,papa:8},'{mama} limpió tres días para eso.'),o('Solo en la cancha',{fama:6,seg:2,mentor:4},'Sobrio y bueno.'),o('Todavía no',{temple:2,agente:-10},'{agente} respira hondo.')],g=>g.goles>=20),
 D('mo2','agente','camara','Tienes {seguidores} seguidores. Alguien abrió una cuenta falsa con tu nombre pidiendo dinero.',[o('Denunciar y avisar a todos',{fama:3,mentor:6,temple:1},'Cierran la cuenta.'),o('Que lo arregle {agente}',{dinero:-150,agente:8},'Resuelto sin ruido.'),o('Ignorarlo',{fama:-8,animo:-5},'Estafan a una señora de tu barrio. Te duele.')],g=>g.vida2.seg>=4000),
 D('mo3','mentor','trofeo','Eres número {rank}. En el vestidor te dejaron de hablar.',[o('Pagar la cena de todos',{dinero:-300,quim:12,animo:5},'A la tercera ronda vuelven los apodos.'),o('Quedarte a entrenar con los de abajo',{quim:9,fat:10,mentor:8},'El último del ranking te lo agradece.'),o('Que hablen en la cancha',{ego:10,quim:-8},'Arriba hace frío.')],g=>g.acad&&g.rank<=5),
 D('mo4','mentor','venda','Tu cuerpo marca {fatiga} de fatiga. El médico recomienda no entrenar; hay ojeadores.',[o('Hacer caso',{fat:-30,mentor:8},'Duermes catorce horas.'),o('Entrenar suave',{fat:-8,dt:3},'Te ven, sin romperte.'),o('A tope',{fat:12,dt:6,temp:-4},'Los ojeadores anotan. Tu muslo también.')],g=>g.fat>=75),
 D('mo5','papa','firma','Tienes dinero guardado por primera vez. {papa} pregunta qué vas a hacer.',[o('Arreglar el techo de la casa',{dinero:-1500,papa:20,mama:20,animo:15},'Mandan foto de todos bajo el techo nuevo.'),o('Ahorrar',{papa:8,temple:2},'«Ese es mi hijo».'),o('Comprarte un reloj',{dinero:-900,ego:12,fama:4,papa:-10},'Brilla. En casa no preguntan más.')],g=>g.vida2.dinero>=2500),
 D('mo6','agente','contrato','Un club extranjero te invita a entrenar una semana. Te perderías parte de la preparación.',[o('Ir',{fama:6,vision:1,control:1,dt:-6,fat:10},'Regresas hablando distinto y jugando mejor.'),o('Quedarte con tu equipo',{quim:8,mentor:10},'El grupo lo nota.')],g=>g.fama>=50&&g.partidos>=8),
 D('mo7','mama','avion','Primer mes lejos en {sede}: extrañas hasta el ruido de {ciudad}.',[o('Buscar comida de casa en la ciudad',{dinero:-60,animo:12,quim:4},'No sabe igual. Ayuda igual.'),o('Aprender el idioma con un compañero',{quim:10,vision:1},'Ya pides el balón sin gritar.'),o('Encerrarte a ver videos',{fat:-6,animo:-6},'La pantalla no abraza.')],g=>{const a=JA.acad(g.acad);return a&&JA.SEDE[a.slug][0]!==g.pais&&g.partidos>=1&&g.partidos<=10;}),
];
/* hilos que dependen de lo que elegiste: cada respuesta abre un camino distinto */
JA.HISTORIAS.push(
 D('bo1','amigo','botines','{amigo} te pide que lo recomiendes para una prueba. Lleva un año sin entrenar en serio.',[o('Recomendarlo con tu nombre',{amigo:14,mentor:-3},'Ya está contando a todos que entra.'),o('Decirle que primero se ponga en forma',{amigo:-8,temple:2},'Tarda en contestar. «Está bien».'),o('Cambiar de tema',{amigo:-10},'Se da cuenta.')],g=>g.partidos>=4),
 D('bo2a','amigo','telefono','{amigo} llegó tarde a la prueba que le conseguiste. En el club preguntan quién lo mandó.',[o('Dar la cara por él',{mentor:-8,amigo:18,temple:3},'Le dan otra fecha, a tu cuenta.'),o('Decir que casi no lo conoces',{mentor:4,amigo:-30,animo:-10},'Se entera. Deja de escribir.')],eligio('bo1',0,3)),
 D('bo2b','amigo','balon','{amigo} te manda el video: cuarenta días entrenando a las seis. «¿Ahora sí?»',[o('Ahora sí, lo recomiendas',{amigo:22,animo:12},'Pasa la primera ronda y te llama llorando.'),o('«Un mes más»',{amigo:-4,temple:2},'«Eres peor que mi entrenador».')],eligio('bo1',1,4)),
 D('bo2c','amigo','camiseta','{amigo} consiguió la prueba sin ti. Lo supiste por {mama}.',[o('Llamarlo y felicitarlo',{amigo:10,animo:4},'«Pensé que no te iba a importar».'),o('No decir nada',{amigo:-12},'Cada quien por su lado.')],eligio('bo1',2,4)),
 D('ag1','agente','firma','{agente} trae una marca que paga hoy mismo y no explica bien qué vende.',[o('Firmar y cobrar',{dinero:2000,agente:10},'El dinero entra esa noche.'),o('Pedir el contrato y revisarlo',{agente:-8,temple:3},'La marca deja de contestar.')],g=>g.partidos>=6),
 D('ag2a','agente','camara','La marca que firmaste sale en las noticias por estafa, con tu foto.',[o('Devolver el dinero y aclararlo',{dinero:-2000,fama:3,mentor:8},'Cuesta, pero el titular cambia.'),o('Guardar silencio',{fama:-10,mentor:-8,animo:-10},'La foto sigue circulando.')],eligio('ag1',0,4)),
 D('ag2b','agente','trofeo','Una marca seria te busca: supo que no firmaste con los otros.',[o('Firmar',{dinero:3500,fama:6,agente:12},'Tu primer anuncio de verdad.'),o('Esperar una mejor',{ego:6,agente:-6},'{agente} suspira.')],eligio('ag1',1,4))
);
JA.DECIS.push(...JA.HISTORIAS);
JA.textoD=(g,s)=>JA.txt(g,s).replace(/\{fatiga\}/g,Math.round(g.fat));
/* las consecuencias primero; luego una escena nueva, nunca repetida. Si no hay nada que contar, no hay escena */
JA.memoria=function(g){
  const v=JA.vida(g);
  if(!v.visto){v.visto=v.hecho.slice();v.cuando={};v.eleccion={};
    /* las que ya viviste no vuelven */
    JA.DECIS.forEach(d=>{const base=d[3].split('{')[0];if(base.length>12&&(g.decisiones||[]).some(x=>x.startsWith(base))&&!v.visto.includes(d[0]))v.visto.push(d[0]);});
    ['agente','pareja','video','apuesta','marca','hermano','rival'].forEach(id=>{if(v.sem>=10&&!v.visto.includes(id))v.visto.push(id);});
    v.visto.forEach(id=>v.cuando[id]=g.partidos);}
  return v;
};
JA.pendiente=function(g){
  if(!g.acad&&!g.pro)return null;const v=JA.memoria(g);
  if(v.pend)return v.pend;
  const i=v.cola.findIndex(c=>c.en<=g.partidos);
  if(i>=0){const c=v.cola.splice(i,1)[0];return v.pend={tipo:'eco',id:c.id,op:c.op};}
  if(v.ultima!=null&&v.ultima===v.sem)return null;
  const vale=d=>!v.visto.includes(d[0])&&(d[0]!=='pareja'||v.rel.pareja>=20)&&(d[0]!=='soledad'||(v.sem>=3&&JA.animo(g)<55))&&(!d[5]||!!d[5](g,v));
  const libres=JA.DECIS.filter(vale);if(!libres.length)return null;
  /* las historias tienen preferencia; una semana sí y otra también, pero nunca la misma */
  const historias=libres.filter(d=>d[5]),lista=historias.length&&(v.sem%3)?historias:libres;
  const d=lista[JA.hash(g.seed,v.sem*13+v.visto.length)%lista.length];v.ultima=v.sem;
  return v.pend={tipo:'nueva',id:d[0]};
};
const _decidir=JA.decidir;
JA.decidir=function(g,op){
  const v=JA.memoria(g),p=v.pend,nueva=p&&p.tipo==='nueva';
  if(nueva){v.visto.push(p.id);v.cuando[p.id]=g.partidos;v.eleccion[p.id]=op;}
  return _decidir(g,op);
};

/* ---------- el tiempo libre no suena dos veces igual ---------- */
JA.PLAN_TXT={
 casa:['{mama} contesta desde la cocina y te pasea por toda la casa de {ciudad}.','{hermano} acapara la pantalla para enseñarte un regate que no le sale.','{papa} pregunta por tu próximo partido antes de decir hola.','Se va la señal y tu familia sigue hablando sola un minuto entero.'],
 dinero:['{mama} te manda foto del refrigerador lleno.','{papa} responde con un solo mensaje: «No hacía falta». Lo guardas.','Con lo que mandaste, {hermano} estrena mochila.'],
 amigo:['{amigo} te gana tres seguidas y graba tu cara.','{amigo} te pone al día de todo el barrio de {ciudad}.','Casi no juegan: {amigo} necesitaba hablar.'],
 cita:['{pareja} te obliga a adivinar canciones. Pierdes con dignidad.','Caminan por {sede} en videollamada: tú le enseñas, {pareja} opina.','{pareja} pregunta qué harías si no existiera el fútbol. Tardas en contestar.'],
 cena:['{rival} pide lo más caro y brinda por ti.','Acaban contando cómo fue su primer equipo. {rival} se emociona.','Una apuesta tonta sobre el postre los une más que cualquier entrenamiento.'],
 redes:['Tu video desde {sede} corre por {ciudad}.','Alguien comenta que te conoció antes que nadie. Era {amigo}.','Subes tu gol número {total} con música vieja. Gusta.'],
 estudio:['Entregas un trabajo sobre {sede}. {mama} lo quiere impreso.','Estudias con {rival}: ninguno entiende, los dos aprueban.'],
 botines:['Los pintas con las iniciales de {hermano}.','Duermes con la caja al pie de la cama, como de niño.'],
 mentor:['{director} saca una libreta: tiene apuntes tuyos desde el primer día.','{director} te cuenta un partido que perdió y todavía le duele.','{director} dice poco: «Mira más antes de recibir».'],
 dormir:['Sueñas con las calles de {ciudad}.','Apagas el teléfono con tres mensajes sin leer.','Despiertas sin alarma por primera vez en semanas.']
};
const _plan=JA.plan;
JA.plan=function(g,id){
  const v=JA.vida(g),antes=v.libres,dinero=v.dinero,t=_plan(g,id),p=JA.PLANES.find(x=>x[0]===id);
  if(v.libres===antes&&v.dinero===dinero)return t;
  const l=JA.PLAN_TXT[id],n=(v.veces=v.veces||{})[id]||0;v.veces[id]=n+1;
  return l?`${JA.txt(g,l[n%l.length])} ${JA.efTxt(p[4]).join(' · ')}.`:t;
};
})();
