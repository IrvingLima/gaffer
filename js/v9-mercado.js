"use strict";
/* ================= v8 · mercado, contratos y economía al estilo de un modo carrera ================= */

/* ---------- caja del club: paga lo de casa; el presupuesto de fichajes solo lo mueven los traspasos, los premios y la directiva ---------- */
const squadValue=c=>c.players.reduce((s,i)=>s+(S.players[i]?valueOf(S.players[i]):0),0);
const fondos=c=>Math.max(0,c.caja||0)+c.budget;
function pagar(c,n){const k=Math.min(Math.max(0,c.caja||0),n);c.caja=(c.caja||0)-k;c.budget-=n-k;}
/* a mitad de curso la directiva mira la caja y suelta una parte */
function cajaInvierno(){
  const c=userClub();if(!c||!c.incRef)return;const lg=leagueOf(c.id),y=userYear();if(c.cajaY===y||!lg.sched.length||lg.rd<Math.floor(lg.sched.length/2))return;c.cajaY=y;
  const k=c.caja||0;if(k<=weeklyCosts(c)*1.5)return;const n=Math.round(k*.35/1e4)*1e4;if(n<=0)return;c.caja-=n;c.budget+=n;
  inbox({ty:'info',title:'Refuerzo de mitad de temporada',body:`Las cuentas van bien: la directiva pasa ${EXACT(n)} de la caja del club a tu presupuesto de fichajes.`});
}
/* números rojos en caja: primero aviso, luego se tapa con el dinero de fichajes */
function cajaRoja(){
  const c=userClub();if(!c||(c.caja||0)>=-weeklyCosts(c)*3)return;const n=Math.min(Math.max(0,c.budget),-c.caja);c.caja+=n;c.budget-=n;c.board=clamp(c.board-3,0,100);
  inbox({ty:'info',title:'La caja está en rojo',body:`El club gasta más de lo que ingresa. La directiva usa ${EXACT(n)} de tu presupuesto de fichajes para tapar el agujero. Baja salarios o revisa el precio de las entradas en Club → Finanzas.`});
}

