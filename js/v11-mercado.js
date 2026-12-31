"use strict";
/* ================= v8.0 · mercado realista: contratos que se acaban, clubes que buscan de verdad, cesiones y negociaciones que se retoman ================= */

/* ---------- 1. contrato: cuanto menos queda, más barato ---------- */
const ctoFin=p=>{const c=p.club!=null&&S.clubs[p.club];return c&&calOf(c.cc)?dayOf(p.ce,12,31):dayOf(p.ce+1,6,30);};
const ctoMeses=p=>p.club==null?0:Math.max(0,(ctoFin(p)-S.t)/30.4);
/* en el último semestre el club vende por lo que le den: en verano se iría gratis */
const ctoK=m=>m<=6?.14+m*.045:m<=12?.41+(m-6)*.03:m<=24?.59+(m-12)*.026:1;
const ultimos6=p=>p.club!=null&&p.where==='first'&&p.ce<=expY(p)&&ctoMeses(p)<=6.2;
askOf=function(p){
  const c=userClub(),pc=p.club!=null?S.clubs[p.club]:null,v=valueOf(p),why=[];
  if(p.where==='free')return {fee:0,why};
  let f=1;const m=ctoMeses(p),k=pc?ctoK(m):1;
  if(pc&&pc.rep>c.rep+8){f*=1.12;why.push('Club de mayor prestigio: no regala a sus jugadores.');}
  if(pc&&keyPlayer(p)&&pc.skill>=c.skill-4){f*=m<=12?1.12:1.28;why.push('Es un jugador clave de su equipo.');}
  if(p.age<=21&&p.pot-p.ovr>=10)f*=1.1;
  if(k<1){f*=k;why.unshift(m<=6?`Le quedan ${Math.max(1,Math.round(m))} meses de contrato: prefieren cobrar algo a perderlo gratis.`:`Le quedan ${Math.round(m)} meses de contrato: el precio baja.`);}
  if(p.tl)f*=.88;
  if(pc&&ultimos6(p)&&!winOpen(c.cc,S.t)){f*=1.2;why.push('Fuera de mercado se rescinde su contrato a cambio de una compensación.');}
  return {fee:Math.round(v*f*dif().ask/1000)*1000,why};
};
/* quien está en sus últimos seis meses puede llegar ya, aunque el mercado esté cerrado */
negClosedReason=(f=>function(p){return ultimos6(p)?null:f(p);})(negClosedReason);
sellPrice=function(p){
  const base=(p.where==='acad'?.9:.5)*((p.src==='free'&&S.t-(p.since||0)<365)?.4:1),k=p.where==='acad'?1:ctoK(ctoMeses(p));
  return Math.min(resaleCap(p),Math.round(valueOf(p)*base*k*(p.inj?.8:1)*(p.mv||1)/1000)*1000);
};

