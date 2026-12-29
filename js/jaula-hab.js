"use strict";
/* La Jaula · posiciones, nacionalidades, habilidades y pruebas (reglas, sin pantalla). */

/* ---------- las 15 posiciones: cada una juega con la base de su familia y añade lo suyo ---------- */
JA.ROLES={
 POR:{n:'Portero',f:'POR',xy:[50,91],b:{},d:'Atajas, sales a por los centros y sacas.'},
 DFC:{n:'Defensa central',f:'DFC',xy:[50,76],b:{},d:'Marcas al nueve, ganas por alto y sacas el balón.'},
 LD:{n:'Lateral derecho',f:'LAT',xy:[85,73],b:{defensa:2},d:'Cierras tu banda y apoyas arriba.'},
 LI:{n:'Lateral izquierdo',f:'LAT',xy:[15,73],b:{defensa:2},d:'Cierras tu banda y apoyas arriba.'},
 CAD:{n:'Carrilero derecho',f:'LAT',xy:[87,58],b:{resistencia:2,pase:1,defensa:-1},d:'Recorres toda la banda y centras.',sit:[['Cambio de juego hacia tu carril','control','Bajarla y esperar','Control hacia delante','Volea de primera al área','centro'],['Contra a campo abierto','resistencia','Acompañar','Doblar por fuera','Cruzar todo el campo solo','duelo']]},
 CAI:{n:'Carrilero izquierdo',f:'LAT',xy:[13,58],b:{resistencia:2,pase:1,defensa:-1},d:'Recorres toda la banda y centras.',sit:[['Cambio de juego hacia tu carril','control','Bajarla y esperar','Control hacia delante','Volea de primera al área','centro'],['Contra a campo abierto','resistencia','Acompañar','Doblar por fuera','Cruzar todo el campo solo','duelo']]},
 MCD:{n:'Mediocentro defensivo',f:'MCD',xy:[50,62],b:{},d:'Robas, lees el juego y rompes líneas.'},
 MC:{n:'Mediocentro',f:'MED',xy:[50,50],b:{resistencia:1},d:'Manejas los tiempos de los dos lados del campo.',sit:[['Pérdida en salida, el rival corre','resistencia','Replegar','Cortar la línea de pase','Barrida desde atrás','recuperacion']]},
 MCO:{n:'Mediapunta',f:'MED',xy:[50,37],b:{vision:2,tiro:1,defensa:-2},d:'El último pase y el disparo desde la frontal.',sit:[['Frontal del área con el nueve marcando el desmarque','vision','Tocar al costado','Filtrar entre centrales','Picada sin mirar','pase'],['Pared en la media luna','regate','Devolver y abrirte','Recibir y girar','Caño y disparo','gol']]},
 MD:{n:'Volante derecho',f:'MED',xy:[82,48],b:{velocidad:2,pase:1},d:'Banda, ida y vuelta, y centros.',sit:[['Pegado a la raya con metros','velocidad','Tocar al lateral','Ganar el costado','Recorte hacia dentro','pase']]},
 MI:{n:'Volante izquierdo',f:'MED',xy:[18,48],b:{velocidad:2,pase:1},d:'Banda, ida y vuelta, y centros.',sit:[['Pegado a la raya con metros','velocidad','Tocar al lateral','Ganar el costado','Recorte hacia dentro','pase']]},
 ED:{n:'Extremo derecho',f:'EXT',xy:[84,22],b:{pase:1},d:'Uno contra uno, velocidad y diagonales.'},
 EI:{n:'Extremo izquierdo',f:'EXT',xy:[16,22],b:{tiro:1},d:'Uno contra uno, velocidad y diagonales.'},
 SD:{n:'Segundo delantero',f:'DEL',xy:[62,23],b:{regate:2,control:1,potencia:-2},d:'Juegas entre líneas y llegas al área.',sit:[['Segunda jugada en la frontal','tiro','Controlar','Disparo de primera','Vaselina desde lejos','gol'],['El nueve arrastra la marca','regate','Esperar apoyo','Atacar el hueco','Gambeta entre dos','gol']]},
 DC:{n:'Delantero centro',f:'DEL',xy:[50,11],b:{potencia:1},d:'El gol: de cabeza, de pierna o como caiga.'}
};
JA.rol=g=>JA.ROLES[g.rol]||JA.ROLES[JA.ROL_BASE[g.pos]];
JA.ROL_BASE={POR:'POR',DFC:'DFC',LAT:'LD',MCD:'MCD',MED:'MC',EXT:'ED',DEL:'DC'};
JA.rolCod=g=>JA.ROLES[g.rol]?g.rol:JA.ROL_BASE[g.pos];
JA.rolN=g=>JA.rol(g).n;
JA.sits=g=>JA.POS[g.pos].sit.concat(JA.rol(g).sit||[]);

