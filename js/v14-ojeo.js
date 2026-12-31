"use strict";
/* ================= ojeo para la cantera =================
   Los ojeadores buscan chicos de 15 a 18 años. Encuentran sobre todo chavales sin club, de escuelas y canchas de barrio,
   y también juveniles de otros clubes que vendrían. Para el primer equipo está el mercado. */
const OJ_MAX=18,ojChico=p=>!!p&&p.club==null&&p.age<=OJ_MAX&&(p.where==='ojeo'||p.where==='pool');
const ojLista=()=>{const c=S.scout.chicos||(S.scout.chicos=[]);return c;};
/* un juvenil con club solo se negocia si los dos mercados están abiertos */
const ojAbierto=p=>p.club!=null&&S.clubs[p.club]&&openToday(userClub().cc)&&openToday(S.clubs[p.club].cc);
/* quién entra en la búsqueda de un país: solo los nacidos ahí (en sus clubes también juegan extranjeros) */
function ojeoDe(nat){
  const b=userClub().budget,l=ojLista().map(i=>S.players[i]).filter(p=>p&&p.where==='ojeo'&&p.nat===nat);
  playersOfCountry(nat).forEach(p=>{if(!p||p.nat!==nat||p.age>OJ_MAX||p.club===S.user||p.where==='retired')return;
    if(p.club==null)l.push(p);else if(ojAbierto(p)&&p.ovr<=66&&!p.lo&&!p.pre&&askOf(p).fee<=b&&!interes(p).no)l.push(p);});
  return l;
}
Object.assign(SC_TESTS,{age:(p,m)=>p.age<=Math.min(OJ_MAX,m.maxAge||OJ_MAX),val:()=>true,only:()=>true,ovr:()=>true});
const ojArregla=m=>{if(!m.nz&&m.found&&!m.region){const ok=i=>{const p=S.players[i];return p&&p.nat===m.nat&&p.age<=OJ_MAX;};m.found=m.found.filter(ok);m.pending=(m.pending||[]).filter(ok);m.nz=1;}m.maxAge=Math.min(OJ_MAX,m.maxAge||OJ_MAX);m.maxVal=0;m.only='all';m.minOvr=0;return m;};
/* un chico nuevo de ese país; con filtros exigentes el ojeador descarta a muchos antes de avisarte */
function ojNace(m,s){
  const N=NAT[m.nat]||{yq:1},jp=s.jp||6,cs=hasLeague(m.nat)?ciudades(m.nat):[];
  for(let k=0;k<((m.minPot||0)>=78?3:(m.sp&&m.sp!=='ALL')?4:1);k++){
    const r=Math.random()/(.6+(N.yq||1)*.4),pot=r<.018+jp*.0012?ri(85,94):r<.13+jp*.004?ri(77,85):r<.5?ri(69,77):ri(60,69);
    if(pot<(m.minPot||0))continue;
    const age=ri(15,Math.min(OJ_MAX,m.maxAge||OJ_MAX)),pos=m.sp&&m.sp!=='ALL'&&lineOf(m.sp)?lineOf(m.sp):m.pos&&m.pos!=='ALL'?m.pos:pick(['GK','DEF','DEF','DEF','MID','MID','MID','FWD','FWD']);
    const ovr=clamp(Math.round(36+(age-15)*3.5+(pot-70)*.2+gauss()*3),30,62),p=mkPlayer(pos,ovr,age,age,m.nat,null,{});
    Object.assign(p,{ovr,ovr0:ovr,pot:Math.max(pot,ovr+6),age,a:attrs(pos,ovr),w:300,ce:S.Y+3,where:'ojeo',club:null,oj:S.t+ri(63,126),vc:pick(['Escuela de barrio','Equipo escolar','Torneo municipal','Fútbol sala','Cancha de barrio'])+(cs.length?' de '+pick(cs):'')});
    if(m.sp&&m.sp!=='ALL'&&p.sp!==m.sp&&!(p.alt||[]).includes(m.sp)){if(k<3)continue;p.sp=m.sp;}
    if(p.pot>=82&&typeof givePs==='function')try{givePs(p);}catch(e){}
    S.players[p.id]=p;ojLista().push(p.id);return p;
  }
  return null;
}
/* si recorre una región, el informe se llama como la región: trae chicos de varios países */
deliverReport=(f=>function(s,o){
  const m=S.scout.miss[s.id],rec=f.apply(this,arguments);
  if(m&&m.region&&!rec.follow){rec.reg=m.region;const x=S.inbox[0],a=NAT[o.nat].nm;if(x&&x.rep===rec.id){x.title=x.title.replace(a,REGIONS[m.region]);x.body=x.body.replace(a,REGIONS[m.region]);}}
  return rec;})(deliverReport);