/* ---------- 2. los clubes fichan con criterio ---------- */
/* titulares de referencia de cada línea y edad de la plantilla */
const REFN={GK:1,DEF:4,MID:4,FWD:3};
function lineasDe(c){
  const o={GK:[],DEF:[],MID:[],FWD:[]};c.players.forEach(i=>{const p=S.players[i];if(p)o[p.pos].push(p);});
  const r={};Object.keys(o).forEach(k=>{const l=o[k].sort((a,b)=>b.ovr-a.ovr),n=REFN[k];r[k]={l,n:l.length,ref:l[Math.min(n,l.length)-1]||null,med:l.length?l.slice(0,n).reduce((s,x)=>s+x.ovr,0)/Math.min(n,l.length):0,viejo:l.slice(0,n).filter(x=>x.age>=32).length};});
  return r;
}
/* escaparate: jugadores ordenados por línea; se rehace cada pocos días */
let _esc=null;
function escaparate(){
  if(_esc&&_esc.S===S&&S.t-_esc.t<4&&S.t>=_esc.t)return _esc;
  const L={GK:[],DEF:[],MID:[],FWD:[]},top=[],q=S.clubs.map(clubQ);
  S.clubs.forEach(c=>{if(c.id===S.user)return;c.players.forEach(i=>{const p=S.players[i];if(!p||p.pre||p.lo||p.where!=='first')return;L[p.pos].push(p);
    const g=p.ovr-q[c.id],j=p.age<=22&&p.pot>=80?(p.pot-q[c.id]-12)*.5:0;if((g>=6&&p.ovr>=68)||j>=4)top.push([p,g+j]);});});
  Object.values(L).forEach(l=>l.sort((a,b)=>a.ovr-b.ovr));top.sort((a,b)=>(b[0].ovr+b[1]*.6)-(a[0].ovr+a[1]*.6));
  return _esc={S,t:S.t,L,top};
}
const bajo=(l,v)=>{let a=0,b=l.length;while(a<b){const m=(a+b)>>1;if(l[m].ovr<v)a=m+1;else b=m;}return a;};
/* caja real de un club para un fichaje: los grandes financian operaciones importantes */
const poder=c=>Math.max(0,(c.budget>0?c.budget*(c.rep>=80?1.25:.9):c.budget)+(c.rep>=88?wageBill(c)*12:0))*(c.dueF==null?1:c.dueF); /* la deuda se come el crédito: nadie ficha sin fin en números rojos */
const precioIA=p=>{const c=S.clubs[p.club],m=ctoMeses(p),desnivel=clamp((p.ovr-clubQ(c))/40,0,.2);return Math.round(valueOf(p)*ctoK(m)*rnd(1.02,1.3)*(1-desnivel)/1000)*1000;};
const ventanaId=c=>{const w=winInfo(c.cc,S.t);return w.open?w.closes:-1;};
const cupo=c=>{const w=ventanaId(c);if(!c.fw||c.fw[0]!==w)c.fw=[w,0];return c.fw;};
/* ¿aceptaría p ir a c? nadie baja un escalón sin motivo */
function querria(p,c){
  const a=S.clubs[p.club];if(!a)return true;const d=c.rep-a.rep;
  const s=lineasDe(a)[p.pos],fijo=s.l.indexOf(p)<REFN[p.pos];
  if(d>=4)return a.rep<78||!fijo||Math.random()<.35;
  return d>=-6?!fijo||Math.random()<.12:!fijo&&d>=-25&&p.ovr<=clubQ(a)+1;
}
const o9=p=>S.clubs[p.club].rep;
function puedePagar(c,p,fee){return fee<=poder(c)&&Math.max(p.w,wageOf(p))<=c.wageCap*(c.rep>=80?.24:.18);}
/* el refuerzo que mejor le encaja: mejora de verdad, que pueda pagar y que quiera venir */
function buscaRefuerzo(c,R,pos,moved){
  const E=escaparate(),q=clubQ(c),L=R[pos],falta=L.n<POS_MIN[pos],ref=L.ref?L.ref.ovr:q-6,min=falta?q-8:ref+(L.viejo?0:1),l=E.L[pos],a=bajo(l,min),b=bajo(l,q+(c.rep>=80?14:9)+1);
  let best=null,bs=-1e9,fee=0;
  const mira=p=>{
    if(p.club==null||p.club===c.id||p.club===S.user||p.pos!==pos||p.where!=='first'||p.pre||p.lo||(moved&&moved.has(p.id))||(p.fch!=null&&S.t-p.fch<(c.rep>o9(p)+12?330:700)))return;
    const joven=p.age<=21&&p.pot>=ref+4&&p.ovr>=q-10;if(p.ovr<min&&!joven)return;if(p.age>32&&p.ovr<q+3)return;
    const o=S.clubs[p.club];if(o.players.length<=19)return;if(!falta&&!natOk(c,p)&&p.ovr<ref+3&&!joven)return;
    const f=precioIA(p);if(!puedePagar(c,p,f))return;
    const s=(p.ovr-ref)*2.2+(p.age<=24?(p.pot-p.ovr)*.55:0)-Math.max(0,p.age-28)*1.6+(p.ovr-clubQ(o))*.35-f/Math.max(1e5,poder(c))*7+(p.nat===c.cc?1.5:0)+gauss()*2;
    if(s>bs&&querria(p,c)){bs=s;best=p;fee=f;}};
  for(let k=0;k<70&&b>a;k++)mira(l[ri(a,b-1)]);
  E.top.slice(0,260).forEach(x=>x[0].pos===pos&&x[0].ovr>=min&&x[0].ovr<=q+14&&mira(x[0]));
  return best?{p:best,fee}:null;
}
function ficharIA(c,p,fee,moved){
  const from=p.club;warnLostTarget(p,c);moveTo(p,c.id,fee);p.ce=S.Y+ri(3,5);p.fch=S.t;if(fee>1.5*wageBill(c))c.wageCap=Math.max(c.wageCap,Math.round(wageBill(c)*1.06));
  if(moved)moved.add(p.id);cupo(c)[1]++;
  if(fee>=1.2e7||(p.ovr>=80)||(fee>=3e6&&c.tier===1&&Math.random()<.2))news(`${p.name} (${POSL[p.pos]} ${p.ovr}) ficha por ${c.name}${from!=null?' desde '+S.clubs[from].name:''} por ${EUR(fee)}.`,'t');
  return {n:p.name,pid:p.id,ovr:p.ovr,pos:p.pos,from:from!=null?S.clubs[from].name:null,to:c.name,fee,cc:c.cc};
}
function lineaDebil(c,R){
  const q=clubQ(c);return Object.keys(REFN).map(pos=>{const x=R[pos];return {pos,s:(x.n<POS_MIN[pos]?60:0)+(q+3-x.med)*1.3+x.viejo*3+rnd(0,7)};}).sort((a,b)=>b.s-a.s);
}
function unFichaje(c,moved){
  if(c.players.length>=27)return null;const R=lineasDe(c),L=lineaDebil(c,R);
  for(const x of L.slice(0,2)){const r=buscaRefuerzo(c,R,x.pos,moved);if(r)return ficharIA(c,r.p,r.fee,moved);}
  return null;
}
/* los que se han quedado grandes para su club: alguien llama */
function subenEscalon(n,moved){
  const E=escaparate(),out=[];let k=0;
  for(const [p,g] of E.top){
    if(k>=n)break;if(p.club==null||p.club===S.user||p.where!=='first'||p.pre||p.lo||(p.fch!=null&&S.t-p.fch<420)||(moved&&moved.has(p.id)))continue;
    if(Math.random()>clamp(.05+g*.022+(p.ovr>=84?.12:0),.04,.5))continue;k++;
    const a=S.clubs[p.club],qmin=p.ovr-(p.age<=22?14:9),fee=precioIA(p);
    const cand=S.clubs.filter(c=>c.id!==a.id&&c.id!==S.user&&c.rep>=a.rep+3&&winOpen(c.cc,S.t)&&c.players.length<27&&cupo(c)[1]<6&&clubQ(c)>=qmin&&puedePagar(c,p,fee));
    if(!cand.length)continue;
    cand.sort((x,y)=>(y.rep+rnd(0,18))-(x.rep+rnd(0,18)));
    for(const c of cand.slice(0,5)){const ref=lineasDe(c)[p.pos].ref;if(ref&&p.ovr<=ref.ovr&&!(p.age<=22&&p.pot>=ref.ovr+3))continue;out.push(ficharIA(c,p,fee,moved));break;}
  }
  return out;
}
aiTransfers=function(tries){
  const ab=S.clubs.filter(c=>c.id!==S.user&&c.players.length<27&&openToday(c.cc));if(!ab.length)return;
  subenEscalon(tries>40?14:4);
  const W=ab.reduce((s,c)=>s+6+c.rep*.35,0);
  for(let k=0;k<Math.round(tries*.8);k++){
    let r=Math.random()*W,c=ab[0];for(const x of ab){r-=6+x.rep*.35;if(r<=0){c=x;break;}}
    if(cupo(c)[1]>=(c.rep>=75?5:4)||c.players.length>=27)continue;
    if(!unFichaje(c)&&S.free.length>140&&Math.random()<.35){const R=lineasDe(c),pos=lineaDebil(c,R)[0].pos,ref=R[pos].ref;for(let j=0;j<14;j++){const p=S.players[pick(S.free)];if(p&&p.where==='free'&&p.pos===pos&&(!ref||p.ovr>ref.ovr)&&p.ovr<=clubQ(c)+9&&S.t-(p.fa==null?-999:p.fa)>(p.fc==='star'?45:20)){signFree(p,c);break;}}}
  }
};
/* mercado de verano: tres vueltas, de los grandes a los pequeños */
offseasonMarket=function(sum,filter){
  const clubs=S.clubs.filter(c=>c.id!==S.user&&(!filter||filter(c.cc))).sort((a,b)=>b.rep-a.rep||b.skill-a.skill);if(!clubs.length)return;
  const moved=new Set(),moves=[];_esc=null;clubs.forEach(trimSquad);
  const vieja=winOpen;for(let v=0;v<3;v++){clubs.forEach(c=>{if(c.players.length>=SQUAD_TOP||Math.random()<[.25,.45,.65][v]*(c.tier===1?.7:1.1))return;const m=unFichaje(c,moved);if(m)moves.push(m);});_esc=null;clubs.forEach(trimSquad);}
  /* libres con nivel: encuentran sitio antes de la pretemporada */
  let good=goodFree();const fr=S.free.map(i=>S.players[i]).filter(p=>p&&p.where==='free').sort((a,b)=>b.ovr-a.ovr).slice(0,160);
  fr.forEach(p=>{if(S.free.length<=FREE_MIN||(p.ovr>=75&&good<=FREE_GOOD)||Math.random()<.35)return;const c=clubs.slice(0,400).find(x=>Math.random()<.2&&clubWants(x,p,posCount(x)));if(!c)return;if(p.ovr>=75)good--;signFree(p,c,true);moves.push({n:p.name,pid:p.id,ovr:p.ovr,pos:p.pos,from:null,to:c.name,fee:0,cc:c.cc});});
  clubs.forEach(c=>{if(c.players.length<20)refillClub(c,20);c.wageCap=Math.max(c.wageCap,Math.round(wageBill(c)*1.12));});
  for(let i=0;i<500&&S.free.length<FREE_MIN+80;i++)genFreeTrickle();for(let i=0;i<12;i++)replenishFree();
  const my=ucc(),top=moves.slice().sort((a,b)=>b.fee-a.fee||b.ovr-a.ovr);
  S.offseason={Y:sum?sum.label:String(S.Y),t:S.t,total:moves.length,spent:moves.reduce((s,m)=>s+m.fee,0),top:top.slice(0,12),local:top.filter(m=>m.cc===my).slice(0,8),free:moves.filter(m=>!m.fee).sort((a,b)=>b.ovr-a.ovr).slice(0,6)};
  if(sum)sum.market=S.offseason;_esc=null;
  if(top[0])news(`Mercado de final de temporada: ${moves.length} fichajes. El más caro, ${top[0].n} a ${top[0].to} por ${EUR(top[0].fee)}.`,'t');
};
/* los clubes suben y bajan de nivel según la plantilla que tienen: también el tuyo */
function nivelReal(c){const l=c.players.map(i=>S.players[i]).filter(Boolean).map(p=>p.ovr).sort((a,b)=>b-a).slice(0,14);return l.length<11?c.skill:70+(l.reduce((s,x)=>s+x,0)/l.length-68)/.85;}
function nivelClubes(sel){
  const d=S.clubs.map(c=>nivelReal(c)-c.skill),med={};
  S.clubs.forEach(c=>{const m=med[c.tier]||(med[c.tier]=[0,0]);m[0]+=d[c.id];m[1]++;});
  S.clubs.forEach(c=>{if(sel&&!sel(c.cc))return;if(c.sk0==null)c.sk0=c.skill;const u=c.id===S.user,m=u?0:med[c.tier][0]/med[c.tier][1];
    c.skill=Math.round(clamp(c.skill+(d[c.id]-m)*(u?.45:.18)+(u?0:(c.sk0-c.skill)*.1),u?c.sk0-10:c.sk0-6,u?96:c.sk0+7)*10)/10;
    const pr=[45+(c.skill-70)*2.3,22+(c.skill-60)*2.2,8+(c.skill-40)*1.2,3+(c.skill-30)*.9][c.tier-1];c.rep=Math.round(clamp(c.rep+(pr-c.rep)*(u?.4:.18),2,96)*10)/10;});
}
/* los contratos que acaban: quien se ha quedado grande no renueva */
expireContracts=(f=>function(sum,Y,sel){
  S.clubs.forEach(c=>{if(c.id===S.user||!sel(c.cc))return;const q=clubQ(c);c.players.forEach(i=>{const p=S.players[i];if(p&&p.ce<=Y&&!p.pre&&p.ovr<q+7&&p.ovr>=q-2&&p.age<32&&Math.random()<.5){p.ce=Y+ri(2,4);p.w=Math.max(p.w,Math.round(wageOf(p)/100)*100);}});});
  return f(sum,Y,sel);})(expireContracts);