/* ---------- nacionalidades: las del juego, en orden alfabético ---------- */
if(typeof NAT!=='undefined'){
  const C={SUD:'AM',NOR:'AM',CAM:'AM',CAR:'AM',AFR:'AF',ASI:'AS',OCE:'OC'};
  JA.CC={};JA.PAIS_CONT={};
  Object.values(NAT).forEach(n=>{JA.CC[n.nm]=n.cc;JA.PAIS_CONT[n.nm]=C[n.reg]||'EU';});
  JA.PAISES=Object.keys(JA.PAIS_CONT).sort((a,b)=>a.localeCompare(b,'es'));
}
if(typeof window!=="undefined"&&typeof window.pick!=="function")window.pick=a=>a[Math.floor(Math.random()*a.length)];
JA.nombreAzar=function(pais){
  const cc=JA.CC&&JA.CC[pais];
  if(cc&&typeof genName==='function')return genName(cc);
  return JA.pick(JA.NOM)+' '+JA.pick(JA.APE);
};
JA.APODOS='El Halcón,La Sombra,El Mago,Turbo,El Muro,Chispa,El Profe,Bala,El Zurdo,La Pulga,Trueno,El Flaco,Pantera,El Ingeniero,Cometa,El Toro,Ráfaga,El Lince,Mecha,El Jefe,Hielo,La Fiera,Guante,El Arquitecto,Dinamita'.split(',');

/* ---------- qué hace cada atributo ---------- */
JA.ATRI={velocidad:'Carreras, coberturas y ganar la espalda.',potencia:'Choques, disparos fuertes y aguantar de espaldas.',resistencia:'Cuánto te cansas por partido y las idas y vueltas.',salto:'Juego aéreo en las dos áreas.',control:'Recibir bajo presión y conservar el balón.',pase:'Pases, centros, saques y salida.',regate:'Uno contra uno y salir de la marca.',tiro:'Definición y disparos de media distancia.',defensa:'Robos, anticipaciones y duelos.',porteria:'Atajadas y mano a mano del portero.',vision:'El radar: ver el hueco antes de elegir.',temple:'Momentos límite y jugadas decisivas.'};
JA.GRUPOS=[['RIT','Ritmo',['velocidad','resistencia']],['TIR','Tiro',['tiro','potencia']],['PAS','Pase',['pase','vision']],['REG','Regate',['regate','control']],['DEF','Defensa',['defensa','salto']],['MEN','Mente',['temple']]];
JA.grupos=g=>(g.pos==='POR'?[['ATA','Atajadas',['porteria']],['AER','Aéreo',['salto','temple']],['SAQ','Saque',['pase','potencia']],['AGI','Reflejos',['velocidad','control']],['COL','Colocación',['vision','defensa']],['FIS','Físico',['resistencia','regate']]]:JA.GRUPOS)
  .map(([k,n,l])=>({k,n,l,v:Math.round(l.reduce((s,a)=>s+g.atr[a],0)/l.length)}));