/* los chicos no esperan para siempre: otro club se los lleva */
function ojLimpia(){
  if(!S.scout)return;const fuera=new Set();
  S.scout.chicos=ojLista().filter(i=>{const p=S.players[i];if(!p||p.where!=='ojeo')return false;if(S.t<p.oj&&p.age<=OJ_MAX)return true;fuera.add(i);
    if(S.short.includes(i))inbox({ty:'info',title:`${p.name} ya tiene club`,body:`Seguías a este chico, pero ${p.age>OJ_MAX?'ya pasó la edad de cantera':'otro equipo se lo llevó antes'}.`});return false;});
  if(!fuera.size)return;
  S.short=S.short.filter(i=>!fuera.has(i));S.reports=S.reports.filter(r=>!fuera.has(r.pid));
  Object.values(S.scout.miss||{}).forEach(m=>{if(fuera.has(m.follow))m.follow=null;['found','pending'].forEach(k=>{if(m[k])m[k]=m[k].filter(i=>!fuera.has(i));});});
  fuera.forEach(i=>{delete S.players[i];delete S.know[i];if(S.kq)delete S.kq[i];});
}
scoutWeek=(f=>function(){
  if(!userClub())return f.apply(this,arguments);ojLimpia();
  scoutsList().forEach(s=>{const m=S.scout.miss[s.id];if(!m)return;ojArregla(m);if(m.follow||ojLista().length>120)return;
    const kn=(s.kn&&s.kn[m.nat])||3,x=(.45+(kn+s.ja)/26)*(1+facN('data')*.15);for(let k=Math.floor(x)+(Math.random()<x%1?1:0);k>0;k--)ojNace(m,s);});
  return f.apply(this,arguments);})(scoutWeek);
emptyReason=(f=>function(m,all,match){
  if(match.length)return f.apply(this,arguments);
  return m.minPot>=78?`Nadie en ${NAT[m.nat].nm} llega al potencial ${m.minPot} que pides. Son muy raros: baja el mínimo o dale más semanas.`:f.apply(this,arguments);})(emptyReason);
/* precio: ayuda a la familia y a su escuela, según el tamaño de tu club y lo que promete */
function chicoPide(p){const v=midPot(p);return Math.max(2000,Math.round(40*Math.pow(wageBill(userClub()),.62)*(v>=85?5:v>=80?2.6:v>=74?1.4:1)*(p.age>=17?1.2:1)/1e3)*1e3);}
estFee=(f=>function(p){return ojChico(p)&&S.user!=null?chicoPide(p):f(p);})(estFee);
clubLabel=(f=>function(p){return p.where==='ojeo'?p.vc:f(p);})(clubLabel);
function fichaChico(id){
  const p=S.players[id],c=userClub();if(!ojChico(p))return 'Ya no está disponible.';
  if(acadFree()<=0)return 'La cantera está llena: libera, asciende o cede a alguien.';
  const x=chicoPide(p);if(c.budget<x)return `Te faltan ${EUR(x-c.budget)} de presupuesto.`;
  const k=S.know[id]||0;doSigning(p,{fee:x,years:3,dest:'acad'});S.scout.chicos=ojLista().filter(i=>i!==id);delete p.oj;p.known=k>=90;p.wk=Math.max(p.wk||0,Math.round(k/9));
  if(S.neg)delete S.neg[id];return null;
}
/* la comparación es con tu cantera, no con el once */
const ojMedia=()=>{const l=S.ac.list.map(i=>S.players[i]).filter(Boolean);return l.length?Math.round(l.reduce((s,p)=>s+midPot(p),0)/l.length):68;};
scoutGrade=(f=>function(p){
  if(p.age>OJ_MAX||p.club===S.user)return f(p);
  const pot=midPot(p),k=S.know[p.id]||0,med=ojMedia(),fee=estFee(p),d=pot-med,sc=d*2;
  if(fee>userClub().budget)return {l:'Fuera de presupuesto',cls:'warn',score:sc,why:`Cuesta ${EUR(fee)} y tienes ${EUR(userClub().budget)}.`};
  if(pot>=84&&k>=60)return {l:'Perla: fíchalo',cls:'good',score:sc+20,why:'Muy pocos chicos llegan a ese techo.'};
  if(d>=6)return k<60?{l:'Promete',cls:'info',score:sc,why:'Pide el informe completo antes de decidir.'}:{l:'Fichar para la cantera',cls:'good',score:sc,why:`Su potencial está ${d} puntos sobre la media de tu cantera (${med}).`};
  if(d>=0)return {l:'Buena alternativa',cls:'info',score:sc,why:`Está al nivel de tu cantera (media ${med}).`};
  return {l:'No mejora lo que tienes',cls:'',score:sc,why:`Tu cantera promedia ${med} de potencial.`};})(scoutGrade);
