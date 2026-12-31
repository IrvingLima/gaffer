"use strict";
/* ================= v8.0 · habilidades que se entrenan, cuerpo técnico vivo, objetivos a la medida y carrera de banquillos ================= */

/* ---------- 1. habilidades en desarrollo ---------- */
/* hasta dónde puede llegar: lo marca su techo, no solo su nivel de hoy */
const psMax=p=>Math.min(7,psTarget({ovr:Math.max(p.ovr,p.pot||0)})+1);
const PS_PTS=100;
function psOpciones(p){
  const t=p.ps||[],own=PS_KEYS.filter(k=>PLAYSTYLES[k].sp.includes(p.sp)&&!t.includes(k)),line=PS_KEYS.filter(k=>PLAYSTYLES[k].g.includes(p.pos)&&!t.includes(k)&&!own.includes(k));
  return {nuevas:t.length<psMax(p)?own.concat(line):[],pulir:t.filter(k=>PLAYSTYLES[k]&&!(p.psg||[]).includes(k))};
}
function psElige(p){
  const o=psOpciones(p),own=o.nuevas.filter(k=>PLAYSTYLES[k].sp.includes(p.sp));
  if(o.nuevas.length)return pick(own.length?own:o.nuevas);
  return p.ovr>=74&&(p.psg||[]).length<2&&o.pulir.length?pick(o.pulir):null;
}
function psRitmo(p){
  const c=userClub(),juega=playsLately(p),ed=p.age<=21?1.35:p.age<=24?1.1:p.age<=28?.85:p.age<=31?.6:.35;
  return (juega?2.6:1)*ed*rateOf(p)*(1+(staffAbSafe('tech')-10)*.03)*(1+facN('train')*.08)*(p.psE?1.35:1);
}
function psSuma(p,n,txt){
  if(!p.psp||!PLAYSTYLES[p.psp.k]){const k=psElige(p);if(!k){delete p.psp;return;}p.psp={k,x:0};}
  const oro=(p.ps||[]).includes(p.psp.k);p.psp.x+=oro?n*.55:n;if(p.psp.x<PS_PTS)return;
  const k=p.psp.k,nm=PLAYSTYLES[k].nm;const suyo=p.psE;delete p.psp;p.psE=0;if(_pv)_pv.delete(p.id);
  if(oro)(p.psg=p.psg||[]).push(k);else (p.ps=p.ps||[]).push(k);
  if(p.club===S.user){(S.psl=S.psl||[]).unshift({t:S.t,pid:p.id,n:p.name,k,oro});S.psl.length=Math.min(S.psl.length,20);
    if(!suyo&&!oro){news(`${p.name} aprende «${nm}».`,'y');return;}
    inbox({ty:'info',title:oro?`${p.name} domina «${nm}»`:`${p.name} aprende «${nm}»`,body:`${PLAYSTYLES[k].d} ${oro?'Ahora es de nivel oro: pesa más en cada partido.':FX_TXT[PLAYSTYLES[k].fx]+'.'}${txt?' '+txt:''}`,pid:p.id});}
}
function habilidadesSemana(){const c=userClub();if(!c)return;c.players.map(i=>S.players[i]).filter(p=>p&&p.age<=33&&!(p.inj>1)).forEach(p=>psSuma(p,psRitmo(p)*rnd(.8,1.2)));
  S.ac.list.map(i=>S.players[i]).filter(Boolean).forEach(p=>psSuma(p,1.6*rateOf(p)*(1+staffAbSafe('youth')*.03)));}
/* lo que haces en el campo también enseña */
const FX_GOL=['fin','vel','aer'],FX_ASI=['asi','cre'],FX_CERO=['def','par','rob','aer'];
matchBook=(f=>function(M,league){const r=f(M,league);
  [[M.H,M.hid,true,M.ag],[M.A,M.aid,false,M.hg]].forEach(([L,cid,home,op])=>{if(cid!==S.user||!L)return;L.xi.forEach(x=>{const p=x.p;if(!p||p.id<0||!p.psp)return;const fx=PLAYSTYLES[p.psp.k]&&PLAYSTYLES[p.psp.k].fx;let n=.8;
    M.goals.forEach(g=>{if(g.home!==home)return;if(g.pid===p.id&&FX_GOL.includes(fx))n+=4;if(g.ast===p.id&&FX_ASI.includes(fx))n+=4;});if(op===0&&(x.slot==='GK'||x.slot==='DEF')&&FX_CERO.includes(fx))n+=3;psSuma(p,n);});});return r;})(matchBook);
/* las de nivel oro pesan más */
psBonus=function(p,grp,sp){const sg=psSign(p),g=p.psg||[];return Math.min(g.length?2.8:2.2,(p.ps||[]).reduce((s,k)=>{const x=PLAYSTYLES[k];if(!x)return s;const v=x.sp.includes(sp||p.sp)?.5:x.g.includes(grp)?.22:0;return s+v*(k===sg?1.8:1)*(g.includes(k)?1.5:1);},0));};
/* en los demás clubes también se aprende: al cerrar el curso */
function habilidadesMundo(){S.clubs.forEach(c=>{if(c.id===S.user)return;c.players.forEach(i=>{const p=S.players[i];if(!p||!p.ps||p.age>30)return;if(p.ps.length<psTarget(p)&&Math.random()<.6){const k=psElige(p);if(k&&!p.ps.includes(k)){p.ps.push(k);_pv.delete(p.id);}}else if(p.ovr>=82&&!(p.psg||[]).length&&Math.random()<.15&&p.ps[0]){p.psg=[p.ps[0]];_pv.delete(p.id);}});});}
endSeason=(f=>function(){const r=f.apply(this,arguments);habilidadesMundo();return r;})(endSeason);
function psPanel(p){
  if(p.club!==S.user||(p.where!=='first'&&p.where!=='acad')||!p.sp)return '';
  const o=psOpciones(p),P=p.psp,g=k=>`<option value="${k}" ${P&&P.k===k?'selected':''}>${PLAYSTYLES[k].nm}</option>`,own=o.nuevas.filter(k=>PLAYSTYLES[k].sp.includes(p.sp)),rest=o.nuevas.filter(k=>!own.includes(k));
  if(!P&&!o.nuevas.length&&!o.pulir.length)return '';
  const sem=P?Math.max(1,Math.ceil((PS_PTS-P.x)/Math.max(.5,(psRitmo(p)+(playsLately(p)?.8:0))*((p.ps||[]).includes(P.k)?.55:1)))):0;
  return `<div class="evol"><div class="row spread" style="margin-bottom:6px"><b>Habilidad en desarrollo</b><span class="sub">${(p.ps||[]).length} de ${psMax(p)}</span></div>
   ${P?`<div class="row spread nw"><span>${PLAYSTYLES[P.k].nm}${(p.ps||[]).includes(P.k)?' (a nivel oro)':''}</span><b>${Math.floor(P.x)} %</b></div><div class="b9 good" style="margin:5px 0"><i style="width:${Math.min(100,P.x)}%"></i></div><p class="sub">Unas ${sem} semanas al ritmo actual. ${playsLately(p)?'Jugar acelera el aprendizaje.':'Sin minutos aprende a menos de la mitad de ritmo.'}</p>`:'<p class="sub">Empezará esta semana.</p>'}
   <select data-psk="${p.id}" aria-label="Habilidad que entrena"><option value="">Elegir otra…</option>${own.length?`<optgroup label="De su posición">${own.map(g).join('')}</optgroup>`:''}${rest.length?`<optgroup label="De su línea">${rest.map(g).join('')}</optgroup>`:''}${o.pulir.length?`<optgroup label="Llevar a nivel oro">${o.pulir.map(g).join('')}</optgroup>`:''}</select></div>`;
}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.psk||!S)return;const p=S.players[+t.dataset.psk];if(!p||!t.value)return;
  /* cambiar de idea cuesta la mitad de lo avanzado */
  const x=p.psp&&p.psp.k!==t.value?Math.round(p.psp.x*.5):p.psp?p.psp.x:0;p.psp={k:t.value,x};p.psE=1;save();toast(`${sname(p)} trabaja «${PLAYSTYLES[t.value].nm}».`);renderModal();});
