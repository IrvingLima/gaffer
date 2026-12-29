"use strict";
/* ================= posiciones reales, posiciones alternativas, skills y estilos de juego (tipo FIFA) ================= */
const SPN={GK:'Portero',CB:'Defensa central',LB:'Lateral izquierdo',RB:'Lateral derecho',LWB:'Carrilero izquierdo',RWB:'Carrilero derecho',CDM:'Mediocentro defensivo',CM:'Mediocentro',CAM:'Mediapunta',LM:'Interior izquierdo',RM:'Interior derecho',LW:'Extremo izquierdo',RW:'Extremo derecho',CF:'Segundo delantero',ST:'Delantero centro'};
const SPL={GK:'POR',CB:'DFC',LB:'LI',RB:'LD',LWB:'CAI',RWB:'CAD',CDM:'MCD',CM:'MC',CAM:'MCO',LM:'MI',RM:'MD',LW:'EI',RW:'ED',CF:'SD',ST:'DC'};
const SPG={GK:'GK',CB:'DEF',LB:'DEF',RB:'DEF',LWB:'DEF',RWB:'DEF',CDM:'MID',CM:'MID',CAM:'MID',LM:'MID',RM:'MID',LW:'FWD',RW:'FWD',CF:'FWD',ST:'FWD'};
const SPLAT={LB:0,LWB:0,LM:0,LW:0,CB:2,CDM:2,CM:2,CAM:2,CF:2,ST:2,GK:2,RB:4,RWB:4,RM:4,RW:4};
const SP_BY_GROUP={GK:['GK'],DEF:['CB','LB','RB','LWB','RWB'],MID:['CM','CDM','CAM','LM','RM'],FWD:['ST','CF','LW','RW']};
/* alineación de posiciones concretas por sistema (el reparto por líneas sigue FORMS) */
const FSLOTS={
 '4-4-2':['GK','LB','CB','CB','RB','LM','CM','CM','RM','ST','ST'],
 '4-3-3':['GK','LB','CB','CB','RB','CM','CDM','CM','LW','ST','RW'],
 '3-5-2':['GK','CB','CB','CB','LWB','CM','CDM','CM','RWB','ST','ST'],
 '5-3-2':['GK','LWB','CB','CB','CB','RWB','CM','CDM','CM','ST','ST'],
 '4-5-1':['GK','LB','CB','CB','RB','LM','CM','CDM','CM','RM','ST'],
 '4-2-3-1':['GK','LB','CB','CB','RB','CDM','CDM','LM','CAM','RM','ST'],
 '3-4-3':['GK','CB','CB','CB','LM','CM','CM','RM','LW','ST','RW'],
 '5-4-1':['GK','LWB','CB','CB','CB','RWB','LM','CM','CM','RM','ST'],
 '4-3-1-2':['GK','LB','CB','CB','RB','CDM','CM','CM','CAM','ST','ST'],
 '4-4-1-1':['GK','LB','CB','CB','RB','LM','CM','CM','RM','CF','ST'],
 '4-1-4-1':['GK','LB','CB','CB','RB','CDM','LM','CM','CM','RM','ST'],
 '4-3-2-1':['GK','LB','CB','CB','RB','CM','CM','CM','CAM','CAM','ST'],
 '4-2-2-2':['GK','LB','CB','CB','RB','CDM','CDM','CAM','CAM','ST','ST'],
 '3-4-1-2':['GK','CB','CB','CB','LM','CM','CM','RM','CAM','ST','ST'],
 '4-3-3 Plano':['GK','LB','CB','CB','RB','CM','CM','CM','LW','ST','RW'],
 '4-3-3 Ofensivo':['GK','LB','CB','CB','RB','CM','CM','CAM','LW','ST','RW'],
 '4-3-3 Defensivo':['GK','LB','CB','CB','RB','CDM','CM','CDM','LW','ST','RW'],
 '4-3-3 Falso 9':['GK','LB','CB','CB','RB','CM','CDM','CM','LW','CF','RW'],
 '4-2-1-3':['GK','LB','CB','CB','RB','CDM','CDM','CAM','LW','ST','RW'],
 '4-4-2 Contención':['GK','LB','CB','CB','RB','LM','CDM','CDM','RM','ST','ST'],
 '4-1-2-1-2':['GK','LB','CB','CB','RB','CDM','LM','CAM','RM','ST','ST'],
 '4-1-2-1-2 Cerrado':['GK','LB','CB','CB','RB','CDM','CM','CM','CAM','ST','ST'],
 '4-1-3-2':['GK','LB','CB','CB','RB','CDM','LM','CM','RM','ST','ST'],
 '4-2-3-1 Cerrado':['GK','LB','CB','CB','RB','CDM','CDM','CAM','CAM','CAM','ST'],
 '4-5-1 Ofensivo':['GK','LB','CB','CB','RB','LM','CAM','CM','CAM','RM','ST'],
 '4-2-4':['GK','LB','CB','CB','RB','CM','CM','LW','ST','ST','RW'],
 '3-1-4-2':['GK','CB','CB','CB','CDM','LM','CM','CM','RM','ST','ST'],
 '3-4-2-1':['GK','CB','CB','CB','LM','CM','CM','RM','CAM','CAM','ST'],
 '3-5-1-1':['GK','CB','CB','CB','LM','CM','CDM','CM','RM','CF','ST'],
 '3-4-3 Rombo':['GK','CB','CB','CB','LM','CDM','CAM','RM','LW','ST','RW'],
 '5-2-1-2':['GK','LWB','CB','CB','CB','RWB','CM','CM','CAM','ST','ST'],
 '5-2-2-1':['GK','LWB','CB','CB','CB','RWB','CM','CM','CAM','CAM','ST'],
 '5-2-3':['GK','LWB','CB','CB','CB','RWB','CM','CM','LW','ST','RW']
};
/* penalización por jugar fuera de su sitio (pares simétricos) */
const PENPAIR={'LB|RB':2.5,'LB|LWB':1,'RB|RWB':1,'LWB|RWB':2.5,'LB|RWB':3,'LWB|RB':3,'CB|LB':4,'CB|RB':4,'CB|LWB':5,'CB|RWB':5,'CB|CDM':3.5,'CDM|CM':1.5,'CAM|CM':1.5,'CAM|CDM':3.5,'CM|LM':2,'CM|RM':2,'LM|RM':2.5,'LM|LW':1.5,'RM|RW':1.5,'LW|RW':2.5,'LW|ST':3,'RW|ST':3,'CF|ST':1,'CAM|CF':2,'CAM|ST':3,'CF|LW':2,'CF|RW':2,'LB|LM':3,'RB|RM':3,'LWB|LM':1.5,'RWB|RM':1.5,'CDM|LB':4.5,'CDM|RB':4.5,'LM|RW':3.5,'RM|LW':3.5,'LM|RM':2.5,'CAM|LW':3,'CAM|RW':3,'CAM|LM':2.5,'CAM|RM':2.5,'CDM|LM':3.5,'CDM|RM':3.5};
function posPen(p,sp){
  const mine=p.sp||SP_BY_GROUP[p.pos][0];
  if(mine===sp)return 0;
  if(p.alt&&p.alt.includes(sp))return 1;
  const k=[mine,sp].sort().join('|'),k2=mine+'|'+sp,k3=sp+'|'+mine;
  const base=PENPAIR[k2]!==undefined?PENPAIR[k2]:PENPAIR[k3]!==undefined?PENPAIR[k3]:PENPAIR[k]!==undefined?PENPAIR[k]:(SPG[mine]===SPG[sp]?4:mine==='GK'||sp==='GK'?40:11);
  return base;
}
/* estilos de juego por posición. fx: qué cambia en el partido
   fin (define y remata más) · asi (asiste más) · cre (medio) · vel (ataque) · rob, def (defensa) · aer (las dos áreas) · par (portero) · fis (aguante) · cla (todo) */