endSeason=(f=>function(){nivelClubes(cc=>!calOf(cc));return f.apply(this,arguments);})(endSeason);
closeCalYear=(f=>function(cc){nivelClubes(x=>x===cc);return f.apply(this,arguments);})(closeCalYear);

/* ofertas por los tuyos: el precio también mira tu contrato */
offersForUser=(f=>function(){
  const n=S.inbox.length?S.inbox[0].id:-1;f.apply(this,arguments);const m=S.inbox[0];if(!m||m.id===n||m.ty!=='offer'||m.swap!=null)return;
  const p=S.players[m.pid],k=ctoK(ctoMeses(p));if(k<1){m.fee=Math.max(1000,Math.round(m.fee*k/1000)*1000);m.max=Math.max(m.fee,Math.round(m.max*k/1000)*1000);
    m.body=`${S.clubs[m.cid].name} ofrece ${EXACT(m.fee)} por ${p.name} (${POSL[p.pos]} ${p.ovr}, ${p.age} años). Le quedan ${Math.max(1,Math.round(ctoMeses(p)))} meses de contrato y lo saben: ofrecen menos. Puedes renovarlo antes de contestar.`;}
})(offersForUser);

/* ---------- 3. ceder a los tuyos ---------- */
DECISIONS.push('loanofr');MSG_TYPES.loanofr=['Cesión','info'];
const cedible=p=>p&&p.club===S.user&&p.where==='first'&&!p.lo&&!p.pre;
function toggleLoanList(pid){const p=S.players[pid];if(!cedible(p))return null;p.ll=!p.ll;if(p.ll)p.nb=false;return p.ll;}
const loanFee=(p,exp)=>Math.max(0,Math.round(valueOf(p)*(p.age<=21?.02:.05)*rnd(.7,1.3)*(1.2-exp*.5)/1000)*1000);
function cesionesSemana(){
  const c=userClub();if(!c||!winOpen(c.cc,S.t))return;
  c.players.map(i=>S.players[i]).filter(p=>p&&p.ll&&cedible(p)&&!S.inbox.some(m=>m.ty==='loanofr'&&!m.done&&m.pid===p.id)).forEach(p=>{
    if(Math.random()>.6)return;const o=loanOptions(p).filter(x=>winOpen(x.c.cc,S.t));if(!o.length)return;
    const x=pick(o.slice(0,9)),role=x.exp>=.7?'titular':x.exp>=.4?'rotacion':'minutos',fee=loanFee(p,x.exp),opt=Math.random()<.45?Math.round(valueOf(p)*rnd(1,1.35)/1e4)*1e4:0,pct=x.c.tier>=2&&wageOf(p)>x.c.wageCap*.12?50:0;
    inbox({ty:'loanofr',title:`${x.c.name} pide cedido a ${p.name}`,body:`${x.c.name} (${S.leagues[x.c.lg].nm}, ${LG_BY_CC[x.c.cc].nm}) lo quiere hasta final de temporada como ${role==='titular'?'titular':role==='rotacion'?'jugador de rotación':'recambio'} (${Math.round(x.exp*100)} % de minutos). ${fee?`Paga ${EXACT(fee)}. `:''}${pct?`Tú sigues pagando el ${pct} % de su sueldo. `:'Se hacen cargo de todo su sueldo. '}${opt?`Con opción de compra por ${EXACT(opt)}.`:'Sin opción de compra.'}`,pid:p.id,cid:x.c.id,lo:{role,fee,opt,pct},exp:S.t+7,ch:[{k:'ok',l:'Ceder'},{k:'no',l:'Rechazar'}]});
  });
}
respond=(f=>function(id,key){
  const m=S.inbox.find(x=>x.id===id);if(!m||m.done||m.ty!=='loanofr')return f(id,key);
  m.done=true;if(key!=='ok'){save();return 'Cesión rechazada.';}
  const p=S.players[m.pid];if(!cedible(p)){save();return 'Ya no está disponible.';}
  const err=loanOut(m.pid,m.cid,m.lo.role);if(err){save();return err;}
  Object.assign(p.loan,{opt:m.lo.opt,pct:m.lo.pct});p.ll=false;const c=userClub();c.budget+=m.lo.fee;if(m.lo.fee)logMove('out',p,m.lo.fee,`${S.clubs[m.cid].name} (cesión)`);save();return `${p.name} se va cedido a ${S.clubs[m.cid].name}.`;
})(respond);
loanOut=(f=>function(pid,cid,role){
  const p=S.players[pid],u=userClub(),first=u.players.includes(pid);
  if(first){if(p.lo)return 'Está cedido en tu club: no puedes volver a cederlo.';if(!winOpen(u.cc,S.t))return `Los jugadores del primer equipo solo salen cedidos con el mercado abierto (abre el ${fmtD(winInfo(u.cc,S.t).opens)}).`;
    if(p.pos==='GK'&&u.players.filter(i=>S.players[i].pos==='GK').length<=2)return 'Necesitas al menos 2 porteros.';}
  const r=f(pid,cid,role);if(!r){p.ll=false;Object.values(u.fix||{}).forEach(x=>Object.keys(x).forEach(i=>{if(x[i]===pid)delete x[i];}));}return r;})(loanOut);