roleBlock=(f=>function(p){let h=f(p);if(seen(p).k<40)return h;const sg=psSign(p);
  return h.replace(/<span class="chip ps"[^]*?<\/span>(?=<\/div><\/div>$)|(<span class="chip ps"[^]*?<\/span>)+/,()=>(p.ps||[]).filter(k=>PLAYSTYLES[k]).map(k=>`<span class="psx ${(p.psg||[]).includes(k)?'oro':k===sg?'sig':''}" title="${esc(PLAYSTYLES[k].d)}">${PLAYSTYLES[k].nm}${(p.psg||[]).includes(k)?' ★':''}</span>`).join(''));})(roleBlock);
planHTML=(f=>function(p){return psPanel(p)+f(p);})(planHTML);
/* pestaña de entrenamiento: quién está a punto de aprender algo */
function psEquipo(){
  const l=userClub().players.map(i=>S.players[i]).filter(p=>p&&p.psp&&PLAYSTYLES[p.psp.k]).sort((a,b)=>b.psp.x-a.psp.x);if(!l.length&&!(S.psl||[]).length)return '';
  return sect('Habilidades en desarrollo')+`<p class="sub">Todos aprenden solos. Toca a un jugador para elegir qué habilidad trabaja.</p><div class="psl">${l.slice(0,24).map(p=>`<button data-act="player" data-id="${p.id}"><b class="ellip">${esc(sname(p))}</b><small class="ellip">${PLAYSTYLES[p.psp.k].nm}${(p.ps||[]).includes(p.psp.k)?' · oro':''}</small><i style="--p:${Math.min(100,p.psp.x)}%"></i><span>${Math.floor(p.psp.x)} %</span></button>`).join('')}</div>`
   +((S.psl||[]).length?`<details class="mas9"><summary>Últimas aprendidas</summary>${S.psl.slice(0,8).map(x=>`<div class="kv"><span>${esc(x.n)}</span><b>${PLAYSTYLES[x.k]?PLAYSTYLES[x.k].nm:''}${x.oro?' ★':''}</b></div>`).join('')}</details>`:'');
}
vTeam=(f=>function(){const h=f.apply(this,arguments);return UI.sub.team==='train'?h+psEquipo():h;})(vTeam);

/* ---------- 2. cuerpo técnico: mejora con el trabajo, renueva y hay relevo ---------- */
const stSueldo=s=>Math.round(s.w*(1.06+Math.max(0,s.ab-12)*.01)/10)*10;
function renuevaStaff(id,y){
  const s=S.staff.hired.find(x=>x.id===id);if(!s)return 'Ya no trabaja aquí.';if(s.ce>=4)return 'Ya tiene contrato largo.';
  s.w=stSueldo(s);s.ce+=y||2;s.av=0;news(`${s.nm} renueva por ${y||2} años.`,'n');return null;
}
function subeStaff(s,quien){s.ab++;s.xp=0;if(s.ja){s.ja=Math.min(20,s.ja+1);s.jp=Math.min(20,s.jp+1);}s.w=Math.round(s.w*1.04/10)*10;
  inbox({ty:'info',title:`${s.nm} sube a nivel ${s.ab}`,body:`${STAFF_ROLES[s.role].nm}. ${quien||'El trabajo diario da resultados'}. Ahora: ${staffFx(s)}.`});}
