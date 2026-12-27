"use strict";
/* La Jaula v3 · academias, Pruebas Globales, ofertas y los tres rankings. */
JA.CONT={AM:'América',EU:'Europa',AS:'Asia',AF:'África',OC:'Oceanía'};
JA.PAIS_CONT={};
for(const [c,l] of Object.entries({AM:'México,Argentina,Brasil,Colombia,Uruguay,Chile,Perú,Ecuador,Paraguay,Bolivia,Venezuela,EE. UU.,Canadá,Costa Rica,Honduras,Panamá',EU:'España,Inglaterra,Francia,Italia,Alemania,Portugal,Países Bajos,Bélgica,Polonia,Dinamarca',AS:'Japón,Corea del Sur,Arabia Saudí,Catar,Irán,Uzbekistán',AF:'Marruecos,Senegal,Nigeria,Ghana,Egipto,Camerún,Costa de Marfil',OC:'Australia,Nueva Zelanda'}))l.split(',').forEach(p=>JA.PAIS_CONT[p]=c);
JA.PAISES=Object.keys(JA.PAIS_CONT);
/* slug|nombre|continente|filosofía|bonus|precio|color|director */
JA.ACADEMIAS=`zero-frontier|ZERO FRONTIER|AM|Calle y picardía|regate,ego|a:defensa|#be9a54|Ramiro Calvete
condor-ascent|CONDOR ASCENT|AM|Altura y presión alta|resistencia,salto|a:regate|#bf954d|Elvira Quispe
jaguar-instinct|JAGUAR INSTINCT|AM|Potencia y duelo|potencia,defensa|a:pase|#b08b3c|Baltasar Ríos
caribbean-tempest|CARIBBEAN TEMPEST|AM|Velocidad y diagonales|velocidad|q|#be9549|Yanelis Duarte
pampa-ego|PAMPA EGO|AM|Técnica y pausa|control,vision|a:velocidad|#ba852d|Osvaldo Bidart
clockwork-ego|CLOCKWORK EGO|EU|Orden y precisión|pase,vision|e|#267a7e|Ingrid Vollmer
wolf-pack-north|WOLF PACK NORTH|EU|Bloque y contraataque|defensa,temple|a:regate|#cfad65|Anders Kjeld
olive-dominion|OLIVE DOMINION|EU|Posesión y paciencia|control,quimica|a:potencia|#9e813a|Nikos Ferrante
iron-hammer-east|IRON HAMMER EAST|EU|Intensidad sin pausa|potencia,resistencia|f|#ca9f55|Marek Zielak
atlantic-compass|ATLANTIC COMPASS|EU|Transiciones y bandas|velocidad,pase|d|#259e92|Brígida Lobo
jade-dragon|JADE DRAGON|AS|Disciplina y técnica|control,temple|e|#27874c|Shen Liwei
white-tiger-zero|WHITE TIGER ZERO|AS|Presión y reacción|velocidad,defensa|f|#aa823d|Baek Do-yun
rising-sun-system|RISING SUN SYSTEM|AS|Pase corto y movilidad|pase,quimica|a:potencia|#de3917|Harada Mio
desert-falcon|DESERT FALCON|AS|Talento y tiro|tiro,ego|q|#b38134|Faris Al-Nadim
long-river-flow|LONG RIVER FLOW|AS|Constancia|resistencia,recuperacion|a:tiro|#28baa8|Tran Bao
savanna-king|SAVANNA KING|AF|Potencia y orgullo|potencia,ego|q|#cc9036|Kofi Mensora
baobab-root|BAOBAB ROOT|AF|Raíces y equipo|quimica,temple|a:velocidad|#257947|Awa Ndiallo
gazelle-velocity|GAZELLE VELOCITY|AF|Velocidad pura|velocidad|a:potencia|#c29340|Tesfaye Alemu
river-drumbeat|RIVER DRUMBEAT|AF|Ritmo y regate|regate,control|d|#ad7c2f|Ekon Balogun
atlas-star|ATLAS STAR|AF|Técnica y tiro lejano|tiro,vision|a:resistencia|#d09d4a|Youssef Amrani
great-wave-ego|GREAT WAVE EGO|OC|Físico y juego aéreo|salto,potencia|a:control|#21988c|Tane Whaitiri
kiwi-fury|KIWI FURY|OC|Trabajo y bloque|defensa,resistencia|a:tiro|#ad853c|Moana Pettit
southern-coral|SOUTHERN CORAL|OC|Técnica en corto|control,pase|a:salto|#c08b34|Lachlan Reeve`.split('\n').map(l=>{const [slug,nombre,cont,filo,bonus,precio,color,director]=l.split('|');return {slug,nombre,cont,filo,bonus:bonus.split(','),precio,color,director};});
JA.acad=s=>JA.ACADEMIAS.find(a=>a.slug===s);
JA.BONUSN={quimica:'química',recuperacion:'recuperación',ego:'ego'};
JA.bonusTxt=a=>a.bonus.map(b=>b==='ego'?'ego +10':b==='quimica'?'química +8':b==='recuperacion'?'recuperas más':JA.ATRN[b]+' +3').join(' · ');
JA.precioTxt=a=>a.precio.startsWith('a:')?JA.ATRN[a.precio.slice(2)]+' −3':{q:'la química sube 15% más lento',f:'+3 de fatiga por partido',e:'ego inicial −8',d:'técnico exigente: relación inicial 40'}[a.precio];