/* ---------- pantallas ---------- */
const ojBtn=(p,cl)=>{const lleno=acadFree()<=0;return ojChico(p)?`<button class="btn pri ${cl||'sm'}" data-act="ojficha" data-id="${p.id}" ${lleno?'disabled':''}>${lleno?'Cantera llena':'Fichar'}</button>`
  :ojAbierto(p)?`<button class="btn pri ${cl||'sm'}" data-act="ojoferta" data-id="${p.id}" ${lleno?'disabled':''}>${lleno?'Cantera llena':'Negociar con su club'}</button>`:'<span class="chip">Mercado cerrado</span>';};
const ojQueda=p=>p.oj?Math.max(1,Math.ceil((p.oj-S.t)/7)):0;
scoutCard=(f=>function(pid){
  const p=S.players[pid];if(!p||p.age>OJ_MAX||p.where==='retired'||p.club===S.user)return p?f(pid):'';
  const g=scoutGrade(p),k=S.know[pid]||0,on=S.short.includes(pid),q=ojQueda(p),kv=(l,v,c)=>`<div><span>${l}</span><b class="${c||''}">${v}</b></div>`;
  let at='';if(k>=50&&p.a){const r=ATTL[p.pos==='GK'?'gk':'out'].map((n,i)=>[n,p.a[i]]).sort((a,b)=>b[1]-a[1]);at=`<p class="sub">Fuerte en <b>${r[0][0]}, ${r[1][0]}</b> · flojo en ${r[r.length-1][0]} · ${traitOf(p)}</p>`;}
  return `<article class="scard v-${g.cls||'mute'}" data-act="player" data-id="${pid}" tabindex="0"><header><div class="mc-ovr ${tierOf(midOvr(p))} ${seen(p).e1===0?'':'rg'}"><b>${showOvr(p)}</b><small>${p.sp?SPL[p.sp]:POSL[p.pos]}</small></div>
    <div class="sc-id"><b class="ellip">${esc(p.name)}</b><span class="ellip">${flag(p.nat,11)} ${p.age} años · ${esc(clubLabel(p))}</span></div><button class="sc-star ${on?'on':''}" data-act="short" data-id="${pid}" aria-pressed="${on}" aria-label="Seguir">${ic('star','sm')}</button></header>
    <div class="sc-facts">${kv('Potencial',showPot(p),'gold')}${kv('Cuesta',EUR(estFee(p)))}${kv(q?'Se decide en':'Juega en',q?`${q} sem.`:esc(p.club!=null?S.clubs[p.club].short:NAT[p.nat].nm))}</div>
    <p class="sc-verdict"><b>${g.l}.</b> ${g.why}</p>${at}<div class="sc-know"><span>Conocimiento</span><div class="wbar"><i style="width:${k}%"></i></div><span>${Math.round(k)}%</span></div>
    <footer>${k<100?`<button class="btn sm" data-act="followm" data-id="${pid}">Informe completo</button>`:''}${ojBtn(p)}</footer></article>`;})(scoutCard);
/* informes anteriores a la 9.2.1: fuera los extranjeros que se colaron */
function ojViejos(){if(S.scout.nz)return;S.scout.nz=1;(S.scout.deliv||[]).forEach(r=>{if(r.follow||r.reg)return;const n=r.pids.length;r.pids=r.pids.filter(i=>{const p=S.players[i];return !p||p.age>OJ_MAX||p.nat===r.nat;});if(n&&!r.pids.length)r.note='Este informe traía extranjeros por un error y se vació. Tu ojeador sigue buscando.';});
  S.reports=S.reports.filter(r=>{const p=S.players[r.pid];return !p||p.age>OJ_MAX||p.nat===r.nat||S.short.includes(r.pid);});}