/* quien salió del primer equipo vuelve al primer equipo, aunque estés al límite */
backFromLoan=function(p){
  const u=userClub(),L=p.loan;S.ac.loans=S.ac.loans.filter(i=>i!==p.id);p.loan=null;
  if(L&&L.first&&u){p.where='first';p.club=u.id;if(!u.players.includes(p.id))u.players.push(p.id);if(L.apps){p.ap=(p.ap||0)+L.apps;p.g=(p.g||0)+(L.goals||0);}}
  else{p.where='acad';if(!S.ac.list.includes(p.id))S.ac.list.push(p.id);}
};
returnLoans=function(sum){
  const c=userClub(),Y=S.Y-1;
  S.ac.loans.slice().forEach(id=>{const p=S.players[id];if(!p||!p.loan){S.ac.loans=S.ac.loans.filter(i=>i!==id);return;}const L=p.loan,d=S.clubs[L.cid],bien=L.team?L.apps/L.team:0;
    if(L.opt&&d&&Math.random()<clamp(.15+bien*.6+(p.ovr-clubQ(d))*.03,.05,.85)&&d.players.length<28){S.ac.loans=S.ac.loans.filter(i=>i!==id);p.loan=null;p.club=d.id;p.where='first';d.players.push(id);p.ce=S.Y+3;c.budget+=L.opt;logMove('out',p,L.opt,d.name);if(S.obj&&S.obj.st)S.obj.st.sales+=L.opt;
      inbox({ty:'info',title:`${d.name} compra a ${p.name}`,body:`Ejercen la opción de compra: ${EXACT(L.opt)} para tu presupuesto. Jugó ${L.apps} partidos y marcó ${L.goals} goles.`,pid:id});return;}
    if(L.first&&p.ce<=Y){S.ac.loans=S.ac.loans.filter(i=>i!==id);p.loan=null;p.club=null;p.where='free';p.fa=S.t;S.free.push(id);if(sum)sum.lost.push(p.name);return;}
    backFromLoan(p);news(`${p.name} vuelve de su cesión en ${d?d.name:'otro club'}: ${L.apps} partidos y ${L.goals} goles.`,'y');});
};
weeklyTick=(f=>function(){const r=f.apply(this,arguments),c=userClub();
  if(c&&S.ac)S.ac.loans.forEach(i=>{const p=S.players[i];if(p&&p.loan&&p.loan.pct)c.caja=(c.caja||0)-Math.round(p.w*p.loan.pct/100);});
  if(c)cesionesSemana();negSemana();return r;})(weeklyTick);
