"use strict";
/* ================= control del tiempo, economía, estadísticas de liga y mercado según la ventana ================= */

/* ---------- avanzar el tiempo a tu ritmo ---------- */
const ADV_LABEL={day:'Avanzar 1 día',event:'Hasta el próximo aviso',match:'Hasta el partido'};
function advMain(){
  const c=userClub(),p=pref('adv','auto');
  if(p!=='auto')return p;
  return c&&winOpen(c.cc,S.t)?'day':'match';
}
actionBar=function(){
  const c=userClub();let nx;
  if(S.pend){const h=S.clubs[S.pend.h],a=S.clubs[S.pend.a];nx=`<b>Hoy: ${esc(h.short)} vs ${esc(a.short)}</b><span>${esc(S.pend.nm?S.pend.nm+' · '+S.pend.rn:leagueOf(c.id).nm)}: tu partido espera</span>`;}
  else if(c){const nm=nextUserMatch(),w=winInfo(c.cc,S.t),left=nm?nm.t-S.t:null;
    nx=`<b>${fmtD(S.t,true)}</b><span>${nm?`Partido ${left<=0?'hoy':left===1?'mañana':'en '+left+' días'} vs ${esc(S.clubs[nm.h===c.id?nm.a:nm.h].short)}`:'Sin partido a la vista'}${w.open?` · mercado: ${w.left} d`:''}</span>`;}
  else nx=`<b>Sin equipo</b><span>Busca club en Carrera</span>`;
  const pc=pendingCount(),m=advMain();
  return `<div class="actionbar"><div class="nx">${nx}</div>
   ${pc?`<button class="btn sm" data-act="inbox">${ic('bell','sm')} ${pc}</button>`:''}
   ${S.pend?`<button class="btn sm" data-act="simmatch" title="Resultado al instante">Simular todo</button><button class="btn sm" data-act="playkey" title="Juegas solo las ocasiones de más peso">Momentos clave</button><button class="btn pri" data-act="play">Jugar completo ${ic('arrow','sm')}</button>`
     :`<button class="btn sm" data-act="advmenu" aria-label="Elegir cuánto avanzar">${ic('clock','sm')} Avanzar…</button><button class="btn pri" data-act="adv" data-v="${S.user==null?'week':m}">${S.user==null?'Continuar':ADV_LABEL[m]} ${ic('arrow','sm')}</button>`}</div>`;
};
function mAdvance(){
  const c=userClub(),nm=c&&nextUserMatch(),w=c&&winInfo(c.cc,S.t);
  const opt=(v,t,s)=>`<button class="advopt" data-act="adv" data-v="${v}"><b>${t}</b><span>${s}</span></button>`;
  const iso=t=>dateOf(t).toISOString().slice(0,10);
  return modalShell('Avanzar el tiempo',`<p class="sub" style="margin-top:0">Hoy es <b>${fmtD(S.t,true)}</b>${w?(w.open?` · el mercado cierra en ${w.left} días`:` · el mercado abre en ${w.left} días`):''}. Siempre se detiene si llega una oferta, una decisión, un informe o te toca jugar.</p>
   <div class="advlist">${opt('day','Un día','Para negociar con calma')}${opt('days3','Tres días','')}${opt('week','Una semana','')}${opt('event','Hasta el próximo aviso','Para cuando pase algo')}${nm?opt('match','Hasta el partido',fmtD(nm.t,true)):''}</div>
   <div class="field"><label for="adv_date">Hasta una fecha concreta</label><div class="row nw" style="gap:8px"><input id="adv_date" type="date" min="${iso(S.t+1)}" max="${iso(S.t+200)}" value="${iso(S.t+(w&&w.open?Math.max(1,Math.min(7,w.left)):7))}"><button class="btn pri" data-act="adv" data-v="date">Ir</button></div></div>
   ${c?`<h3 style="margin-top:12px">Simular sin jugar</h3><button class="btn" data-act="auto5">Simular los próximos 5 partidos</button><p class="sub">Salta varias semanas: úsalo con el mercado cerrado.</p>`:''}`,'narrow');
}
function runAdvance(v){
  let r;
  if(v==='days3')r=advance('days',{n:3,ui:true});
  else if(v==='date'){const x=($('#adv_date')||{}).value;if(!x)return;const [y,mo,d]=x.split('-').map(Number),n=dayOf(y,mo,d)-S.t;if(n<1){toast('Elige una fecha posterior a hoy.');return;}r=advance('days',{n,ui:true});}
  else r=advance(v,{ui:true});
  if(UI.m){UI.m=null;$('#modalRoot').innerHTML='';}
  if(r==='window'){toast('Quedan 2 días para que cierre el mercado.');afterAdvance('ok');}
  else{afterAdvance(r);if(r==='ok'&&(v==='match'||v==='event'))toast('Sin novedades: sigue avanzando cuando quieras.');}
}