/* ---------- ¿quiere venir? ---------- */
const ROLES_P={clave:{l:'Clave',w:.94,min:.8,d:'Titular indiscutible'},titular:{l:'Titular',w:1,min:.6,d:'Juega casi siempre'},rotacion:{l:'Rotación',w:1.08,min:.35,d:'Entra y sale del once'},suplente:{l:'Suplente',w:1.2,min:0,d:'Para emergencias'},promesa:{l:'Promesa',w:.92,min:.12,d:'Minutos poco a poco',kid:true}};
const ROL_ORD=['suplente','promesa','rotacion','titular','clave'];
/* el papel que él cree merecer, según a quién tienes en su línea */
function rolEsperado(p){
  const c=userClub(),o=c.players.map(i=>S.players[i]).filter(x=>x&&x.id!==p.id&&x.pos===p.pos).map(x=>x.ovr).sort((a,b)=>b-a),n=o.filter(x=>x>p.ovr).length,tit={GK:1,DEF:4,MID:4,FWD:2}[p.pos];
  if(p.age<=20&&n>=tit)return 'promesa';
  return n<Math.max(1,tit-2)&&p.ovr>=c.skill?'clave':n<tit?'titular':n<tit+3?'rotacion':'suplente';
}
function interes(p){
  const c=userClub(),pc=p.club!=null?S.clubs[p.club]:null,why=[],add=(n,t)=>{if(n)why.push([n,t]);return n;};
  const ref=pc?pc.rep:clamp((p.ovr-56)*2.5,4,90),dif2=c.rep-ref;
  let v=60+add(Math.round(clamp(dif2*1.05,-70,30)),dif2<-3?'Tu club tiene menos prestigio que el suyo':dif2>3?'Tu club es un paso adelante':'');
  /* un jugador muy por encima de tu plantilla no baja de nivel porque sí */
  const lej=midOvr(p)-c.skill-(p.age>=32?9:6);if(lej>0)v+=add(-Math.round(Math.min(48,lej*4)),'Está muy por encima del nivel de tu equipo');
  const r=rolEsperado(p);v+=add(r==='clave'?14:r==='titular'?8:r==='suplente'?-10:0,r==='clave'?'Sería la figura del equipo':r==='titular'?'Tendría sitio en el once':r==='suplente'?'Vería los partidos desde el banquillo':'');
  if(p.age>=32)v+=add(10,'A su edad valora un último buen contrato');
  if(pc&&p.ce<=expY(p))v+=add(7,'Su contrato se acaba');
  if(pc&&!keyPlayer(p))v+=add(9,'En su club no es indispensable');
  if(p.nat===c.cc&&pc&&pc.cc!==c.cc)v+=add(9,'Volvería a casa');
  if(traitOf(p)==='Ambicioso')v+=add(-7,'Es ambicioso');
  if(p.tl)v+=add(8,'Está en venta');
  if(!pc){const d=S.t-(p.fa==null?S.t:p.fa);if(d>45)v+=add(Math.min(25,Math.round(d/8)),'Lleva semanas sin equipo');}
  if(S.mgr&&S.mgr.rep>=60)v+=add(5,'Quiere trabajar contigo');
  v=Math.round(clamp(v,0,100));return {v,no:v<35,l:v<35?'No quiere venir':v<52?'Tiene dudas':v<72?'Dispuesto':'Deseando venir',cls:v<35?'bad':v<52?'warn':'good',why:why.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).slice(0,4)};
}
/* cláusula de rescisión: la tienen algunos, siempre por encima de su valor */
const relClause=p=>{if(p.club==null||p.club===S.user)return 0;const h=hsh(p.name+p.id)%100,cc=S.clubs[p.club].cc,q=cc==='ES'?85:cc==='PT'||cc==='BR'?55:28;if(h>=q)return 0;return Math.round(valueOf(p)*(1.45+(h%37)/45)/1e4)*1e4;};
const _wageAsk9=wageAsk;
wageAsk=function(p){
  const r=_wageAsk9(p),n=S.neg&&S.neg[p.id],why=r.why.filter(x=>!/No tendría sitio/.test(x));let w=r.w;
  if(r.why.length!==why.length)w/=1.12; /* eso ya lo mide el rol */
  const rol=n&&n.rol||rolEsperado(p),R=ROLES_P[rol];w*=R.w;
  if(ROL_ORD.indexOf(rol)<ROL_ORD.indexOf(rolEsperado(p))){w*=1.1;why.push('Esperaba un papel mayor: lo compensa pidiendo más.');}
  if(p.where==='free'){const d=S.t-(p.fa==null?S.t:p.fa),f=d<21?1:d<60?.9:d<120?.78:.66;w=Math.max(300,w*f);if(f<1)why.push(`Lleva ${d} días sin equipo: baja sus pretensiones.`);}
  const I=interes(p);if(I.v<52&&!I.no){w*=1.12;why.push('Tiene dudas: el dinero ayuda a convencerlo.');}
  return {w:Math.round(w/100)*100,why};
};
estWage=function(p){const q=Object.assign(Object.create(p),{ovr:midOvr(p),pot:Math.max(midOvr(p),midPot(p))});return Math.round(Math.max(wageOf({...p,ovr:q.ovr,pot:q.pot})*ROLES_P[rolEsperado(p)].w*(p.where==='free'?1.25*(()=>{const d=S.t-(p.fa==null?S.t:p.fa);return d<21?1:d<60?.9:d<120?.78:.66;})():1.05))/100)*100;};
const _negClub9=negClub;
negClub=function(pid,t,dest){
  const p=S.players[pid],n=negGet(pid),I=interes(p),rc=relClause(p);
  if(I.no&&dest!=='acad'&&p.where!=='free')return {state:'closed',msg:`${p.name} no quiere ir a tu club: ${(I.why.find(x=>x[0]<0)||['','ahora mismo no le convence'])[1].toLowerCase()}.`,counters:[]};
  if(rc&&t.fee>=rc&&!negClosedReason(p)&&userClub().budget>=t.fee&&!n.dead){n.round++;n.terms={...t,dest};negLog(n,'you',`Pagas la cláusula de ${EXACT(rc)}.`);return clubAccepts(n,p,S.clubs[p.club],{...t,fee:rc,sellOn:0,bonus:0},null,{state:'',msg:'',counters:[]});}
  return _negClub9(pid,t,dest);
};
const _negPlayer9=negPlayer;
negPlayer=function(pid,t){
  const p=S.players[pid],n=negGet(pid),I=interes(p);n.rol=n.rol||rolEsperado(p);
  if(I.no&&(n.terms&&n.terms.dest)!=='acad')return {state:'closed',msg:`${p.name} rechaza sentarse a hablar: ${(I.why.find(x=>x[0]<0)||['','no le convence el proyecto'])[1].toLowerCase()}.`,counters:[]};
  const r=_negPlayer9(pid,t);
  if(r.state==='signed'){const c=userClub();if(!n.pre)p.rolP={k:n.rol,t:S.t,j:c.lastT||0,ap:p.ap||0,pj:S.mres?S.mres.length:0};else p.rolN=n.rol;}
  return r;
};
/* las promesas de rol se cobran: cada 10 partidos el jugador hace cuentas */
function rolWeek(){
  const c=userClub(),tot=(S.mres||[]).length;
  c.players.forEach(i=>{const p=S.players[i];if(!p)return;if(p.rolN&&!p.rolP){p.rolP={k:p.rolN,t:S.t,ap:p.ap||0,pj:tot};delete p.rolN;}
    const R=p.rolP;if(!R||!ROLES_P[R.k])return;if((p.ap||0)<R.ap){R.ap=0;R.pj=tot;}const n=tot-R.pj;if(n<10||p.inj)return;const s=((p.ap||0)-R.ap)/n,need=ROLES_P[R.k].min;
    if(s<need-.12){p.mo=clamp((p.mo==null?70:p.mo)-14,0,100);inbox({ty:'info',title:`${p.name} te recuerda tu promesa`,body:`Le prometiste ser «${ROLES_P[R.k].l}» y ha jugado ${Math.round(s*100)} % de los partidos. Su moral cae.`,pid:p.id});}
    else if(s>=need&&need>0)p.mo=clamp((p.mo==null?70:p.mo)+4,0,100);
    p.rolP={k:R.k,t:S.t,ap:p.ap||0,pj:tot};});
}
/* ---------- a prueba: una semana entrenando con el equipo y ya no hay misterio ---------- */
function aPrueba(pid){
  const p=S.players[pid],T=S.trial||(S.trial={});if(!p||p.where!=='free')return 'Ya tiene equipo.';if(T[pid])return 'Ya está a prueba.';
  if(Object.keys(T).length>=3)return 'Solo puedes tener tres jugadores a prueba.';if(interes(p).no)return `${p.name} no quiere hacer una prueba aquí.`;
  T[pid]=S.t+7;return null;
}
function pruebasWeek(){
  const T=S.trial;if(!T)return;Object.keys(T).forEach(id=>{const p=S.players[id];if(!p||p.where!=='free'){delete T[id];return;}if(S.t<T[id])return;delete T[id];S.know[id]=100;S.kq[id]=[20,20];
    const w=weakestXI()[p.pos],d=w?p.ovr-w.ovr:0;inbox({ty:'info',title:`Fin de la prueba: ${p.name}`,body:`Nivel real ${p.ovr}, potencial ${p.pot}. ${d>0?`Mejora a tu titular más flojo ahí por ${d}.`:'No mejora a tus titulares.'} Pide ${EXACT(wageAsk(p).w)} por semana.`,pid:p.id});});
}
const _events9=eventsWeek;
eventsWeek=function(){_events9();cajaInvierno();cajaRoja();rolWeek();pruebasWeek();};

/* ---------- obras, cursos y academia salen de la caja ---------- */
/* alcance: dinero, sueldo y ganas de venir */
const _reach9=reachOf;
reachOf=function(p){const r=_reach9(p);return r===3&&interes(p).no?4:r;};

const REACH={3:['Alcanzable','good'],2:['No cabe su sueldo','warn'],1:['Falta presupuesto','warn'],0:['Fuera de alcance','bad'],4:['No quiere venir','bad']};