/* si un club devuelve cedidos ajenos (cambiaste de banquillo), vuelven a su dueño */
function cedidosAjenos(){S.clubs.forEach(c=>{if(c.id===S.user)return;c.players.slice().forEach(i=>{const p=S.players[i];if(!p||!p.lo)return;const d=S.clubs[p.lo.from];p.lo=null;if(!d||d.id===S.user&&d.players.length>=30)return;c.players=c.players.filter(x=>x!==i);p.club=d.id;d.players.push(i);});});}
endSeason=(f=>function(){cedidosAjenos();return f.apply(this,arguments);})(endSeason);

/* ---------- 4. negociaciones abiertas: se guardan, se retoman donde estaban y avisan antes de caer ---------- */
const NEG_DIAS=45;
const negUlt=n=>n.touch!=null?n.touch:n.t0;
function negLista(){
  return Object.entries(S.neg||{}).map(([id,n])=>({p:S.players[+id],n})).filter(({p,n})=>p&&p.where!=='retired'&&p.club!==S.user&&n.stage!=='done'&&n.log.length&&!(n.dead&&S.t>n.cool)).sort((a,b)=>(a.n.dead-b.n.dead)||(b.n.stage==='player')-(a.n.stage==='player')||negUlt(b.n)-negUlt(a.n));
}
function negEstado(p,n){
  const cierra=NEG_DIAS-(S.t-negUlt(n)),w=winInfo(userClub().cc,S.t);
  if(n.dead)return {l:'Rota',cls:'bad',d:`Volverán a escucharte el ${fmtD(n.cool)}.`,go:false};
  if(n.pre)return {l:'Pre-contrato',cls:'good',d:'Falta cerrar el contrato con su agente.',go:true};
  if(p.where!=='free'&&negClosedReason(p))return {l:'En pausa',cls:'warn',d:`Se retoma con el mercado abierto (${fmtD(w.open?S.t:w.opens)}).`,go:false};
  if(n.stage==='player')return {l:'Club de acuerdo',cls:'good',d:p.where==='free'?'Habla con su agente.':`Traspaso cerrado en ${EUR((n.agreed||{}).fee||0)}. Falta su contrato.`,go:true};
  const s=(n.stand||[])[0];return {l:s?'Contraoferta':'En curso',cls:s?'warn':'',d:s?`Piden ${EUR(s.fee)}${s.sellOn?` y ${s.sellOn} % de venta`:''}. Tu última oferta: ${EUR((n.terms||{}).fee||0)}.`:`Quedan ${Math.max(0,cierra)} días antes de que se enfríe.`,go:true};
}
function negSemana(){
  if(S.user==null||!S.neg)return;
  Object.keys(S.neg).forEach(id=>{const n=S.neg[id],p=S.players[+id];
    if(!p||p.where==='retired'||(p.club===S.user)||(n.dead&&S.t>n.cool)||(!n.log.length&&S.t-n.t0>3)){delete S.neg[id];return;}
    if(n.stage==='done'&&!p.pre){delete S.neg[id];return;}
    if(n.dead||n.stage==='done')return;
    /* el jugador cambió de club mientras hablabas */
    const de=n.agreed&&n.agreed.cid!=null?n.agreed.cid:n.de;if(de!=null&&p.club!==de&&!n.pre){delete S.neg[id];inbox({ty:'info',title:`${p.name} ya no está en venta`,body:`${p.club!=null?`Ha fichado por ${S.clubs[p.club].name}`:'Ha quedado libre'}. La negociación se cierra.`,pid:p.id});return;}
    const q=NEG_DIAS-(S.t-negUlt(n));
    if(q<=0){delete S.neg[id];inbox({ty:'info',title:`Se enfría lo de ${p.name}`,body:'Pasaron semanas sin noticias tuyas y dan la negociación por terminada. Puedes empezar otra.',pid:p.id});}
    else if(q<=10&&!n.av){n.av=1;inbox({ty:'info',title:`${p.name} espera tu respuesta`,body:`Si no retomas la negociación en ${q} días, se cerrará. Está en Mercado → Centro.`,pid:p.id});}});
}
openOffer=(f=>function(pid){
  const p=S.players[pid],n0=S.neg&&S.neg[pid];f(pid);const n=negGet(pid),O=UI.offer;if(n.de==null)n.de=p.club;
  if(n!==n0||!n.log.length||n.dead)return;
  /* retomar: tu última oferta y lo que quedó encima de la mesa */
  if(n.stage==='club'&&n.terms){O.fee=Math.min(n.terms.fee,Math.max(0,userClub().budget));O.sellOn=n.terms.sellOn||0;O.bonus=n.terms.bonus||0;O.dest=n.terms.dest||'first';O.swap=n.terms.swap!=null&&S.players[n.terms.swap]&&S.players[n.terms.swap].club===S.user?n.terms.swap:null;
    if((n.stand||[]).length)O.res={state:'counter',msg:'Lo que pidieron la última vez sigue en pie.',counters:n.stand.map(s=>({fee:s.fee,sellOn:s.sellOn,bonus:s.bonus,l:EXACT(s.fee)}))};}
  else if(n.stage==='player'){if(n.last){O.wage=n.last.wage;O.sign=n.last.sign||0;O.years=n.last.years||3;O.seeded=pid;}
    if((n.deal||[]).length)O.res={state:'counter',msg:'La última propuesta de su agente sigue en pie.',counters:n.deal.map(d=>({wage:d.wage,sign:d.sign,years:d.years,l:EXACT(d.wage)}))};}
  renderModal();
})(openOffer);
negPlayer=(f=>function(pid,t){const n=negGet(pid);n.last={...t};n.av=0;return f(pid,t);})(negPlayer);
negClub=(f=>function(pid){const r=f.apply(this,arguments),n=S.neg&&S.neg[pid];if(n){n.av=0;if(n.de==null)n.de=S.players[pid].club;}return r;})(negClub);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="negfin"],[data-act="ll"]');if(!b||!S)return;e.stopImmediatePropagation();e.preventDefault();const id=+b.dataset.id;
  if(b.dataset.act==='negfin'){delete S.neg[id];toast('Negociación abandonada.');}
  else{const on=toggleLoanList(id);toast(on==null?'Ese jugador no puede salir cedido.':on?(winOpen(userClub().cc,S.t)?'En la lista de cesiones: los clubes empezarán a llamar.':'En la lista de cesiones. Las ofertas llegarán al abrir el mercado.'):'Retirado de la lista de cesiones.');}
  save();render();if(UI.m)renderModal();},true);
