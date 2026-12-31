"use strict";
/* ================= v9 · el entrenador como persona: sueldo, primas, ahorros, acciones y clubes en propiedad ================= */
const NIVEL_CLUB=[[78,'Élite'],[68,'Primera línea'],[58,'Competitivo'],[48,'Medio'],[0,'Modesto']];
/* ---------- contrato y dinero ---------- */
function sueldoDT(c,rep){const W=wageBill(c),b=Math.min(9*Math.pow(W,.62),W*.11);return Math.max(500,Math.round(b*(.7+(rep==null?S.mgr.rep:rep)/170)/50)*50);}
const PRIMAS={vic:[.12,'Por victoria'],obj:[6,'Objetivo de liga cumplido'],copa:[12,'Ganar la copa'],tit:[26,'Ganar la liga'],cont:[36,'Título internacional'],asc:[20,'Ascenso']};
function dtInit(){
  const m=S.mgr;if(!m)return null;if(m.dt)return m.dt;const c=userClub(),n=(m.hist||[]).filter(h=>h.pos!=null).length;
  m.dt={din:0,mov:[],acc:{},prop:{},ct:null,cap:[]};if(m.nac==null)m.nac=m.cc||(c&&c.cc)||'ES';if(m.edad==null)m.edad=38+n;
  if(c){m.dt.ct={cid:c.id,w:sueldoDT(c),hasta:S.Y+2};
    /* carreras de antes de esta versión: lo ahorrado en esos años, primas incluidas */
    if(n){const v=Math.round((n*m.dt.ct.w*30+(m.titles||0)*m.dt.ct.w*26)/1e3)*1e3;m.dt.din=v;m.dt.mov.push({t:S.t,v,x:`Ahorros de tus ${n} temporadas`});}}
  return m.dt;
}
const dtD=()=>S&&S.mgr?dtInit():null;
function dtGana(v,x,junta){const D=dtD();if(!D||!v)return;v=Math.round(v);D.din+=v;const u=D.mov[0],me=dateOf(S.t).getUTCMonth();
  if(junta&&D.mov.slice(0,4).some(q=>q.x===x&&dateOf(q.t).getUTCMonth()===me&&S.t-q.t<32)){const q=D.mov.slice(0,4).find(q=>q.x===x);q.v+=v;q.t=q.t;}else D.mov.unshift({t:S.t,v,x});if(D.mov.length>60)D.mov.length=60;}