JA.influye=function(g,a){
  const w=JA.POS[g.pos].armas.filter(x=>x[1]===a||x[2]===a).map(x=>x[0]);
  return {jugadas:JA.sits(g).filter(s=>s[1]===a).map(s=>s[0]),armas:w,clave:JA.POS[g.pos].clave.includes(a)};
};

/* ---------- habilidades ----------
   id|nombre|familias|categoría|atributo que la enseña|efecto|requisito
   efecto: p (jugadas del atributo) a (opción de arma) s (segura) e (ego)
   fin (min 75+) ini (hasta min 30) abajo arriba gran (partidos grandes) trance
   fis (menos fatiga) les (menos lesión) quim ego ent (entrenas más) err (fallos pesan menos) radar rank fama */
const T=s=>s.trim().split('\n').map(l=>{const [id,n,f,cat,atr,ef,req]=l.split('|');return {id,n,f:f==='*'?null:f.split(','),cat,atr,ef,req:+req};});
JA.HAB=T(`
canonazo|Cañonazo|DEL,EXT,MED|Tiro|potencia|p|58
definidor|Definidor|DEL,EXT|Tiro|tiro|s|58
sangrefria|Sangre fría|DEL,EXT,MED|Tiro|temple|gran|62
vaselina|Vaselina|DEL,EXT|Tiro|tiro|e|66
rosca|Rosca al palo|DEL,EXT,MED|Tiro|tiro|a|62
primera|De primera|DEL,MED|Tiro|control|ini|60
cabeceador|Cabeceador|DEL,DFC|Tiro|salto|p|58
acrobata|Acróbata|DEL,EXT|Tiro|salto|e|68
zorro|Zorro del área|DEL|Tiro|vision|fin|60
lejano|Francotirador|MED,MCD|Tiro|tiro|p|60
penales|Especialista en penales|DEL,MED,EXT|Tiro|temple|fin|70
pivote|Pivote|DEL|Físico|potencia|s|58
desmarque|Desmarque|DEL,EXT|Físico|velocidad|p|58
killer|Instinto asesino|DEL|Mente|tiro|abajo|72
dosbalas|Ambos perfiles|DEL,EXT,MED|Tiro|control|a|70
pasefiltrado|Pase filtrado|MED,MCD,EXT|Pase|vision|a|58
tikitaka|Tiki-taka|MED,MCD,LAT,DFC|Pase|pase|s|58
globo|Pase por encima|MED,MCD,DFC|Pase|pase|e|64
cambio|Cambio de juego|MED,MCD,DFC,LAT|Pase|pase|p|62
centrador|Centrador|LAT,EXT,MED|Pase|pase|p|60
latigazo|Centro tenso|LAT,EXT|Pase|potencia|a|64
director|Director de juego|MED,MCD|Pase|vision|quim|66
sinmirar|Pase sin mirar|MED,EXT|Pase|vision|e|70
asistidor|Asistidor|MED,EXT,DEL|Pase|pase|quim|62
contra|Lanzador de contras|POR,DFC,MCD,MED|Pase|vision|abajo|62
gambeta|Gambeta|EXT,MED,DEL|Regate|regate|p|58
bicicleta|Bicicleta|EXT,LAT|Regate|regate|e|64
recorte|Recorte|EXT,MED,DEL|Regate|regate|a|62
pegado|Balón pegado|EXT,MED,DEL,LAT|Regate|control|s|58
giro|Giro y salida|MED,MCD,DEL|Regate|control|p|60
canio|Caño|EXT,MED|Regate|regate|fama|66
orientado|Control orientado|MED,EXT,LAT|Regate|control|ini|62
sombrero|Sombrero|EXT,MED|Regate|control|e|68
serpiente|Serpiente|EXT|Regate|regate|abajo|72
cierre|Cierre providencial|DFC,LAT|Defensa|velocidad|fin|60
anticipo|Anticipación|DFC,MCD,LAT|Defensa|defensa|a|58
barrida|Barrida limpia|DFC,LAT,MCD|Defensa|defensa|e|60
marca|Marca al hombre|DFC,LAT,MCD|Defensa|defensa|s|58
interceptor|Interceptor|MCD,MED,DFC|Defensa|vision|p|60
robabalones|Robabalones|MCD,MED|Defensa|defensa|p|60
muro|Muro|DFC,MCD|Defensa|potencia|s|62
torre|Torre aérea|DFC,DEL|Defensa|salto|a|66
jefe|Jefe de zaga|DFC,POR|Mente|temple|quim|66
mordiente|Mordida|MCD,DFC,LAT|Defensa|potencia|ini|62
repliegue|Repliegue|LAT,MCD,MED|Defensa|resistencia|fin|62
salida|Salida limpia|DFC,MCD,LAT|Pase|control|p|64
gato|Reflejos de gato|POR|Portería|porteria|p|58
manopla|Manos seguras|POR|Portería|porteria|s|58
volador|Estirada|POR|Portería|salto|e|64
achique|Achique|POR|Portería|velocidad|a|60
aereo|Dueño del área|POR|Portería|salto|p|60
pie|Buen pie|POR|Portería|pase|p|62
saquelargo|Saque largo|POR|Portería|potencia|a|62
paradon|Paradón|POR|Portería|porteria|fin|68
atajapenales|Atajapenales|POR|Portería|temple|gran|70
libero|Portero líbero|POR|Portería|velocidad|ini|66
voz|Voz de mando|POR|Mente|vision|quim|62
rayo|Rayo|*|Físico|velocidad|p|64
tanque|Tanque|*|Físico|potencia|p|66
pulmones|Tres pulmones|*|Físico|resistencia|fis|60
hierro|Físico de hierro|*|Físico|resistencia|les|62
esprint|Arranque|EXT,LAT,DEL|Físico|velocidad|ini|60
resorte|Resorte|*|Físico|salto|p|70
capitan|Capitán nato|*|Mente|temple|quim|68
clutch|Hora de la verdad|*|Mente|temple|fin|66
remontada|Nunca muerto|*|Mente|temple|abajo|60
cerrojo|Cierra partidos|*|Mente|temple|arriba|62
escenario|Grandes escenarios|*|Mente|temple|gran|66
egoista|Ego desatado|*|Mente|temple|ego|60
devoto|Trabajador|*|Mente|resistencia|ent|58
cabeza|Cabeza fría|*|Mente|temple|err|60
radar|Metavisión|*|Mente|vision|radar|70
flujo|Estado de flujo|*|Mente|temple|trance|68
idolo|Ídolo de la grada|*|Mente|control|fama|62
ambicion|Hambre de ranking|*|Mente|potencia|rank|60
lider|Alma del vestidor|*|Mente|vision|quim|58
`);
JA.hab=id=>JA.HAB.find(h=>h.id===id);
JA.TIER=['Bronce','Plata','Oro'];
JA.tier=g=>{const m=JA.media(g);return m>=80?2:m>=68?1:0;};
JA.VALOR={p:[4,7,10],a:[6,9,12],s:[6,9,12],e:[7,11,15],fin:[6,10,14],ini:[5,8,11],abajo:[5,8,11],arriba:[5,8,11],gran:[5,8,11],trance:[5,8,11],fis:[2,4,6],les:[40,65,90],quim:[20,35,50],ego:[20,35,50],ent:[20,35,50],err:[20,35,50],radar:[1,1,2],rank:[2,4,6],fama:[1,2,3]};
JA.val=(g,ef)=>JA.VALOR[ef][JA.tier(g)];
JA.desc=function(h,t){
  const v=JA.VALOR[h.ef][t],a=JA.ATRN[h.atr].toLowerCase();
  return {p:`+${v}% en jugadas de ${a}`,a:`+${v}% al usar tu arma en jugadas de ${a}`,s:`+${v}% en la opción segura de ${a}`,e:`+${v}% en la opción de ego de ${a}`,
    fin:`+${v}% desde el minuto 75`,ini:`+${v}% en los primeros 30 minutos`,abajo:`+${v}% cuando vas perdiendo`,arriba:`+${v}% cuando vas ganando`,gran:`+${v}% en finales y pruebas clave`,trance:`+${v}% mientras estás en trance`,
    fis:`Te cansas ${v} puntos menos por partido`,les:`${v}% menos riesgo de lesión`,quim:`La química sube ${v}% más rápido`,ego:`El ego sube ${v}% más rápido`,ent:`Aprendes habilidades ${v}% más rápido`,err:`Fallar baja tu nota ${v}% menos`,radar:`Radar +${v}`,rank:`+${v} puntos de ranking por partido`,fama:`Ganas +${v} de fama por partido`}[h.ef];
};
JA.paraMi=g=>JA.HAB.filter(h=>!h.f||h.f.includes(g.pos));
JA.tiene=(g,id)=>!!(g.hab&&g.hab.includes(id));
JA.activas=g=>(g.hab||[]).map(JA.hab).filter(Boolean);
/* para elegir al crear: las básicas de tu posición */
JA.iniciales=pos=>JA.HAB.filter(h=>(!h.f||h.f.includes(pos))&&h.req<=60).sort((a,b)=>(a.f?0:1)-(b.f?0:1)||a.n.localeCompare(b.n,'es'));
JA.puede=(g,h)=>(g.talentos||[]).includes(h.id)||g.atr[h.atr]>=h.req;
JA.darHab=function(g,id){
  if(!g.hab)g.hab=[];if(g.hab.includes(id))return false;g.hab.push(id);delete g.prog[id];if(g.foco===id)g.foco=null;
  (g.nuevas||(g.nuevas=[])).push(id);const h=JA.hab(id);g.hitos.push(`Habilidad nueva: ${h.n}`);return true;
};
JA.progreso=function(g,id,n){
  if(JA.tiene(g,id))return false;
  const extra=JA.bono(g,'ent');if((g.talentos||[]).includes(id))n*=2;
  g.prog[id]=Math.min(100,(g.prog[id]||0)+n*(1+extra/100));
  return g.prog[id]>=100&&JA.darHab(g,id);
};
/* suma de un efecto pasivo */
JA.bono=(g,ef)=>JA.activas(g).filter(h=>h.ef===ef).reduce((s,h)=>s+JA.val(g,ef),0);
/* bono a la probabilidad de una jugada, con tope */
JA.bonoJugada=function(g,m,s,op){
  let b=0;const min=JA.minuto(m),[a,r]=JA.marcador(m);
  for(const h of JA.activas(g)){
    const e=h.ef,si=e==='p'?s[1]===h.atr:e==='a'||e==='s'||e==='e'?op===e&&s[1]===h.atr:e==='fin'?min>=75:e==='ini'?min<=30:e==='abajo'?r>a:e==='arriba'?a>r:e==='gran'?m.tipo==='final'||m.tipo==='prueba':e==='trance'?m.trance>0:false;
    if(si)b+=JA.val(g,e);
  }
  return Math.min(18,b);
};
/* aprender jugando: cada jugada ganada enseña la habilidad más avanzada de ese atributo */
JA.aprender=function(g,atr){
  if(!g.prog)return;
  const c=JA.paraMi(g).filter(h=>h.atr===atr&&!JA.tiene(g,h.id)&&JA.puede(g,h)).sort((a,b)=>(b.id===g.foco)-(a.id===g.foco)||(g.prog[b.id]||0)-(g.prog[a.id]||0));
  if(c.length)JA.progreso(g,c[0].id,3);
};
/* talento natural: despierta tras una gran actuación */
JA.despertar=function(g,nota){
  const t=(g.talentos||[]).filter(id=>!JA.tiene(g,id));
  if(t.length&&nota>=8&&JA.r()<.4){const id=JA.pick(t);JA.darHab(g,id);return id;}
  return null;
};
/* jugador nuevo: posición concreta, habilidad inicial, talentos ocultos */
JA.equipar=function(g,o){
  g.rol=JA.ROLES[o.rol]?o.rol:JA.rolCod(g);
  Object.entries(JA.rol(g).b).forEach(([a,n])=>g.atr[a]=JA.clamp(g.atr[a]+n,25,72));
  g.hab=[];g.prog={};g.foco=null;g.nuevas=[];
  const ini=JA.iniciales(g.pos,g.rol),h=ini.find(x=>x.id===o.hab)||ini[0];
  g.talentos=JA.barajar(JA.paraMi(g).filter(x=>x.id!==h.id&&x.req>=62)).slice(0,3).map(x=>x.id);
  g.hab.push(h.id);
  return g;
};