/* ya no hay jugadores a prueba */
pruebasWeek=function(){delete S.trial;};
/* el nivel del mundo se mantiene temporada tras temporada: si sobran figuras, las más gastadas dan un paso atrás y las promesas apuntan algo menos */
balanceWorld=(f=>function(){
  f();const act=Object.values(S.players).filter(p=>p.where!=='retired'),n=S.clubs.length;
  /* cada verano aparecen promesas nuevas si faltan */
  {const l=act.filter(p=>p.age<=21&&p.pot>=84),need=Math.round(.24*n)-l.length;if(need>0)shuffle(act.filter(p=>p.age<=19&&p.club!=null&&p.pot>=70&&p.pot<84&&p.where==='first')).slice(0,need).forEach(p=>{p.pot=Math.max(p.pot,Math.random()<.15?ri(88,93):ri(84,88));});}
  const TE=[[88,.10],[84,.36],[80,.95]];
  TE.forEach(([v,r])=>{const l=act.filter(p=>p.age<=22&&p.pot>=v),ex=l.length-r*n;if(ex<=0)return;shuffle(l.filter(p=>p.ovr<v-2&&p.pot<v+5&&p.club!==S.user&&p.where!=='acad'&&p.where!=='loan')).slice(0,Math.round(ex)).forEach(p=>{p.pot=Math.max(p.ovr+1,v-ri(1,4));});});
  for(let k=WORLD_REF.length-1;k>=0;k--){const [lv,ref]=WORLD_REF[k];if(lv<75)continue;const all=act.filter(p=>p.ovr>=lv),ex=Math.round(all.length-ref*n*1.03);if(ex<=0)continue;
    all.filter(p=>p.ovr<=lv+3&&(p.sg||0)<2).map(p=>[p,(p.age>=31?3:p.age>=28?1.6:p.age>=25?.9:.45)*(.4+Math.random())*(p.club===S.user?.6:1)-(p.ovr-lv)*.25]).sort((a,b)=>b[1]-a[1]).slice(0,ex).forEach(([p])=>{p.ovr=lv-1;p.pot=Math.max(p.ovr,Math.min(p.pot,p.ovr+potHead(p.age)));p.ovr0=p.ovr;if(p.club===S.user)p._why='El nivel de la élite se mueve: una temporada discreta le cuesta.';});}
})(balanceWorld);