function dtPrima(k,txt){const D=dtD(),c=userClub();if(!D||!D.ct||!c||D.ct.cid!==c.id)return 0;const v=Math.round(D.ct.w*PRIMAS[k][0]/50)*50;dtGana(v,txt||PRIMAS[k][1],k==='vic');return v;}
/* ---------- cuánto vale un club ---------- */
const _vc={t:-1,m:{}};
/* la plaza vale por sí sola: jugar en una liga fuerte se paga aunque el equipo sea malo */
const _lf={};const ligaF=cc=>{if(_lf.S!==S||_lf.t!==S.Y){_lf.S=S;_lf.t=S.Y;_lf.m={};}if(_lf.m[cc])return _lf.m[cc];const l=S.leagues.find(x=>x.cc===cc&&x.tier===1).ids;return _lf.m[cc]=clamp((l.reduce((s,i)=>s+S.clubs[i].skill,0)/l.length-50)/22,.35,1.6);};
function valorClub(c){
  if(_vc.t!==S.t||_vc.S!==S){_vc.t=S.t;_vc.S=S;_vc.m={};}if(_vc.m[c.id])return _vc.m[c.id];
  const v=[30e6,9e6,4.5e6,3e6][c.tier-1]*ligaF(c.cc)+squadValue(c)*.62+c.cap*[3400,1900,1000,600][c.tier-1]*(.5+c.rep/90)+Math.max(0,c.budget)*.5+(c.tv+c.sp)*52*(.8+c.rep/70);return _vc.m[c.id]=Math.round(v/1e5)*1e5||1e5;
}
/* los clubes grandes piden mucho más por el control */
const factorControl=c=>c.rep>=85?1.6:c.rep>=70?1.4:c.rep>=50?1.28:1.15;
const tengo=c=>(dtD().acc[c.id]||0),esMio=c=>!!c&&!!S&&!!S.mgr&&!!S.mgr.dt&&(S.mgr.dt.acc[c.id]||0)>=51;
function costeAcc(c,n){const h=tengo(c),V=valorClub(c)/100;return Math.round((n*V*1.03+(h<51&&h+n>=51?51*V*(factorControl(c)-1):0))/1e3)*1e3;}
function compraAcc(cid,n){
  const D=dtD(),c=S.clubs[cid],h=tengo(c);if(n<=0||h+n>100)return 'Esa cantidad no existe.';
  if(h+n>49&&h+n<51)return 'Entre el 49 % y el 51 % no hay venta: o eres socio o eres dueño.';
  const x=costeAcc(c,n);if(D.din<x)return `Te faltan ${EUR(x-D.din)}.`;
  if(h<51&&h+n>=51&&Object.keys(D.prop).length>=3)return 'Puedes ser dueño de tres clubes como máximo.';
  if(h<51&&h+n>=51&&Object.keys(D.prop).some(i=>S.clubs[i].cc===c.cc))return 'La liga no permite tener dos clubes del mismo país.';
  D.din-=x;D.mov.unshift({t:S.t,v:-x,x:`${n} % de ${c.name}`});D.acc[cid]=h+n;D.inv=D.inv||{};D.inv[cid]=(D.inv[cid]||0)+x;if(h<51&&h+n>=51)tomaClub(c);return null;
}
function vendeAcc(cid,n){
  const D=dtD(),c=S.clubs[cid],h=tengo(c);n=Math.min(n,h);if(!n)return 'No tienes acciones de ese club.';if(h>=51&&h-n<51&&h-n>49)n=h-49;
  const v=Math.round(valorClub(c)/100*n*(h>=51&&h-n<51?1.1:.97)/1e3)*1e3;D.din+=v;D.mov.unshift({t:S.t,v,x:`Venta del ${n} % de ${c.name}`});if(D.inv)D.inv[cid]=Math.round((D.inv[cid]||0)*(h-n)/h);
  if(h-n<=0){delete D.acc[cid];if(D.inv)delete D.inv[cid];}else D.acc[cid]=h-n;if(h>=51&&h-n<51)sueltaClub(c);return null;
}
/* ---------- ser dueño ---------- */
const POLIT={ahorro:['Ahorrar','No se ficha salvo urgencia. Las cuentas engordan.',.15],equilibrio:['Equilibrio','Se ficha lo que hace falta.',.6],cantera:['Cantera','Poco mercado, más chicos de casa cada verano.',.3],fichajes:['Fichar fuerte','Casi todo lo que entra se va en jugadores.',1]};
function tomaClub(c){
  const D=dtD();D.prop[c.id]={t0:S.t,afic:58,pol:'equilibrio',precio:1,cant:[3,2,2,1][c.tier-1],com:1,obra:null,tit:[],hist:[],ult:S.t,rep0:c.rep};c.dueF=POLIT.equilibrio[2];if(c.id===S.user)c.board=Math.max(c.board,75);
  S.mgr.rep=clamp(S.mgr.rep+2,5,98);inbox({ty:'info',title:`${c.name} es tuyo`,body:`Desde hoy mandas en los despachos: dinero, precios, estadio, cantera, política de fichajes y entrenador. Está en Mi carrera → Mis clubes.`});news(`${S.mgr.name} compra el ${c.name}.`,'j');
  S.celebrate=(S.celebrate||[]);S.celebrate.push({champ:false,nm:`Dueño del ${c.short}`,txt:`${c.name} ya es tuyo.`,aid:'fac'});
}
function sueltaClub(c){const D=dtD();delete D.prop[c.id];delete c.dueF;news(`${S.mgr.name} deja de ser dueño del ${c.name}.`,'j');}
const duEnt=c=>c.mg?Math.round((200+wageBill(c)*.022*(.5+c.mg.rep/90))/50)*50:0;
/* cuentas de una semana, partido a partido no: media */
function duCuentas(c){
  const P=dtD().prop[c.id],W=wageBill(c),mio=c.id===S.user,gate=mio?gateWeek(c):Math.round(attendance(c)*c.price*.5),com=Math.round(c.sp*(P.com-1)*.12),cant=Math.round(W*.014*P.cant),mant=Math.round(c.cap*.09);
  const e=mio?0:duEnt(c),staff=mio?S.staff.hired.reduce((s,x)=>s+x.w,0)+academyCost():c.staffC||0;
  return {ing:[['Televisión',c.tv],['Patrocinio',c.sp+com],['Entradas',gate]],gas:[['Plantilla',W],['Cuerpo técnico',staff+e],['Cantera',mio?0:cant],['Estadio',mant]].filter(x=>x[1]),extra:com-(mio?0:cant)-mant-e,neto:c.tv+c.sp+com+gate-W-staff-e-(mio?0:cant)-mant};
}
const duCaja=c=>c.id===S.user?(c.caja||0)+c.budget:c.budget;
const duMueve=(c,v)=>{if(c.id===S.user){if(v<0){const k=Math.min(Math.max(0,c.caja||0),-v);c.caja=(c.caja||0)-k;c.budget-=-v-k;}else c.caja=(c.caja||0)+v;}else c.budget+=v;};
/* sacar dinero: el club siempre conserva para pagar diez semanas de sueldos */
const duLibre=c=>Math.max(0,Math.round((duCaja(c)-wageBill(c)*10)/1e3)*1e3);
const costeEst=c=>Math.round(c.cap*.15*[2600,1700,900,600][c.tier-1]/1e4)*1e4,costeCant=c=>Math.round(Math.max(120000,wageBill(c)*[0,6,11,20,34][dtD().prop[c.id].cant])/1e4)*1e4,costeCom=c=>Math.round(Math.max(90000,wageBill(c)*[0,5,9,15,26][dtD().prop[c.id].com])/1e4)*1e4;
function duAccion(a,cid,v){
  const D=dtD(),c=S.clubs[cid],P=D.prop[cid];if(!P)return 'Ese club ya no es tuyo.';
  if(a==='mete'){const n=Math.round(D.din*v/1e3)*1e3;if(n<=0)return 'No tienes ahorros para eso.';D.din-=n;D.mov.unshift({t:S.t,v:-n,x:`Aportación a ${c.name}`});duMueve(c,n);P.afic=clamp(P.afic+3,0,100);return `Metes ${EUR(n)} en el club.`;}
  if(a==='saca'){const n=Math.round(duLibre(c)*v/1e3)*1e3;if(n<=0)return 'El club necesita ese dinero para pagar sueldos.';duMueve(c,-n);const mia=Math.round(n*tengo(c)/100);D.din+=mia;D.mov.unshift({t:S.t,v:mia,x:`Dividendo de ${c.name}`});P.afic=clamp(P.afic-Math.round(v*12)-1,0,100);return `Repartes ${EUR(n)}: ${EUR(mia)} son para ti.`;}
  if(a==='pol'){P.pol=v;c.dueF=POLIT[v][2];return `Política de fichajes: ${POLIT[v][0].toLowerCase()}.`;}
  if(a==='precio'){const n=clamp(Math.round((P.precio+v)*100)/100,.6,1.6);c.price=Math.max(2,Math.round(c.price0*n*10)/10);P.precio=n;return `Entrada media: €${c.price}.`;}
  const paga=x=>{if(duCaja(c)<x)return `Al club le faltan ${EUR(x-duCaja(c))}. Mete dinero o espera.`;duMueve(c,-x);return null;};
  if(a==='est'){if(P.obra)return 'Ya hay una obra en marcha.';const e=paga(costeEst(c));if(e)return e;P.obra={k:'est',fin:S.t+182,n:Math.round(c.cap*.15/100)*100};return 'Empiezan las obras del estadio: seis meses.';}
  if(a==='cant'){if(P.obra)return 'Termina primero la obra en marcha.';if(P.cant>=5)return 'Ya es de las mejores del mundo.';const e=paga(costeCant(c));if(e)return e;P.obra={k:'cant',fin:S.t+120};return 'Empiezan las obras de la ciudad deportiva.';}
  if(a==='com'){if(P.com>=5)return 'No se le puede sacar más a la marca.';const e=paga(costeCom(c));if(e)return e;P.com++;return 'Área comercial ampliada: entra más patrocinio desde esta semana.';}
  if(a==='echa'){if(c.id===S.user)return 'El entrenador eres tú.';if(!c.mg)return 'El banquillo está vacío.';const x=duEnt(c)*12,e=paga(x);if(e)return e;S.mgrs.push({n:c.mg.n,rep:c.mg.rep,id:S.mid++});c.mg=null;c.vac=0;P.afic=clamp(P.afic+(seasonForm(c)>.15?4:-5),0,100);return `Despedido. Indemnización: ${EUR(x)}.`;}
  return null;
}
const duCandidatos=c=>S.mgrs.filter(m=>m.rep<=c.rep+14).sort((a,b)=>b.rep-a.rep).slice(0,5);
function duContrata(cid,mid){const c=S.clubs[cid],m=S.mgrs.find(x=>x.id===mid);if(!m)return 'Ya ha firmado por otro club.';const x=Math.round(wageBill(c)*.5/1e3)*1e3;if(duCaja(c)<x)return 'El club no puede pagar su fichaje.';duMueve(c,-x);if(c.mg)S.mgrs.push({n:c.mg.n,rep:c.mg.rep,id:S.mid++});S.mgrs=S.mgrs.filter(q=>q!==m);c.mg={n:m.n,rep:m.rep,since:S.Y};c.vac=0;dtD().prop[cid].afic=clamp(dtD().prop[cid].afic+3,0,100);return null;}
/* lo que pasa en los despachos */
const DUEV=[
 ['naming','Quieren ponerle nombre al estadio','Una marca paga por rebautizar el estadio de {c} durante tres años.',[['Firmar',{w:22,af:-10},'Entra el dinero. En la grada siguen usando el nombre de siempre.'],['Negarse',{af:7},'Pancarta de agradecimiento el domingo.']]],
 ['abonos','La peña pide rebajar los abonos','Dicen que las familias se están quedando fuera.',[['Rebajarlos',{w:-6,af:12},'Vuelven los niños a la grada.'],['Congelarlos',{af:3},'Un punto medio que nadie celebra, pero nadie discute.'],['Subirlos',{w:8,af:-14},'La caja sonríe. La grada, no.']]],
 ['gira','Gira de verano','Ofrecen tres amistosos muy lejos, muy bien pagados.',[['Aceptar',{w:12,rep:1,fit:-12},'Miles de camisetas vendidas y piernas cansadas.'],['Quedarse en casa',{fit:6},'Pretemporada tranquila.']]],
 ['deuda','Una factura del pasado','Aparece una deuda que dejó el dueño anterior.',[['Pagarla entera',{w:-9,af:4},'Cuentas limpias.'],['Pelearla en los tribunales',{r:[.5,{w:0},{w:-17,af:-3}]},'']]],
 ['barrio','El campo del barrio','El ayuntamiento cede un terreno si el club lo arregla.',[['Arreglarlo',{w:-7,af:9,cant:1},'Doscientos críos entrenan ya con tu escudo.'],['No es el momento',{af:-3},'El terreno sigue vacío.']]],
 ['tv','Documental del club','Una plataforma quiere entrar al vestuario un año entero.',[['Abrir la puerta',{w:14,rep:2,af:3},'El estreno coincide con una mala racha, pero engancha.'],['Cerrarla',{},'El vestuario te lo agradece en voz baja.']]],
 ['fondo','Un fondo quiere entrar','Pagan bien por un 10 % sin voz ni voto.',[['Vender ese 10 %',{vende:10},'Dinero en tu cuenta y un socio que pregunta mucho.'],['Rechazar',{af:2},'El club se queda en casa.']]],
 ['ultras','Bengalas en el fondo','La liga amenaza con cerrar una grada.',[['Expulsar a los responsables',{w:-2,af:-4,rep:1},'Semanas tensas, estadio más seguro.'],['Pagar la multa y mirar a otro lado',{w:-6,af:2},'Volverá a pasar.']]],
 ['femenino','Equipo femenino','Piden que el club apueste por su equipo femenino.',[['Invertir en serio',{w:-8,af:8,rep:1},'Primer partido en el estadio grande: lleno.'],['Más adelante',{af:-4},'La carta abierta de las jugadoras se hace viral.']]],
 ['cesped','El césped está destrozado','El jardinero dice que no llega a primavera.',[['Cambiarlo',{w:-4,fit:8},'Parece una alfombra.'],['Aguantar',{fit:-8},'Dos esguinces en un mes.']]],
 ['estrella','La estrella pide un gesto','Quiere que el club le financie una fundación.',[['Apoyarla',{w:-5,af:6,rep:1},'La foto da la vuelta al país.'],['Que lo haga por su cuenta',{af:-2},'Se enfría un poco.']]],
 ['aniv','Aniversario del club','Se puede celebrar por todo lo alto o con una misa y un vermut.',[['Por todo lo alto',{w:-7,af:14},'Tres generaciones en la misma grada.'],['Vermut',{af:4},'Modesto y bonito.']]]];