/* ---------- economía ---------- */
function economyPanel(compact){
  const c=userClub();if(!c||!c.incRef)return '';
  const lim=wageLimit(c),bill=wageBill(c),room=lim-bill,gate=gateWeek(c),st=S.staff.hired.reduce((s,x)=>s+x.w,0)+academyCost(),net=c.tv+c.sp+gate-bill-st;
  const start=dayOf(S.Y,7,1),led=(S.ledger||[]).filter(x=>x.t>=start);
  const up=Math.max(0,Math.floor(c.budget/WAGE_RATE)),down=Math.max(0,room),step=Math.max(100,Math.round(bill*0.02/100)*100);
  const btn=(d,l,dis)=>`<button class="btn sm" data-act="shift" data-v="${d}" ${dis?'disabled':''}>${l}</button>`;
  const split=`<div class="panel"><div class="hd"><h2>Reparto: fichajes y salarios</h2></div>
    <div class="ecogrid"><div><span class="sub">Para fichajes</span><b>${EXACT(c.budget)}</b></div><div><span class="sub">Margen salarial libre</span><b class="${room<0?'bad':'good'}">${EXACT(room)}/sem</b></div></div>
    <div class="wbar" style="margin:8px 0 4px"><i style="width:${Math.min(100,bill/Math.max(1,lim)*100)}%"></i></div><div class="sub">Salarios ${EXACT(bill)} de un límite de ${EXACT(lim)} por semana. Al vender o liberar un jugador, su sueldo vuelve al margen.</div>
    <p class="sub">Puedes mover dinero entre ambos: <b>1 €/semana = ${WAGE_RATE} € para fichajes</b>.</p>
    <div class="shiftrow"><span class="sub">Más salarios</span>${btn(step,'+'+EUR(step)+'/sem',step>up)}${btn(step*5,'+'+EUR(step*5)+'/sem',step*5>up)}</div>
    <div class="shiftrow"><span class="sub">Más fichajes</span>${btn(-Math.min(step,down),'+'+EUR(Math.min(step,down)*WAGE_RATE),down<1)}${btn(-down,'Todo el margen (+'+EUR(down*WAGE_RATE)+')',down<1)}</div></div>`;
  if(compact)return split;
  const sum=k=>led.filter(x=>x.k===k).reduce((s,x)=>s+x.v,0),weeks=led.filter(x=>x.k==='wk').length;
  const tlog=(S.tlog||[]).filter(x=>x.t>=start),bought=tlog.filter(x=>x.k==='in').reduce((s,x)=>s+x.fee,0),sold=tlog.filter(x=>x.k==='out').reduce((s,x)=>s+x.fee,0);
  const row=(l,v)=>`<div class="kv"><span>${l}</span><b class="${v>=0?'good':'bad'}">${v>=0?'+':''}${EXACT(v)}</b></div>`;
  return split+`<div class="panel"><div class="hd"><h2>Una semana normal</h2><span class="chip ${net>=0?'good':'bad'}">${net>=0?'+':''}${EUR(net)}</span></div>
    ${row('Televisión',c.tv)}${row('Patrocinio',c.sp)}${row('Taquilla (media)',gate)}${row('Salarios de jugadores',-bill)}${row('Cuerpo técnico y cantera',-st)}
    <div class="sub">Además cobras una prima por cada victoria o empate, premios de copa, premio de liga y la dotación de la nueva temporada.</div></div>
   <div class="panel"><div class="hd"><h2>Esta temporada</h2><span class="sub">${weeks} semanas</span></div>
    ${row('Balance semanal acumulado (ingresos, taquilla y sueldos)',sum('wk'))}${row('Primas por resultados',sum('bonus'))}${row('Ventas de jugadores',sold)}${row('Fichajes',-bought)}</div>`;
}
const _vClub=vClub;
vClub=function(){
  const h=_vClub();if(UI.sub.club!=='finance')return h;
  const i=h.indexOf('</div>',h.indexOf('class="subnav"'))+6;return h.slice(0,i)+economyPanel(false)+h.slice(i);
};
const _hub=marketHubHTML;
marketHubHTML=function(){const h=_hub(),i=h.indexOf('<div class="hubnav">');return i<0?h:h.slice(0,i)+`<details class="ecofold"><summary>Repartir presupuesto y salarios</summary>${economyPanel(true)}</details>`+h.slice(i);};
const _sell=sellPlayer;
sellPlayer=function(pid){const p=S.players[pid],w=p?p.w:0,r=_sell.apply(this,arguments);if(p&&p.club!==S.user)setTimeout(()=>toast(`Liberas ${EXACT(w)}/sem de margen salarial.`),400);return r;};
const _rel=releasePlayer;
releasePlayer=function(pid){const p=S.players[pid],w=p?p.w:0,r=_rel.apply(this,arguments);if(!r)setTimeout(()=>toast(`Liberas ${EXACT(w)}/sem de margen salarial.`),400);return r;};

