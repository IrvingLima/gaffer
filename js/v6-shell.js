"use strict";
/* ================= «Consola Matchday» · fase 1: 5 canales, marcador persistente y ticker ================= */
const CHANNELS=[
  {k:'md',l:'Matchday',i:'home',tabs:[['home','Hoy']],sub:'Tu día de partido'},
  {k:'eq',l:'Equipo',i:'users',tabs:[['team','Primer equipo'],['acad','Cantera']],sub:'Plantilla y táctica'},
  {k:'mk',l:'Mercado',i:'swap',tabs:[['market','Fichajes'],['scout','Ojeo']],sub:'Altas, bajas y ojeo'},
  {k:'cl',l:'Club',i:'wallet',tabs:[['club','Club']],sub:'Finanzas e instalaciones'},
  {k:'lg',l:'Liga',i:'trophy',tabs:[['league','Competición'],['career','Mi carrera']],sub:'Tabla, copas y carrera'}];
UI.last={};
const chOf=tab=>tab==='career'&&UI.sub.career==='inbox'?CHANNELS[0]:CHANNELS.find(c=>c.tabs.some(t=>t[0]===tab))||CHANNELS[0];
/* resultados de tu liga para el ticker (solo se apuntan, no cambian nada) */
const _v6Apply=applyResult;
applyResult=function(lg,M){
  _v6Apply.apply(this,arguments);
  const u=S.user!=null&&S.clubs[S.user];
  if(u&&lg.id===u.lg){S.ticker=(S.ticker||[]).filter(x=>S.t-x.t<10);S.ticker.push({t:S.t,h:M.hid,a:M.aid,hg:M.hg,ag:M.ag});if(S.ticker.length>14)S.ticker.shift();}
};
function tickerHTML(){
  const res=(S.ticker||[]).map(x=>`<span>${esc(S.clubs[x.h].short)} <em>${x.hg}-${x.ag}</em> ${esc(S.clubs[x.a].short)}</span>`);
  const nw=(S.news||[]).slice(0,5).map(n=>`<span>${esc(n.txt)}</span>`);
  const items=res.concat(nw);if(!items.length)return '';
  const run=items.join(''),dur=Math.max(25,Math.round(run.replace(/<[^>]+>/g,'').length/6));
  return `<div class="ticker" aria-label="Resultados y noticias"><b>${res.length?'Liga':'Noticias'}</b><div class="run" style="--dur:${dur}s">${run}<span aria-hidden="true" style="display:contents">${run}</span></div></div>`;
}
function nextFixture(){
  const c=userClub();if(!c)return null;
  if(S.pend)return {h:S.pend.h,a:S.pend.a,t:S.t,label:S.pend.nm||leagueOf(c.id).nm,today:true};
  const n=nextUserMatch();return n?{h:n.h,a:n.a,t:n.t,label:n.label||leagueOf(c.id).nm}:null;
}
const winShort=c=>{const w=winInfo(c.cc,S.t);return w.open?`<b class="good">mercado ${w.left} d</b>`:`abre en ${w.left} d`;};
function headHTML(){
  const c=userClub(),f=nextFixture();
  let h=`<header class="sbhead"><div class="sbclub">${c?crest(c,40):`<div class="avatar">${ic('brief')}</div>`}<div class="id"><h1>${c?esc(c.name):'Sin club'}</h1><div class="meta">${fmtD(S.t)} · ${c?`${posOf(c.id)}º · ${winShort(c)}`:userSeasonLabel()}</div></div>
   <div class="sbcash"><span>${c?'Presupuesto':'Reputación'}</span><b class="${c&&c.budget<0?'neg':''}">${c?EUR(c.budget):Math.round(S.mgr.rep)}</b></div><button class="gearbtn" data-act="settings" aria-label="Ajustes">${ic('cog')}</button></div>`;
  if(c&&f){const H=S.clubs[f.h],A=S.clubs[f.a],left=f.t-S.t,team=(x,cls)=>`<div class="sbteam ${cls} ${x.id===c.id?'me':''}">${cls==='away'?`<span>${esc(x.short)}</span>${crest(x,28)}`:`${crest(x,28)}<span>${esc(x.short)}</span>`}</div>`;
    h+=`<div class="sbbug" role="group" aria-label="Próximo partido: ${esc(H.name)} contra ${esc(A.name)}">${team(H,'home')}<div class="sbmid ${left<=0?'live':''}"><b>${left<=0?'HOY':left===1?'MAÑANA':'EN '+left+' D'}</b><span>${fmtD(f.t)}</span></div>${team(A,'away')}</div>`;}
  return h+'</header>';
}
function controlsHTML(){
  const c=userClub(),pc=pendingCount(),inbox=pc?`<button class="btn ico" data-act="inbox" aria-label="${pc} decisiones pendientes">${ic('bell')}<span class="badge">${pc}</span></button>`:'';
  if(S.pend)return `<div class="sbctl">${inbox}<button class="btn alt" data-act="simmatch">Simular</button><button class="btn alt" data-act="playkey">Momentos clave</button><button class="btn pri" data-act="play">Jugar ${ic('arrow','sm')}</button></div>`;
  const m=advMain();
  return `<div class="sbctl">${inbox}<button class="btn ico" data-act="advmenu" aria-label="Elegir cuánto avanzar">${ic('clock')}</button><button class="btn pri" data-act="adv" data-v="${c?m:'week'}">${c?ADV_LABEL[m]:'Continuar'} ${ic('arrow','sm')}</button></div>`;
}
let lastCh=null;
_render=function(){
  if(!S||UI.menu){renderStart();return;}
  if(S.user==null&&!S.mgr){renderSetup();return;}
  applyAccent();
  const emp=!userClub(),pc=pendingCount(),su=scoutUnread();
  const chans=emp?CHANNELS.filter(c=>c.k==='lg'):CHANNELS,tabs=chans.flatMap(c=>c.tabs.map(t=>t[0]));
  if(!tabs.includes(UI.tab))UI.tab=tabs[0];
  const ch=chOf(UI.tab);UI.last[ch.k]=UI.tab==='career'&&ch.k==='md'?'home':UI.tab;
  const badge={md:pc,mk:su};
  const links=chans.map(c=>`<button data-tab="${UI.last[c.k]||c.tabs[0][0]}" ${ch===c?'aria-current="page"':''}>${ic(c.i)}<span>${c.l}</span>${badge[c.k]?`<span class="badge">${badge[c.k]}</span>`:''}</button>`).join('');
  const sw=ch.tabs.length>1&&!emp?`<div class="chsw" role="group" aria-label="${ch.l}">${ch.tabs.map(([k,l])=>`<button class="${UI.tab===k?'on':''}" data-tab="${k}">${l}${k==='scout'&&su?` (${su})`:''}</button>`).join('')}</div>`:'';
  const body=(UI.tab==='home'?'<a class="btn pri" href="jaula.html" style="display:block;text-align:center;text-decoration:none;margin:8px 0">Modo jugador: La Jaula</a>':'')+({home:vHome,team:vTeam,acad:vAcad,scout:vScout,market:vMarket,club:vClub,league:vLeague,career:vCareer})[UI.tab]();
  const changed=lastCh!==ch.k;lastCh=ch.k;
  $('#app').innerHTML=`<div class="app"><nav class="rail" aria-label="Canales"><div class="brand"><div class="wordmark">Gaffer<i>.</i></div></div><div class="links">${links}</div>
  <div class="railfoot"><button class="btn sm ghost" data-act="settings">${ic('cog')} Ajustes</button><button class="btn sm ghost" data-act="menu">Menú</button></div></nav>
  <div class="main">${headHTML()}${controlsHTML()}<div class="lower ${changed?'in':''}"><i>CH${CHANNELS.indexOf(ch)+1}</i><b>${ch.l}</b><span>${ch.sub}</span></div>${sw}${body}</div>${tickerHTML()}</div>`;
};