function duSemana(){
  const D=S.mgr&&S.mgr.dt;if(!D)return;const c0=userClub();
  if(c0&&D.ct&&D.ct.cid===c0.id)dtGana(D.ct.w,'Sueldo',true);
  Object.keys(D.prop).forEach(id=>{
    const c=S.clubs[id],P=D.prop[id];if(!c)return;const K=duCuentas(c);duMueve(c,K.extra);const f=(c.form5||[]).slice(-1)[0];
    P.afic=clamp(P.afic+(f==='W'?.7:f==='L'?-.7:0)-(P.precio-1)*2.2+(55-P.afic)*.012,0,100);c.dueF=POLIT[P.pol][2];if(c.id===S.user)c.board=Math.max(c.board,60);
    if(P.obra&&S.t>=P.obra.fin){const o=P.obra;P.obra=null;if(o.k==='est'){c.cap+=o.n;inbox({ty:'info',title:`${c.short}: estadio ampliado`,body:`${o.n.toLocaleString('es')} asientos nuevos. Ahora caben ${c.cap.toLocaleString('es')}.`});}else{P.cant=Math.min(5,P.cant+1);inbox({ty:'info',title:`${c.short}: ciudad deportiva terminada`,body:`La cantera sube a nivel ${P.cant}.`});}P.afic=clamp(P.afic+5,0,100);}
    /* buen entrenador y buenas instalaciones: los jóvenes crecen */
    if(c.id!==S.user&&Math.random()<.5){const l=c.players.map(i=>S.players[i]).filter(p=>p&&p.age<=23&&p.ovr<p.pot);if(l.length&&Math.random()<P.cant*.09+(c.mg?c.mg.rep/500:0)){const p=pick(l);p.ovr++;p.a=p.a.map(x=>clamp(x+(Math.random()<.5?1:0),18,98));}}
    if(c.id!==S.user&&!c.mg&&(P.vac=(P.vac||0)+1)>=5){const m=duCandidatos(c)[0];if(m){duContrata(c.id,m.id);if(c.mg)inbox({ty:'info',title:`${c.short} ya tiene entrenador`,body:`Tu consejo no esperó más y firmó a ${c.mg.n}.`});}P.vac=0;}else if(c.mg)P.vac=0;
    if(S.t-P.ult>=38&&Math.random()<.3&&!S.inbox.some(m=>m.ty==='duen'&&!m.done)){
      const l=DUEV.filter(e=>(P.vis||[]).indexOf(e[0])<0&&!(e[0]==='fondo'&&tengo(c)<65)),e=pick(l.length?l:DUEV);P.vis=(P.vis||[]).concat(e[0]).slice(-8);P.ult=S.t;
      inbox({ty:'duen',cid:c.id,ev:e[0],title:`${c.short} · ${e[1]}`,body:e[2].replace('{c}',c.name),exp:S.t+21,ch:e[3].map((o,i)=>({k:String(i),l:o[0]}))});}
  });
}
function duResuelve(m,k){
  const e=DUEV.find(x=>x[0]===m.ev),c=S.clubs[m.cid],P=dtD().prop[m.cid];m.done=true;if(!e||!P)return 'Ya no es asunto tuyo.';const o=e[3][+k]||e[3][0];let x=o[1],t=o[2];
  if(x.r){const ok=Math.random()<x.r[0];t=ok?'Ganas el pleito: no hay que pagar nada.':'Pierdes el pleito y pagas costas.';x=ok?x.r[1]:x.r[2];}
  if(x.w)duMueve(c,Math.round(wageBill(c)*x.w*.5/1e3)*1e3);if(x.af)P.afic=clamp(P.afic+x.af,0,100);if(x.rep)c.rep=clamp(c.rep+x.rep,2,96);if(x.fit)c.players.forEach(i=>{const p=S.players[i];if(p)p.fit=clamp(p.fit+x.fit,20,100);});if(x.cant&&P.cant<5&&Math.random()<.4)P.cant++;if(x.vende)vendeAcc(c.id,x.vende);
  return t;
}
/* cierre de curso: años, contrato, canteras propias y foto de la fortuna */
function dtAnual(){
  const D=dtD();if(!D)return;S.mgr.edad++;const c=userClub();
  Object.keys(D.prop).forEach(id=>{const q=S.clubs[id],P=D.prop[id];P.hist.push({Y:S.Y-1,pos:P.uc?P.uc.pos:null,v:valorClub(q),t:P.uc?P.uc.t:q.tier});if(P.hist.length>12)P.hist.shift();
    if(q.id===S.user)return;const n=(P.pol==='cantera'?2:1)+(P.cant>=4?1:0);for(let i=0;i<n&&q.players.length<27;i++){const p=mkPlayer(pick(['GK','DEF','DEF','MID','MID','FWD','FWD']),Math.min(64,clubQ(q)-15+P.cant*2),16,18,q.cc,q.id,{yq:.9+P.cant*.16});S.players[p.id]=p;q.players.push(p.id);}});
  let div=0;Object.keys(D.acc).forEach(id=>{const q=S.clubs[id];if(esMio(q))return;div+=valorClub(q)*D.acc[id]/100*.022;});if(div>=1000)dtGana(Math.round(div/1e3)*1e3,'Dividendos de tus acciones');
  D.cap.push([S.Y,patrimonio()]);if(D.cap.length>15)D.cap.shift();
  if(c&&D.ct&&D.ct.cid===c.id&&D.ct.hasta<=S.Y&&!esMio(c)){const w=Math.max(D.ct.w,sueldoDT(c));D.ct.hasta=S.Y+1;inbox({ty:'dtct',title:`${c.name} quiere renovarte`,body:`Tu contrato se acaba. Te ofrecen tres años a ${EUR(Math.round(w*1.12/50)*50)} por semana. Ahora cobras ${EUR(D.ct.w)}.`,w,exp:S.t+40,ch:[{k:'si',l:'Firmar'},{k:'mas',l:'Pedir más'},{k:'no',l:'Solo un año más'}]});}
}
const patrimonio=()=>{const D=dtD();return D.din+Object.keys(D.acc).reduce((s,i)=>s+valorClub(S.clubs[i])*D.acc[i]/100,0);};
MSG_TYPES.duen=['Tu club','gold'];MSG_TYPES.dtct=['Tu contrato','gold'];DECISIONS.push('duen','dtct');
respond=(f=>function(id,key){
  const m=S.inbox.find(x=>x.id===id);if(!m||m.done||(m.ty!=='duen'&&m.ty!=='dtct'))return f(id,key);
  if(m.ty==='duen'){const t=duResuelve(m,key);save();return t;}
  m.done=true;const D=dtD(),c=userClub();if(!c||!D.ct)return 'Ya no trabajas ahí.';let t;
  if(key==='si'){D.ct.w=Math.round(m.w*1.12/50)*50;D.ct.hasta=S.Y+3;t=`Firmado hasta ${D.ct.hasta}: ${EUR(D.ct.w)} por semana.`;}
  else if(key==='mas'){if(Math.random()<.25+c.board/160+Math.max(0,rendimiento())*.3){D.ct.w=Math.round(m.w*1.32/50)*50;D.ct.hasta=S.Y+3;t=`Aceptan: ${EUR(D.ct.w)} por semana hasta ${D.ct.hasta}.`;}else{c.board=clamp(c.board-5,0,100);D.ct.hasta=S.Y+1;t='No suben la oferta y se quedan molestos. Sigues un año con tu sueldo de siempre.';}}
  else t='Sigues un año más con las mismas condiciones.';save();return t;})(respond);