/* ---------- mercado: solo lo que se puede fichar hoy ---------- */
const _pool=marketPool;
marketPool=function(F){return _pool(F).filter(canSignNow);};
const _card=marketCard;
marketCard=function(p,free){
  const h=_card(p,free);if(free||canSignNow(p))return h;
  return h.replace(/<button class="btn xs pri" data-act="offer"[^>]*>[^<]*<\/button>/,'<span class="chip">Fuera de ventana</span>');
};
const _search=marketSearchHTML;
marketSearchHTML=function(){
  const c=userClub(),w=winInfo(c.cc,S.t);
  return (w.open?'':`<div class="why bad" style="margin-bottom:8px">Tu mercado está cerrado (abre el ${fmtD(w.opens)}). Solo aparecen quienes pueden firmar ya: fin de contrato. Los agentes libres están en «Libres».</div>`)+_search();
};
const _rec=recommended;
recommended=function(){const r=_rec();r.list=r.list.filter(canSignNow);return r;};

/* ---------- estadísticas de la liga ---------- */
const LS_TABS=[['g','Goleadores','Goles'],['a','Asistencias','Asist.'],['ga','Goles + asist.','G+A'],['cs','Porterías a cero','A cero'],['yc','Amarillas','TA'],['rc','Rojas','TR'],['team','Equipos','']];
function leagueStatsHTML(lg){
  const key=UI.f.ls||'g',cc=lg.cc;
  const sel=`<div class="lsfil"><select id="ls_cc" aria-label="País">${LEAGUES.map(L=>`<option value="${L.cc}" ${L.cc===cc?'selected':''}>${L.nm}</option>`).join('')}</select><select id="lgsel" aria-label="División">${S.leagues.filter(l=>l.cc===cc).map(l=>`<option value="${l.id}" ${l.id===lg.id?'selected':''}>${l.nm}</option>`).join('')}</select></div>
   <div class="lstabs" role="tablist">${LS_TABS.map(([k,l])=>`<button role="tab" class="${key===k?'on':''}" data-act="lstab" data-v="${k}">${l}</button>`).join('')}</div>`;
  const rows=[];lg.ids.forEach(id=>S.clubs[id].players.forEach(i=>{const p=S.players[i];const s=p&&lsIn(p,lg.id);if(s)rows.push({p,id,...s,ga:s.g+s.a});}));
  if(key==='team'){
    const T=sortedTable(lg).map(r=>{const t=lg.tab[r.id],mine=rows.filter(x=>x.id===r.id);return {id:r.id,gf:t.gf,ga:t.ga,cs:mine.reduce((s,x)=>s+x.cs,0),yc:mine.reduce((s,x)=>s+x.yc,0),rc:mine.reduce((s,x)=>s+x.rc,0)};});
    const k2=UI.f.lsteam||'gf';T.sort((a,b)=>k2==='ga'?a.ga-b.ga:b[k2]-a[k2]);
    const th=(k,l)=>`<th class="n"><button class="thbtn ${k2===k?'on':''}" data-act="lsteam" data-v="${k}">${l}</button></th>`;
    return sel+`<div class="panel"><div class="hd"><h2>Equipos</h2><span class="sub">${lg.nm}</span></div><div class="scroll"><table class="tstab"><tr><th>Club</th>${th('gf','GF')}${th('ga','GC')}${th('cs','A cero')}${th('yc','TA')}${th('rc','TR')}</tr>${T.map(t=>`<tr class="${t.id===S.user?'me':''} click" data-act="clubview" data-id="${t.id}"><td><span class="tsname">${crest(S.clubs[t.id],20)}<b class="ellip">${esc(S.clubs[t.id].suf)}</b></span></td><td class="n">${t.gf}</td><td class="n">${t.ga}</td><td class="n">${t.cs}</td><td class="n">${t.yc}</td><td class="n">${t.rc}</td></tr>`).join('')}</table></div></div>`;
  }
  const meta=LS_TABS.find(x=>x[0]===key),list=rows.filter(x=>x[key]>0&&(key!=='cs'||x.p.pos==='GK')).sort((a,b)=>b[key]-a[key]||a.pj-b.pj||b.p.ovr-a.p.ovr).slice(0,25);
  return sel+`<div class="panel"><div class="hd"><h2>${meta[1]}</h2><span class="sub">${lg.nm} · ${lg.rd}/${lg.sched.length} jornadas</span></div>${list.length?list.map((x,i)=>`<div class="lsrow ${x.id===S.user?'me':''}" data-act="player" data-id="${x.p.id}" tabindex="0"><span class="lspos ${i<3?'top':''}">${i+1}</span>${crest(S.clubs[x.id],28)}<div class="grow" style="min-width:0"><b class="ellip">${esc(x.p.name)}</b><div class="sub ellip">${esc(S.clubs[x.id].name)} · ${x.pj} PJ</div></div><div class="lsval"><b>${x[key]}</b><span>${meta[2]}</span></div></div>`).join(''):'<div class="empty">Todavía no hay datos: se cuentan los partidos de liga desde ahora.</div>'}</div>`;
}
const _vLeague=vLeague;
vLeague=function(){
  if(UI.sub.league!=='stats')return _vLeague();
  const c=userClub(),home=c?leagueOf(c.id):S.leagues[0],lg=S.leagues[UI.f.lg!=null?UI.f.lg:home.id];
  const keep=UI.sub.league;UI.sub.league='table';const nav=_vLeague();UI.sub.league=keep;
  const end=nav.indexOf('</div>')+6;
  return nav.slice(0,end).replace(/class="on" aria-selected="true"/,'class="" aria-selected="false"').replace('class="" aria-selected="false" data-act="sub" data-g="league" data-v="stats"','class="on" aria-selected="true" data-act="sub" data-g="league" data-v="stats"')+leagueStatsHTML(lg);
};
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='ls_cc'){UI.f.lg=S.leagues.find(l=>l.cc===t.value&&l.tier===1).id;render();}});

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;const a=b.dataset.act,v=b.dataset.v;
  const stop=()=>{e.stopImmediatePropagation();e.preventDefault();};
  if(a==='advmenu'){stop();openModal({type:'advance'});}
  else if(a==='adv'){stop();runAdvance(v);}
  else if(a==='shift'){stop();const err=shiftFunds(+v);if(err)toast(err);else{toast(+v>0?'Más margen salarial.':'Más dinero para fichar.');const open=!!document.querySelector('.ecofold[open]');render();if(open){const d=document.querySelector('.ecofold');if(d)d.open=true;}}}
  else if(a==='lstab'){stop();UI.f.ls=v;render();}
  else if(a==='lsteam'){stop();UI.f.lsteam=v;render();}
  else if(a==='setadv'){stop();setPref('adv',v);render();}
},true);
