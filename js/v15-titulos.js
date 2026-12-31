"use strict";
/* ================= títulos coherentes: división, temporada y trofeo de cada registro ================= */
/* el año del logro es el de tu liga (2027 en ligas de año natural, 2027/28 en las de verano) */
achGive=(f=>function(id,ctx){const m=repInit(),habia=m&&m.ach[id];f(id,ctx);const a=m&&m.ach[id];if(a&&!habia){const c=userClub();if(c){a.Y=userYear();a.cal=!!calOf(c.cc);}}})(achGive);
/* cada celebración lleva su propio trofeo; un playoff no entrega copa */
crown=(f=>function(T){const n=(S.celebrate||[]).length;f(T);const l=S.celebrate||[];if(l.length>n){const x=l[l.length-1];
  x.tr=T.kind==='po'?null:T.kind==='lig'?{k:'liga',id:`liga-${T.cc}-1`,cc:T.cc}:T.kind==='cup'?{k:'copa',id:T.id,cc:T.cc}:{k:'cont',id:T.id};}})(crown);
/* invicto y todos los objetivos: se miran al cerrar TU liga, sea en junio o en diciembre */
leagueClose=(f=>function(sum,sel){
  const c=userClub();if(c&&sel(c.cc)&&S.mgr){const lg=leagueOf(c.id),t=lg.tab[c.id],h=lg.h1&&lg.h1[c.id],p=t.p+(h?h.p:0),l=t.l+(h?h.l:0);if(p>=20&&!l)S.mgr.invicto=1;
    if(calOf(c.cc)){const O=objetivos();if(O.length>=4&&O.every(o=>o.ok||o.va))S.mgr.pleno=1;}}
  return f.apply(this,arguments);})(leagueClose);
/* partidas anteriores: se rehacen desde tu historial los logros de liga y ascenso con la división correcta */
function titulosArregla(){
  const m=S&&S.mgr&&S.mgr.ach?S.mgr:null;if(!m||m.achV>=2)return 0;m.achV=2;let n=0;const viejo={};
  (m.hist||[]).forEach(h=>{if(h.pos==null)return;const lg=S.leagues.find(l=>l.cc===h.cc&&l.nm===h.lg);if(lg)h.tier=lg.tier;if(LG_BY_CC[h.cc]&&LG_BY_CC[h.cc].closed)h.mv='';
    const x=lg&&(S.hist.champs||[]).find(q=>q.lg===lg.id&&q.Y===h.Y);if(x){h.champ=x.club;h.champion=x.club===h.club;}});
  Object.keys(m.ach).forEach(id=>{if(/^(lg|up):\d+$/.test(id)){viejo[id]=m.ach[id];delete m.ach[id];}});
  (m.hist||[]).forEach(h=>{if(h.pos==null)return;const c=S.clubs.find(q=>q.name===h.club);if(!c)return;
    [['lg',h.champion],['up',h.mv==='up']].forEach(([k,si])=>{if(!si)return;const A=clubAch(k,c,h.tier||1);if(m.ach[A.id])return;const o=viejo[k+':'+c.id];n++;
      m.ach[A.id]={t:o&&o.Y===h.Y?o.t:o?o.t:S.t,Y:h.Y,cal:!!h.cal,club:h.club,txt:'',nm:A.nm,d:A.d,ic:A.ic};
      if(o&&o.nm!==A.nm&&!o._r){o._r=1;S.inbox.forEach(q=>{if(q.title===`Logro: ${o.nm}`&&(q.body||'').startsWith(o.d||'~')){q.title=`Logro: ${A.nm}`;q.body=A.d;}});S.news.forEach(q=>{if(q.txt===`Logro desbloqueado: ${o.nm}.`&&k==='lg')q.txt=`Logro desbloqueado: ${A.nm}.`;});
        (S.celebrate||[]).forEach(q=>{if(q.nm===o.nm&&q.txt===o.d){q.nm=A.nm;q.txt=A.d;q.aid=A.id;}});}});});
  const c=userClub();if(c)Object.values(m.ach).forEach(a=>{if(a.cal==null&&a.club===c.name)a.cal=!!calOf(c.cc);});
  m.titles=palmares().filter(t=>t.k==='liga'&&/-1$/.test(t.id)).length;return n;
}
_render=(f=>function(){if(S&&S.mgr&&!UI.menu)try{titulosArregla();}catch(e){console.error(e);}return f.apply(this,arguments);})(_render);