const ojTabla=l=>l.length?`<div class="eqt" role="table" style="--n:3;--w:56px"><div class="eqr eqh ojh"><span>Chico</span><span>Nivel</span><span>Pot.</span><span>Cuesta</span></div>${l.map(p=>`<div class="eqr" role="row" data-act="player" data-id="${p.id}">${posTag(p.pos,p)}<span class="eqn"><b>${esc(shortName(p,16))}</b><small>${flag(p.nat,11)} ${p.age} años${ojQueda(p)&&ojQueda(p)<=3?', se va':''}</small></span><span class="eqc">${showOvr(p)}</span><span class="eqc gold">${showPot(p)}</span><span class="eqc">${EUR(estFee(p))}</span></div>`).join('')}</div>`:'';
vScout=(f=>function(){
  ojViejos();
  const s0=S.short,r0=S.reports,t0=playerTable,ok=i=>{const p=S.players[i];return p&&p.age<=OJ_MAX&&p.club!==S.user&&p.where!=='retired';};
  let h;try{S.short=s0.filter(ok);S.reports=r0.filter(r=>ok(r.pid));playerTable=l=>ojTabla(l)||'<div class="empty">Todavía no hay nadie con esos filtros.</div>';h=f.apply(this,arguments);}finally{S.short=s0;S.reports=r0;playerTable=t0;}
  h=h.replace(/Lista corta \((\d+)\)/,'Seguidos ($1)').replace('<h2>Lista corta</h2><span class="sub">Se guarda aunque cambies de pantalla</span>','<h2>Chicos que sigues</h2>').replace('Añade jugadores con la estrella desde cualquier ficha o informe.','Toca la estrella de un chico para seguirlo. Te avisaremos si otro club se lo lleva.').replace('No, solo jóvenes','No');
  const libres=acadFree();
  return h.replace('</div>',`</div><p class="ojp ${libres?'':'no'}">${libres?`Tu cantera tiene <b>${libres} plaza${libres===1?'':'s'} libre${libres===1?'':'s'}</b>.`:'<b>Tu cantera está llena.</b> Libera, asciende o cede a alguien para poder fichar.'}</p>`);})(vScout);
mMission=function(){
  const sc=scoutsList(),M=ojArregla(UI.mis||(UI.mis={}));M.every=M.every||2;
  const seg=(l,act,it,cur)=>`<div class="field"><label>${l}</label><div class="seg setseg">${it.map(([v,t])=>`<button class="${cur===v?'on':''}" aria-pressed="${cur===v}" data-act="${act}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
  const sel=(id,l,op,cur)=>`<div class="field"><label for="${id}">${l}</label><select id="${id}">${op.map(([v,t])=>`<option value="${v}" ${String(cur)===String(v)?'selected':''}>${t}</option>`).join('')}</select></div>`;
  return modalShell('Buscar para la cantera',sel('ms_sc','Ojeador',sc.map(s=>[s.id,`${esc(s.nm)} · nivel ${s.ab} · conoce ${NAT[M.nat||'ES']?Math.round(s.kn[M.nat||'ES']||0):0}/20`]),M.sid)
   +sel('ms_nat','Nación',NATS.map(n=>[n[0],`${n[1]} (${REGIONS[n[2]]})`]),M.nat)
   +sel('ms_reg','Recorrer una región entera',[['','No, solo la nación elegida']].concat(Object.entries(REGIONS)),M.region||'')
   +seg('Posición','mspos',['ALL','GK','DEF','MID','FWD'].map(k=>[k,k==='ALL'?'Todas':POSL[k]]),M.pos||'ALL')
   +sel('ms_sp','Posición concreta',[['ALL','Cualquiera']].concat(Object.keys(SPL).map(k=>[k,SPL[k]+' · '+SPN[k]])),M.sp||'ALL')
   +seg('Edad máxima','msage',[[16,'16'],[17,'17'],[18,'18']],M.maxAge)+seg('Potencial mínimo','mspot',[[0,'Cualquiera'],[70,'70+'],[78,'78+'],[85,'85+']],M.minPot||0)
   +seg('Informe cada','msevery',[[1,'1 sem'],[2,'2 sem'],[4,'4 sem']],M.every)+seg('Duración','msdur',[[0,'Sin límite'],[4,'4 sem'],[8,'8 sem'],[16,'16 sem']],M.dur||0)
   +`<p class="sub">Busca chicos de 15 a 18 años. Cuanto más pidas, menos encontrará. Rinde mejor en los países que conoce y viajar lejos cuesta más.</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="mclose">Cancelar</button><button class="btn pri" data-act="msdo">Enviar ojeador</button></div>`,'settings');
};
/* ficha de un chico sin club: se ficha directo, sin negociación */
mPlayer=(f=>function(pid){
  const p=S.players[pid];let h=f.apply(this,arguments);if(!ojChico(p)||S.user==null)return h;
  h=h.replace(/<button[^>]*data-act="(prepdd|pre)"[^>]*>[^]*?<\/button>/g,'').replace(/<button[^>]*data-act="offer"[^>]*>[^]*?<\/button>/,()=>`<button class="btn pri" data-act="ojficha" data-id="${pid}" ${acadFree()<=0?'disabled':''}>${acadFree()<=0?'Cantera llena':`Fichar para la cantera · ${EUR(chicoPide(p))}`}</button>`);
  return h.replace(/<div class="kv"><span>(Contrato|Salario|Valor)<\/span>[^]*?<\/div>/g,'').replace('<span>Club</span>','<span>Juega en</span>');})(mPlayer);