/* ---------- ganchos ---------- */
matchBonus=(f=>function(M){f(M);const c=userClub();if(!c||(M.hid!==c.id&&M.aid!==c.id))return;if(M.hid===c.id?M.hg>M.ag:M.ag>M.hg)dtPrima('vic');})(matchBonus);
leagueClose=(f=>function(sum,sel){const c=userClub(),en=c&&sel(c.cc);const r=f.apply(this,arguments);if(en&&sum.user){const u=sum.user;if(u.champion&&!(u.tier===1&&LG_BY_CC[u.cc].lig))dtPrima('tit',`Campeón: ${u.lg}`);else if(u.rankOk)dtPrima('obj');const h=S.mgr.hist[S.mgr.hist.length-1];if(h&&h.mv==='up')dtPrima('asc');}
  /* clubes propios: puesto y división del curso que termina, antes de que el ascenso los cambie */
  const D=S.mgr&&S.mgr.dt;if(D)Object.keys(D.prop).forEach(id=>{const q=S.clubs[id],P=D.prop[id];if(!sel(q.cc))return;const l=S.leagues.find(x=>x.cc===q.cc&&x.final&&x.final.includes(q.id));if(!l)return;P.uc={pos:l.final.indexOf(q.id)+1,t:l.tier};
    if(l.ch===q.id&&!(l.tier===1&&LG_BY_CC[q.cc].lig)){P.tit.push({n:l.nm,Y:calOf(q.cc)?l.Y:S.Y,cal:calOf(q.cc)});P.afic=clamp(P.afic+12,0,100);}});
  return r;})(leagueClose);
