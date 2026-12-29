"use strict";
/* La Jaula · motor de duelos: cada jugada son dos toques. Primero lees a un rival con nombre y lo superas (o no); luego decides cómo terminarla. */
(function(){
/* ---------- habilidades exclusivas de cada posición ---------- */
JA.HAB.push(...`
achiqueT|Araña|POR|Portería|velocidad|gran|66|POR
primeropalo|Primer palo cerrado|POR|Portería|porteria|a|60|POR
manocambiada|Mano cambiada|POR|Portería|salto|a|68|POR
sexto|Sexto sentido|POR|Portería|vision|p|64|POR
quarterback|Lanzamiento quirúrgico|POR|Portería|pase|e|66|POR
sombra|Sombra del nueve|DFC|Defensa|defensa|fin|62|DFC
ultimohombre|Último hombre|DFC|Defensa|velocidad|a|62|DFC
cabezazo|Cabezazo de córner|DFC|Tiro|salto|fin|66|DFC
bisturi|Pase entre líneas|DFC|Pase|pase|a|66|DFC
carril|Dueño del carril|LAT|Físico|velocidad|p|60|LD,CAD
centrod|Rosca de derecha|LAT|Pase|pase|a|62|LD,CAD
candado|Candado derecho|LAT|Defensa|defensa|s|60|LD
carrili|Vértigo por la raya|LAT|Físico|velocidad|p|60|LI,CAI
centroi|Rosca de zurda|LAT|Pase|pase|a|62|LI,CAI
candadoi|Candado izquierdo|LAT|Defensa|defensa|s|60|LI
segundopalo|Llegada al segundo palo|LAT|Tiro|control|e|66|CAD,CAI
idavuelta|Ida y vuelta|LAT|Físico|resistencia|p|62|CAD,CAI
ancla|Ancla|MCD|Defensa|defensa|arriba|60|MCD
cazador|Cazador de rebotes|MCD|Defensa|potencia|p|62|MCD
primerpase|Primer pase|MCD|Pase|control|a|62|MCD
faltatactica|Falta táctica|MCD|Defensa|velocidad|s|60|MCD
motor|Motor|MED|Físico|resistencia|p|60|MC
areaarea|De área a área|MED|Físico|resistencia|fin|64|MC
pausa|La pausa|MED|Pase|control|s|60|MC,MCO
enganche|Enganche|MED|Pase|vision|p|62|MCO
ultimopase|Último pase|MED|Pase|vision|fin|68|MCO
medialuna|Media luna|MED|Tiro|tiro|a|64|MCO
raya|Pegado a la raya|MED|Regate|velocidad|a|62|MD,MI
centrovol|Centro a la carrera|MED|Pase|pase|a|62|MD,MI
interiorv|Diagonal de volante|MED|Tiro|tiro|e|66|MD,MI
desborde|Desborde por derecha|EXT|Regate|velocidad|a|62|ED
rabona|Rabona|EXT|Pase|pase|e|70|ED
pieder|Regate al pie bueno|EXT|Regate|regate|s|60|ED
perfil|Perfil cambiado|EXT|Tiro|tiro|p|64|EI
elastica|Elástica|EXT|Regate|regate|e|68|EI
diagonalz|Diagonal zurda|EXT|Tiro|tiro|a|64|EI
fantasma|Fantasma|DEL|Regate|regate|p|62|SD
paredes|Rey de la pared|DEL|Pase|control|s|60|SD
llegada|Segunda ola|DEL|Tiro|velocidad|a|62|SD
nuevepuro|Nueve puro|DEL|Tiro|tiro|p|64|DC
espaldas|De espaldas al arco|DEL|Físico|potencia|a|62|DC
testarazo|Testarazo|DEL|Tiro|salto|a|64|DC
poacher|Olfato|DEL|Tiro|control|fin|64|DC
`.trim().split('\n').map(l=>{const [id,n,f,cat,atr,ef,req,r]=l.split('|');return {id,n,f:f.split(','),cat,atr,ef,req:+req,r:r.split(',')};}));
JA.paraMi=g=>JA.HAB.filter(h=>(!h.f||h.f.includes(g.pos))&&(!h.r||h.r.includes(JA.rolCod(g))));
JA.iniciales=(pos,rol)=>JA.HAB.filter(h=>(!h.f||h.f.includes(pos))&&(!h.r||rol&&h.r.includes(rol))&&h.req<=60).sort((a,b)=>(a.r?0:1)-(b.r?0:1)||(a.f?0:1)-(b.f?0:1)||a.n.localeCompare(b.n,'es'));

/* ---------- los gestos del rival y cómo se le gana ----------
   gesto: [lo que hace, quién le gana, quién pierde contra él] · op: [nombre, atributo, dibujo] */
JA.DU={
 at:{g:{muerde:['Sale a quitártela','tec','vel'],espera:['Te aguanta sin entrar','vel','cue'],tapa:['Se pega y te cierra el paso','cue','tec']},
   op:{vel:['Acelerar','velocidad'],tec:['Regatear','regate'],cue:['Proteger y girar','control']}},
 de:{g:{corre:['La echa larga y corre','ant','cho'],amaga:['Amaga para que entres','agu','ant'],cubre:['Te da la espalda','cho','agu']},
   op:{ant:['Anticipar','vision'],agu:['Aguantar','defensa'],cho:['Meter el cuerpo','potencia']}},
 po:{g:{cruza:['Abre el pie para cruzarla','adi','lin'],fuerte:['Arma un disparo fuerte','ach','adi'],pica:['Mira arriba para picarla','lin','ach']},
   op:{ach:['Achicar','velocidad'],lin:['Esperar en la línea','porteria'],adi:['Adivinar el lado','vision']}},
 ae:{g:{primero:['Ataca el primer palo','sal','esp'],bloquea:['Te bloquea la carrera','pos','sal'],atras:['Se queda para el rechace','esp','pos']},
   op:{sal:['Saltar antes','salto'],pos:['Ganarle el sitio','potencia'],esp:['Leer la caída','vision']}}
};
JA.fam=(g,s)=>s[5]==='atajada'?'po':['alto','aereo'].includes(s[5])||(s[5]==='gol'&&s[1]==='salto')?'ae':['robo','corte','despeje','duelo','recuperacion'].includes(s[5])?'de':'at';
JA.ESTILO={agresivo:['Agresivo',[1.8,.6,1]],paciente:['Paciente',[.6,1.8,1]],fuerte:['Fuerte',[1,.6,1.8]],listo:['Listo',[1,1,1]]};
const VENT=[-20,-2,12],BASE=-6;
/* los tres rivales con los que te cruzas en el partido */
JA.duelistas=function(g,m){
  const pais=()=>JA.pick(JA.PAISES),l=[0,1,2].map(()=>({n:JA.nombreAzar(pais()),e:JA.pick(Object.keys(JA.ESTILO)),m:m.riv+JA.int(-3,3),w:0,l:0})),N=JA.nemesis(g);
  if(m.nem)l[0]={n:N.n,e:N.e,m:Math.max(m.riv+2,Math.min(m.riv+6,N.m)),w:0,l:0,nem:true};
  return l;
};
const azar=(w)=>{const t=w.reduce((a,b)=>a+b,0);let r=JA.r()*t;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return i;}return w.length-1;};
/* gesto real: su estilo más lo que ya te vio repetir */
function nuevoGesto(F,d,usos){
  const ks=Object.keys(F.g),w=JA.ESTILO[d.e][1].slice();
  ks.forEach((k,i)=>{w[i]+=usos.slice(-4).filter(o=>F.g[k][2]===o).length*.7;});
  return ks[azar(w)];
}
JA.fiable=(g,m,d)=>[.6,.75,.9][JA.radar(g,m)]-(d.e==='listo'?.07:0);
JA.duelo=function(g,m){
  if(m.i>=m.n)return null;if(m.du&&m.du.i===m.i)return m.du;
  if(!m.dz){m.dz=JA.duelistas(g,m);m.chispa=3;m.gast=[];m.usos={at:[],de:[],po:[],ae:[]};m.dg=0;m.dp=0;}
  const s=JA.sit(g,m),fam=JA.fam(g,s),F=JA.DU[fam],k=m.i%3,d=m.dz[k],real=nuevoGesto(F,d,m.usos[fam]),c=JA.fiable(g,m,d),otros=Object.keys(F.g).filter(x=>x!==real);
  return m.du={i:m.i,fase:'duelo',fam,k,real,vis:JA.r()<c?real:JA.pick(otros),c:Math.round(c*100),adv:0,res:0,txt:'',kc:JA.int(0,2),bonus:0,cartas:[],zs:JA.r()<c};
};
const atrN=a=>JA.ATRN[a].toLowerCase();
/* choque de un gesto contra tu respuesta: 1 lo superas, 0 parejo, −1 te gana */
JA.choque=function(g,F,real,op,riv){
  const G=F.g[real],dif=g.atr[F.op[op][1]]-riv;
  if(G[1]===op)return 1;
  if(G[2]===op)return JA.r()*100<JA.clamp(18+dif*1.5,5,55)?0:-1;
  const p=JA.clamp(38+dif*1.6,12,75);return JA.r()*100<p?1:JA.r()<.6?0:-1;
};
JA.toque=function(g,m,op){
  const u=JA.duelo(g,m);if(!u||u.fase!=='duelo')return;const F=JA.DU[u.fam],d=m.dz[u.k],r=JA.choque(g,F,u.real,op,d.m);
  m.usos[u.fam].push(op);u.op=op;u.res=r;u.adv=VENT[r+1];u.fase='final';
  const ap=d.n.split(' ')[0],enga=u.vis!==u.real?`Te engañó: ${F.g[u.real][0].toLowerCase()}. `:'';
  if(r>0){d.w++;m.dg++;m.chispa=Math.min(5,m.chispa+1);u.txt=enga+JA.pick([`${ap} se queda atrás.`,`Lo lees y ganas el duelo a ${ap}.`,`${ap} mira cómo te vas.`]);}
  else if(r<0){d.l++;m.dp++;u.txt=enga+JA.pick([`${ap} te gana la primera y llegas forzado.`,`${ap} te incomoda. Sigues, pero sin ángulo.`]);}
  else u.txt=enga+JA.pick([`Nadie cede: ${ap} sigue contigo.`,`Duelo parejo con ${ap}.`]);
  return r;
};
/* ---------- cartas: tus habilidades, usadas a propósito ---------- */
const COND={fin:'desde el 75',ini:'hasta el 30',abajo:'si vas perdiendo',arriba:'si vas ganando',gran:'en partidos grandes',trance:'en trance'};
JA.cartas=function(g,m){
  const u=m.du,s=JA.sit(g,m),min=JA.minuto(m),[a,b]=JA.marcador(m),F=JA.DU[u.fam],V=[11,14,18][JA.tier(g)],out=[];
  JA.activas(g).forEach(h=>{
    if((m.gast||[]).includes(h.id))return;const e=h.ef;let c=0,t='',x={};
    if(['p','a','s','e'].includes(e)){if(s[1]!==h.atr&&F.op[Object.keys(F.op).find(k=>F.op[k][1]===h.atr)]===undefined)return;c=2;x.b=V;t=`+${V}% a esta jugada`;}
    else if(COND[e]){const si={fin:min>=75,ini:min<=30,abajo:b>a,arriba:a>b,gran:m.tipo==='final'||m.tipo==='prueba',trance:m.trance>0}[e];if(!si)return;c=1;x.b=V-3;t=`+${V-3}% ${COND[e]}`;}
    else if(e==='radar'){if(u.fase!=='duelo'||u.vis===u.real&&u.c>=99)return;c=1;x.ver=1;t='Ves su intención real';}
    else if(e==='err'){c=1;x.red=1;t='Si fallas, segunda oportunidad';}
    else if(e==='fis'||e==='les'){if(g.fat<30)return;c=1;x.fat=14;t='Fatiga −14';}
    else if(e==='quim'){c=1;x.b=6;x.q=4;t=`+6% y química con ${m.comp.split(' ')[0]}`;}
    else if(e==='ego'||e==='fama'||e==='rank'){c=1;x.b=5;x.ego=8;t='+5% y ego +8';}
    else return;
    out.push({id:h.id,h,c,t,x,esp:h.r?1:0});
  });
  return out.sort((p,q)=>(q.c<=m.chispa)-(p.c<=m.chispa)||q.esp-p.esp||(q.x.b||9)-(p.x.b||9)).slice(0,4);
};
JA.carta=function(g,m,id){
  const u=JA.duelo(g,m),k=JA.cartas(g,m).find(x=>x.id===id);if(!u||!k||k.c>m.chispa)return;
  m.chispa-=k.c;m.gast.push(id);u.cartas.push(id);const x=k.x;
  if(x.b)u.bonus+=x.b;if(x.ver){u.vis=u.real;u.c=100;u.zs=true;}if(x.red)u.red=1;if(x.fat)g.fat=JA.clamp(g.fat-x.fat,0,100);if(x.q)JA.quim(g,m.comp,x.q);if(x.ego)JA.ego(g,x.ego);
};
/* ---------- terminar la jugada ----------
   gol: seis zonas de la portería (0-2 arriba, 3-5 abajo). Abajo es tu arma; arriba, tu ego */
const prob0=JA.prob;
JA.prob=function(g,m,op,c){
  if(m.fz==null)return prob0(g,m,op,c);
  const p=JA.clamp(prob0(g,m,op,true)+m.fz,5,95);return Math.round(m.red?p+(100-p)*.35:p);
};
JA.zonaMod=(u,z,ciego)=>{if(ciego&&!u.zs)return -9+(z%3===1?-4:-2)+(z===1?-4:0);const c=z%3,al=z<3,d=u.kc;return -9+(c===1?(d===1?-20:4):c===d?-13:d===1?0:6)+(al&&c===1?-4:0);};
JA.pFinal=function(g,m,op,z,ciego){
  const u=JA.duelo(g,m);m.fz=BASE+(u.fam==='po'?5:0)+u.adv+u.bonus+(z!=null?JA.zonaMod(u,z,ciego):0);m.red=u.red;const p=JA.prob(g,m,op);delete m.fz;delete m.red;return p;
};
JA.remate=function(g,m,op,z){
  const u=JA.duelo(g,m);if(!u||u.fase!=='final')return null;
  m.fz=BASE+(u.fam==='po'?5:0)+u.adv+u.bonus+(z!=null?JA.zonaMod(u,z):0);m.red=u.red;const r=JA.jugar(g,m,op);delete m.fz;delete m.red;
  m.ultz=z==null?null:z;return r;
};

/* ---------- el otro: un rival para toda la carrera ---------- */
JA.nemesis=function(g){
  if(!g.nem){const l=g.rivales.slice().sort((a,b)=>(b.pos===g.pos)-(a.pos===g.pos)||a.quim-b.quim),x=l[0]||{n:JA.nombreAzar('Brasil'),apodo:'El Otro',pos:g.pos,media:JA.media(g)+2};
    g.nem={n:x.n,ap:x.apodo||'',pos:x.pos,e:['agresivo','paciente','fuerte','listo'][JA.hash(g.seed,77)%4],w:0,l:0,pj:0};}
  const N=g.nem,r=g.pro&&JA.generacion(g).find(x=>x.n===N.n),q=g.rivales.find(x=>x.n===N.n);
  N.m=r?r.m:Math.max(q?q.media:0,JA.media(g)+1);N.club=r?r.club:'';N.slug=r?r.slug:'';return N;
};
JA.OTRAS={DEL:[['Bajas a recibir al medio','control','Tocar de cara','Girar y abrir a la banda','Pase de tacón al espacio','pase'],['Contra con un compañero al lado','vision','Pausar la jugada','Dársela en el momento justo','Amagar el pase y picarla','asistencia'],['Presionas la salida del central','resistencia','Tapar el pase corto','Robar en su área','Ir a por el portero','recuperacion'],['Caes a la banda y levantas la cabeza','pase','Retrasar al lateral','Centro al segundo palo','Rabona al área','asistencia'],['Saque largo hacia ti','potencia','Aguantarla y esperar','Peinarla al extremo','Bajarla entre dos','pase']],
 EXT:[['El lateral te dobla por fuera','vision','Seguir y proteger','Soltársela a su carrera','Amagar y meterte','pase'],['Presión alta tras pérdida','resistencia','Cerrar tu banda','Robar y arrancar','Morder al central','recuperacion'],['Cambio de juego hacia ti','control','Dormirla','Control hacia dentro','Sombrero de primera','pase']]};
const partido0=JA.partido;
JA.partido=function(g,o){
  const m=partido0(g,o);
  /* de profesional no todo son ocasiones: cerca de la mitad de las jugadas terminan en remate, como mucho */
  if(g.pro&&m.lista2){let n=0;const tope=Math.ceil(m.n*.45),otras=JA.barajar((JA.OTRAS[g.pos]||JA.OTRAS.DEL).slice());m.lista2=m.lista2.map(x=>x[5]==='gol'&&++n>tope&&otras.length?otras.pop():x);m.lista2=JA.barajar(m.lista2);}
  if(o.tipo==='reto')return m;const N=JA.nemesis(g);
  m.nem=g.pro?!!(N.club&&o.titulo.includes(N.club))||(o.tipo==='final'&&JA.r()<.25):o.tipo!=='prueba'&&!g.sotano&&g.partidos>0&&JA.r()<.4;return m;
};
const fin0=JA.fin;
JA.fin=function(g,m){
  const r=fin0(g,m);if(m.dz){r.duelos=[m.dg,m.dg+m.dp];
    const d=m.dz.find(x=>x.nem);if(d&&d.w+d.l){const N=JA.nemesis(g);N.pj++;if(d.w>d.l)N.w++;else if(d.l>d.w)N.l++;r.nem=d.w>d.l?`Le ganaste el cara a cara a ${N.n}. Van ${N.w}–${N.l}.`:d.l>d.w?`${N.n} te ganó el cara a cara. Van ${N.w}–${N.l}.`:`Empate en el cara a cara con ${N.n}. Siguen ${N.w}–${N.l}.`;if(d.w>d.l)JA.ego(g,5);}}
  return r;
};

/* ---------- reto 1 contra 1 y la torre ---------- */
JA.puedeUno=g=>!g.pro?g.bloques<JA.bloques(g)&&g.uno!==g.partidos:g.bloques<JA.bloques(g)&&g.uno!==g.partidos;
JA.retadores=function(g){
  if(g.pro){const P=g.pro.puesto;return [{n:P.n,m:P.media,e:'agresivo',puesto:true,t:'Tu rival por el puesto'},{n:'Capitán del vestuario',m:JA.nivelClub(g.pro.club)+2,e:'listo',t:'Experiencia'}];}
  const N=JA.nemesis(g);return JA.barajar(g.rivales.filter(x=>x.n!==N.n)).slice(0,2).map((x,i)=>({n:x.n,m:x.media,e:Object.keys(JA.ESTILO)[JA.hash(g.seed+i,x.n.length)%4],t:JA.POS[x.pos].n})).concat({n:N.n,m:N.m+1,e:N.e,nem:true,t:'Tu rival de siempre'});
};
function rondaUno(g,x){
  const fam=g.pos==='POR'?'po':x.ron%2?'de':'at',F=JA.DU[fam],real=nuevoGesto(F,x.r,x.usos[fam]),c=[.62,.75,.88][JA.radar(g,{riv:x.r.m})],o=Object.keys(F.g).filter(k=>k!==real);
  x.du={fam,real,vis:JA.r()<c?real:JA.pick(o),c:Math.round(c*100)};
}
JA.unoNuevo=function(g,r,torre){
  const x={r,ron:0,yo:0,el:0,usos:{at:[],de:[],po:[]},torre:torre||0,txt:torre?`Piso ${torre}. A dos puntos.`:'Gana el primero que llegue a tres.',meta:torre?2:3};
  if(!torre){g.uno=g.partidos;g.bloques++;g.fat=JA.clamp(g.fat+10,0,100);}rondaUno(g,x);return {t:'uno',x};
};
JA.unoOp=function(g,v,op){
  const x=v.x,u=x.du,F=JA.DU[u.fam],r=JA.choque(g,F,u.real,op,x.r.m),n=x.r.n.split(' ')[0];x.usos[u.fam].push(op);x.ron++;x.ult=r;
  const eng=u.vis!==u.real?`Te engañó: ${F.g[u.real][0].toLowerCase()}. `:'';
  if(r>0){x.yo++;x.txt=eng+(u.fam==='at'?`Te vas de ${n}. Punto tuyo.`:u.fam==='po'?'La sacas. Punto tuyo.':`Se la quitas a ${n}. Punto tuyo.`);}
  else if(r<0){x.el++;x.txt=eng+(u.fam==='at'?`${n} te la quita.`:u.fam==='po'?'Gol.':`${n} se va de ti.`);}else x.txt=eng+'Nadie gana la ronda.';
  if(x.yo<x.meta&&x.el<x.meta&&x.ron<12){rondaUno(g,x);return v;}
  x.fin=x.yo>x.el?1:-1;const premio=[];
  if(x.torre){
    if(x.fin>0){const s=x.torre+1;const w=JA.unoNuevo(g,{n:JA.nombreAzar(JA.pick(JA.PAISES)),m:Math.round(JA.media(g)-6+s*1.6),e:JA.pick(Object.keys(JA.ESTILO))},s);w.x.txt=`Piso ${x.torre} superado. `+w.x.txt;g.torre=Math.max(g.torre||0,x.torre);
      if(x.torre%4===0){const h=JA.paraMi(g).filter(h=>!JA.tiene(g,h.id)&&JA.puede(g,h)).sort((a,b)=>(b.id===g.foco)-(a.id===g.foco)||(b.r?1:0)-(a.r?1:0))[0];if(h){const nv=JA.progreso(g,h.id,25);w.x.txt+=nv?` ¡Aprendiste ${h.n}!`:` ${h.n} +25%.`;}}return w;}
    premio.push(`Llegaste al piso ${x.torre}. Tu récord: ${g.torre||0}.`);x.premio=premio;return v;
  }
  if(x.fin>0){JA.ego(g,8);premio.push('Ego +8');
    if(g.pro){if(x.r.puesto){g.pro.puesto.media=Math.max(50,g.pro.puesto.media-3);g.dt=JA.clamp(g.dt+5,0,100);premio.push(`El técnico te mira distinto: +5. ${x.r.n} pierde terreno.`);}else{g.pro.capitan=JA.clamp(g.pro.capitan+4,0,100);premio.push('Respeto del vestuario: capitán +4.');}}
    else{g.pts+=8;JA.rank(g);premio.push('Ranking +8');}
    const h=JA.barajar(JA.paraMi(g).filter(h=>!JA.tiene(g,h.id)&&JA.puede(g,h)))[0];if(h){const nv=JA.progreso(g,h.id,x.r.nem?35:22);premio.push(nv?`Le copias ${h.n}: ya es tuya.`:`Le copias algo: ${h.n} +${x.r.nem?35:22}%.`);}
    if(x.r.nem){const N=JA.nemesis(g);N.w++;premio.push(`Contra ${N.n}: ${N.w}–${N.l}.`);}
  }else{JA.ego(g,-6);premio.push('Ego −6');if(!g.pro){g.pts-=4;JA.rank(g);premio.push('Ranking −4');}if(x.r.nem){const N=JA.nemesis(g);N.l++;premio.push(`Contra ${N.n}: ${N.w}–${N.l}.`);}}
  x.premio=premio;return v;
};
JA.torreYa=g=>g.torreSem===(g.pro?'p'+g.pro.temp+'-'+g.pro.i:'a'+g.partidos);
JA.torreIni=function(g){g.torreSem=g.pro?'p'+g.pro.temp+'-'+g.pro.i:'a'+g.partidos;return JA.unoNuevo(g,{n:JA.nombreAzar(JA.pick(JA.PAISES)),m:JA.media(g)-5,e:JA.pick(Object.keys(JA.ESTILO))},1);};
})();
