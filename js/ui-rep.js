"use strict";
/* ================= interfaz de reputacion, vestuario y logros (v4.57) ================= */
function repPanelHTML(){
  const m=repInit();if(!m)return '';
  const k=repIdx(m.rep),R=REP_RANKS[k],N=REP_RANKS[k+1];
  const pct=N?Math.round((m.rep-R.at)/(N.at-R.at)*100):100;
  const log=m.rlog.slice(0,6).map(x=>`<div class="kv"><span>${esc(seasonLabel?seasonLabel(x.Y):x.Y)} · ${esc(x.why)}</span><b class="${x.d>=0?'good':'bad'}">${x.d>=0?'+':''}${x.d}</b></div>`).join('');
  const ladder=REP_RANKS.map((x,i)=>`<span class="chip ${i===k?'gold':i<k?'good':''}" title="${esc(x.perk)}">${esc(x.nm)}</span>`).join(' ');
  return `<div class="panel"><div class="hd"><h2>Escalafón de entrenadores</h2><span class="chip gold">${esc(R.nm)}</span></div>
  <div class="kv"><span>Reputación</span><b>${Math.round(m.rep)}${N?` / ${N.at} para «${esc(N.nm)}»`:' · máximo rango'}</b></div>${fitBar(pct)}
  <p class="sub" style="margin:8px 0">${esc(R.perk)}</p>
  <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">${ladder}</div>
  ${log?`<div class="hd" style="margin-top:10px"><h2>Qué te ha movido</h2></div>${log}`:'<div class="sub">Tu reputación se mueve con ascensos, títulos, derrotas dolorosas y lo que digas en rueda de prensa.</div>'}</div>`;
}
function vAchv(){
  const m=repInit();if(!m)return '';
  const got=ACH.filter(a=>m.ach[a.id]).length;
  return `<div class="panel"><div class="hd"><h2>Vitrina de logros</h2><span class="chip gold">${got} / ${ACH.length}</span></div>${fitBar(Math.round(got/ACH.length*100))}</div>
  <div class="grid g2">${ACH.map(a=>{const g=m.ach[a.id];
    return `<div class="panel" style="${g?'':'opacity:.55'}"><div class="row spread"><b>${a.ic} ${esc(a.nm)}</b><span class="chip ${g?'good':''}">${g?'Conseguido':'Bloqueado'}</span></div>
    <div class="sub">${esc(a.d)}</div>${g?`<div class="sub">${esc(seasonLabel?seasonLabel(g.Y):g.Y)}${g.club?' · '+esc(g.club):''}</div>`:''}</div>`;}).join('')}</div>`;
}
function vLocker(){
  const c=userClub();if(!c)return '<div class="panel"><div class="empty">Necesitas un club para gestionar el vestuario.</div></div>';
  const cands=capCandidates(),cp=S.cap!=null?S.players[S.cap]:null,core=coreIds().map(id=>S.players[id]).filter(Boolean);
  let h=`<div class="panel"><div class="hd"><h2>Capitán</h2>${cp?`<span class="chip gold">${esc(cp.name)}</span>`:'<span class="chip bad">Sin capitán</span>'}</div>
  <p class="sub">El capitán contagia su moral al vestuario cada semana (el doble si es un Líder). Si su moral cae, arrastra al resto.</p>
  ${cands.map(p=>`<div class="kv"><span>${posTag(p.pos,p)} <b>${esc(p.name)}</b> · ${p.age} años · nivel ${p.ovr}<br><span class="sub">${esc(capWhy(p))} · moral ${Math.round(p.mo==null?70:p.mo)}</span></span><button class="btn xs ${S.cap===p.id?'':'pri'}" data-act="setcap" data-id="${p.id}" ${S.cap===p.id?'disabled':''}>${S.cap===p.id?'Capitán':'Elegir'}</button></div>`).join('')||'<div class="empty">Sin jugadores disponibles.</div>'}</div>`;
  h+=`<div class="panel"><div class="hd"><h2>Núcleo de veteranos</h2></div><p class="sub">Los veteranos con más peso en el grupo. Si vendes o liberas a uno, el vestuario lo nota durante semanas.</p>
  ${core.map(p=>`<div class="kv"><span>${posTag(p.pos,p)} ${esc(p.name)} · ${p.age} años</span><span class="sub">moral ${Math.round(p.mo==null?70:p.mo)}</span></div>`).join('')||'<div class="empty">Aún no hay veteranos con peso.</div>'}</div>`;
  return h;
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act="setcap"]');if(!b||!S)return;
  e.stopImmediatePropagation();e.preventDefault();
  const err=setCaptain(+b.dataset.id);if(err)toast(err);else{toast('Nuevo capitán elegido.');achMatch&&achGive('cap');}
  save();render();
},true);