crown=(f=>function(T){f(T);if(!S.mgr||!S.mgr.dt)return;const D=S.mgr.dt;if(S.user!=null&&T.champion===S.user)dtPrima(T.kind==='cup'?'copa':T.kind==='lig'?'tit':'cont',`Campeón: ${T.nm}`);const P=T.champion!=null&&D.prop[T.champion];if(P){P.tit.push({n:T.nm,Y:T.Y,cal:T.kind==='cont'?!!T.cal:calOf(T.cc)});P.afic=clamp(P.afic+12,0,100);}})(crown);
endSeason=(f=>function(){const r=f.apply(this,arguments);if(S.mgr)dtAnual();return r;})(endSeason);
weeklyTick=(f=>function(){const r=f.apply(this,arguments);if(S.mgr){dtD();duSemana();}return r;})(weeklyTick);
startCareer=(f=>function(){const r=f.apply(this,arguments);if(S.mgr){delete S.mgr.dt;dtInit();}return r;})(startCareer);
sackUser=(f=>function(why){
  const c=userClub(),D=S.mgr&&S.mgr.dt,dim=/dimi/i.test(why);if(c&&esMio(c)&&!dim){c.board=60;return;}
  const ct=D&&D.ct;const r=f.apply(this,arguments);if(D){if(ct&&!dim){const v=Math.round(ct.w*26*Math.max(.5,ct.hasta-S.Y)/1e3)*1e3;dtGana(v,`Indemnización de ${c?c.name:'tu club'}`);}D.ct=null;}return r;})(sackUser);