const stTope=s=>Math.min(20,staffCap(userClub())+(s.leg?2:0));
/* experiencia por semana: más si es joven y si el equipo va bien; con la edad se estanca */
const stRitmo=s=>{const c=userClub(),f=(c.form5||[]).slice(-5).filter(x=>x==='W').length;return s.ab>=stTope(s)?0:(s.age<=40?2.6:s.age<=50?2:s.age<=58?1.3:.7)*(1+f*.07)*(1-Math.max(0,s.ab-12)*.07);};
function staffSemana(){
  const c=userClub();if(!c||!S.staff)return;const H=S.staff.hired;
  H.forEach(s=>{s.xp=(s.xp||0)+stRitmo(s);if(s.xp>=100)subeStaff(s);});
  /* un puesto vacío durante un mes lo cubre el club con alguien modesto */
  const vac=Object.keys(STAFF_ROLES).filter(r=>r!=='scout'&&!H.some(s=>s.role===r));if(!vac.length)S.staff.vt=null;else if(S.staff.vt==null)S.staff.vt=S.t;else if(S.t-S.staff.vt>=28){S.staff.vt=null;vac.forEach(r=>{const s=genStaff(r,clamp(staffBase(c)-ri(1,3),3,staffCap(c)));s.ce=1;H.push(s);});inbox({ty:'info',title:'El club cubre las vacantes del staff',body:`Llevaban un mes vacías: ${vac.map(r=>STAFF_ROLES[r].nm.toLowerCase()).join(', ')}. Son técnicos modestos con un año de contrato; puedes cambiarlos en Club → Staff.`});}
  const mo=dateOf(S.t).getUTCMonth()+1;
  if([4,5,6].includes(mo)){const v=H.filter(s=>s.ce<=1&&s.av!==S.Y);if(v.length){v.forEach(s=>{s.av=S.Y;});
    inbox({ty:'staffce',title:v.length===1?`${v[0].nm} acaba contrato`:`${v.length} técnicos acaban contrato`,body:`${v.map(s=>`${s.nm} (${STAFF_ROLES[s.role].nm}, nivel ${s.ab})`).join(', ')}. Sin renovar se irán el 30 de junio.`,ids:v.map(s=>s.id),exp:dayOf(S.Y+1,6,29),soft:true,ch:[{k:'all',l:'Renovar 2 años'},{k:'no',l:'Decidir en Club → Staff'}]});}}
  /* cada tres semanas entran y salen candidatos */
  if(S.staff.mt==null||S.t-S.staff.mt>=21){S.staff.mt=S.t;const M=S.staff.market,base=staffBase(c),cap=staffCap(c);M.forEach(s=>{delete s.nw;});
    for(let i=0;i<5&&M.length>8;i++)M.splice(ri(0,M.length-1),1);
    const falta=Object.keys(STAFF_ROLES).filter(r=>!M.some(s=>s.role===r));
    while(M.length<17){const r=falta.shift()||pick(Object.keys(STAFF_ROLES).concat('scout','scout')),s=genStaff(r,clamp(Math.round(base+1+gauss()*2+(Math.random()<.12?3:0)),3,cap));s.nw=1;M.push(s);}
    M.sort((a,b)=>b.ab-a.ab);}
}
MSG_TYPES.staffce=['Staff','warn'];DECISIONS.push('staffce');
respond=(f=>function(id,key){const m=S.inbox.find(x=>x.id===id);if(!m||m.done||m.ty!=='staffce')return f(id,key);m.done=true;let n=0;if(key==='all')m.ids.forEach(i=>{if(!renuevaStaff(i,2))n++;});save();return key==='all'?`${n} renovado${n===1?'':'s'}.`:'Puedes renovarlos en Club → Staff.';})(respond);
refreshStaffMarket=(f=>function(){f.apply(this,arguments);S.staff.mt=S.t;S.staff.market.forEach(s=>{s.nw=1;});const c=userClub();
  /* leyendas: jugadores tuyos que se han retirado y quieren seguir en el fútbol */
  (S.leyendas||[]).slice(0,3).forEach(L=>{const r=L.pos==='GK'?'gk':pick(['asst','tech','youth','scout']),s=genStaff(r,clamp(Math.round(staffBase(c)+ri(0,3)),4,18));Object.assign(s,{nm:L.n,nat:L.nat,age:L.age,leg:1,nw:1});S.staff.market.unshift(s);});S.leyendas=[];})(refreshStaffMarket);
endSeason=(f=>function(){
  const c=userClub(),v=c?c.players.map(i=>S.players[i]).filter(p=>p&&p.age>=33):[];
  if(S.staff)S.staff.hired.forEach(s=>{s.age++;});
  const r=f.apply(this,arguments);S.leyendas=(S.leyendas||[]).concat(v.filter(p=>p.where==='retired').map(p=>({n:p.name,nat:p.nat,age:p.age,pos:p.pos})));
  if(S.leyendas.length&&userClub()){const L=S.leyendas.slice();refreshStaffMarket();inbox({ty:'info',title:`${L[0].n} quiere seguir en el club`,body:`${L.map(x=>x.n).join(', ')} se ${L.length>1?'retiran y quieren':'retira y quiere'} entrar en tu cuerpo técnico. Está entre los candidatos de Club → Staff.`});}
  return r;})(endSeason);
staffCard=function(s,mode){
  const R=STAFF_ROLES[s.role],own=mode==='own',act=S.staff.hired.find(x=>x.role===s.role),d=!own&&s.role!=='scout'?s.ab-(act?act.ab:3):null,tope=s.ab>=stTope(s),curso=s.trained===userYear();
  return `<div class="stf ${own&&s.ce<=1?'fin':''}"><div class="stfh">${ic(R.ic,'lg')}<div><b>${esc(s.nm)}</b><small>${R.nm} · ${NAT[s.nat]?NAT[s.nat].nm:s.nat} · ${s.age} años</small></div><span class="stfn" aria-label="Nivel ${s.ab} de 20"><b>${s.ab}</b><i style="--p:${s.ab*5}%"></i></span></div>
   <p>${staffFx(s)}${s.role==='scout'?` · actual ${s.ja}, potencial ${s.jp}, adaptación ${s.ad}`:''}</p>
   ${own?`<div class="stfx"><i style="--p:${tope?100:Math.min(100,s.xp||0)}%"></i><small>${tope?`Tope de ${userClub().tier}ª división`:`${Math.floor(s.xp||0)} % para nivel ${s.ab+1}`}</small></div>`:''}
   <div class="stfe">${s.leg?'<span class="est good">Leyenda del club</span>':''}${!own&&s.nw?'<span class="est good">Nuevo</span>':''}${d!=null?`<span class="est ${d>0?'good':d<0?'bad':''}">${d>0?'+'+d:d===0?'Igual':d} ${act?`frente a ${esc(act.nm)}`:'frente al puesto vacío'}</span>`:''}${own?`<span class="est ${s.ce<=1?'warn':''}">${s.ce<=1?'Acaba contrato en junio':`Contrato: ${s.ce} años`}</span>`:''}<span class="est">${EUR(s.w)}/sem${own?'':` · prima ${EUR(s.w*4)}`}</span></div>
   <div class="stfa">${own?`<button class="btn sm ${s.ce<=1?'pri':''}" data-act="srenew" data-id="${s.id}" ${s.ce>=4?'disabled':''}>Renovar +2</button><button class="btn sm" data-act="strain" data-id="${s.id}" ${curso||tope?'disabled':''}>${curso?'Curso hecho':`Curso ${EUR(trainCost(s))}`}</button><button class="btn sm danger" data-act="fire" data-id="${s.id}">Despedir</button>`:`<button class="btn sm pri" data-act="hire" data-id="${s.id}">Contratar</button>`}</div></div>`;
};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="srenew"]');if(!b||!S)return;e.stopImmediatePropagation();const s=S.staff.hired.find(x=>x.id===+b.dataset.id);if(!s)return;ask(`¿Renovar a ${s.nm} dos años más por ${EUR(stSueldo(s))} a la semana?`,()=>{const er=renuevaStaff(s.id,2);toast(er||'Renovado.');save();},'Renovar');},true);