/* un joven de 18 o menos puede ir a la cantera también si está libre */
openOffer=(f=>function(pid){
  const p=S.players[pid],ac=UI.ojAc===pid;UI.ojAc=null;f.apply(this,arguments);if(!p||p.age>OJ_MAX||!UI.offer)return;
  const n=negGet(pid);if(acadFree()<=0)return;
  if(p.where==='free'&&!n.dead){
    if(n.stage==='club')UI.offer.res=negClub(pid,{fee:0,sellOn:0,bonus:0},'acad');
    if(!n.ojd){n.ojd=1;(n.terms=n.terms||{}).dest='acad';}UI.offer.dest=n.terms&&n.terms.dest||'first';renderModal();}
  else if(ac){UI.offer.dest='acad';renderModal();}})(openOffer);
mOffer=(f=>function(pid){
  let h=f.apply(this,arguments);const id=pid!=null?pid:UI.m&&UI.m.pid,p=S.players[id];if(!p||p.where!=='free'||p.age>OJ_MAX||acadFree()<=0||typeof h!=='string'||h.includes('data-act="ofdest"'))return h;
  const n=negGet(id);if(n.stage!=='player')return h;const d=(n.terms&&n.terms.dest)||'first',b=(v,l)=>`<button class="${d===v?'on':''}" aria-pressed="${d===v}" data-act="ofdest" data-v="${v}">${l}</button>`;
  return h.replace('<div class="money"><label>Años de contrato',`<div class="money"><label>Destino</label><div class="seg">${b('acad','Cantera')}${b('first','Primer equipo')}</div></div><div class="money"><label>Años de contrato`);})(mOffer);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act="ojficha"],[data-act="ojoferta"]');if(!b||!S||S.user==null)return;e.stopImmediatePropagation();e.preventDefault();const id=+b.dataset.id,p=S.players[id];if(!p||b.disabled)return;
  if(b.dataset.act==='ojoferta'){UI.ojAc=id;openOffer(id);return;}
  ask(`¿Fichar a ${p.name} (${p.age} años) para la cantera por ${EUR(chicoPide(p))}? Sale de tu presupuesto de fichajes.`,()=>{const er=fichaChico(id);toast(er||`${p.name} ya es de tu cantera.`);save();render();},'Fichar');
},true);
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="ofdest"]');if(!b||!S||!UI.m||UI.m.pid==null)return;const p=S.players[UI.m.pid];if(p&&p.where==='free'&&S.neg&&S.neg[p.id]&&S.neg[p.id].terms){
  if(b.dataset.v==='first'&&userClub().players.length>=27){e.stopImmediatePropagation();e.preventDefault();toast('Plantilla completa (27): solo cabe en la cantera.');return;}S.neg[p.id].terms.dest=b.dataset.v;}},true);
