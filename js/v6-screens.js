"use strict";
/* ================= «Consola Matchday» · fases 2 a 6: pantallas ================= */
const reduceMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const sect=(t,extra,cls)=>`<div class="sect ${cls||''}"><h2>${t}</h2>${extra||''}</div>`;
/* ---------- tablas: en pantallas estrechas se apilan, sin desplazamiento lateral ni datos ocultos ---------- */
function stackTables(root){
  if(!root)return;
  root.querySelectorAll('table').forEach(t=>{
    t.classList.remove('stack');const box=t.parentElement;if(!box||!box.clientWidth||t.scrollWidth<=box.clientWidth+1)return;
    const head=[...t.querySelectorAll('tr:first-child th')].map(x=>x.textContent.trim());
    t.querySelectorAll('tr').forEach(tr=>[...tr.children].forEach((td,i)=>{if(td.tagName==='TD')td.setAttribute('data-l',head[i]||'');}));
    t.classList.add('stack');
  });
}
/* ---------- MATCHDAY: portada del día ---------- */
vHome=function(){
  const c=userClub();if(!c)return vCareer();
  const lg=leagueOf(c.id),nm=nextUserMatch(),w=winInfo(c.cc,S.t);
  const all=S.inbox.filter(m=>!m.done&&DECISIONS.includes(m.ty)).sort((a,b)=>((a.exp||1e9)-(b.exp||1e9))||((a.soft?1:0)-(b.soft?1:0))),pending=all.slice(0,4);
  const form=`<div class="form" aria-label="Forma reciente">${(c.form5||[]).slice(-5).map(x=>`<i class="${x}">${x==='W'?'G':x==='D'?'E':'P'}</i>`).join('')||'<span class="sub">Sin partidos</span>'}</div>`;
  const stage=!lg.sched[0]||S.t<lg.sched[0].t?'Pretemporada':lg.rd>=lg.sched.length?'Liga terminada':`Jornada ${Math.min(lg.rd+1,lg.sched.length)} de ${lg.sched.length}`;
  let h='';
  if(nm||S.pend){
    const m=S.pend?{h:S.pend.h,a:S.pend.a,t:S.pend.t,label:S.pend.nm?S.pend.nm+' · '+S.pend.rn:lg.nm+' · J'+(lg.rd+1)}:nm,home=m.h===c.id,opp=S.clubs[home?m.a:m.h],H=home?c:opp,A=home?opp:c,rep=oppReport(opp.id);
    const r=ratings(c.id,lineup(c.id),home),o=ratings(opp.id,lineup(opp.id),!home),edge=(r.att+r.mid+r.def)/3-(o.att+o.mid+o.def)/3;
    const cmp=(l,a,b)=>`<div class="cmp"><b>${Math.round(a)}</b><div><span>${l}</span><div class="cmpbar"><i style="width:${clamp(a/(a+b)*100,20,80)}%"></i></div></div><b>${Math.round(b)}</b></div>`;
    h+=`<section class="poster" style="--h:${kitColors(H,A)[0]};--a:${kitColors(H,A)[1]}"><div class="kicker">${esc(m.label||lg.nm)} · ${fmtD(m.t,true)}${opp.id===c.rival?' · <em>Derbi</em>':''}</div>
      <div class="vsline"><div>${crest(H,76)}<b>${esc(H.name)}</b></div><span>VS</span><div>${crest(A,76)}<b>${esc(A.name)}</b></div></div>
      <div class="verdict ${edge>=1.5?'good':edge<=-1.5?'bad':''}">${edge>=1.5?'Llegas como favorito':edge<=-1.5?'El rival es superior':'Duelo igualado'}</div>
      ${opp.id===c.rival?`<div class="sub" style="text-align:center">Historial del derbi: ${derbyHTML()}</div>`:''}
      ${[['Ataque','att'],['Medio','mid'],['Defensa','def']].map(([l,k])=>home?cmp(l,r[k],o[k]):cmp(l,o[k],r[k])).join('')}
      <div class="analyst"><span class="tagline">Informe del analista</span><p>${rep.l1}<br>${rep.l2}<br>Peligro: <b>${esc(sname(rep.top))}</b></p></div></section>`;
  }else{
    const first=lg.sched[0],over=first&&lg.rd>=lg.sched.length;
    h+=`<section class="poster" style="--h:${c.c1};--a:${c.c2}"><div class="kicker">${over?'Temporada '+userSeasonLabel():'Pretemporada '+userSeasonLabel()}</div><div class="headline">${over?'Liga terminada':first?Math.max(0,first.t-S.t)+' días para debutar':'Sin calendario'}</div>
      <p class="sub">${over?'El nuevo curso se prepara el 1 de julio.':first?lg.nm+' arranca el '+fmtD(first.t,true)+'.':''} ${w.open?`El mercado cierra en ${w.left} días.`:''}</p></section>`;
  }
  const pos=posOf(c.id),played=lg.tab[c.id].p>0,o=S.obj,deb=youthDebuts();
  const kpi=(l,v,s,cls)=>`<div><span>${l}</span><b class="${cls||''}">${v}</b><small>${s}</small></div>`;
  h+=`<div class="databar">${kpi('Posición',played?pos+'º':'—',lg.tab[c.id].pts+' pts')}${kpi('Directiva',Math.round(c.board)+'%',c.board<30?'en riesgo':'confianza',c.board<30?'bad':'')}${kpi('Salarios',EUR(wageBill(c)),'límite '+EUR(wageLimit(c)))}${kpi('Reputación',Math.round(c.rep),'mánager '+Math.round(S.mgr.rep))}</div>
    <div class="formline"><span><b>${stage}</b> · ${w.open?`mercado abierto (${w.left} d)`:'mercado cerrado'}</span>${form}</div>`;
  if(pending.length)h+=sect('Tu decisión',`<button class="btn sm ghost" data-act="inbox">Ver todas (${all.length})</button>`,'gold')+`<div class="dlist">${pending.map(m=>msgHTML(m)).join('')}</div>`;
  if(S.nt)h+=ntPanel();
  if(S.dd&&S.dd.open)h+=sect('Deadline Day',`<button class="btn sm pri" data-act="ddopen">Volver al evento</button>`,'gold')+`<p class="sub">Son las ${DD_HOURS[S.dd.step]}. El mercado cierra a las 23:59.</p>`;
  if(S.pre&&S.pre.res&&S.t-(lg.sched[0]?lg.sched[0].t:0)<30)h+=sect('Pretemporada',`<span class="chip">${esc(S.pre.res.opt)}</span>`)+`<p class="sub">${S.pre.res.games.length?esc(S.pre.res.games.join(' · ')):'Trabajo físico'}${S.pre.res.prize?' · premio '+EUR(S.pre.res.prize):''} · moral de la primera jornada ${S.pre.res.moral>=0?'+':''}${S.pre.res.moral.toFixed(1)}</p>`;
  if(S.chal&&S.chal.state==='active')h+=sect('Reto vivo',`<span class="chip gold">${EUR(S.chal.rew)}</span>`)+`<div class="kv"><span>${esc(S.chal.t)}</span><b>${S.chal.prog}/${S.chal.need}</b></div><p class="sub">Partidos jugados: ${S.chal.played}${S.chal.kind==='unb'?'':'/'+S.chal.games}. Sin castigo si no lo logras.</p>`;
  const nw=S.news.slice(0,4),day=t=>dateOf(t).toLocaleDateString('es',{day:'numeric',month:'short',timeZone:'UTC'});
  h+=sect('La portada')+(nw.length?`<article class="front"><time>${day(nw[0].t)}</time><h3>${esc(nw[0].txt)}</h3></article>${nw.slice(1).map(x=>`<div class="news"><span class="w">${day(x.t)}</span><span>${esc(x.txt)}</span></div>`).join('')}`:'<div class="empty">Sin novedades.</div>');
  h+=sect('Agenda')+`<div class="strip">${calEvents().map(e=>`<div class="day ${e.k}"><span>${dateOf(e.t).toLocaleDateString('es',{weekday:'short',timeZone:'UTC'})}</span><b>${dateOf(e.t).getUTCDate()}</b><span>${dateOf(e.t).toLocaleDateString('es',{month:'short',timeZone:'UTC'})}</span><i>${esc(e.a)}</i><span>${e.b}</span></div>`).join('')}</div>`;
  const obj=(ok,t,s,g)=>`<div class="obj"><span class="ck ${ok?'ok':''}">${ok?ic('check','sm'):''}</span><div><b>${t}</b><div class="sub">${s}</div>${objGuide(g)}</div></div>`;
  h+=sect('Objetivos')+obj(played&&pos<=o.rank,esc(o.rtxt||''),played?`Ahora ${pos}º · <span class="${pos<=o.rank?'good':'warn'}">${pos<=o.rank?'en camino':'por debajo del objetivo'}</span>`:'La temporada no ha empezado','rank')
    +(o.youth?obj(deb>=o.youth,`Dar minutos a ${o.youth} canteranos`,`${deb}/${o.youth} con 5+ partidos en el primer equipo`,'youth'):'')+(typeof goalsHTML==='function'?goalsHTML():'')
    +(o.cup?obj(userCupOut()<=o.cup.out,esc(o.cup.txt),(()=>{const T=S.tn['cup:'+c.cc];if(!T)return '';const x=T.out[c.id];return T.champion===c.id?'¡Campeón!':x!=null?'Eliminado en '+roundNameBySize(T,x):'Sigues en la copa';})(),'cup'):'')
    +(c.budget<wageBill(c)*8?obj(c.budget>=0,'Mantener el presupuesto en positivo',EUR(c.budget)+' disponibles','fin'):'');
  const st=userTournStatus();
  if(st.length)h+=sect('Competiciones',`<button class="btn sm ghost" data-act="goto" data-v="league:cups">Ver copas</button>`)+st.map(x=>`<div class="kv"><span>${esc(x.nm)}</span><b class="${x.ok?'':'mute'}">${esc(x.st)}</b></div>`).join('');
  h+=sect(esc(lg.nm),`<button class="btn sm ghost" data-tab="league">Tabla completa</button>`)+miniTable(lg,c.id,5);
  h+=sect('Radar de cantera',`<button class="btn sm ghost" data-tab="acad">Ver todo</button>`)+radarList();
  return h;
};
/* ---------- EQUIPO: el entrenamiento tiene su propia pestaña y la plantilla abre en tarjetas ---------- */
UI.f.cards=true;
const TRAIN=[['bal','Equilibrado','Un poco de todo'],['fit','Físico','Condición y aguante'],['def','Defensa','Orden atrás'],['mid','Medio','Control y pase'],['att','Ataque','Definición']];
const _v6Team=vTeam;
vTeam=function(){
  const tabs=[['squad','Plantilla'],['lineup','Alineación'],['train','Entrenamiento'],['stats','Estadísticas'],['contracts','Contratos']];
  const old=subnav('team',[['squad','Plantilla'],['stats','Estadísticas'],['lineup','Alineación'],['contracts','Contratos']]);
  if(UI.sub.team==='train'){
    const c=userClub(),cur=c.train||'bal';
    return subnav('team',tabs)+sect('Foco de la semana')+`<div class="focus">${TRAIN.map(([k,l,d],i)=>`<button class="${cur===k?'on':''}" data-act="train" data-v="${k}" aria-pressed="${cur===k}"><span>${i+1}</span><b>${l}</b><small>${d}</small></button>`).join('')}</div>`+trainReportHTML();
  }
  let h=_v6Team.apply(this,arguments);
  return h.replace(old,subnav('team',tabs));
};
/* ---------- ficha de jugador a pantalla completa ---------- */
const _v6Player=mPlayer;
mPlayer=function(pid){
  const p=S.players[pid],h=_v6Player(pid);if(!p)return h;
  const cl=p.club!=null&&S.clubs[p.club];
  const band=`<div class="pband ${tierOf(midOvr(p))}" style="--h:${cl?cl.c1:'var(--acc)'}"><div class="povr">${showOvr(p)}<span>${p.sp?SPL[p.sp]:POSL[p.pos]}</span></div><div class="pid">${cl?crest(cl,44):''}<span>${flag(p.nat,14)} ${NAT[p.nat].nm} · ${p.age} años</span></div></div>`;
  return h.replace('<div class="box wide"','<div class="box wide sheet"').replace('<div class="grid g2"',band+'<div class="grid g2"');
};
/* ---------- partido: gol a pantalla completa y cierre ---------- */
function goalCelebration(e){
  const ms=UI.ms,M=ms&&ms.M,p=e.pid!=null&&S.players[e.pid],box=document.querySelector('#modalRoot .mbox');
  if(!M||!p||!box||ms.done)return;
  box.querySelectorAll('.golazo').forEach(x=>x.remove());
  const tm=h=>M.tc?(h?M.tc.h:M.tc.a):S.clubs[h?M.hid:M.aid],T=tm(e.home),mine=(e.home?'h':'a')===ms.side;
  const g=(M.goals||[]).filter(x=>x.pid===e.pid).length;
  const react=mine?(g>=3?'¡Triplete para la historia!':g===2?'¡Doblete! La grada se viene abajo':e.m>=85?'¡Sobre la hora! Locura total':'El estadio estalla'):(e.m>=85?'Jarro de agua fría al final':'Toca reaccionar');
  const d=document.createElement('button');d.type='button';d.className='golazo '+(mine?'mine':'rival');d.style.setProperty('--h',T.c1);d.style.setProperty('--hi',lum(T.c1)>0.4?'#111':'#fff');
  d.setAttribute('aria-label',`Gol de ${p.name}. Toca para seguir`);
  d.innerHTML=`<span class="gtag">${esc(T.name)}</span><strong>¡GOL!</strong><span class="gscore">${M.hg}<i>-</i>${M.ag}</span><span class="gwho">${esc(p.name)} · ${e.m}'</span><span class="greact">${react}</span><small>Toca para seguir</small>`;
  box.appendChild(d);
  setTimeout(()=>{
    const resume=!!UI.mt&&!ms.paused;if(resume){clearInterval(UI.mt);UI.mt=null;}
    let done=false;const end=()=>{if(done)return;done=true;d.remove();if(resume&&UI.ms===ms&&!ms.done&&!ms.paused&&!M.keyPending)startTimer();};
    d.addEventListener('click',ev=>{ev.stopPropagation();end();});setTimeout(end,reduceMotion()?1600:3000);
  },0);
}
const _v6Feed=feedAdd;
feedAdd=function(e){_v6Feed.apply(this,arguments);if(e.t==='goal')goalCelebration(e);};
const _v6End=endMatchUI;
endMatchUI=function(){
  const ms=UI.ms;if(!ms||ms.done)return;
  const c=userClub(),M=ms.M,league=!M.nt&&!M.youth&&!(S.pend&&S.pend.kind==='tn'),jug=league&&c?leagueOf(c.id).tab[c.id].p:0,before=league&&c?posOf(c.id):null;
  _v6End.apply(this,arguments);
  document.querySelectorAll('.golazo').forEach(x=>x.remove());
  const panel=document.getElementById('mPanel');if(!panel)return;
  const my=ms.side==='h'?M.hg:M.ag,op=ms.side==='h'?M.ag:M.hg,res=my>op?['Victoria','good']:my<op?['Derrota','bad']:['Empate',''];
  let mvp=null;[true,false].forEach(home=>(home?M.H:M.A).xi.forEach(x=>{if(!x.p||x.p.id<0)return;const r=playerRating(M,x,home);if(!mvp||r>mvp.r)mvp={p:x.p,r};}));
  let tab='';if(before){const now=posOf(c.id);tab=!jug?`Arrancas la liga ${now}º`:now<before?`Subes del ${before}º al ${now}º`:now>before?`Bajas del ${before}º al ${now}º`:`Sigues ${now}º`;tab+=` con ${leagueOf(c.id).tab[c.id].pts} puntos`;}
  panel.insertAdjacentHTML('afterbegin',`<div class="ftime ${res[1]}"><span>Final del partido</span><strong>${res[0]}</strong><b>${M.hg} - ${M.ag}</b>${mvp?`<div>MVP · ${esc(mvp.p.name)} · <em>${mvp.r.toFixed(1)}</em></div>`:''}${tab?`<div>${tab}</div>`:''}</div>`);
  const body=document.getElementById('mBody');if(body){const live=document.querySelector('.mtabs [data-v="live"]');if(live&&ms.tab&&ms.tab!=='live')live.click();body.scrollTop=0;}
};
/* ---------- cambios visibles: presupuesto, posición y confianza ---------- */
function announce(){
  const c=userClub();if(!c){UI.prev=null;return;}
  const now={cid:c.id,slot:S.slot,cash:c.budget,pos:leagueOf(c.id).tab[c.id].p?posOf(c.id):0,board:Math.round(c.board)},was=UI.prev;UI.prev=now;
  if(!was||was.cid!==now.cid||was.slot!==now.slot)return;
  const out=[];
  if(now.cash!==was.cash)out.push([now.cash>was.cash,`Presupuesto ${now.cash>was.cash?'+':'−'}${EUR(Math.abs(now.cash-was.cash))}`]);
  if(now.pos&&was.pos&&now.pos!==was.pos)out.push([now.pos<was.pos,`Posición ${was.pos}º → ${now.pos}º`]);
  if(now.board!==was.board)out.push([now.board>was.board,`Directiva ${now.board>was.board?'+':''}${now.board-was.board}`]);
  if(!out.length)return;
  document.querySelectorAll('.deltas').forEach(x=>x.remove());
  const d=document.createElement('div');d.className='deltas';d.setAttribute('role','status');d.innerHTML=out.map(([up,t])=>`<span class="${up?'up':'dn'}">${t}</span>`).join('');
  document.body.appendChild(d);setTimeout(()=>d.remove(),2800);
}
const _v6Shell=_render;
_render=function(){
  _v6Shell.apply(this,arguments);
  const app=document.querySelector('#app .app');
  if(app){app.dataset.ch=chOf(UI.tab).k;announce();}
  stackTables(document.getElementById('app'));
};
const _v6Modal=renderModal;
renderModal=function(){_v6Modal.apply(this,arguments);if(UI.m&&UI.m.type!=='match')stackTables(document.getElementById('modalRoot'));};
const _v6Tab=renderMatchTab;
renderMatchTab=function(){_v6Tab.apply(this,arguments);stackTables(document.getElementById('mt-extra'));};
let _rz;window.addEventListener('resize',()=>{clearTimeout(_rz);_rz=setTimeout(()=>{stackTables(document.getElementById('app'));stackTables(document.getElementById('modalRoot'));},150);});
/* ---------- carrera: carné del mánager ---------- */
const _v6Car=vCareer;
vCareer=function(){
  const h=_v6Car.apply(this,arguments);if(UI.sub.career!=='profile'||!userClub())return h;
  const c=userClub(),card=`<div class="pband gold" style="--h:${c.c1};margin:12px -14px"><div class="povr">${Math.round(S.mgr.rep)}<span>Reputación</span></div><div class="pid">${crest(c,52)}<span><b>${esc(S.mgr.name)}</b> · ${palmares().length} título${palmares().length===1?'':'s'}</span></div></div>`;
  const i=h.indexOf('</div>')+6;return h.slice(0,i)+card+h.slice(i);
};