const PLAYSTYLES={
 canon:{nm:'Disparo cañón',g:['FWD', 'MID'],sp:['ST', 'CF', 'CAM', 'CM', 'RW', 'LW'],fx:'fin',d:'Remata con potencia desde lejos.'},
 definicion:{nm:'Definición',g:['FWD'],sp:['ST', 'CF'],fx:'fin',d:'Letal cara a cara con el portero.'},
 colocado:{nm:'Disparo colocado',g:['FWD', 'MID'],sp:['RW', 'LW', 'CF', 'CAM'],fx:'fin',d:'Busca el palo largo con rosca.'},
 vaselina:{nm:'Vaselina',g:['FWD'],sp:['ST', 'CF', 'LW', 'RW'],fx:'fin',d:'Levanta el balón cuando el portero sale.'},
 oportunista:{nm:'Oportunista',g:['FWD'],sp:['ST'],fx:'fin',d:'Vive de rechaces y balones sueltos.'},
 cabeceador:{nm:'Cabeceador',g:['FWD', 'DEF'],sp:['ST', 'CB'],fx:'aer',d:'Peligro constante en el área.'},
 acrobata:{nm:'Acrobacia',g:['FWD'],sp:['ST', 'CF', 'LW', 'RW'],fx:'fin',d:'Voleas, chilenas y remates imposibles.'},
 penaltis:{nm:'Lanzador de penaltis',g:['FWD', 'MID'],sp:['ST', 'CF', 'CAM'],fx:'fin',d:'No tiembla desde los once metros.'},
 libre:{nm:'Falta directa',g:['MID', 'FWD'],sp:['CAM', 'CM', 'LW', 'RW'],fx:'asi',d:'Cada falta cerca del área es media ocasión.'},
 pivote:{nm:'Hombre objetivo',g:['FWD'],sp:['ST'],fx:'aer',d:'Aguanta de espaldas y descarga.'},
 desmarque:{nm:'Desmarque de ruptura',g:['FWD'],sp:['ST', 'LW', 'RW', 'CF'],fx:'vel',d:'Rompe la espalda de la defensa.'},
 falso9:{nm:'Entre líneas',g:['FWD', 'MID'],sp:['CF', 'CAM'],fx:'cre',d:'Baja a recibir y arrastra a los centrales.'},
 regate:{nm:'Regate encadenado',g:['FWD', 'MID'],sp:['LW', 'RW', 'CAM', 'CF'],fx:'vel',d:'Se escapa de rivales con facilidad.'},
 gambeta:{nm:'Gambeta corta',g:['FWD', 'MID'],sp:['LW', 'RW', 'CAM', 'LM', 'RM'],fx:'vel',d:'Sale de dos en una baldosa.'},
 diagonal:{nm:'Diagonal hacia dentro',g:['FWD'],sp:['LW', 'RW'],fx:'fin',d:'Recorta y dispara con su pierna buena.'},
 linea:{nm:'Línea de fondo',g:['FWD', 'MID', 'DEF'],sp:['LW', 'RW', 'LM', 'RM', 'LWB', 'RWB'],fx:'asi',d:'Gana la raya y la pone atrás.'},
 velocista:{nm:'Velocista',g:['FWD', 'DEF', 'MID'],sp:['LW', 'RW', 'LB', 'RB', 'LWB', 'RWB', 'ST'],fx:'vel',d:'Arrancadas explosivas.'},
 presion:{nm:'Primer defensor',g:['FWD', 'MID'],sp:['ST', 'CF', 'CAM', 'CM'],fx:'rob',d:'Su presión fuerza errores en la salida.'},
 vision:{nm:'Visión de juego',g:['MID'],sp:['CAM', 'CM'],fx:'cre',d:'Encuentra el pase que otros no ven.'},
 filtrado:{nm:'Pase filtrado',g:['MID', 'FWD'],sp:['CAM', 'CM', 'CF'],fx:'asi',d:'Mete balones entre centrales.'},
 pase_largo:{nm:'Pase largo',g:['MID', 'DEF', 'GK'],sp:['CDM', 'CM', 'CB', 'GK'],fx:'cre',d:'Cambios de juego y pases en profundidad.'},
 pase_corto:{nm:'Tiki-taka',g:['MID', 'DEF'],sp:['CM', 'CDM', 'CAM'],fx:'cre',d:'Pases cortos y precisos.'},
 metronomo:{nm:'Metrónomo',g:['MID'],sp:['CM', 'CDM'],fx:'cre',d:'Marca el ritmo del partido.'},
 llegador:{nm:'Llegador',g:['MID'],sp:['CM', 'CAM', 'LM', 'RM'],fx:'fin',d:'Aparece en el área desde segunda línea.'},
 conductor:{nm:'Conducción',g:['MID', 'DEF'],sp:['CM', 'LM', 'RM', 'CB'],fx:'vel',d:'Rompe líneas con el balón al pie.'},
 balon_parado:{nm:'Balón parado',g:['MID', 'FWD', 'DEF'],sp:['CAM', 'CM', 'LM', 'RM', 'LB', 'RB'],fx:'asi',d:'Faltas y córners peligrosos.'},
 centrador:{nm:'Centro medido',g:['MID', 'DEF', 'FWD'],sp:['LM', 'RM', 'LB', 'RB', 'LWB', 'RWB'],fx:'asi',d:'Centros al punto justo.'},
 templado:{nm:'Centro con rosca',g:['DEF', 'MID'],sp:['LB', 'RB', 'LWB', 'RWB', 'LM', 'RM'],fx:'asi',d:'Curva que se aleja del portero.'},
 recuperador:{nm:'Recuperador',g:['MID', 'DEF'],sp:['CDM', 'CM'],fx:'rob',d:'Roba y recupera balones sin parar.'},
 escoba:{nm:'Escoba',g:['MID', 'DEF'],sp:['CDM', 'CB'],fx:'rob',d:'Barre todo lo que cae por delante de la zaga.'},
 pantalla:{nm:'Pantalla',g:['MID'],sp:['CDM'],fx:'def',d:'Tapa los pases a la espalda del medio.'},
 anticipacion:{nm:'Anticipación',g:['DEF', 'MID'],sp:['CB', 'CDM', 'LB', 'RB'],fx:'rob',d:'Lee el juego y corta pases.'},
 muro:{nm:'Muro',g:['DEF'],sp:['CB'],fx:'def',d:'Cierra espacios y gana duelos.'},
 marcador:{nm:'Marcaje férreo',g:['DEF'],sp:['CB', 'LB', 'RB'],fx:'def',d:'Se pega a su hombre los 90 minutos.'},
 bloqueo:{nm:'Bloqueo',g:['DEF', 'MID'],sp:['CB', 'CDM'],fx:'def',d:'Pone el cuerpo delante de cada disparo.'},
 entrada:{nm:'Entrada limpia',g:['DEF', 'MID'],sp:['LB', 'RB', 'CB', 'CDM'],fx:'rob',d:'Va al suelo y sale con el balón.'},
 lider_zaga:{nm:'Líder de la zaga',g:['DEF'],sp:['CB'],fx:'def',d:'Ordena la línea y evita sustos.'},
 aereo:{nm:'Juego aéreo',g:['DEF', 'FWD', 'GK'],sp:['CB', 'ST'],fx:'aer',d:'Domina el balón por alto.'},
 salida:{nm:'Salida limpia',g:['DEF', 'GK'],sp:['CB', 'GK', 'LB', 'RB'],fx:'cre',d:'Empieza las jugadas sin rifarla.'},
 corrector:{nm:'Corrector',g:['DEF'],sp:['CB', 'LB', 'RB'],fx:'vel',d:'Llega a tapar el error del compañero.'},
 doblador:{nm:'Doblador',g:['DEF', 'MID'],sp:['LB', 'RB', 'LWB', 'RWB'],fx:'vel',d:'Dobla al extremo una y otra vez.'},
 interior:{nm:'Lateral interior',g:['DEF'],sp:['LB', 'RB', 'LWB', 'RWB'],fx:'cre',d:'Se mete al medio y da superioridad.'},
 paradon:{nm:'Paradón',g:['GK'],sp:['GK'],fx:'par',d:'Reflejos para atajar lo imposible.'},
 unovuno:{nm:'Uno contra uno',g:['GK'],sp:['GK'],fx:'par',d:'Se hace enorme en el mano a mano.'},
 estirada:{nm:'Estirada',g:['GK'],sp:['GK'],fx:'par',d:'Llega a la escuadra.'},
 dueno:{nm:'Dueño del área',g:['GK'],sp:['GK'],fx:'par',d:'Descuelga todos los centros.'},
 parapenaltis:{nm:'Parapenaltis',g:['GK'],sp:['GK'],fx:'par',d:'Adivina el lado del lanzador.'},
 libero:{nm:'Portero líbero',g:['GK'],sp:['GK'],fx:'def',d:'Sale lejos y limpia la espalda de la zaga.'},
 saque:{nm:'Saque largo',g:['GK'],sp:['GK'],fx:'asi',d:'Inicia el contraataque con la mano o el pie.'},
 colocacion:{nm:'Colocación',g:['GK'],sp:['GK'],fx:'par',d:'Siempre está donde va el balón.'},
 incansable:{nm:'Incansable',g:['MID', 'DEF', 'FWD'],sp:['CM', 'CDM', 'LB', 'RB', 'LWB', 'RWB', 'LM', 'RM'],fx:'fis',d:'Se cansa bastante menos por partido.'},
 hierro:{nm:'Físico de hierro',g:['MID', 'DEF', 'FWD', 'GK'],sp:['CB', 'CDM', 'ST', 'GK'],fx:'fis',d:'Se lesiona menos y se cansa menos.'},
 frio:{nm:'Sangre fría',g:['FWD', 'MID', 'DEF', 'GK'],sp:['ST', 'CM', 'CB', 'GK'],fx:'cla',d:'Crece en los partidos grandes.'},
 capitan:{nm:'Voz de mando',g:['DEF', 'MID', 'GK'],sp:['CB', 'CDM', 'CM', 'GK'],fx:'cla',d:'El equipo se ordena a su alrededor.'}
};
const PS_KEYS=Object.keys(PLAYSTYLES);
const FX_TXT={fin:'Remata más veces y mejor',asi:'Da más asistencias',cre:'Suma en el medio',vel:'Suma en ataque',rob:'Suma recuperando',def:'Suma en defensa',aer:'Pesa en las dos áreas',par:'Para más',fis:'Se cansa y se lesiona menos',cla:'Suma en cualquier línea'};
const hasFx=(p,fx)=>!!(p.ps&&p.ps.some(k=>PLAYSTYLES[k]&&PLAYSTYLES[k].fx===fx));
/* estilo insignia: el primero de un jugador de 82 o más vale el doble */
const psSign=p=>p.ovr>=82&&p.ps&&p.ps[0]||null;
function psCount(p,grp){return (p.ps||[]).filter(k=>PLAYSTYLES[k]&&PLAYSTYLES[k].g.includes(grp)).length;}
/* en su sitio exacto rinde completo; en la misma línea, a medias */
function psBonus(p,grp,sp){
  const sg=psSign(p);
  return Math.min(2.2,(p.ps||[]).reduce((s,k)=>{const x=PLAYSTYLES[k];if(!x)return s;const v=x.sp.includes(sp||p.sp)?.5:x.g.includes(grp)?.22:0;return s+v*(k===sg?1.8:1);},0));
}
/* reparte estilos de su posición (y alguno de su línea) */
const psTarget=p=>p.ovr>=84?5:p.ovr>=78?4:p.ovr>=71?3:p.ovr>=62?2:1;
function givePs(p,rnd2){
  const own=PS_KEYS.filter(k=>PLAYSTYLES[k].sp.includes(p.sp)),line=PS_KEYS.filter(k=>PLAYSTYLES[k].g.includes(p.pos)&&!own.includes(k)),r=rnd2||Math.random;
  p.ps=(p.ps||[]).filter(k=>PLAYSTYLES[k]);const n=psTarget(p)-(r()<.35?1:0);let g=0;
  while(p.ps.length<n&&g++<30){const pool=r()<.82||!line.length?own:line,k=pool[Math.floor(r()*pool.length)];if(k&&!p.ps.includes(k))p.ps.push(k);}
  return p;
}
function pickWeighted(arr){const t=arr.reduce((s,x)=>s+x[1],0);let r=Math.random()*t;for(const [k,w] of arr){r-=w;if(r<=0)return k;}return arr[0][0];}
const SP_W={DEF:[['CB',55],['LB',18],['RB',18],['LWB',5],['RWB',4]],MID:[['CM',38],['CDM',25],['CAM',20],['LM',8.5],['RM',8.5]],FWD:[['ST',48],['CF',10],['LW',21],['RW',21]],GK:[['GK',1]]};
const ALT_OF={CB:['CDM','LB','RB'],LB:['LWB','LM','RB'],RB:['RWB','RM','LB'],LWB:['LB','LM'],RWB:['RB','RM'],CDM:['CM','CB'],CM:['CDM','CAM','LM','RM'],CAM:['CM','CF','LW','RW'],LM:['LW','CM','LWB'],RM:['RW','CM','RWB'],LW:['LM','ST','RW'],RW:['RM','ST','LW'],CF:['ST','CAM'],ST:['CF','LW','RW'],GK:[]};
/* asigna posición concreta, alternativas, regate (skill moves), pie malo y estilos */
function addRole(p){
  if(p.sp)return p;
  p.sp=pickWeighted(SP_W[p.pos]);
  p.alt=[];
  const alts=ALT_OF[p.sp]||[];
  alts.forEach(k=>{if(Math.random()<(p.ovr>=70?0.45:0.28)&&p.alt.length<2)p.alt.push(k);});
  const base=p.pos==='FWD'?3:p.pos==='MID'?2.6:p.pos==='DEF'?1.8:1.2;
  p.sm=clamp(Math.round(base+(p.ovr-62)/14+gauss()*0.8),1,5);
  p.wf=clamp(Math.round(2.9+gauss()*0.9+(p.ovr>=80?0.4:0)),1,5);
  p.ps=[];givePs(p);
  return p;
}