/* ---------- 3. objetivos a la medida del club y de su momento ---------- */
const media14=c=>nivelReal(c);
const puestoReal=c=>{const l=S.leagues[c.lg].ids.map(i=>[i,nivelReal(S.clubs[i])*.75+S.clubs[i].skill*.25]).sort((a,b)=>b[1]-a[1]);return l.findIndex(x=>x[0]===c.id)+1;};
const EXPORTA=['PT','NL','BE','AR','BR','DK','AT','CH','SC','PL','GR'],GASTA=['SA','QA','US'];
/* quién es el club */
function perfilClub(c){
  const L=S.leagues[c.lg],n=L.ids.length,porRep=L.ids.map(i=>S.clubs[i]).sort((a,b)=>b.rep-a.rep).findIndex(x=>x.id===c.id)+1,h=hsh(c.name)%100,real=puestoReal(c);
  if(c.phil==='cantera')return ['cantera','Un club que vive de su cantera'];if(c.phil==='fichajes')return ['ambicioso','Un proyecto que quiere crecer a golpe de talonario'];
  if(c.tier===1&&c.rep>=80&&porRep<=3&&real<=3)return ['gigante','Un gigante: aquí solo vale ganar'];
  if(c.tier===1&&porRep<=Math.ceil(n*.35)&&real>n*.55)return ['dormido','Un grande venido a menos que no se resigna'];
  if(c.tier>1&&c.sk0!=null&&porRep<=2&&c.hist.titles>0)return ['dormido','Un histórico que no quiere estar en esta división'];
  if(GASTA.includes(c.cc)&&c.tier===1&&porRep<=6)return ['ambicioso','Hay dinero y prisa por figurar'];
  if(c.tier===1&&porRep<=Math.ceil(n*.4))return ['europeo','Un club acostumbrado a mirar hacia arriba'];
  if(h<26||EXPORTA.includes(c.cc)&&h<50)return EXPORTA.includes(c.cc)?['vendedor','Un club que compra joven, forma y vende bien']:['cantera','Un club con orgullo de cantera'];
  if(c.tier>=3)return ['modesto','Un club humilde donde cada euro cuenta'];
  if(real>n*.7)return ['modesto','Un club pequeño que pelea contra presupuestos mayores'];
  return ['estable','Un club serio que crece paso a paso'];
}
/* en qué momento está */
function momentoClub(c){
  const last=lastHere(c),L=S.leagues[c.lg],n=L.ids.length,sq=c.players.map(i=>S.players[i]).filter(Boolean),edad=sq.reduce((s,p)=>s+p.age,0)/Math.max(1,sq.length),m=[],real=puestoReal(c);
  if(!last)m.push(['llegada','acabas de llegar']);
  if(last&&last.champion&&!last.mv)m.push(['campeon','defiendes el título']);
  if(last&&last.mv==='up')m.push(['ascenso','el equipo acaba de ascender']);
  if(last&&last.mv==='down')m.push(['descenso','el descenso todavía duele']);
  if(last&&!last.mv&&!last.champion&&last.pos!=null&&S.objR&&last.pos>S.objR+3)m.push(['crisis','el año pasado no se cumplió']);
  if(last&&last.pos<=4&&!last.champion&&!last.mv&&c.tier===1)m.push(['cerca',`el ${last.pos}º puesto supo a poco`]);
  if(c.budget<wageBill(c)*8||(c.caja||0)<0)m.push(['deuda','las cuentas aprietan']);
  if(c.budget>wageBill(c)*60)m.push(['rico','hay dinero para reforzarse']);
  if(edad>=27.6)m.push(['viejo','la plantilla se hace mayor']);
  if(edad<=23.8)m.push(['joven','la plantilla es muy joven']);
  if(real<=2)m.push(['favorito','tienes de las mejores plantillas de la liga']);
  const sin=(S.mgr.hist||[]).filter(h=>h.club===c.name&&h.pos!=null);if(c.tier===1&&sin.length>=3&&!sin.slice(-3).some(h=>h.champion))m.push(['sequia','llevan años sin ganar la liga']);
  return m;
}
const IMP=['Deseable','Importante','Imprescindible'];
Object.assign(GOALS,{
  sincesion:{w:x=>0,t:()=>1,txt:()=>'',val:()=>0,tip:''},
  capitan:{w:x=>x.sq.some(p=>p.age>=30)?1:0,t:x=>Math.round(x.m*.7),txt:v=>`Dar regularidad: que 5 jugadores jueguen ${v}+ partidos`,val:x=>{const l=x.sq.map(p=>p.ap||0).sort((a,b)=>b-a);return l[4]||0;},tip:'Una columna vertebral estable da resultados.'},
  oro:{w:x=>2,t:x=>2,txt:v=>`Que ${v} jugadores aprendan una habilidad nueva`,val:x=>new Set((S.psl||[]).filter(q=>q.t>=x.st.t0&&x.c.players.includes(q.pid)).map(q=>q.pid)).size,tip:'Míralo en Equipo → Entrenamiento.'},
  valor:{w:x=>2,t:x=>Math.round(x.value*1.12/1e5)*1e5,txt:v=>`Que la plantilla valga ${EUR(v)} o más`,val:x=>x.value,fmt:EUR,tip:'Jóvenes con minutos, y no vender barato.'},
  renueva:{w:x=>x.sq.filter(p=>p.ce<=expY(p)&&p.ovr>=x.c.skill-6).length>=2?3:0,t:x=>1,txt:v=>`Que solo se marche libre ${v} jugador importante como mucho`,val:x=>x.sq.filter(p=>p.ce<=expY(p)&&!p.pre&&p.ovr>=x.c.skill-6).length,max:true,tip:'Renueva en Equipo → Contratos.'}
});
/* qué pide cada club y cada momento */
const PIDE={gigante:{gf:4,cs:3,streak:3,home:2,scorer:2},dormido:{derby:3,home:4,pts:3,signing:3},ambicioso:{signing:6,valor:5,scorer:3},europeo:{pts:3,gf:3,cs:2,streak:3},vendedor:{sales:7,grow:5,valor:3,oro:3},cantera:{u21:8,grow:5,oro:3},modesto:{home:4,wages:3,cs:3,ga:3},estable:{pts:3,capitan:4,ga:2,oro:2}},
 PIDE_M={llegada:{capitan:3,home:2},campeon:{streak:3,gf:3},ascenso:{home:5,ga:4},descenso:{streak:4,gf:4,wages:3},crisis:{home:4,ga:3,derby:3},cerca:{gf:3,scorer:3},deuda:{wages:8,sales:8},rico:{signing:5},viejo:{rejuv:10,u21:4},joven:{grow:7,oro:4},favorito:{streak:3,gf:3},sequia:{gf:2,signing:3}},
 PORQ={sales:'las cuentas lo necesitan',wages:'la masa salarial pesa demasiado',rejuv:'la plantilla se hace mayor',u21:'la afición quiere ver a los de casa',grow:'hay talento joven por pulir',signing:'hay dinero para reforzar',home:'en casa hay que hacerse fuertes',ga:'se encaja demasiado',derby:'la ciudad no perdona el derbi',gf:'la grada quiere goles',scorer:'hace falta una referencia arriba',streak:'el equipo necesita creérselo',valor:'el club quiere crecer también en valor',oro:'se busca que los jugadores mejoren aquí',renueva:'no se puede perder gratis a los buenos',pts:'la regularidad manda',cs:'los equipos campeones no encajan',assist:'el juego tiene que fluir',capitan:'se quiere una base reconocible',cont:'el escaparate internacional es ahora'};