takeJob=(f=>function(cid){const r=f.apply(this,arguments),D=dtD(),c=S.clubs[cid];if(D&&S.user===cid){D.ct={cid,w:sueldoDT(c),hasta:S.Y+3};dtGana(D.ct.w*4,`Prima de fichaje: ${c.name}`);if(esMio(c))c.board=Math.max(c.board,75);}return r;})(takeJob);
applyIdentity=(f=>function(){const r=f.apply(this,arguments);if(S&&S.mgr)dtD();return r;})(applyIdentity);
/* ---------- pantallas ---------- */
const _pct=n=>`${n} %`;
function vDinero(){
  const D=dtD(),c=userClub(),P=patrimonio(),A=Object.keys(D.acc).map(i=>S.clubs[i]).filter(Boolean),bar=D.cap.slice(-8).concat([[S.Y+1,P]]),mx=Math.max(1,...bar.map(b=>b[1]));
  return `<div class="cartera"><small>Tu patrimonio</small><b>${EUR(P)}</b><div class="cart2"><span>En el banco <b>${EUR(D.din)}</b></span><span>En acciones <b>${EUR(P-D.din)}</b></span></div>${bar.length>1?`<div class="capi" role="img" aria-label="Evolución de tu patrimonio">${bar.map(b=>`<i style="height:${Math.max(4,b[1]/mx*100)}%"></i>`).join('')}</div>`:''}</div>
  ${D.ct&&c?`<div class="panel"><div class="hd"><h2>Tu contrato</h2><span class="sub">${esc(c.name)}, hasta ${D.ct.hasta}</span></div><div class="nomina"><b>${EUR(D.ct.w)}</b><span>por semana</span></div><div class="primas">${Object.keys(PRIMAS).filter(k=>k!=='asc'||c.tier>1).map(k=>`<div><span>${PRIMAS[k][1]}</span><b>${EUR(Math.round(D.ct.w*PRIMAS[k][0]/50)*50)}</b></div>`).join('')}</div><button class="btn wide" data-act="dtsube" ${D.pide===userYear()||esMio(c)?'disabled':''}>${esMio(c)?'El club es tuyo':D.pide===userYear()?'Ya negociaste esta temporada':'Pedir un aumento'}</button></div>`:`<div class="panel"><div class="hd"><h2>Sin contrato</h2></div><p class="sub">Ahora mismo no cobras de ningún club. Tus ahorros y tus acciones siguen siendo tuyos.</p></div>`}
  <div class="panel"><div class="hd"><h2>Tus acciones</h2><button class="btn sm" data-act="bolsa">Comprar</button></div>${A.length?A.map(q=>{const h=D.acc[q.id],v=valorClub(q)*h/100,g=v-((D.inv||{})[q.id]||v);return `<button class="accf" data-act="accion" data-id="${q.id}">${crest(q,40)}<span><b>${esc(q.name)}</b><small>${_pct(h)}${h>=51?' · eres el dueño':''}</small></span><span class="n"><b>${EUR(v)}</b><small class="${g>=0?'good':'bad'}">${g>=0?'+':'−'}${EUR(Math.abs(g))}</small></span></button>`;}).join(''):'<div class="empty">Con tu sueldo puedes comprar una parte de cualquier club. Si llegas al 51 %, el club es tuyo.</div>'}</div>
  <div class="panel"><div class="hd"><h2>Movimientos</h2></div>${D.mov.slice(0,16).map(m=>`<div class="kv nw"><span>${esc(m.x)}<small class="sub blk">${fmtD(m.t)} ${yOf(m.t)}</small></span><b class="${m.v>0?'good':''}">${m.v>0?'+':'−'}${EUR(Math.abs(m.v))}</b></div>`).join('')||'<div class="empty">Tu primera nómina llega el lunes.</div>'}</div>`;
}
/* bolsa: todos los clubes, del que más cerca tienes al que menos */
function vBolsa(){
  const D=dtD(),B=UI.bolsa||(UI.bolsa={cc:(userClub()||{cc:S.mgr.cc}).cc,o:'pide',n:20}),l=S.clubs.filter(c=>B.cc==='ALL'||c.cc===B.cc).map(c=>[c,valorClub(c)]).filter(x=>B.o!=='pide'||x[1]*.51*factorControl(x[0])<=Math.max(D.din,1)||B.cc!=='ALL').sort((a,b)=>B.o==='caro'?b[1]-a[1]:a[1]-b[1]);
  return `<button class="btn sm ghost" data-act="dtback">${ic('back')} Patrimonio</button><div class="panel"><div class="hd"><h2>Comprar acciones</h2><span class="sub">Tienes ${EUR(D.din)}</span></div><div class="fdos"><label>País<select id="bo_cc"><option value="ALL">Todos</option>${LEAGUES.map(L=>`<option value="${L.cc}" ${B.cc===L.cc?'selected':''}>${L.nm}</option>`).join('')}</select></label><label>Orden<select id="bo_o"><option value="pide" ${B.o==='pide'?'selected':''}>Más baratos</option><option value="caro" ${B.o==='caro'?'selected':''}>Más valiosos</option></select></label></div>
   ${l.slice(0,B.n).map(([c,v])=>{const ctl=costeAcc(c,Math.max(0,51-tengo(c))),ok=D.din>=ctl;return `<button class="accf" data-act="accion" data-id="${c.id}">${crest(c,40)}<span><b>${esc(c.name)}</b><small>${c.tier}ª división · 1 % cuesta ${EUR(v/100*1.03)}</small></span><span class="n"><b class="${ok?'good':''}">${EUR(ctl)}</b><small>por el control</small></span></button>`;}).join('')}${l.length>B.n?`<button class="btn wide" data-act="bolsamas">Ver más</button>`:''}</div>`;
}
function vAccion(id){
  const c=S.clubs[id],D=dtD(),h=tengo(c),V=valorClub(c),pq=[1,5,10,25].filter(n=>h+n<=49),lim=49-h;if(lim>0&&!pq.includes(lim)&&lim<25)pq.push(lim);
  const b=(n,t,cl)=>{const x=costeAcc(c,n);return `<button class="btn ${cl||''} acb" data-act="accbuy" data-id="${id}" data-v="${n}" ${D.din<x?'disabled':''}><b>${t}</b><small>${EUR(x)}</small></button>`;};
  return `<button class="btn sm ghost" data-act="dtback">${ic('back')} Volver</button><div class="clubh" style="--h:${c.c1}">${crest(c,84)}<div><h2>${esc(c.name)}</h2><p>${LG_BY_CC[c.cc].nm} · ${S.leagues[c.lg].nm} · ${posOf(c.id)}º</p></div></div>
   <div class="dbar"><div><small>Valor del club</small><b>${EUR(V)}</b></div><div><small>Tu parte</small><b>${_pct(h)}</b></div><div><small>Fondos</small><b>${EUR(c.budget)}</b></div><div><small>Estadio</small><b>${c.cap.toLocaleString('es')}</b></div></div>
   ${h<49?`<h3>Entrar como socio</h3><p class="sub">Cobras dividendos cada verano y ganas si el club sube de valor. Hasta el 49 %.</p><div class="acg">${pq.map(n=>b(n,`${n} %`)).join('')}</div>`:''}
   ${h<51?`<h3>Comprar el control</h3><p class="sub">${c.rep>=85?'Es un gigante: sus dueños piden el doble de lo que vale.':'Con el 51 % mandas tú: cuentas, estadio, cantera, fichajes y entrenador.'}</p>${b(51-h,`Llegar al 51 %`,'pri wide')}`:h<100?`<h3>Subir tu parte</h3><div class="acg">${[5,10,100-h].filter((n,i,l)=>n<=100-h&&l.indexOf(n)===i).map(n=>b(n,`+${n} %`)).join('')}</div>`:''}
   ${h?`<h3>Vender</h3><div class="acg">${[5,10,h].filter((n,i,l)=>n<=h&&l.indexOf(n)===i).map(n=>`<button class="btn acb" data-act="accsell" data-id="${id}" data-v="${n}"><b>${n===h?'Todo':n+' %'}</b><small>${EUR(V/100*n*(h>=51&&h-n<51?1.1:.97))}</small></button>`).join('')}</div>`:''}`;
}
function vDueno(){
  const D=dtD(),ids=Object.keys(D.prop);
  if(!ids.length){const near=S.clubs.map(c=>[c,costeAcc(c,Math.max(0,51-tengo(c)))]).sort((a,b)=>a[1]-b[1])[0],p=clamp(D.din/near[1]*100,0,100);
    return `<div class="llave"><h2>El despacho está cerrado</h2><p>Se abre cuando compres el control de un club. Entonces decides sobre sus cuentas, precios, estadio, cantera, política de fichajes y entrenador, dirijas ese equipo o no.</p><div class="kv"><span>El más barato hoy: ${esc(near[0].name)}</span><b>${EUR(near[1])}</b></div><div class="b9 good"><i style="width:${p}%"></i></div><p class="sub">Tienes ${EUR(D.din)}.</p><button class="btn pri wide" data-act="bolsa">Ver clubes en venta</button></div>`;}
  const id=ids.includes(String(UI.due))?UI.due:ids[0],c=S.clubs[id],P=D.prop[id],K=duCuentas(c),mio=c.id===S.user,V=valorClub(c),inv=(D.inv||{})[id]||0,lib=duLibre(c),mxk=Math.max(...K.ing.concat(K.gas).map(x=>x[1]),1);
  const ob=P.obra?`<div class="why">En obras: ${P.obra.k==='est'?'estadio':'ciudad deportiva'}, faltan ${Math.max(1,Math.ceil((P.obra.fin-S.t)/7))} semanas.</div>`:'';
  return `${ids.length>1?`<div class="seg">${ids.map(i=>`<button class="${i==id?'on':''}" data-act="duver" data-v="${i}">${esc(S.clubs[i].short)}</button>`).join('')}</div>`:''}
  <div class="clubh" style="--h:${c.c1}">${crest(c,84)}<div><h2>${esc(c.name)}</h2><p>${S.leagues[c.lg].nm} · ${posOf(c.id)}º · tienes el ${_pct(tengo(c))}</p></div></div>
  <div class="dbar"><div><small>Vale</small><b>${EUR(V)}</b></div><div><small>Ganancia</small><b class="${V*tengo(c)/100>=inv?'good':'bad'}">${V*tengo(c)/100>=inv?'+':'−'}${EUR(Math.abs(V*tengo(c)/100-inv))}</b></div><div><small>Fondos del club</small><b class="${duCaja(c)<0?'bad':''}">${EUR(duCaja(c))}</b></div><div><small>Afición</small><b>${Math.round(P.afic)} %</b></div></div>
  <div class="panel"><div class="hd"><h2>Cuentas de la semana</h2><b class="${K.neto>=0?'good':'bad'}">${K.neto>=0?'+':'−'}${EUR(Math.abs(K.neto))}</b></div>${K.ing.map(([l,v])=>`<div class="fl9"><span>${l}</span><div class="b9 good"><i style="width:${v/mxk*100}%"></i></div><b>+${EUR(v)}</b></div>`).join('')}${K.gas.map(([l,v])=>`<div class="fl9"><span>${l}</span><div class="b9 bad"><i style="width:${v/mxk*100}%"></i></div><b>−${EUR(v)}</b></div>`).join('')}
   <div class="acg dos"><button class="btn acb" data-act="du" data-k="mete" data-id="${id}" data-v=".25" ${D.din<1000?'disabled':''}><b>Meter dinero</b><small>${EUR(D.din*.25)} de tus ahorros</small></button><button class="btn acb" data-act="du" data-k="saca" data-id="${id}" data-v=".5" ${lib<1000?'disabled':''}><b>Repartir</b><small>${lib<1000?'El club lo necesita':EUR(lib*.5)}</small></button></div></div>
  <div class="panel"><div class="hd"><h2>Política de fichajes</h2></div>${mio?'<p class="sub">Aquí fichas tú: usa el Mercado.</p>':`<div class="dosv">${Object.entries(POLIT).map(([k,x])=>`<button class="${P.pol===k?'on':''}" data-act="du" data-k="pol" data-id="${id}" data-v="${k}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`}</div>
  <div class="panel"><div class="hd"><h2>Entradas</h2><span class="sub">Media €${c.price}</span></div><div class="acg dos"><button class="btn" data-act="du" data-k="precio" data-id="${id}" data-v="-.1">Bajar 10 %</button><button class="btn" data-act="du" data-k="precio" data-id="${id}" data-v=".1">Subir 10 %</button></div><p class="sub">${P.precio>1.15?'La grada protesta: cada semana pierdes algo de cariño.':P.precio<.9?'Precios populares: la afición lo agradece.':'Un precio que nadie discute.'}</p></div>
  <div class="panel"><div class="hd"><h2>Hacer crecer el club</h2></div>${ob}<div class="crece"><div><b>Estadio</b><small>${c.cap.toLocaleString('es')} asientos, +15 %</small><button class="btn sm" data-act="du" data-k="est" data-id="${id}" ${P.obra?'disabled':''}>${EUR(costeEst(c))}</button></div>${mio?'':`<div><b>Ciudad deportiva y cantera</b><small>Nivel ${P.cant} de 5</small><button class="btn sm" data-act="du" data-k="cant" data-id="${id}" ${P.obra||P.cant>=5?'disabled':''}>${P.cant>=5?'Máximo':EUR(costeCant(c))}</button></div>`}<div><b>Área comercial</b><small>Nivel ${P.com} de 5, +12 % de patrocinio</small><button class="btn sm" data-act="du" data-k="com" data-id="${id}" ${P.com>=5?'disabled':''}>${P.com>=5?'Máximo':EUR(costeCom(c))}</button></div></div></div>
  <div class="panel"><div class="hd"><h2>Banquillo</h2></div>${mio?`<p class="sub">El entrenador eres tú, y nadie puede despedirte.</p><button class="btn wide" data-act="dudeja">Dejar el banquillo y quedarme como dueño</button>`:`<div class="kv"><span>${c.mg?esc(c.mg.n):'Vacante'}<small class="sub blk">${c.mg?`Prestigio ${Math.round(c.mg.rep)}, ${EUR(duEnt(c))} por semana`:'El consejo busca sustituto'}</small></span>${c.mg?`<button class="btn sm danger" data-act="du" data-k="echa" data-id="${id}">Despedir</button>`:''}</div><details class="mas9"><summary>Elegir otro entrenador</summary>${duCandidatos(c).map(m=>`<div class="kv"><span>${esc(m.n)}<small class="sub blk">Prestigio ${Math.round(m.rep)}</small></span><button class="btn sm" data-act="ducon" data-id="${id}" data-v="${m.id}">Contratar</button></div>`).join('')}</details><button class="btn wide" data-act="duyo" data-id="${id}">Entrenarlo yo</button>`}</div>
  ${P.hist.length||P.tit.length?`<div class="panel"><div class="hd"><h2>Desde que mandas</h2></div>${P.tit.map(t=>`<div class="kv"><span>${esc(t.n)}</span><b class="gold">${seasonLabel(t.Y,t.cal)}</b></div>`).join('')}${P.hist.slice().reverse().map(h=>`<div class="kv"><span>${seasonLabel(h.Y)}, ${h.t}ª división</span><b>${h.pos?h.pos+'º · ':''}${EUR(h.v)}</b></div>`).join('')}</div>`:''}
  <button class="btn wide" data-act="accion" data-id="${id}">Comprar o vender acciones</button>`;
}
vCareer=(f=>function(){
  const k=UI.sub.career,mine=k==='dinero'||k==='dueno';if(mine)UI.sub.career='profile';let h;try{h=f.apply(this,arguments);}finally{UI.sub.career=k;}
  const n=S.mgr.dt?Object.keys(S.mgr.dt.prop).length:0,b=(v,l)=>`<button role="tab" class="${k===v?'on':''}" aria-selected="${k===v}" data-act="sub" data-g="career" data-v="${v}">${l}</button>`;
  h=h.replace(/(<div class="subnav"[^>]*>\s*<button[^]*?<\/button>)/,(m)=>(mine?m.replace('class="on"','class=""').replace('aria-selected="true"','aria-selected="false"'):m)+b('dinero','Mi dinero')+b('dueno','Mis clubes'));
  if(!mine)return h;const i=h.indexOf('</div>',h.indexOf('class="subnav"'))+6,q=UI.dtv||'';
  return h.slice(0,i)+(k==='dueno'&&!q?vDueno():q==='bolsa'?vBolsa():q.startsWith('a')&&q!=='bolsa'?vAccion(+q.slice(1)):vDinero());})(vCareer);
const _irA=(t,g,v)=>{UI.tab=t;UI.sub[g]=v;UI.m=null;const r=$('#modalRoot');if(r)r.innerHTML='';render();window.scrollTo(0,0);};
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S||!S.mgr)return;const a=b.dataset.act,id=+b.dataset.id,v=b.dataset.v,fin=t=>{if(t)toast(t);save();render();};
  if(a==='sub'&&b.dataset.g==='career')UI.dtv='';
  if(!['dtsube','bolsa','dtback','bolsamas','accion','accbuy','accsell','du','duver','ducon','duyo','dudeja'].includes(a))return;e.stopImmediatePropagation();
  if(a==='bolsa'){UI.dtv='bolsa';_irA('career','career','dinero');}else if(a==='dtback'){UI.dtv=UI.dtv&&UI.dtv.startsWith('a')&&UI.dtDe==='bolsa'?'bolsa':'';UI.dtDe='';render();window.scrollTo(0,0);}
  else if(a==='bolsamas'){UI.bolsa.n+=20;render();}else if(a==='accion'){UI.dtDe=UI.dtv==='bolsa'?'bolsa':'';UI.dtv='a'+id;render();window.scrollTo(0,0);}
  else if(a==='accbuy'){const n=+v,c=S.clubs[id];ask(`¿Comprar el ${n} % de ${c.name} por ${EUR(costeAcc(c,n))}? Sale de tus ahorros.`,()=>{const was=esMio(c),er=compraAcc(id,n);if(!er&&!was&&esMio(c)){UI.dtv='';UI.due=id;UI.sub.career='dueno';}toast(er||`Ya tienes el ${tengo(c)} % de ${c.name}.`);save();},'Comprar');}
  else if(a==='accsell'){const n=+v,c=S.clubs[id];ask(`¿Vender el ${n} % de ${c.name}?`,()=>{const er=vendeAcc(id,n);toast(er||'Vendido.');if(!tengo(c))UI.dtv='';save();},'Vender');}
  else if(a==='dtsube'){const D=dtD(),c=userClub(),r=rendimiento();D.pide=userYear();if(Math.random()<c.board/170+Math.max(0,r)*.5+(D.ct.w<sueldoDT(c)*.9?.3:0)){D.ct.w=Math.round(D.ct.w*rnd(1.14,1.3)/50)*50;fin(`Te lo has ganado: ahora cobras ${EUR(D.ct.w)} por semana.`);}else{c.board=clamp(c.board-2,0,100);fin('La directiva dice que ahora no. Vuelve con mejores resultados.');}}
  else if(a==='duver'){UI.due=v;render();}
  else if(a==='du'){const k=b.dataset.k,x=['pol'].includes(k)?v:+v,go=()=>{const t=duAccion(k,id,x);if(t)toast(t);save();};if(['est','cant','com','echa','mete','saca'].includes(k)){const c=S.clubs[id],q={est:`¿Ampliar el estadio por ${EUR(costeEst(c))}?`,cant:`¿Mejorar la ciudad deportiva por ${EUR(costeCant(c))}?`,com:`¿Ampliar el área comercial por ${EUR(costeCom(c))}?`,echa:`¿Despedir a ${c.mg?c.mg.n:''}? Cuesta ${EUR(duEnt(c)*12)}.`,mete:`¿Meter ${EUR(dtD().din*x)} de tus ahorros en el club?`,saca:`¿Repartir ${EUR(duLibre(c)*x)} entre los accionistas?`}[k];ask(q,go,'Sí');}else{go();render();}}
  else if(a==='ducon'){fin(duContrata(id,+v)||'Contratado.');}
  else if(a==='duyo'){const c=S.clubs[id],o=userClub();ask(`¿Sentarte en el banquillo de ${c.name}?${o?` Dejas ${o.name}.`:''}`,()=>{takeJob(id);UI.tab='home';toast(`Nuevo entrenador de ${c.name}: tú.`);save();},'Sí');}
  else if(a==='dudeja'){const c=userClub();ask('¿Dejar de entrenar y quedarte solo como dueño? Podrás volver cuando quieras.',()=>{sackUser('Has presentado tu dimisión.');S.mgr.rep=Math.min(98,S.mgr.rep+6);UI.due=c.id;UI.tab='career';UI.sub.career='dueno';save();},'Dejar el banquillo');}
},true);
document.addEventListener('change',e=>{const t=e.target;if(t&&(t.id==='bo_cc'||t.id==='bo_o')){UI.bolsa[t.id==='bo_cc'?'cc':'o']=t.value;UI.bolsa.n=20;render();}});
