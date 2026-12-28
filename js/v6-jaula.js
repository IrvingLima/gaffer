"use strict";
/* Puente La Jaula -> entrenador: tu jugador retirado empieza como DT en su club de debut. */
(function(){
  const K='gaffer.jaula.dt';let pend=null;
  const leer=()=>{try{return JSON.parse(localStorage.getItem(K));}catch(e){return null;}};
  const _start=renderStart;
  const pone=()=>{
    const d=leer(),a=document.querySelector('#app a[href="jaula.html"]');
    if(d&&a&&!document.getElementById('jauladt'))a.insertAdjacentHTML('afterend',` <button class="btn" data-act="newworld" id="jauladt">${esc(d.nombre)}, DT: empezar en ${esc(d.club)}</button>`);
  };
  renderStart=function(){_start.apply(this,arguments);pone();};
  /* la pantalla de inicio puede haberse pintado antes de cargar este archivo */
  pone();setTimeout(pone,600);setTimeout(pone,2000);
  document.addEventListener('click',e=>{if(e.target.closest('[data-act]'))pend=e.target.closest('#jauladt')?leer():(e.target.closest('[data-act=newworld],[data-act=backstart]')?null:pend);},true);
  const _setup=renderSetup;
  renderSetup=function(){
    if(pend&&!pend.listo&&UI.setup.step==='country'){
      const c=S.clubs.find(x=>crestSlug(x.name)===pend.slug);
      if(c){const lg=S.leagues.find(l=>l.ids.includes(c.id));Object.assign(UI.setup,{step:'club',cc:lg.cc,tier:lg.tier,idx:c.id,mgr:pend.nombre});pend.listo=true;}
    }
    return _setup.apply(this,arguments);
  };
  const _begin=beginCareer;
  beginCareer=function(idx,nombre,op,cb){
    const d=pend;
    return _begin.call(this,idx,nombre,op,function(){
      if(d&&S.mgr){S.mgr.rep=Math.max(S.mgr.rep,Math.min(85,Math.round(d.fama*.8+(d.titulos||0)*2+(d.premios||0))));try{localStorage.removeItem(K);}catch(e){}pend=null;}
      return cb&&cb.apply(this,arguments);
    });
  };
})();