genObjectives=function(){
  const c=userClub();if(!c||c.lg==null){S.obj={};return;}
  if(typeof ensureRival==='function')ensureRival();
  const lg=S.leagues[c.lg],n=lg.ids.length,L=LG_BY_CC[c.cc],baja=!(L.closed&&c.tier===1)&&!(L.closed),last=lastHere(c),r=puestoReal(c),[pk,ptx]=perfilClub(c),M=momentoClub(c),has=k=>M.some(x=>x[0]===k),safe=baja?n-L.ud-1:n-3;
  /* objetivo de liga: tu plantilla real, lo que es el club y lo que pasó el año pasado */
  let e=r*.62+(last&&last.pos!=null&&!last.mv?last.pos:r)*.38;
  e+={gigante:-1.5,dormido:-2,ambicioso:-1,europeo:-.5,vendedor:.7,cantera:.7,modesto:1.2,estable:0}[pk]+(has('campeon')?-1:0)+(has('crisis')?-.5:0)+(has('deuda')?1:0)+(has('rico')?-1:0)+(has('llegada')?.6:0);
  let rank,txt;
  if(c.tier===1){
    if(has('ascenso')&&e>4){rank=safe;txt='Consolidarse en la categoría: evitar el descenso';}
    else if(e<=1.7){rank=1;txt=has('campeon')?'Revalidar el título de liga':'Ganar la liga';}
    else if(e<=3.2){rank=has('campeon')?2:3;txt=has('campeon')?'Defender el título hasta el final: entre los 2 primeros':'Pelear la liga: entre los 3 primeros';}
    else if(e<=6.5){rank=Math.max(4,Math.round(e));txt=`Puestos altos: entre los ${rank} primeros`;}
    else if(e<=n*.62){rank=Math.round(n/2);txt='Acabar en la mitad alta de la tabla';}
    else if(e<=n*.78){rank=Math.max(Math.round(n*.68),3);txt=`Temporada tranquila: ${rank}º o mejor`;}
    else{rank=safe;txt=baja?'Evitar el descenso':'No acabar en los últimos puestos';}
    if(L.lig&&rank<=8&&n>=12){const t4=rank<=3;rank=t4?4:8;txt=t4?'Liguilla entre los 4 primeros y pelear el título':'Clasificar a la Liguilla (entre los 8 primeros)';}
  }else if(L.closed){rank=e<=3?3:e<=n/2?Math.round(n/2):n-3;txt=rank===3?'Terminar entre los 3 primeros':rank===Math.round(n/2)?'Acabar en la mitad alta de la tabla':'No acabar en los tres últimos puestos';}
  else{
    if(has('descenso')||pk==='dormido'||e<=2.6){rank=L.ud;txt=has('descenso')?'Recuperar la categoría: ascender':pk==='dormido'?'El sitio de este club está más arriba: ascender':'Ascender de categoría';}
    else if(e<=6.5){rank=Math.min(6,L.ud+3);txt=`Pelear el ascenso: entre los ${rank} primeros`;}
    else if(e<=n*.62){rank=Math.round(n*.5);txt='Acabar en la mitad alta de la tabla';}
    else{rank=safe;txt=c.tier<LG_BY_CC[c.cc].t.length?'Evitar el descenso':'Evitar la zona baja de la tabla';}
  }
  rank=clamp(rank,1,n);S.objR=rank;
  S.obj={rank,rtxt:txt,youth:pk==='cantera'?2:0,fin:has('deuda'),cup:copaMeta(pk,M),phil:c.phil||null,pk,ptx,por:M.slice(0,3).map(x=>x[1]),imp:{rank:2}};
  S.obj.lg=c.lg;S.obj.st={streak:0,best:0,homeL:0,cs:0,derbyW:0,sales:0,t0:S.t,ov0:Object.fromEntries(c.players.map(i=>[i,S.players[i].ovr]))};
  const x=goalCtx(),prev=S.objPrev||[],W=k=>{let v=(+GOALS[k].w(x)||0);if(v<=0)return 0;v*=.45;v+=(PIDE[pk]||{})[k]||0;M.forEach(m=>{v+=(PIDE_M[m[0]]||{})[k]||0;});return v*(prev.includes(k)?.35:1)*rnd(.8,1.2);};
  const pool=Object.keys(GOALS).map(k=>[k,W(k)]).filter(g=>g[1]>0).sort((a,b)=>b[1]-a[1]),out=[],no=new Set();
  const twin={ga:['cs'],cs:['ga'],pts:['streak'],streak:['pts'],gf:['scorer'],scorer:['gf'],sales:['wages'],wages:['sales'],u21:['grow'],grow:['u21','valor'],valor:['grow']};
  for(const [k,w] of pool){if(out.length>=3)break;if(no.has(k))continue;out.push({k,v:GOALS[k].t(x),i:w>=9||k==='cont'?1:0});(twin[k]||[]).forEach(z=>no.add(z));}
  if(S.obj.youth&&out.some(g=>g.k==='u21'))S.obj.youth=0;
  S.obj.list=out;S.objPrev=out.map(g=>g.k);S.obj.hechos={};
};
/* copa: se pide una ronda que exista de verdad en el cuadro */
function copaMeta(pk,M){
  const c=userClub(),T=S.tn&&S.tn['cup:'+c.cc];if(!T||!T.rounds.length)return null;
  const l=S.clubs.filter(x=>x.cc===c.cc).sort((a,b)=>nivelReal(b)-nivelReal(a)),rk=l.findIndex(x=>x.id===c.id)+1,R=T.rounds.map(r=>r.m),N=R.length;
  /* si todos ganaran lo que deben, ¿a qué ronda llega el puesto rk? */
  let i=0;while(i<N-1&&R[i+1]>=rk)i++;
  if(pk==='gigante'||pk==='dormido')i++;if(pk==='modesto'||M.some(m=>m[0]==='deuda'))i--;i=clamp(i,1,N);
  if(i>=N)return {out:1,txt:'Ganar la copa'};const rd=T.rounds[i];return {out:rd.m,txt:`Llegar a ${({'Final':'la final','Semifinales':'semifinales','Cuartos de final':'cuartos de final','Octavos de final':'octavos de final'})[rd.nm]||rd.nm.toLowerCase()} de la copa`};
}
/* ronda alcanzada, sigas vivo o no: el objetivo se marca en cuanto llegas */
userCupOut=function(){
  const c=userClub(),T=c&&S.tn&&S.tn['cup:'+c.cc];if(!T)return 99;if(T.champion===c.id)return 1;if(T.out[c.id]!=null)return T.out[c.id];
  let m=99;T.rounds.forEach(r=>{if(r.ties&&r.ties.some(t=>t.a===c.id||t.b===c.id))m=Math.min(m,r.m);});return m;
};
function copaEstado(){
  const c=userClub(),o=S.obj&&S.obj.cup,T=c&&S.tn['cup:'+c.cc];if(!o||!T)return null;const x=T.out[c.id],ok=userCupOut()<=o.out;
  return {ok,fail:!ok&&x!=null,txt:T.champion===c.id?'Campeón':x!=null?`Eliminado en ${roundNameBySize(T,x)}`:`Sigues vivo: ${(T.rounds.find(r=>!r.done)||{nm:''}).nm.toLowerCase()}`};
}
function objetivos(){
  const c=userClub(),o=S.obj;if(!c||!o||!o.rank)return [];const lg=leagueOf(c.id),T=lg.tab[c.id],pos=posOf(c.id),fin=lg.rd>=lg.sched.length,out=[];
  out.push({k:'rank',imp:2,t:o.rtxt,s:T.p?(fin?`Terminaste ${pos}º`:`Ahora ${pos}º`):'La temporada no ha empezado',ok:fin&&T.p>0&&pos<=o.rank,fail:fin&&pos>o.rank,va:T.p>0&&pos<=o.rank,p:T.p?clamp((lg.ids.length-pos)/Math.max(1,lg.ids.length-o.rank),0,1):0});
  const q=copaEstado();if(q)out.push({k:'cup',imp:o.pk==='gigante'||o.pk==='dormido'?1:0,t:o.cup.txt,s:q.txt,ok:q.ok,fail:q.fail});
  if(o.youth){const d=youthDebuts();out.push({k:'youth',imp:1,t:`Dar 5+ partidos a ${o.youth} canteranos`,s:`${d} de ${o.youth}`,ok:d>=o.youth,p:d/o.youth});}
  goalState().forEach((g,i)=>{const L=o.list[i]||{},G=GOALS[g.k],x=G.max;out.push({k:g.k,imp:L.i||0,t:g.txt,s:g.prog,tip:g.tip,por:PORQ[g.k],ok:g.ok&&(!x||fin||g.k==='cont'),va:g.ok&&x&&T.p>0,fail:!g.ok&&fin,p:x?null:clamp((G.val(goalCtx())||0)/Math.max(1,L.v),0,1)});});
  if(o.fin)out.push({k:'fin',imp:1,t:'Cerrar el curso sin números rojos',s:`${EUR(c.budget)} para fichar`,ok:false,va:c.budget>=0,fail:false});
  return out;
}
function objetivosHTML(){
  const o=S.obj||{},l=objetivos();if(!l.length)return '';
  return sect('Objetivos')+(o.ptx?`<div class="objp"><b>${esc(o.ptx)}</b>${(o.por||[]).length?`<span>Este año: ${esc(o.por.join(', '))}.</span>`:''}</div>`:'')+`<div class="objs">${l.sort((a,b)=>b.imp-a.imp).map(x=>`<div class="ob9 ${x.ok?'ok':x.fail?'no':''}"><span class="ck ${x.ok?'ok':x.fail?'no':''}">${x.ok?ic('check','sm'):x.fail?ic('x','sm'):''}</span><div><small class="i${x.imp}">${IMP[x.imp]}</small><b>${esc(x.t)}</b><span class="sub">${esc(x.s)}${x.va&&!x.ok?' · <em class="good">vas cumpliendo</em>':''}</span>${x.p!=null&&!x.ok&&!x.fail?`<div class="b9 ${x.va?'good':''}"><i style="width:${Math.round(x.p*100)}%"></i></div>`:''}${x.por&&!x.ok?`<span class="sub">Te lo piden porque ${esc(x.por)}.${x.tip?' '+esc(x.tip):''}</span>`:''}${['rank','cup','youth'].includes(x.k)?objGuide(x.k):''}</div></div>`).join('')}</div>`;
}
vHome=(f=>function(){const h=f.apply(this,arguments);if(!userClub())return h;const a=h.indexOf(sect('Objetivos')),b=h.indexOf('<div class="sect',a+30);return a<0?h:h.slice(0,a)+objetivosHTML()+(b<0?'':h.slice(b));})(vHome);
/* lo que ya no se puede perder se celebra en el momento */
function objetivosDia(){
  const o=S.obj;if(!o||!o.rank)return;o.hechos=o.hechos||{};
  objetivos().forEach(x=>{if(!x.ok||o.hechos[x.k]||x.k==='rank')return;if(GOALS[x.k]&&GOALS[x.k].max&&x.k!=='cont')return;o.hechos[x.k]=S.t;const c=userClub(),n=[2,4,6][x.imp];c.board=clamp(c.board+n,0,100);S.mgr.rep=clamp(S.mgr.rep+.5,5,98);
    inbox({ty:'info',title:'Objetivo cumplido',body:`${x.t}. La directiva toma nota: +${n} de confianza.`});});
}
dayTick=(f=>function(){const r=f.apply(this,arguments);if(S.user!=null&&S.t%2===0)objetivosDia();return r;})(dayTick);
mSummary=(f=>function(){let h=f.apply(this,arguments);const m=S.summary,u=m&&m.user;if(!u)return h;
  if(!u.yTarget)h=h.replace(/<div class="obj"><span class="ck (ok|no)">(?:(?!<div class="obj">)[^])*?<b>Canteranos con minutos<\/b><div class="sub">[^<]*<\/div><\/div><\/div>/,'');
  if(m.cupTxt)h=h.replace(/(<div class="obj"><span class="ck (?:ok|no)">(?:(?!<div class="obj">)[^])*?<b>Presupuesto positivo)/,`<div class="obj"><span class="ck ${m.cupOk?'ok':'no'}">${m.cupOk?ic('check','sm'):ic('x','sm')}</span><div><b>${esc(m.cupTxt)}</b></div></div>$1`);
  return h;})(mSummary);
