"use strict";
/* ================= ajustes generales de la 9.1 ================= */
/* Al cambiar de país el jugador empieza de cero en la nueva liga: cada una tiene su calendario
   y, si no, sumaba los partidos de las dos (salía con más de 100) y llegaba a la tabla de goleo con goles de otra. */
function otraTemporada(p,de,a){
  if(!p||de==null||a==null||de===a||!S.clubs[de]||!S.clubs[a]||S.clubs[de].cc===S.clubs[a].cc)return;
  closeStats(p);p.g=0;p.ap=0;p.ym=0;p.yg=0;
}
moveTo=(f=>function(p,toId){const de=p.club,r=f.apply(this,arguments);otraTemporada(p,de,toId);return r;})(moveTo);
doSigning=(f=>function(p){const de=p.club,r=f.apply(this,arguments);otraTemporada(p,de,S.user);return r;})(doSigning);
transferOut=(f=>function(pid,b){const p=S.players[pid],de=p&&p.club,r=f.apply(this,arguments);if(!r)otraTemporada(p,de,b);return r;})(transferOut);
/* sin club no se ficha: la ficha solo informa y cualquier botón de mercado lo explica */
const SIN_CLUB=['offer','prepdd','loan','loanm','renew','sell','sellp','listp','release','promote','pre','lock','lrole','tl','nosell','sellp2','release2','loando','recall','followm'];
mPlayer=(f=>function(pid){let h=f.apply(this,arguments);if(S.user!=null||typeof h!=='string')return h;
  return h.replace(/<button[^>]*data-act="([^"]+)"[^>]*>[^]*?<\/button>/g,(m,a)=>SIN_CLUB.includes(a)?'':m);})(mPlayer);
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S||S.user!=null||UI.menu||!SIN_CLUB.includes(b.dataset.act))return;e.stopImmediatePropagation();e.preventDefault();toast('Necesitas un club para negociar. Mira Mi carrera → Empleos.');},true);
