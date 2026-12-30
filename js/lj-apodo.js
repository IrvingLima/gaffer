"use strict";
/* ================= La Jaula · el apodo no se elige: te lo ponen los demás por lo que haces en el campo ================= */
(function(){
const s=(n,a,b)=>n===1?a:b||(/[aeiouáéíóú]$/.test(a)?a+'s':a+'es');
/* nombre, cuánto encaja contigo (0 = nada), quién lo dice, por qué */
const f=(g,...k)=>k.reduce((t,x)=>t+(g.form[x]||0),0),ar=(g,k)=>g.armas[k]?g.armas[k]*2.2:0,rol=(g,...r)=>r.includes(g.rol)?1:0;
const AP=[
 ['Francotirador',g=>f(g,'lejos')*5,'teo',g=>`${f(g,'lejos')} ${s(f(g,'lejos'),'gol')} desde donde nadie tira. Apuntas, respiras y listo.`],
 ['Martillo',g=>f(g,'cabeza')*5,'nilo',g=>'Cabeceas como si clavaras algo. Perdón. Es un cumplido.'],
 ['Cerradura',g=>f(g,'angulo')*6,'dario',g=>'Metiste una por un hueco donde no cabía una llave.'],
 ['Minuto 90',g=>f(g,'final')*4.5,'bastian',g=>'Todos muertos y apareces tú. Siempre al final. ¡Siempre!'],
 ['Pirata',g=>f(g,'robo','barrida','ida')*2.4,'dario',g=>`${g.cortes} balones robados. Yo miento; tú directamente te lo llevas.`],
 ['Trampa',g=>f(g,'dos','tres')*4,'kwame',g=>'El que entra a quitártela ya no sale entero.'],
 ['Fantasma',g=>ar(g,'fantasma')+f(g,'primera')*2,'seo',g=>'Nadie te ve. Hasta que celebras.'],
 ['Trueno',g=>ar(g,'canon')+f(g,'canon')*3.5,'bastian',g=>'¡Eso no es un tiro, es una tormenta! Y te lo dice el que tiraba más fuerte de aquí.'],
 ['Compás',g=>ar(g,'rosca')+f(g,'rosca')*3.5,'teo',g=>'Dibujas curvas. La portería solo cierra el dibujo.'],
 ['Chispa',g=>ar(g,'sprint')+f(g,'rayo')*2.5,'kwame',g=>'Me sacas dos metros en diez. Nadie me saca dos metros en diez.'],
 ['Chicle',g=>ar(g,'iman')+ar(g,'elastica'),'dario',g=>'Se te pega el balón y se te despega el defensa.'],
 ['Cartero',g=>f(g,'regalo','hilo')*3.4,'teo',g=>`${g.asis} ${s(g.asis,'entrega','entregas')}. Todas a la dirección correcta.`],
 ['Láser',g=>ar(g,'laser')+f(g,'hilo')*3,'seo',g=>'Ese pase no lo vi. Vi el agujero que dejó.'],
 ['Reloj',g=>ar(g,'pausa')+f(g,'tic')*3,'teo',g=>'Cuando la tienes tú, el partido va a tu ritmo.'],
 ['Rayos X',g=>ar(g,'lectura')*1.1,'ulises',g=>'Sabes adónde va el balón antes que quien lo lanza. Y yo no duermo, me fijo.'],
 ['Aduana',g=>(ar(g,'muralla')+f(g,'escudo')*3)*(1+rol(g,'DFC','MCD')),'nilo',g=>'Por ahí no pasa nadie sin que tú lo revises.'],
 ['Grúa',g=>ar(g,'choque')*(1+rol(g,'DFC')),'nilo',g=>'Los levantas. Yo pido perdón después; tú, ni eso.'],
 ['Adivino',g=>ar(g,'anticipo')+f(g,'ida')*2,'dario',g=>'Llegas antes que la jugada. Eso es trampa y me encanta.'],
 ['Gancho',g=>ar(g,'robo')+f(g,'robo')*1.2,'kwame',g=>'Metes la pierna y se la llevas limpia, como un anzuelo.'],
 ['Gato',g=>(ar(g,'vuelo')+f(g,'estirada')*2.4)*rol(g,'POR'),'ulises',g=>`${g.paradas} ${s(g.paradas,'parada')}. Alguna no la explica la física.`],
 ['Candado',g=>(f(g,'segura')*2.2+g.paradas*.4)*rol(g,'POR'),'bastian',g=>'¡Te he tirado veinte veces y sigo en cero! ¡Candado!'],
 ['Último',g=>f(g,'doble','penal')*4*rol(g,'POR'),'seo',g=>'Cuando ya era gol, faltabas tú.'],
 ['Cirujano',g=>f(g,'palo','picada')*4,'ulises',g=>'Donde yo no llego, ahí la pones. Me das miedo.'],
 ['Eclipse',g=>f(g,'trance')*4,'seo',g=>'A veces se te apagan los ojos. Y entonces pasa.'],
 ['Navaja',g=>f(g,'dosarmas')*3.5,'dario',g=>'Sacas una cosa, luego otra, luego otra. Eres una navaja con piernas.'],
 ['Solista',g=>f(g,'solista')*2.2-g.asis*1.5,'teo',g=>'La orquesta toca. Tú tocas solo. Suena bien, qué rabia.'],
 ['Ascensor',g=>g.puesto<150?(231-g.puesto)/22:0,'bastian',g=>`Entraste el 231 y ya eres el ${g.puesto}. ¡Al siguiente piso, por favor!`],
 ['Hambre',g=>g.hambre>=60?g.hambre/14:0,'nilo',g=>'Miras el balón como yo miro la cena.'],
 ['Tormenta',g=>g.goles>=5?g.goles*.9:0,'kwame',g=>`${g.goles} goles. Primero el silencio y luego todo a la vez.`],
 ['Colchón',g=>g.energia<35?4:0,'ulises',g=>'Te quedas dormido de pie. Yo lo admiro, que conste.'],
 ['Paracaídas',g=>g.log.filter(x=>x.gan===false).length>=2?5:0,'dario',g=>'Todo se cae y tú aterrizas de pie. Aún no sé cómo.'],
 ['Llavero',g=>g.llaves>=4?g.llaves:0,'nilo',g=>`Llevas ${g.llaves} llaves al cuello. Se te oye llegar.`],
 ['Mudo',g=>1.2,'seo',g=>'«Hablas poco. Me gusta.»'],['Cometa',g=>1.4+rol(g,'EXT','LAT')*.8,'kwame',g=>'Pasas, dejas estela y el estadio mira para arriba.'],['Brújula',g=>1.3+rol(g,'MC','MCD','MCO')*.8,'teo',g=>'Si me pierdo, te busco. Siempre estás en el norte.'],['Colmillo',g=>1.3+rol(g,'DC')*.8,'bastian',g=>'En el área sonríes raro. Se te ve un colmillo.'],['Muelle',g=>1.2+rol(g,'POR','DFC')*.7,'nilo',g=>'Caes y ya estás arriba otra vez.']];
LJ.apodos=function(g,n){
  const dentro=g.equipo.concat(['bastian']),l=AP.map(a=>[a,a[1](g)+Math.random()*1.4]).filter(x=>x[1]>.9&&x[0][0]!==g.apodo).sort((a,b)=>b[1]-a[1]),o=[],q=new Set();
  for(const [a] of l){let w=a[2];if(!dentro.includes(w)||q.has(w)){const h=g.equipo.find(i=>!q.has(i));if(!h||q.has(w)&&!h)continue;w=dentro.includes(w)&&!q.has(w)?w:h;}q.add(w);o.push({n:a[0],w,t:a[3](g)});if(o.length>=(n||3))break;}return o;
};
/* cuándo toca: al tercer partido en la celda, y otra vez cuando ya eres famoso fuera */
LJ.tocaApodo=function(g){
  if(g.apOk==null)g.apOk=g.apodo&&g.apodo!==g.nombre.split(' ')[0]?1:0;
  if(!g.apOk)return g.pj>=3&&(g.pro?!g.dia&&!g.M:LJ.nodo(g)[0]==='dia'&&!(g.dia&&g.dia.h&&g.dia.h.length))?1:0;
  return g.apOk===1&&g.pro&&g.pro.temp>=2&&g.pro.k===0&&g.fam>=30&&!g.M&&!g.pro.of&&!g.pro.cierre&&g.pro.vida==null?2:0;
};
})();
