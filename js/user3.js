"use strict";
/* ================= negociación de fichajes: contraofertas, cláusulas, rivales, cesiones con opción ================= */
const NEG_PATIENCE=3;
function negGet(pid){
  S.neg=S.neg||{};
  let n=S.neg[pid];
  if(!n||n.dead&&S.t>n.cool){n=S.neg[pid]={stage:'club',patience:NEG_PATIENCE,askMult:1,round:0,rival:null,log:[],terms:null,cool:0,dead:false,mode:'buy',t0:S.t};
    const mm=S.memo&&S.memo[pid];if(mm&&S.t-mm.t<400){n.askMult*=1.05;n.memo=mm;}}
  return n;
}
const negLog=(n,who,txt)=>{n.log.push({who,txt,t:S.t});};
function negClosedReason(p){
  const c=userClub(),pc=p.club!=null?S.clubs[p.club]:null;
  if(p.where==='free')return null;
  if(!winOpen(c.cc,S.t)){const w=winInfo(c.cc,S.t);return `Tu ventana de fichajes está cerrada. Abre el ${fmtD(w.opens)}. Solo puedes fichar agentes libres.`;}
  if(pc&&!winOpen(pc.cc,S.t))return `La ventana del club vendedor (${LG_BY_CC[pc.cc].nm}) está cerrada.`;
  return null;
}
function clauseValue(p,t){const v=valueOf(p);return (t.sellOn||0)/100*v*0.8+(t.bonus||0)*0.7;}
/* ----- fase 1: el club vendedor ----- */
function negClub(pid,t,dest){
  const p=S.players[pid],c=userClub(),n=negGet(pid),pc=p.club!=null?S.clubs[p.club]:null,sn=pc?pc.name:(p.vc||'El club');
  const res={state:'',msg:'',counters:[]};
  if(n.dead){res.state='dead';res.msg=`${sn} ha roto las negociaciones. Volverán a hablar el ${fmtD(n.cool)}.`;return res;}
  const closed=negClosedReason(p);if(closed){res.state='closed';res.msg=closed;return res;}
  if(dest!=='acad'&&c.players.length>=27&&t.swap==null){res.state='closed';res.msg='Plantilla completa (27). Vende o libera a alguien.';return res;}
  if(dest==='acad'&&acadFree()<=0){res.state='closed';res.msg='La cantera no tiene plazas libres.';return res;}
  if(c.budget<t.fee){res.state='closed';res.msg=`No tienes presupuesto para ${EXACT(t.fee)} (tienes ${EXACT(c.budget)}).`;return res;}
  n.round++;n.terms={...t,dest};
  const sw=(t.swap!=null&&S.players[t.swap]&&S.players[t.swap].club===S.user)?S.players[t.swap]:null,swV=sw?Math.round(valueOf(sw)*0.85/1000)*1000:0;
  if(sw&&pc&&pc.players.length>=27){res.state='closed';res.msg=`${sn} no tiene sitio en su plantilla para ${sw.name}.`;return res;}
  const swId=sw?sw.id:null;
  /* si cumples lo que el club pidió, el acuerdo es inmediato: no hay nueva exigencia, ni pierdes paciencia, ni puja un rival */
  if(p.where!=='free'&&(n.stand||[]).some(s=>t.fee>=s.fee&&(t.sellOn||0)>=s.sellOn&&(t.bonus||0)>=s.bonus&&swId===s.swap)){
    negLog(n,'you',`Aceptas sus condiciones: ${EXACT(t.fee)}${t.sellOn?` + ${t.sellOn}% de venta futura`:''}.`);return clubAccepts(n,p,pc,t,sw,res);}
  if(n.memo&&n.round===1)negLog(n,'club',`Recuerdan tu oferta anterior de ${EXACT(n.memo.fee)}: el precio sube un 5%.`);
  if(sw)negLog(n,'you',`Incluyes a ${sw.name} (${sw.ovr}), que valoran en ${EXACT(swV)}.`);
  const v=valueOf(p),A=askOf(p),ask=Math.round(A.fee*n.askMult/1000)*1000,eff=t.fee+clauseValue(p,t)+swV;
  negLog(n,'you',`Ofreces ${EXACT(t.fee)}${t.sellOn?` + ${t.sellOn}% de venta futura`:''}${t.bonus?` + bono de ${EXACT(t.bonus)}`:''}.`);
  // rival que puja (solo si ya hubo ronda previa y no se cerró el trato)
  if(n.rival&&n.round>1&&Math.random()<0.35&&eff<ask*1.15){
    const rc=S.clubs[n.rival];moveTo(p,rc.id,ask);n.dead=true;n.cool=S.t+30;
    res.state='lost';res.msg=`¡${rc.name} se te ha adelantado y ficha a ${p.name} por ${EXACT(ask)}!`;negLog(n,'club',res.msg);news(res.msg,'t');return res;
  }
  if(!n.rival&&n.round===1&&v>2e6&&Math.random()<0.3*dif().rival){
    const cand=S.clubs.filter(x=>x.id!==S.user&&x.id!==p.club&&x.tier<=Math.max(1,c.tier)&&x.budget>ask&&winOpen(x.cc,S.t));
    if(cand.length){n.rival=pick(cand).id;n.askMult*=1.08;negLog(n,'club',`Ojo: ${S.clubs[n.rival].name} también ha preguntado por ${p.name}. Si tardas, puede llevárselo.${p.where==='free'?'':' El precio sube un 8 %.'}`);}
  }
  if(p.where==='free'){n.stage='player';n.patience=NEG_PATIENCE;res.state='accept';res.msg=`${p.name} es agente libre: pasamos a hablar con su agente.`;negLog(n,'club',res.msg);return res;}
  const ask2=Math.round(A.fee*n.askMult/1000)*1000;
  if(eff>=ask2*0.999||eff>=ask*0.999)return clubAccepts(n,p,pc,t,sw,res);
  const ratio=eff/ask2;
  if(ratio>=0.92){
    const cv=clauseValue(p,t),plain=Math.round(ask2/1000)*1000;
    res.state='counter';res.msg=`Estamos cerca. ${sn} pide ${EXACT(plain)} sin cláusulas, o ${EXACT(Math.max(0,Math.round((ask2-v*0.8*0.15)/1000)*1000))} con un 15% de venta futura.`;
    const f15=Math.max(0,Math.round((ask2-v*0.8*0.15-swV)/1000)*1000),f0=Math.max(0,plain-swV);
    res.msg=sw?`Estamos cerca. Contando a ${sname(sw)}, ${sn} pide ${EXACT(f0)} en efectivo, o ${EXACT(f15)} con un 15% de venta futura.`:res.msg;
    res.counters=[{l:`${EXACT(f0)} sin cláusulas`,fee:f0,sellOn:0,bonus:0},{l:`${EXACT(f15)} + 15% venta`,fee:f15,sellOn:15,bonus:0}];
    n.stand=res.counters.map(x=>({fee:x.fee,sellOn:x.sellOn,bonus:x.bonus,swap:swId}));
    n.patience=Math.max(1,n.patience);negLog(n,'club',res.msg);return res;
  }
  if(ratio>=0.75){
    const cf=Math.max(0,Math.round((ask2-swV)/1000)*1000);n.patience--;
    if(n.patience<=0){n.dead=true;n.cool=S.t+14;res.state='dead';res.msg=`${sn} se levanta de la mesa tras tantas ofertas bajas.`;negLog(n,'club',res.msg);return res;}
    res.state='counter';res.msg=`Su oferta está por debajo de lo que valoramos. Nos vemos en ${EXACT(cf)}.`;res.counters=[{l:`${EXACT(cf)}`,fee:cf,sellOn:0,bonus:0}];n.stand=[{fee:cf,sellOn:0,bonus:0,swap:swId}];negLog(n,'club',res.msg);return res;
  }
  n.patience--;n.askMult*=1.03;
  A.why.slice(0,1).forEach(w=>negLog(n,'club',w));
  if(n.patience<=0){n.dead=true;n.cool=S.t+14;res.state='dead';res.msg=`${sn} rompe las negociaciones: sus ofertas no son serias.`;negLog(n,'club',res.msg);return res;}
  const price=Math.max(0,Math.round((Math.round(A.fee*n.askMult/1000)*1000-swV)/1000)*1000);
  res.state='reject';res.msg=`Oferta muy baja. Por ${EXACT(price)}${sw?' más '+sname(sw):''} cerramos el trato. (Paciencia ${n.patience}/${NEG_PATIENCE})`;
  res.counters=[{l:EXACT(price),fee:price,sellOn:0,bonus:0}];n.stand=[{fee:price,sellOn:0,bonus:0,swap:swId}];negLog(n,'club',res.msg);return res;
}
function clubAccepts(n,p,pc,t,sw,res){
  const sn=pc?pc.name:(p.vc||'El club');
  n.stage='player';n.patience=NEG_PATIENCE;n.stand=null;n.deal=null;
  n.agreed={fee:t.fee,sellOn:t.sellOn||0,bonus:t.bonus||0,swap:sw?sw.id:null,cid:p.club};res.state='accept';
  res.msg=`${sn} acepta ${EXACT(t.fee)}${t.sellOn?` con ${t.sellOn}% de venta futura`:''}. Ahora el jugador.`;negLog(n,'club',res.msg);return res;
}
/* ----- fase 2: el agente del jugador ----- */
/* condiciones del agente: la prima mínima (libres y pre-contratos) y el salario que pide según la prima y los años */
function agentTerms(p,n){
  const WA=wageAsk(p),wk=n.pre?4:6,minSign=(p.where==='free'||n.pre)?Math.ceil(WA.w*wk/1000)*1000:0;
  const req=(sign,years)=>{let r=WA.w*(1-Math.min(0.18,(sign||0)/(WA.w*40)));if(p.age>=31&&years>2)r*=1.04;if(p.age<=22&&years<3)r*=1.04;return r;};
  return {WA,wk,minSign,req,wage:(sign,years)=>Math.ceil(req(sign,years)/100)*100};
}
function negPlayer(pid,t){
  const p=S.players[pid],c=userClub(),n=negGet(pid),A=agentTerms(p,n),res={state:'',msg:'',counters:[]};
  const fee=(n.agreed&&n.agreed.fee)||0,sign=t.sign||0;
  if(!n.pre&&(n.agreed?(n.agreed.cid!=null&&p.club!==n.agreed.cid):p.where!=='free')){delete S.neg[pid];res.state='closed';res.msg=`${p.name} ya ha firmado por ${p.club!=null?S.clubs[p.club].name:'otro equipo'}: la negociación se cierra.`;return res;}
  if(c.budget<fee+sign){res.state='closed';res.msg=`No tienes presupuesto para el traspaso y la prima (${EXACT(fee+sign)}).`;return res;}
  const agreed=(n.deal||[]).some(d=>t.wage>=d.wage&&sign>=d.sign&&t.years===d.years);
  const propose=(list,msg)=>{n.deal=list;res.state='counter';res.msg=msg;res.counters=list.map(d=>({l:`${EXACT(d.wage)}/sem${d.sign?' + '+EXACT(d.sign)+' prima':''}`,wage:d.wage,sign:d.sign,years:d.years}));negLog(n,'agent',msg);return res;};
  n.round++;
  negLog(n,'you',`${agreed?'Aceptas: ':'Propones '}${EXACT(t.wage)}/sem durante ${t.years} año${t.years===1?'':'s'}${sign?` y ${EXACT(sign)} de prima de fichaje`:''}.`);
  const sw=n.agreed&&n.agreed.swap!=null?S.players[n.agreed.swap]:null,newBill=wageBill(c)+t.wage-(sw&&sw.club===S.user?sw.w:0);
  if(newBill>wageLimit(c)&&(n.terms&&n.terms.dest)!=='acad'){res.state='closed';res.msg=`Supera el límite salarial de la directiva (${EXACT(wageLimit(c))}/sem): la masa salarial quedaría en ${EXACT(newBill)}.`;negLog(n,'agent',res.msg);return res;}
  if(!agreed&&sign<A.minSign){
    /* pedir la prima no gasta paciencia, y la propuesta ya incluye un salario que el agente firmará */
    const w=Math.max(t.wage,A.wage(A.minSign,t.years));
    return propose([{wage:w,sign:A.minSign,years:t.years}],`El agente de ${p.name} necesita una prima de al menos ${EXACT(A.minSign)} (${A.wk} semanas). Con ella firma por ${EXACT(w)}/sem.`);
  }
  if(agreed||t.wage>=A.req(sign,t.years)*0.97){
    const o={fee,wage:t.wage,years:t.years,sellOn:n.agreed?n.agreed.sellOn:0,bonus:n.agreed?n.agreed.bonus:0,dest:(n.terms&&n.terms.dest)||'first'};
    if(n.pre){c.budget-=sign;p.pre={cid:S.user,wage:t.wage,years:t.years,sign,Y:S.Y};n.stage='done';res.state='signed';res.msg=`${p.name} firma un pre-contrato: llegará libre el 1 de julio con ${t.years} año${t.years===1?'':'s'} a ${EXACT(t.wage)}/sem.`;negLog(n,'agent',res.msg);news(`Pre-contrato: ${p.name} (${S.clubs[p.club].name}) se unirá a tu club en verano.`,'t');return res;}
    const sellerId=p.club;c.budget-=sign;doSigning(p,o);
    if(n.agreed&&n.agreed.swap!=null&&sellerId!=null&&typeof applySwap==='function')applySwap(sellerId,n.agreed.swap);
    n.stage='done';n.deal=null;res.state='signed';res.msg=`${p.name} firma por ${t.years} año${t.years===1?'':'s'}. ¡Bienvenido!`;negLog(n,'agent',res.msg);return res;
  }
  n.patience--;
  if(n.patience<=0){n.dead=true;n.cool=S.t+14;res.state='dead';res.msg=`El agente de ${p.name} da por terminadas las conversaciones.`;negLog(n,'agent',res.msg);return res;}
  const s1=Math.max(sign,A.minSign),s2=Math.max(s1,Math.round(A.WA.w*8/1000)*1000),list=[{wage:A.wage(s1,t.years),sign:s1,years:t.years}];
  if(s2>s1&&A.wage(s2,t.years)<list[0].wage)list.push({wage:A.wage(s2,t.years),sign:s2,years:t.years});
  return propose(list,`Es poco para ${p.name}. Su agente firma por ${EXACT(list[0].wage)}/sem${list[0].sign?' con '+EXACT(list[0].sign)+' de prima':''}${list[1]?`, o ${EXACT(list[1].wage)}/sem con ${EXACT(list[1].sign)} de prima`:''}. (Paciencia ${n.patience}/${NEG_PATIENCE})`);
}
/* pre-contrato (Bosman): a un jugador al que le queda menos de un año se le puede fichar gratis desde enero */
function negPre(pid){
  const p=S.players[pid],n=negGet(pid);
  n.mode='pre';n.pre=true;n.stage='player';n.patience=NEG_PATIENCE;n.agreed={fee:0,sellOn:0,bonus:0};
  if(!n.log.length)negLog(n,'club',`${S.clubs[p.club].name} no puede impedirlo: a ${p.name} le acaba el contrato en junio. Hablamos directamente con su agente.`);
  return n;
}
function applyPrecontracts(sum,sel){
  const c=userClub();if(!c)return;
  Object.values(S.players).forEach(p=>{
    if(!p.pre||p.pre.cid!==S.user||p.where==='retired')return;
    if(sel&&p.club!=null&&S.clubs[p.club]&&!sel(S.clubs[p.club].cc))return;
    const pr=p.pre;p.pre=null;
    if(c.players.length>=27){news(`El pre-contrato de ${p.name} caduca: no tienes plaza en la plantilla.`,'t');return;}
    const old=p.club!=null?S.clubs[p.club]:null;if(old)old.players=old.players.filter(i=>i!==p.id);
    p.club=S.user;p.where='first';p.src='free';p.w=pr.wage;p.ce=S.Y+pr.years;p.since=S.t;p.h=0;p.lock=null;c.players.push(p.id);
    if(S.short.includes(p.id))S.short=S.short.filter(i=>i!==p.id);S.know[p.id]=100;
    news(`${p.name} se incorpora a tu club con su pre-contrato.`,'t');if(sum)sum.pre=(sum.pre||[]).concat(p.name);
  });
}
function negReset(pid){if(S.neg)delete S.neg[pid];}
/* ----- cesión con opción de compra ----- */
function loanInEval(pid,o){
  const p=S.players[pid],c=userClub(),pc=p.club!=null?S.clubs[p.club]:null,res={ok:false,msg:''};
  if(!pc){res.msg='Solo se puede pedir cedidos a jugadores de otros clubes.';return res;}
  const closed=negClosedReason(p);if(closed){res.msg=closed;return res;}
  if(c.players.length>=27){res.msg='Plantilla completa (27).';return res;}
  const v=valueOf(p);
  if(keyPlayer(p)&&pc.skill>=c.skill-6&&p.ovr>=(c.skill-12)){res.msg=`${p.name} es titular en ${pc.name}: no lo ceden.`;return res;}
  if(p.age>=30){res.msg='Solo ceden jugadores jóvenes o de plantilla.';return res;}
  const need=Math.round(v*(o.obl?0.04:0.07)/1000)*1000;
  if(o.obl&&!(o.opt>0)){res.msg='La obligación de compra necesita un precio de compra.';return res;}
  if(o.fee<need){res.msg=`${pc.name} pide al menos ${EUR(need)} por la cesión.`;return res;}
  if(o.opt>0&&o.opt<v*0.9){res.msg=`La opción de compra debe ser al menos ${EUR(Math.round(v*0.9/1e4)*1e4)}.`;return res;}
  if(c.budget<o.fee){res.msg='No tienes presupuesto.';return res;}
  const bill=wageBill(c)+p.w;if(bill>wageLimit(c)){res.msg=`Supera el límite salarial (${EUR(wageLimit(c))}/sem).`;return res;}
  res.ok=true;res.msg=`${pc.name} acepta la cesión de ${p.name} hasta fin de temporada.`;return res;
}
function loanInDo(pid,o){
  const p=S.players[pid],c=userClub(),pc=S.clubs[p.club];
  pc.players=pc.players.filter(i=>i!==pid);pc.budget+=o.fee;c.budget-=o.fee;
  p.lo={from:pc.id,opt:o.opt||0,Y:S.Y,obl:!!o.obl};p.club=S.user;p.where='first';p.lock=null;c.players.push(pid);
  if(pc.players.length<21)refillClub(pc);
  news(`Cesión: ${p.name} llega cedido desde ${pc.name}${o.opt?` con ${o.obl?'obligación':'opción'} de compra de ${EUR(o.opt)}`:''}.`,'t');
}
function loanInSeasonEnd(){
  const c=userClub();if(!c)return;
  c.players.slice().forEach(id=>{const p=S.players[id];if(!p||!p.lo)return;
    const from=S.clubs[p.lo.from];
    if(p.lo.obl&&p.lo.opt>0){
      if(c.budget>=p.lo.opt){c.budget-=p.lo.opt;if(from)from.budget+=p.lo.opt;news(`Obligación de compra cumplida: ${p.name} pasa a ser tuyo por ${EUR(p.lo.opt)}.`,'t');p.lo=null;p.ce=S.Y+3;p.since=S.t;return;}
      c.board=Math.max(0,c.board-4);news(`No puedes pagar la obligación de compra de ${p.name}: la directiva se enfada.`,'n');
    }
    c.players=c.players.filter(i=>i!==id);
    if(from){p.club=from.id;from.players.push(id);}else{p.club=null;p.where='free';S.free.push(id);}
    news(`${p.name} vuelve a ${from?from.name:'su club'} al terminar la cesión.`,'n');p.lo=null;
  });
}
function loanOptionWeek(){
  const c=userClub();if(!c)return;const mo=dateOf(S.t).getUTCMonth()+1;if(![4,5,6].includes(mo))return;
  c.players.map(i=>S.players[i]).filter(p=>p.lo&&p.lo.opt>0&&!p.lo.obl&&!p.lo.asked).forEach(p=>{
    p.lo.asked=true;
    inbox({ty:'loanopt',title:`Opción de compra: ${p.name}`,body:`Puedes quedarte definitivamente a ${p.name} (${p.ovr}) por ${EUR(p.lo.opt)}. Si no decides antes del 30 de junio, vuelve a su club.`,pid:p.id,fee:p.lo.opt,exp:dayOf(S.Y+1,6,28),
      ch:[{k:'buy',l:'Ejercer la opción'},{k:'return',l:'Devolverlo'}]});
  });
}
/* ----- contraofertar a quien te compra ----- */
function counterIncoming(mid,fee){
  const m=S.inbox.find(x=>x.id===mid);if(!m||m.done)return {state:'closed',msg:'La oferta ya no está vigente.'};
  const p=S.players[m.pid];m.rounds=(m.rounds||0)+1;
  if(fee<=m.fee){return {state:'accept',msg:`Aceptan: ${EXACT(m.fee)}.`,fee:m.fee};}
  if(fee<=m.max)return {state:'accept',msg:`${S.clubs[m.cid].name} acepta pagar ${EXACT(fee)}.`,fee};
  if(m.rounds<3&&fee<=m.max*1.3){const cf=Math.round((m.max)/1e4)*1e4;m.fee=Math.max(m.fee,Math.round(m.max*0.96/1e4)*1e4);return {state:'counter',msg:`Podemos llegar a ${EXACT(cf)} y no más.`,fee:cf};}
  m.done=true;return {state:'withdrawn',msg:`${S.clubs[m.cid].name} retira su oferta: pides demasiado.`};
}
function acceptIncoming(mid,fee){
  const m=S.inbox.find(x=>x.id===mid);if(!m||m.done)return 'La oferta ya no está vigente.';
  const p=S.players[m.pid];if(!p||p.club!==S.user)return 'El jugador ya no está en tu plantilla.';
  const err=transferOut(m.pid,m.cid,fee);if(err)return err;m.done=true;return null;
}