leagueClose=(f=>function(sum,sel){const c=userClub(),t=c&&sel(c.cc)&&S.obj&&S.obj.cup?S.obj.cup.txt:null;f.apply(this,arguments);if(t&&sum.cupOk!=null)sum.cupTxt=t;})(leagueClose);

/* ---------- 4. banquillos: te llaman si lo haces bien ---------- */
const prestigio=()=>S.mgr.rep;
/* cuánto por encima (o por debajo) de lo esperado va tu equipo: -1 a 1 */
function rendimiento(){
  const c=userClub();if(!c)return 0;const lg=leagueOf(c.id),n=lg.ids.length,h=(S.mgr.hist||[]).slice(-2).filter(x=>x.pos!=null);
  let v=0;if(lg.rd>=8)v+=(Math.min(S.obj&&S.obj.rank||n/2,puestoReal(c)+1)-posOf(c.id))/n*2+(posOf(c.id)===1?.35:0);
  v+=(c.form5||[]).reduce((s,x)=>s+(x==='W'?.05:x==='L'?-.06:0),0);h.forEach(x=>{v+=x.champion?.3:x.mv==='up'?.3:x.mv==='down'?-.3:x.pos<=x.n*.3?.1:0;});return clamp(v,-1,1);
}
function clubesInteresados(n,alza){
  const m=S.mgr,cur=userClub(),rep=m.rep,home=m.cc,v=rendimiento(),techo=rep+4+Math.max(0,v)*12+(alza||0),vis=new Set((S.mgr.dijeNo||[]).filter(x=>S.t-x.t<330).map(x=>x.id));
  const val=c=>c.rep*.7+(45+(c.skill-70)*2.3)*.3*(c.tier===1?1:.8);
  const l=S.clubs.filter(c=>(!cur||c.id!==cur.id)&&!vis.has(c.id)&&c.rep<=techo&&c.rep>=(cur?Math.max(rep-14,Math.min(cur.rep,rep)-4):rep-24)&&(c.cc===home||sameLang(c.cc,home)||rep>=42)&&!S.inbox.some(q=>q.ty==='jobOffer'&&!q.done&&q.cid===c.id));
  /* prefieren llamarte los que están sin entrenador o descontentos con el suyo, y los de tu país */
  return l.map(c=>[c,val(c)+(!c.mg?14:underPressure(c)?9:0)+(c.cc===home?8:sameLang(c.cc,home)?4:0)+(cur&&c.cc===cur.cc?4:0)+rnd(0,16)]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
}
function ofertaBanquillo(c,por){
  const pf=perfilClub(c),pos=S.leagues[c.lg].rd>4?`, ahora ${posOf(c.id)}º`:'';S.mgr.ofT=S.t;
  jobMsg(c,`${c.name} te quiere en su banquillo`,`${por} Juega en ${S.leagues[c.lg].nm} (${LG_BY_CC[c.cc].nm})${pos}. ${pf[1]}. Presupuesto para fichar: ${EUR(c.budget)}.`);
}
jobOffersSeason=function(sum){
  const cur=userClub(),u=sum&&sum.user,v=rendimiento();if(!S.mgr)return;
  let n;if(!cur)n=3;else if(u)n=u.champion?3:u.rankOk?(v>.15?2:Math.random()<.75?1:0):v>.35?1:0;else n=0;
  clubesInteresados(n,u&&u.champion?6:0).forEach(c=>ofertaBanquillo(c,u&&u.champion?'Han seguido tu título de cerca.':u?'Les ha gustado tu temporada.':'Saben que estás libre.'));
  if(!cur&&!S.inbox.some(m=>m.ty==='jobOffer'&&!m.done))S.clubs.filter(c=>c.rep<=S.mgr.rep+4).sort((a,b)=>b.rep-a.rep).slice(0,3).forEach(c=>ofertaBanquillo(c,'Te ofrecen volver a entrenar.'));
};
function banquillosSemana(){
  if(!S.mgr)return;const cur=userClub(),d=S.t-(S.mgr.ofT==null?-60:S.mgr.ofT);
  if(!cur){if(d>=14&&!S.inbox.some(m=>m.ty==='jobOffer'&&!m.done))clubesInteresados(2).forEach(c=>ofertaBanquillo(c,'Buscan entrenador y han pensado en ti.'));return;}
  if(S.inbox.some(m=>m.ty==='jobOffer'&&!m.done)||d<56)return;const v=rendimiento();if(v<.12)return;
  if(Math.random()<.05+v*.16){const c=clubesInteresados(1)[0];if(c)ofertaBanquillo(c,!c.mg?'Se han quedado sin entrenador y eres su primera opción.':underPressure(c)?'Su entrenador está en la cuerda floja y te sondean.':'Siguen tus resultados y quieren adelantarse a los demás.');}
}
respond=(f=>function(id,key){const m=S.inbox.find(x=>x.id===id);if(m&&!m.done&&m.ty==='jobOffer'&&key==='reject'){S.mgr.dijeNo=(S.mgr.dijeNo||[]).concat({id:m.cid,t:S.t}).slice(-20);}return f(id,key);})(respond);

/* ---------- 5. cambio de club: tu historia viaja contigo, los papeles del club se quedan ---------- */
function etapaCierra(c,motivo){
  const m=S.mgr,E=m.etapas=m.etapas||[],de=m.desde!=null?m.desde:(E.length?E[E.length-1].hasta:dayOf(m.start||2026,7,1)),r=(S.mres||[]).filter(x=>x.h===c.id||x.a===c.id);
  const gan=r.filter(x=>(x.h===c.id?x.hg-x.ag:x.ag-x.hg)>0).length,emp=r.filter(x=>x.hg===x.ag).length,tl=(S.tlog||[]);
  const mejor=c.players.map(i=>S.players[i]).filter(p=>p&&((p.car||{}).pj||0)+((p.ss||{}).pj||0)>0).map(p=>({n:p.name,pj:((p.car||{}).pj||0)+((p.ss||{}).pj||0),g:((p.car||{}).g||0)+((p.ss||{}).g||0)})).sort((a,b)=>b.g-a.g)[0]||null;
  E.push({cid:c.id,club:c.name,cc:c.cc,de,hasta:S.t,pj:r.length,g:gan,e:emp,p:r.length-gan-emp,motivo,fich:tl.filter(x=>x.k==='in').length,vent:tl.filter(x=>x.k==='out').length,mejor,tit:palmares().filter(t=>t.cid===c.id).length,grads:(S.hist.grads||[]).filter(g=>g.cid==null||g.cid===c.id)});
}
/* lo propio del club se queda en el club */
function dejaClub(c,motivo){
  etapaCierra(c,motivo);
  if(S.ac){S.ac.loans.concat(S.ac.list).forEach(id=>{const p=S.players[id];if(!p)return;p.loan=null;p.int=false;p.known=true;if(p.ovr>=clubQ(c)-14&&c.players.length<26){p.where='first';p.club=c.id;p.w=Math.max(300,Math.round(wageOf(p)*.7/100)*100);p.ce=Math.max(p.ce,S.Y+1);if(!c.players.includes(id))c.players.push(id);}else{p.where='free';p.club=null;p.fa=S.t;if(!S.free.includes(id))S.free.push(id);}});S.ac.loans=[];S.ac.list=[];}
  c.players.forEach(i=>{const p=S.players[i];if(p){delete p.tl;delete p.nb;delete p.ll;delete p.rolP;delete p.promise;delete p.plan;delete p.psE;closeStats(p);delete p.car;p.h=0;}});
  Object.values(S.players).forEach(p=>{if(p.pre&&p.pre.cid===c.id)delete p.pre;});
  Object.assign(S,{neg:{},prep:{},memo:{},tlog:[],finH:[],ledger:[],trainRep:[],psl:[],mres:[],lastRes:null,chal:null,lastYouth:null,yp:null,dd:null,fundCond:null,objPrev:[],objR:null,cap:null,press:null,pre:null,trial:undefined,sty:undefined,celebrate:[],midMsg:false,leyendas:[]});
  S.hist.grads=[];S.reports=[];if(S.scout){S.scout.miss={};S.scout.deliv=[];}
  /* mensajes del club anterior fuera; lo personal se queda */
  S.inbox=S.inbox.filter(m=>['jobOffer','ntjob','season','duen'].includes(m.ty)||/^Logro|Has sido|Nuevo rango|Balón de Oro|Gala/.test(m.title));
  c.incRef=0;c.formOut=null;c.preB=null;
}
takeJob=(f=>function(cid){const old=userClub();if(old)dejaClub(old,'Cambio de banquillo');f(cid);S.mgr.desde=S.t;S.mgr.ofT=S.t;const c=userClub();c.form=formationReport(cid)[0].fk;UI.prev=null;
  inbox({ty:'info',title:`Bienvenido a ${c.name}`,body:`${(S.obj&&S.obj.ptx)||''}. Lo primero que te piden: ${S.obj&&S.obj.rtxt?S.obj.rtxt.toLowerCase():'competir'}.`});save();})(takeJob);
sackUser=(f=>function(why){const c=userClub();if(c)dejaClub(c,/dimi/i.test(why)?'Dimisión':'Despido');return f.apply(this,arguments);})(sackUser);
promote=(f=>function(pid){const r=f(pid),g=S.hist.grads;if(!r&&g&&g.length)g[g.length-1].cid=S.user;return r;})(promote);
/* todos los títulos, con el club donde los ganaste */
function palmares(){
  const m=S.mgr,out=[];if(!m)return out;const por=(Y,cid)=>(m.hist||[]).some(h=>h.club===(S.clubs[cid]||{}).name&&h.Y===Y);
  const conLig=h=>(h.tier||1)===1&&LG_BY_CC[h.cc]&&LG_BY_CC[h.cc].lig&&(S.hist.tn||[]).some(t=>t.mg&&t.id.startsWith('lig:'+h.cc)&&t.Y===h.Y);
  (m.hist||[]).filter(h=>h.champion&&!conLig(h)).forEach(h=>{const c=S.clubs.find(x=>x.name===h.club);out.push({Y:h.Y,cal:h.cal,k:'liga',id:`liga-${h.cc}-${h.tier||1}`,nm:h.lg,cc:h.cc,club:h.club,cid:c?c.id:null});});
  (S.hist.tn||[]).filter(t=>t.mg||(t.mg==null&&(por(t.Y,t.cid)||(S.user===t.cid&&t.Y>=S.Y&&!(m.etapas||[]).length)))).forEach(t=>t.id.startsWith('lig:')?out.push({Y:t.Y,cal:t.cal,k:'liga',id:`liga-${t.id.split(':')[1]}-1`,nm:t.nm,cc:t.id.split(':')[1],club:(S.clubs[t.cid]||{}).name||t.champ,cid:t.cid}):out.push({Y:t.Y,cal:t.cal,k:t.id.startsWith('cup:')?'copa':'cont',id:t.id,nm:t.nm,cc:t.id.startsWith('cup:')?t.id.slice(4):null,club:(S.clubs[t.cid]||{}).name||t.champ,cid:t.cid}));
  return out.sort((a,b)=>b.Y-a.Y);
}
crown=(f=>function(T){const n=(S.hist.tn||[]).length;f(T);const l=S.hist.tn||[];if(l.length>n)l[l.length-1].mg=T.champion===S.user&&S.user!=null?1:0;})(crown);

weeklyTick=(f=>function(){const r=f.apply(this,arguments);if(S.user!=null){habilidadesSemana();staffSemana();}banquillosSemana();if(typeof logrosSemana==='function')logrosSemana();return r;})(weeklyTick);
/* torneo internacional: la ronda pedida es la que dice el texto (antes se exigía una más y nunca se marcaba) */
const RONDA_L={4:'semifinales',8:'cuartos de final',16:'octavos de final'};
GOALS.cont=Object.assign({},GOALS.cont,{t:()=>{const T=myCont(),k=contStage(T)[1],w=/semi/.test(k)?4:/cuartos/.test(k)?8:16,R=T.rounds.map(r=>r.m);return R.includes(w)?w:R.length?Math.max(...R):16;},
  txt:v=>{const T=Object.values(S.tn||{}).find(T=>T.kind==='cont'&&T.teams&&T.teams.includes(S.user)&&T.n>4);return `Llegar a ${RONDA_L[v]||'la fase eliminatoria'}${T?' de la '+T.nm:' del torneo internacional'}`;},fmt:v=>v>=99?'fase inicial':RONDA_L[v]||(v===2?'final':'eliminatorias')});
goalState=(f=>function(){const l=S.obj&&S.obj.list;if(l)l.forEach(g=>{if(g.k!=='cont')return;if(!g.r2){g.r2=1;if(S.obj.pk==null&&g.v<=16)g.v=Math.min(16,g.v*2);}if(!g.tx)g.tx=GOALS.cont.txt(g.v);});
  return f().map(x=>{if(x.k!=='cont')return x;const g=l.find(q=>q.k==='cont'),b=S.obj.st.contBest||99;return {...x,txt:g.tx||x.txt,prog:b>=99?'Todavía en la fase inicial':`Has llegado a ${GOALS.cont.fmt(b)}`};});})(goalState);