/* ---------- Pruebas Globales ---------- */
JA.PRUEBAS=[
 {n:'Velocidad y duelo',d:'Carrera, choque y uno contra uno.',l:[['Sprint de 40 metros contra el favorito','velocidad','Salida ordenada','Tu mejor zancada','Arrancar antes de la señal','x'],['Balón dividido a media cancha','potencia','Llegar y cubrir','Meter el cuerpo','Barrerte a por todo','x'],['Te encaran en espacio abierto','defensa','Aguantar','Cerrar su pierna','Robar de frente','x'],['Uno contra uno ante las gradas','regate','Proteger y girar','Encarar por fuera','Doble amague','x']]},
 {n:'Técnica bajo presión',d:'Dos encima, el reloj corriendo.',l:[['Recibes un balón imposible','control','Amortiguar simple','Control orientado','Control de tacón','x'],['Rondo de cinco contra dos','pase','Tocar de cara','Romper la línea','Pase sin mirar','x'],['Última jugada, todos te miran','temple','Jugar seguro','Pedirla tú','Definir sin permiso','x'],['Cambio de frente al vuelo','vision','Bajarla primero','Cambiar de primeras','Pase de rabona','x']]},
 {n:'Partido de visoría',d:'Seis jugadas de tu posición con las academias en la grada.',n6:true},
 {n:'Reto de tu arma',d:'Cinco intentos de lo que te hace distinto.',arma:true}];