/* ---------- pruebas: resultado de cada intento (0-100) y su resolución automática ---------- */
JA.MINI=[
 {n:'Velocidad y duelo',d:'Gana tres duelos: corre, choca y sal antes que él.',r:[['velocidad','Sprint de 30 metros','sprint'],['potencia','Hombro a hombro','carga'],['velocidad','Salida a la señal','reaccion']]},
 {n:'Técnica bajo presión',d:'Cuatro retos con balón: regatea, controla, pasa y define.',r:[['regate','Uno contra uno','regate'],['control','Control orientado','barra'],['pase','Pase entre conos','barra'],['temple','Penal que todos miran','esquina']]}
];
JA.tipoMini=a=>({tiro:'esquina',porteria:'esquina',salto:'carga',potencia:'carga',velocidad:'sprint',regate:'regate',defensa:'regate'})[a]||'barra';
JA.anchoZona=(g,atr)=>JA.clamp(12+(g.atr[atr]-50)*.7,8,34);
/* pos: 0-100 sobre la barra, la zona está centrada en centro */
JA.puntosBarra=(pos,centro,ancho)=>{const d=Math.abs(pos-centro),m=ancho/2;return d<=m*.35?100:d<=m?75:d<=m*2?35:0;};
/* ms de reacción: -1 si salió antes de tiempo */
JA.puntosReaccion=(g,atr,ms)=>ms<0?0:JA.clamp(Math.round(100-(ms-250)/5+(g.atr[atr]-58)*1.5),0,100);
JA.intentos=(g,i)=>{if(i===3){const w=JA.POS[g.pos].armas[g.arma];return ['Primer intento','Segundo','Con defensa encima','Con piernas cansadas','El que miran'].map((t,k)=>[w[1+k%2],`${w[3]} · ${t.toLowerCase()}`,JA.tipoMini(w[1+k%2])]);}return JA.MINI[i].r;};
JA.finMini=function(g,i,res){
  const por={};res.forEach(x=>(por[x.a]||(por[x.a]=[])).push(x.p));
  const score=Math.round(res.reduce((s,x)=>s+x.p,0)/res.length);
  const informe=Object.entries(por).map(([a,l])=>({a,v:l.reduce((s,x)=>s+x,0)/l.length/100,n:l.length}));
  g.pruebas.push({i,n:i===3?'Reto de tu arma':JA.MINI[i].n,score,informe});g.fat=JA.clamp(g.fat+6,0,100);
  return {t:'informe',i:g.pruebas.length-1};
};
JA.autoMini=function(g,i){
  return JA.finMini(g,i,JA.intentos(g,i).map(([a])=>{const p=JA.clamp(45+(g.atr[a]-55)*2,15,85);return {a,p:JA.r()*100<p?(JA.r()<.4?100:75):(JA.r()<.5?35:0)};}));
};
