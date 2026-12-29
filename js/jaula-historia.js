"use strict";
/* La Jaula · tu sueño (objetivo de toda la carrera) y los capítulos de la historia. */
(function(){
const P=g=>g.pro||{palmares:[],premios:[],hist:[],vida:{},galas:[],total:{pj:0}},mejorGala=g=>Math.min(99,...(P(g).galas||[]).map(x=>x.pos));
JA.SUENOS={
 mundo:{n:'Campeón del mundo',d:'Que tu país salga a la calle por ti.',e:[['Salir de La Jaula con contrato',g=>!!g.pro],['Debutar con tu selección',g=>g.hitos.includes('Debut en selección')],['Ganar un título con tu club',g=>P(g).palmares.length>0],['Ganar el Mundial',g=>g.hitos.includes('Campeón del mundo')||P(g).palmares.some(x=>x.startsWith('Campeón del mundo'))]],
  si:'Con la copa en las manos buscaste a tu gente en la grada. La encontraste a la primera.',no:'El Mundial no llegó. Pero en tu barrio hay una cancha con tu nombre, y siempre está llena.'},
 oro:{n:'Ganar el Balón de Oro',d:'Ser el mejor de todos, aunque sea un año.',e:[['Salir de La Jaula con contrato',g=>!!g.pro],['Entrar entre los 10 del Balón de Oro',g=>mejorGala(g)<=10],['Subir al podio',g=>mejorGala(g)<=3],['Ganarlo',g=>P(g).premios.some(x=>x.startsWith('Balón de Oro'))]],
  si:'La noche del trofeo te acordaste del número que llevabas en La Jaula. Ya nadie te llama por él.',no:'Nunca dijeron tu nombre en la gala. Los que jugaron contigo sí lo dicen, sin pensarlo.'},
 casa:{n:'Ídolo en tu país',d:'Volver, quedarte y que canten tu nombre.',e:[['Salir de La Jaula con contrato',g=>!!g.pro],['Jugar 60 partidos como profesional',g=>P(g).total.pj>=60],['Ser voz de capitán (80 o más)',g=>P(g).capitan>=80],['Ganar un título en un club de tu país',g=>P(g).hist.some(h=>h.titulos.length&&(JA.CLUBS.find(c=>c.nombre===h.club)||{}).pais===g.pais)]],
  si:'El día de tu despedida no cabía nadie más. Muchos entraron sin boleto y nadie los sacó.',no:'La vida te llevó lejos de casa. Cada vez que vuelves, alguien te invita un café y te cuenta un gol tuyo.'},
 familia:{n:'Que a los tuyos no les falte nada',d:'El balón es el camino, no el destino.',e:[['Salir de La Jaula con contrato',g=>!!g.pro],['Comprarle casa a tu familia',g=>(P(g).vida.casa||0)>=2],['Tener 5 millones ahorrados',g=>(P(g).dinero||0)>=5e6],['Abrir tu fundación completa',g=>(P(g).vida.fund||0)>=3]],
  si:'Tu madre todavía guarda la primera camiseta sin lavar. Dice que huele a trabajo.',no:'No alcanzó para todo lo que prometiste. En casa te dicen que nunca hizo falta.'}
};
JA.sueno=g=>g.sueno&&JA.SUENOS[g.sueno.k]?Object.assign({k:g.sueno.k,hechas:g.sueno.e||0},JA.SUENOS[g.sueno.k]):null;
JA.suenoAvance=function(g){
  const S=JA.sueno(g);if(!S)return null;let n=g.sueno.e||0,out=[];while(n<S.e.length&&S.e[n][1](g)){out.push(S.e[n][0]);n++;}
  if(!out.length)return null;g.sueno.e=n;JA.ego(g,8);g.fama=JA.clamp(g.fama+4,0,100);out.forEach(t=>g.hitos.push(`Tu sueño, más cerca: ${t}`));return {n,out,fin:n>=S.e.length};
};
const nem=g=>JA.nemesis(g).n,amigo=g=>(g.rivales.slice().sort((a,b)=>b.quim-a.quim).find(x=>x.n!==nem(g))||g.rivales[0]).n;
/* id, cuándo, título, texto, opciones [texto, efecto, respuesta] */
JA.CAPS=[
 ['sueno',g=>!g.sueno,'La noche antes','La luz del pasillo se apaga a las diez. Antes de dormir, el preparador pasa cama por cama con la misma pregunta: «¿Para qué estás aquí?». Apunta la respuesta en una libreta. Dice que la leerá el día que te retires.',null],
 ['otro',g=>!g.pro&&g.fase>=2&&g.partidos>=1,'El otro',g=>`${nem(g)} se sienta frente a ti en el comedor sin pedir permiso. «Solo hay un sitio para alguien de tu puesto. He visto tus videos. Yo no me preocuparía… por mí».`,[['«Nos vemos en la cancha»','e6','No sonríe. Pero al irse mira tu dorsal.'],['Ofrecerle la silla de al lado','d4,e-2','Se queda descolocado. Come en silencio.'],['Reírte en su cara','e9,d-3','El comedor entero se queda callado.']]],
 ['cama',g=>!g.pro&&g.fase>=3&&!g.sotano,'La cama vacía',g=>`Esta mañana hay dos camas hechas que ayer no lo estaban. ${amigo(g)} dobla la camiseta de uno de los que se fueron. «Me pidió que se la diera al que llegue más lejos».`,[['Quedártela','e5,t4','La guardas debajo del colchón.'],['Que se la quede él','q8','La mete en su mochila sin decir nada. Desde hoy te guarda sitio.']]],
 ['casa',g=>!g.pro&&g.fase>=4&&!g.sotano,'Llamada de casa','Tres minutos de teléfono por semana. Tu madre gasta uno en preguntarte si comes. En el último dice: «Si quieres volver, vuelve. Nadie te va a decir nada».',[['«Todavía no, mamá»','a temple','Cuelgas con la garganta apretada. Duermes mejor que nunca.'],['Contarle que tienes miedo','f-10,t3','«Yo también. Pero tú juegas mejor que yo».'],['Decir que todo va perfecto','e4','Ella sabe. Las madres saben.']]],
 ['espejo',g=>!g.pro&&g.fase>=6&&!g.sotano,'El video',g=>`El analista te enseña dos carreras lado a lado: la tuya y la de ${nem(g)}. Son casi iguales. «Uno de los dos va a cambiar algo antes de la final. ¿Quién?».`,[['Trabajar tu arma hasta la madrugada','p15,f8','A las dos de la mañana el balón ya va donde quieres.'],['Buscar su punto débil','d4,a vision','Apoya siempre antes la izquierda. Te lo guardas.']]],
 ['ultima',g=>!g.pro&&g.fase>=8,'La última noche',g=>`Mañana los ojeadores llenan la grada. ${nem(g)} está solo en la cancha, a oscuras, pateando a puerta vacía.`,[['Jugarle uno contra uno, sin nadie mirando','e7,f5','Nadie cuenta los goles. Los dos sabéis cuántos fueron.'],['Desearle suerte','d5,e-2','«No la quiero», dice. Luego: «Gracias».'],['Irte a dormir','f-15','La mejor decisión de la semana.']]],
 ['adultos',g=>g.pro&&g.pro.i>=1,'Vestuario de adultos',g=>`En ${g.pro.club.nombre} nadie te espera. Tu percha está junto a la puerta. El capitán te lanza un peto: «Aquí no hay ranking, chico. Aquí se gana o se cobra».`,[['Llegar el primero toda la semana','d8,f6','El utilero te deja la luz encendida.'],['Pedirle consejo al capitán','d4,a vision','«Habla menos y pídela más».'],['Reclamar el balón en el primer rondo','e8,d-3','Te la dan. Con mala leche, pero te la dan.']]],
 ['firma',g=>g.pro&&g.pro.temp>=2,'Titular de periódico',g=>`«${nem(g)} firma con ${JA.nemesis(g).club||'otro grande'}». La foto es enorme. En la página siguiente, tu nombre en letra pequeña.`,[['Recortar la noticia','e7,t4','La pegas en tu taquilla.'],['Escribirle','m2,e-2','Contesta con un pulgar arriba. Viniendo de él, es un discurso.']]],
 ['lesion',g=>g.pro&&g.pro.temp>=4,'El otro, en el suelo',g=>`${nem(g)} se rompe la rodilla. Lo dan por la tele entre dos anuncios. Te preguntan por él en la zona mixta.`,[['«Es el mejor contra el que he jugado»','m6,d3','La frase da la vuelta al país.'],['Ir a verlo al hospital','m3,t5','«Ahora ganas tú por incomparecencia», dice. Te ríes. Él también.'],['No contestar','e3','Nadie insiste.']]],
 ['mitad',g=>g.pro&&g.pro.edad>=26,'La mitad','Un periodista calcula que ya jugaste más partidos de los que te quedan. Esa noche no puedes dormir.',[['Cambiar la dieta y el descanso','f-20,a resistencia','El cuerpo lo agradece al tercer mes.'],['Llamar a tu primer entrenador','a temple,t4','«Juega como cuando no te pagaban».'],['Salir a celebrar que sigues aquí','m5,f12','Buena noche. Mala mañana.']]],
 ['chico',g=>g.pro&&g.pro.edad>=30,'El chico nuevo','Sube un juvenil de diecisiete años con tu mismo puesto. En el primer entrenamiento te tira un caño. Todo el mundo mira qué haces.',[['Enseñarle lo que sabes','d8,m4','Años después dirá tu nombre en su presentación.'],['Devolvérselo doble','e8,f6','Se ríe. Tú también. La espalda, menos.']]],
 ['ultimoaño',g=>g.pro&&g.pro.edad>=33,'La libreta',g=>`Llega un sobre sin remite. Dentro, una hoja de libreta con tu letra de los dieciséis años: «${JA.sueno(g)?JA.sueno(g).n:'Jugar'}».`,[['Guardarla en la espinillera','t8,a temple','Juegas todos los partidos con ella.'],['Colgarla en casa','m3,f-10','Se ve desde la mesa donde desayunas.']]]
];
JA.capitulo=function(g){
  if(!g||!g.rivales||!g.rivales.length||g.reto)return null;const v=g.caps||(g.caps=[]);if(g.capDe===g.partidos&&v.length>1)return null;
  /* quien ya va avanzado no recibe de golpe los capítulos viejos */
  const l=JA.CAPS.filter(c=>!v.includes(c[0])&&c[1](g));if(!l.length)return null;
  if(l[0][0]!=='sueno'&&l.length>2)l.slice(0,-1).forEach(c=>v.push(c[0]));
  const c=l[0][0]==='sueno'?l[0]:l[l.length>2?l.length-1:0];
  return {id:c[0],t:c[2],x:typeof c[3]==='function'?c[3](g):c[3],o:c[4]||Object.entries(JA.SUENOS).map(([k,s])=>[s.n,'',s.d,k]),n:JA.CAPS.findIndex(y=>y===c)+1};
};
JA.capElegir=function(g,k){
  const c=JA.capitulo(g);if(!c||!c.o[k])return '';const o=c.o[k];(g.caps=g.caps||[]).push(c.id);g.capDe=g.partidos;
  if(o[3]){g.sueno={k:o[3],e:0};g.hitos.push(`Tu sueño: ${o[0]}`);JA.suenoAvance(g);return `Apuntado en la libreta: ${o[0].toLowerCase()}.`;}
  g.hitos.push(`${c.t}: ${o[0]}`);const r=JA.fx(g,o[1]);return `${o[2]} (${r})`;
};
JA.epilogo=g=>{const S=JA.sueno(g);return S?(S.hechas>=S.e.length?S.si:S.no):'';};
})();