JA.partidoPrueba=function(g,i){
  const P=JA.PRUEBAS[i],o={titulo:P.n,rival:54,tipo:'prueba'},w=JA.POS[g.pos].armas[g.arma];
  if(P.l){o.lista=P.l;o.n=P.l.length;}
  if(P.arma){o.n=5;o.lista=['Primer intento','Segundo intento','Con un defensa encima','Con cansancio en las piernas','El último, el que miran'].map((t,k)=>[`${w[3]}: ${t.toLowerCase()}`,w[1+k%2],'Hacerlo limpio','Tu arma: '+w[0],'Lucirte al límite','x']);}
  return JA.partido(g,o);
};
JA.finPrueba=function(g,m){
  const por={};let pts=0;
  m.hist.forEach(h=>{const x=por[h.atr]||(por[h.atr]=[0,0]);x[1]++;if(h.ok){x[0]++;pts+=h.op==='s'?.8:h.op==='a'?1:1.15;}});
  const score=Math.min(100,Math.round(pts/m.hist.length*100));
  const i=g.pruebas.length,informe=Object.entries(por).map(([a,[ok,n]])=>({a,v:ok/n}));
  g.pruebas.push({i,n:m.titulo,score,informe});g.fat=JA.clamp(g.fat+6,0,100);
  return {t:'informe',i};
};
JA.puntaje=function(g){let s=0,w=0;g.pruebas.forEach(p=>{const k=p.i===2||p.i>=4?2:1;s+=p.score*k;w+=k;});return w?Math.round(s/w):0;};
JA.visto=function(g){const t={};g.pruebas.forEach(p=>p.informe.forEach(x=>(t[x.a]||(t[x.a]=[])).push(x.v)));return Object.entries(t).map(([a,l])=>({a,v:l.reduce((s,x)=>s+x,0)/l.length})).sort((x,y)=>y.v-x.v||g.atr[y.a]-g.atr[x.a]);};
JA.ofertasAcademia=function(g){
  const S=JA.puntaje(g),mio=JA.PAIS_CONT[g.pais]||'AM',v=JA.visto(g),w=JA.POS[g.pos].armas[g.arma],nota={};v.forEach(x=>nota[x.a]=x.v);
  const n=JA.clamp(2+Math.round(S/22),3,6);
  const peso=a=>a.bonus.reduce((s,b)=>s+(nota[b]||0)*2+(w[1]===b||w[2]===b?1.5:0),0)+(a.cont===mio?.8:0)+JA.r()*2;
  const orden=JA.ACADEMIAS.map(a=>[a,peso(a)]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
  const l=orden.slice(0,n);if(l.every(a=>a.cont===mio))l[n-1]=orden.find(a=>a.cont!==mio);
  return l.map(a=>{const clave=a.bonus.find(b=>w[1]===b||w[2]===b),top=a.bonus.find(b=>nota[b]>=.5);
    const rank=g.dif==='dura'?JA.int(280,300):JA.clamp(Math.round(g.ini+(55-S)*.6+JA.int(-8,8)),200,300);
    const nivel=JA.clamp(Math.floor((S-25)/18)+(clave?1:0)+(a.cont===mio?0:-1)+(orden.indexOf(a)===0?1:0),0,3);
    return {slug:a.slug,rank,rol:['Por demostrar','Rotación de celda','Titular de celda','Proyecto principal'][nivel],lejos:a.cont!==mio,
      razon:clave?`«Tu ${w[0].toLowerCase()} encaja en ${a.nombre}».`:top?`«Vimos tu ${JA.ATRN[top].toLowerCase()} en las pruebas. La queremos».`:`«Con ${JA.ATRN[v[0].a].toLowerCase()} así, aquí puedes crecer».`};});
};
JA.firmarAcademia=function(g,o){
  const a=JA.acad(o.slug);g.acad=a.slug;g.ini=o.rank;g.pts=0;JA.rank(g);g.rivales.forEach(x=>x.dif=JA.int(-30,30));
  a.bonus.forEach(b=>{if(b==='ego')JA.ego(g,10);else if(b==='quimica')g.rivales.forEach(x=>x.quim+=8);else if(b==='recuperacion')g.recupera=true;else g.atr[b]=Math.min(99,g.atr[b]+3);});
  if(a.precio.startsWith('a:'))g.atr[a.precio.slice(2)]-=3;else if(a.precio==='q')g.qlento=true;else if(a.precio==='f')g.pesada=true;else if(a.precio==='e')g.ego=Math.max(0,g.ego-8);else g.dt=40;
  if(o.lejos){g.fama=Math.min(100,g.fama+8);g.rivales.forEach(x=>x.quim=Math.max(0,x.quim-8));}
  g.sinAcademia=false;g.hitos.push(`Firmó con ${a.nombre}`);JA.tic(g,`${g.nombre} firma con ${a.nombre}`);
  return {t:'firma',slug:a.slug,lejos:o.lejos};
};

/* ---------- tres rankings: academia (1-300), continente y global ---------- */
JA.academiasDe=c=>JA.ACADEMIAS.filter(a=>a.cont===c);
JA.miCont=g=>(JA.acad(g.acad)||{cont:JA.PAIS_CONT[g.pais]||'AM'}).cont;
JA.ambito=function(g,k){const K=k==='cont'?JA.academiasDe(JA.miCont(g)).length:k==='global'?JA.ACADEMIAS.length:1;return {K,total:300*K};};
JA.pos=function(g,k){
  if(k==='acad'||!k)return g.rank;
  const avg=g.partidos?g.notas/g.partidos:6.6,f=JA.clamp(1-(avg-6.6)*.3,.5,1.5),por=k2=>JA.clamp(Math.round((g.rank-.5)*JA.ambito(g,k2).K*f),g.rank,JA.ambito(g,k2).total);
  return k==='cont'?por('cont'):Math.max(por('cont'),por('global'));
};
JA.puesto=(g,k)=>Math.max(1,Math.ceil(JA.pos(g,k)*JA.POS[g.pos].cupo/300));
/* cada compañero ocupa un lugar propio: nunca el tuyo ni el de otro */
JA.lugares=function(g){
  const usados=new Set([g.rank]);
  return g.rivales.map(x=>{const b=JA.clamp(g.rank+(x.dif||7),1,300);let p=b,d=0;while(usados.has(p)||p<1||p>300){d=d>0?-d:1-d;p=b+d;}usados.add(p);return p;});
};
/* filas visibles de un ambito; con filtro, solo esa posición */
JA.filas=function(g,k,filtro){
  const {total,K}=JA.ambito(g,k),mio=JA.pos(g,k),propias=k==='cont'?JA.academiasDe(JA.miCont(g)):JA.ACADEMIAS;
  const lug=JA.lugares(g),fila=r=>{
    if(r===mio)return {r,n:g.nombre,pos:g.pos,acad:g.acad,yo:true};
    if(k==='acad'){const riv=g.rivales[lug.indexOf(r)];if(riv)return {r,n:riv.n,pos:riv.pos,acad:g.acad,riv:true};}
    const i=(k==='acad'?0:k==='cont'?100000:200000)+r,j=JA.juvenil(g,i);return {r,n:j.n,pos:j.pos,acad:k==='acad'?g.acad:propias[JA.hash(g.seed+3,i)%K].slug,fuera:k==='acad'&&r>g.vivos};
  };
  const out=[],pasa=x=>!filtro||x.yo||x.pos===filtro;
  for(let r=1;r<=total&&out.length<10;r++){const x=fila(r);if(pasa(x))out.push(x);}
  const cerca=[];for(let r=mio;r>0&&cerca.length<6;r--){const x=fila(r);if(pasa(x))cerca.unshift(x);}
  for(let r=mio+1;r<=total&&cerca.length<12;r++){const x=fila(r);if(pasa(x))cerca.push(x);}
  cerca.forEach(x=>{if(!out.some(y=>y.r===x.r))out.push(x);});
  let puesto=1;for(let r=1;r<mio;r++)if(fila(r).pos===g.pos)puesto++;
  return {total,mio,puesto,filas:out.sort((a,b)=>a.r-b.r)};
};
JA.CORTADOS=["detroit-ramblers","tampa-mariners","erzincan-bogalar","swansea-city"];
