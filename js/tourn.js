"use strict";
/* ================= copas nacionales y continentales ================= */
const pow2floor=n=>{let p=1;while(p*2<=n)p*=2;return p;};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
function nearestDow(t,dow){for(let d=0;d<=3;d++){if(dowOf(t+d)===dow)return t+d;if(dowOf(t-d)===dow)return t-d;}return t;}
function leagueDateSet(ccs,tier){const s=new Set();S.leagues.forEach(l=>{if((!ccs||ccs.includes(l.cc))&&(!tier||l.tier===tier))l.sched.forEach(r=>s.add(r.t));});return s;}
function freeDate(t,dow,set){let d=nearestDow(t,dow),g=0;while(set.has(d)&&g++<12)d+=7;return d;}
function roundName(m,after){return after===1?'Final':after===2?'Semifinales':after===4?'Cuartos de final':after===8?'Octavos de final':after===16?'Dieciseisavos':after===32?'Treintaidosavos':'Ronda previa';}
function regEv(t,e){S.ev[t]=S.ev[t]||[];S.ev[t].push(e);}
const penWin=(M)=>{let h=0,a=0;for(let i=0;i<5;i++){if(Math.random()<0.76)h++;if(Math.random()<0.76)a++;}let g=0;while(h===a&&g++<20){if(Math.random()<0.76)h++;if(Math.random()<0.76)a++;}if(h===a)h++;return {h,a};};

function buildTournaments(qual){
  // las copas de países de año natural no se reinician el 30 de junio: tienen su propio ciclo
  const keepT={},keepE={},old=S.tn||{},oev=S.ev||{};
  LEAGUES.forEach(L=>{if(L.cal&&old['cup:'+L.cc])keepT['cup:'+L.cc]=old['cup:'+L.cc];Object.keys(old).forEach(k=>{if(L.cal&&(k.startsWith('lig:'+L.cc)||k.startsWith('po:'+L.cc)))keepT[k]=old[k];});});
  Object.keys(oev).forEach(t=>{const k=oev[t].filter(e=>keepT[e.tid]);if(k.length)keepE[t]=k;});
  Object.keys(CONT).forEach(id=>{if(CONT[id].cal&&old[id]){keepT[id]=old[id];Object.keys(oev).forEach(t=>{const k=oev[t].filter(e=>e.tid===id);if(k.length)keepE[t]=(keepE[t]||[]).concat(k);});}});
  S.tn=keepT;S.ev=keepE;
  LEAGUES.forEach(L=>{if(!L.cal)createCup(L.cc);else if(!keepT['cup:'+L.cc]){const l1=S.leagues.find(l=>l.cc===L.cc&&l.tier===1);createCup(L.cc,l1?l1.Y:S.Y);}});
  ['CL','EL','CO','AS','AF'].forEach(id=>createCont(id,qual));
  if(S.Y%4===0)createCont('MC',qual);
  createIC();
}
/* ----- copa nacional ----- */
const DATES_CAL=[[11,24],[10,15],[9,3],[8,6],[6,18],[5,14],[4,16],[3,5]];
function createCup(cc,yr){
  const cal=calOf(cc),Y0=yr||S.Y,ids=S.clubs.filter(c=>c.cc===cc).map(c=>c.id);
  const T={id:'cup:'+cc,nm:CUP_NAMES[cc],kind:'cup',cc,Y:Y0,alive:ids.slice(),rounds:[],out:{},champion:null,n:ids.length};
  let m=ids.length;const sizes=[];while(m>1){const P=pow2floor(m),after=m>P?P:m/2;sizes.push([m,after]);m=after;}
  const N=sizes.length,DATES=cal?DATES_CAL:[[5,30],[4,22],[3,11],[1,27],[12,9],[10,28],[9,16],[8,26]],set=leagueDateSet([cc]);
  sizes.forEach(([mm,after],i)=>{
    const [mo,dd]=DATES[N-1-i],y=cal||mo>=7?Y0:Y0+1,last=i===N-1;
    const t=freeDate(dayOf(y,mo,dd),last?6:3,set);
    T.rounds.push({nm:roundName(mm,after),m:mm,after,legs:1,dates:[t],ties:null,done:false,neutral:last});
    regEv(t,{tid:T.id,type:'ko',r:i,leg:0});
  });
  S.tn[T.id]=T;drawKO(T,0);return T;
}
function drawKO(T,r){
  const rd=T.rounds[r],A=T.alive.slice(),m=A.length,P=pow2floor(m);let play,byes=[];
  if(m===P)play=A;else{
    const nT=m-P,sorted=A.slice().sort((a,b)=>S.clubs[a].tier-S.clubs[b].tier||S.clubs[b].skill-S.clubs[a].skill);
    byes=sorted.slice(0,m-2*nT);play=sorted.slice(m-2*nT);
  }
  shuffle(play);rd.ties=[];
  for(let i=0;i<play.length;i+=2){
    let a=play[i],b=play[i+1];
    if(T.kind==='cup'){const ca=S.clubs[a],cb=S.clubs[b];if(cb.tier>ca.tier||(cb.tier===ca.tier&&Math.random()<0.5)){[a,b]=[b,a];}}
    rd.ties.push({a,b,legs:[],w:null});
  }
  byes.forEach(id=>rd.ties.push({a:id,b:null,bye:true,w:id,legs:[]}));
  rd.m=m;
}
/* ----- liguilla / playoffs de las ligas americanas ----- */
const seedRule=(T,rd)=>T.kind==='lig'&&T.cc==='MX'&&rd.m>2;
function createLig(cc,h){
  const L=LG_BY_CC[cc],F=L.lig,lg=S.leagues.find(l=>l.cc===cc&&l.tier===1),top=sortedTable(lg).slice(0,8).map(r=>r.id);
  const T={id:'lig:'+cc+':'+h,nm:F.nm[h],kind:'lig',cc,Y:lg.Y,stage:'ko',teams:top.slice(),alive:top.slice(),rounds:[],out:{},champion:null,n:8};
  let d=S.t+3;
  [8,4,2].forEach((m,r)=>{
    const dates=F.legs===2?[d,d+4]:[d];d+=F.legs===2?8:5;
    T.rounds.push({nm:roundName(m,m/2),m,after:m/2,legs:F.legs,dates,ties:null,done:false,neutral:false});
    dates.forEach((t,leg)=>regEv(t,{tid:T.id,type:'ko',r,leg}));
  });
  /* 1º-8º, 4º-5º, 2º-7º y 3º-6º; a doble partido el mejor clasificado cierra en casa */
  T.rounds[0].ties=[[0,7],[3,4],[1,6],[2,5]].map(([x,y])=>({a:top[F.legs===2?y:x],b:top[F.legs===2?x:y],legs:[],w:null}));
  S.tn[T.id]=T;return T;
}
function ligDay(L){
  if(!L.lig)return;
  const lg=S.leagues.find(l=>l.cc===L.cc&&l.tier===1);if(!lg||!lg.lig)return;
  for(let h=0;h<L.lig.halves;h++){
    const need=L.lig.halves===2?(h+1)*(lg.ids.length-1):lg.sched.length,T=S.tn['lig:'+L.cc+':'+h];
    if(lg.rd<need||(T&&T.Y===lg.Y))continue;
    createLig(L.cc,h);
    if(h===0&&L.lig.halves===2){const yt=lg.yt;lg.h1=lg.tab;resetTables(lg);lg.yt=yt;news(`Arranca la ${L.lig.nm[0]}. La tabla vuelve a cero para el siguiente torneo.`,'s');}
  }
}
const ligPending=(L,lg)=>{if(!L.lig||!lg.lig)return false;const T=S.tn['lig:'+L.cc+':'+(L.lig.halves-1)];return !(T&&T.Y===lg.Y&&T.champion!=null);};
/* ----- formatos europeos 2026/27 -----
   fase final por grupos: base = vueltas de la fase regular, g = tamaño de los grupos, half = grupo que parte los puntos */
const SPLIT={SC:{base:3,g:[6,6],legs:1},CH:{base:3,g:[6,6],legs:1},AT:{base:2,g:[6,6],legs:2},DK:{base:2,g:[6,6],legs:2},GR:{base:2,g:[4,4,6],legs:2,half:1}};
/* playoffs de ascenso: m = clubes de la división inferior, u = cuántos juegan de la superior, extra = no quita plaza directa,
   n = plazas en juego. r = [partidos, cruces]; número = puesto entre los aspirantes, 'U'/'V' = los de arriba, 'w0' = ganador del cruce 0 anterior */
const SEMI=[[0,3],[1,2]],FIN=[['w0','w1']],ELIM=[[2,5],[3,4]],SEM6=[[0,'w1'],[1,'w0']];
const POF={
  four:{m:4,r:[[2,SEMI],[1,FIN]]},four2:{m:4,r:[[2,SEMI],[2,FIN]]},
  six:{m:6,r:[[1,ELIM],[2,SEM6],[1,FIN]]},sixIT:{m:6,r:[[1,ELIM],[2,SEM6],[2,FIN]]},
  tie:{m:1,u:1,r:[[2,[['U',0]]]]},tiex:{m:1,u:1,extra:1,r:[[2,[['U',0]]]]},
  fr:{m:3,u:1,r:[[1,[[1,2]]],[1,[[0,'w0']]],[2,[['U','w0']]]]},
  sc:{m:3,u:1,extra:1,r:[[2,[[1,2]]],[2,[[0,'w0']]],[2,[['U','w0']]]]},
  /* Brasil: 3º-6º y 4º-5º, suben los dos ganadores. Argentina: reducido de ocho. Rusia: dos cruces contra los de arriba */
  br:{m:4,n:2,r:[[2,SEMI]]},eight:{m:8,r:[[1,[[0,7],[1,6],[2,5],[3,4]]],[2,[['w0','w3'],['w1','w2']]],[2,FIN]]},
  ru:{m:2,u:2,extra:1,r:[[2,[['U',1],['V',0]]]]},
  nl:{m:6,u:1,extra:1,r:[[2,[[0,5],[1,4],[2,3]]],[2,[['U','w2'],['w0','w1']]],[2,FIN]]}
};
/* un formato por frontera entre divisiones (1ª-2ª, 2ª-3ª, 3ª-4ª) */
const PO={EN:['six','four','four'],ES:['four2','four2','four2'],IT:['sixIT','four2','four2'],PL:['four','four','four'],TR:['four','four','four'],
  DE:['tie','tie'],PT:['tie'],CH:['tiex'],NL:['nl'],FR:['fr'],SC:['sc','sc','sc'],
  RU:['ru'],BR:['br'],AR:['eight'],JP:['four','four'],SA:['four'],QA:['tie']};
const lgsOf=cc=>S.leagues.filter(l=>l.cc===cc).sort((a,b)=>a.tier-b.tier);
function tiesOf(T,r){
  const [legs,ties]=T.br[r];
  const who=v=>v==='U'?T.up:v==='V'?T.up2:typeof v==='number'?T.seeds[v]:T.rounds[r-1].ties[+v.slice(1)].w;
  return ties.map(([x,y])=>legs===2?{a:who(y),b:who(x),legs:[],w:null}:{a:who(x),b:who(y),legs:[],w:null});
}
function createPO(cc,i,U,D){
  const f=POF[PO[cc][i]],k=LG_BY_CC[cc].ud,direct=f.extra?k:k-1,ut=sortedTable(U);
  const seeds=sortedTable(D).slice(direct-((f.n||1)-1),direct-((f.n||1)-1)+f.m).map(r=>r.id),ups=f.u?ut.slice(ut.length-direct-f.u,ut.length-direct).map(r=>r.id):[],teams=seeds.concat(ups);
  const T={id:`po:${cc}:${i}`,nm:(f.u?'Playoff por ':'Playoff de ascenso a ')+U.nm,kind:'po',cc,i,Y:U.Y,stage:'ko',br:f.r,seeds,up:ups[0]??null,up2:ups[1]??null,teams,alive:teams.slice(),rounds:[],out:{},champion:null,n:teams.length};
  let d=S.t+4;const R=f.r.length;
  f.r.forEach(([legs,ties],r)=>{
    const m=2**(R-r),dates=legs===2?[d,d+4]:[d];d+=legs===2?8:5;
    T.rounds.push({nm:r===R-1?(ties.length>1?'Eliminatoria':'Final'):r===R-2?'Semifinales':'Primera ronda',m,after:m/2,legs,dates,ties:null,done:false,neutral:!f.u&&legs===1&&ties.length===1});
    dates.forEach((t,leg)=>regEv(t,{tid:T.id,type:'ko',r,leg}));
  });
  T.rounds[0].ties=tiesOf(T,0);S.tn[T.id]=T;return T;
}
function promoDay(L){
  if(!PO[L.cc])return;
  const lgs=lgsOf(L.cc),done=l=>l&&l.sched.length&&l.rd>=l.sched.length;
  PO[L.cc].forEach((fmt,i)=>{
    const U=lgs[i],D=lgs[i+1],T=S.tn['po:'+L.cc+':'+i];
    if((T&&T.Y===U.Y)||!done(D)||(POF[fmt].u&&!done(U)))return;
    createPO(L.cc,i,U,D);
  });
}
/* quién sube y quién baja entre dos divisiones ya terminadas (si el playoff no llegó a jugarse, manda la tabla) */
function promoSpots(U,D,i){
  const k=LG_BY_CC[U.cc].ud,uf=sortedFinal(U),df=sortedFinal(D),plain={up:df.slice(0,k),down:uf.slice(-k)};
  const fmt=PO[U.cc]&&PO[U.cc][i],T=fmt&&S.tn['po:'+U.cc+':'+i];
  if(!T||T.Y!==U.Y||T.champion==null)return plain;
  const f=POF[fmt],direct=f.extra?k:k-(f.n||1),w=T.winners||[T.champion],up=df.slice(0,direct).concat(w.filter(x=>!uf.includes(x)));
  if(!f.u)return {up,down:uf.slice(uf.length-up.length)};
  /* con rivales de arriba: baja quien no haya ganado su cruce */
  return {up,down:uf.slice(uf.length-direct).concat([T.up,T.up2].filter(x=>x!=null&&!w.includes(x)))};
}
function moveOf(c){
  if(LG_BY_CC[c.cc].closed)return ''; /* ligas cerradas: nadie sube ni baja */
  const lgs=lgsOf(c.cc),i=c.tier-1;
  if(i>0&&promoSpots(lgs[i-1],lgs[i],i-1).up.includes(c.id))return 'up';
  if(i<lgs.length-1&&promoSpots(lgs[i],lgs[i+1],i).down.includes(c.id))return 'down';
  return '';
}
/* ----- competiciones continentales ----- */
function qualifyBySkill(){
  const q={};LEAGUES.forEach(L=>{q[L.cc]=S.leagues.find(l=>l.cc===L.cc&&l.tier===1).ids.slice().sort((a,b)=>S.clubs[b].skill-S.clubs[a].skill||S.clubs[b].rep-S.clubs[a].rep);});return q;
}
function createCont(id,qual,Y){
  const def=CONT[id];let teams=[];Y=Y||S.Y;
  if(id==='MC')teams=clubWorldTeams();
  else LEAGUES.forEach(L=>{let sk=def.skip[L.cc]||0;const n=def.q[L.cc]||0;(def.after||[]).forEach(a=>{sk+=(CONT[a].skip[L.cc]||0)*(a==='EL')+(a==='EL'?CONT[a].q[L.cc]||0:0);});(qual[L.cc]||[]).slice(sk,sk+n).forEach(x=>teams.push(x));});
  const G=teams.length<4?0:Math.min(8,pow2floor(Math.floor(teams.length/4)));if(!G)return;teams=teams.slice(0,G*4);
  const T={id,nm:def.nm,kind:'cont',cal:!!def.cal,Y,teams:teams.slice(),stage:'group',groups:[],rounds:[],out:{},champion:null,alive:[],n:teams.length};
  // sorteo de grupos sin repetir país si es posible
  let best=null;
  for(let tr=0;tr<60;tr++){
    const sh=shuffle(teams.slice()),g=[];for(let i=0;i<G;i++)g.push(sh.slice(i*4,i*4+4));
    const clash=g.reduce((s,gr)=>s+(4-new Set(gr.map(x=>S.clubs[x].cc)).size),0);
    if(!best||clash<best.clash)best={g,clash};if(clash===0)break;
  }
  const FX=[[[0,3],[1,2]],[[3,2],[0,1]],[[1,3],[2,0]],[[3,0],[2,1]],[[2,3],[1,0]],[[3,1],[0,2]]];
  const set=leagueDateSet(Object.keys(def.q),1),GD=def.gd||[[9,15],[9,29],[10,20],[11,3],[11,24],[12,8]];
  const yr=mo=>def.cal||mo>=7?Y:Y+1;
  /* cada fecha es posterior a la anterior (al menos 6 días) y, si no cabe en el día habitual, se usa uno cercano */
  let prev=0;const cap=def.cal?dayOf(Y,12,5):dayOf(Y+1,6,28);
  const slot=(t,dow,latest)=>{
    t=Math.max(t,prev+6);
    for(let w=0;w<8;w++)for(const off of [0,1,-1,2,-2]){const d=nearestDow(t,dow)+off+w*7;if(d>prev+5&&d<=latest&&!set.has(d)){prev=d;return d;}}
    const d=Math.max(prev+6,Math.min(t,latest));prev=d;return d;
  };
  const exact=id==='MC',gdates=GD.map(([mo,dd])=>exact?dayOf(yr(mo),mo,dd):slot(dayOf(yr(mo),mo,dd),def.dow,cap));
  T.gdates=gdates;
  best.g.forEach(ids=>{const tab={};ids.forEach(i=>{tab[i]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};});T.groups.push({ids,tab,fx:FX.slice(0,GD.length).map(md=>md.map(([a,b])=>[ids[a],ids[b]]))});});
  gdates.forEach((t,md)=>regEv(t,{tid:id,type:'gd',md}));
  const K=(def.ko||[['Octavos de final',[[2,16],[3,2]]],['Cuartos de final',[[3,16],[4,6]]],['Semifinales',[[4,20],[4,27]]],['Final',[[5,30]]]]).slice();
  K.splice(0,K.length,...K.slice(-Math.log2(2*G)));
  K.forEach(([nm,ds],r)=>{
    const last=r===K.length-1,legs=ds.length,m=2**(K.length-r),left=2*(K.length-1-r);
    const dates=ds.map(([mo,dd],i)=>exact?dayOf(yr(mo),mo,dd):slot(dayOf(yr(mo),mo,dd),last?6:def.dow,cap-Math.max(0,left-i)*7));
    T.rounds.push({nm,m,after:m/2,legs,dates,ties:null,done:false,neutral:last});
    dates.forEach((t,leg)=>regEv(t,{tid:id,type:'ko',r,leg}));
  });
  S.tn[id]=T;return T;
}
function tryFinishGroup(T,md){
  if(T.stage!=='group')return;
  if(T.groups.some(G=>G.ids.some(i=>G.tab[i].p<T.gdates.length)))return;
  const W=[],U=[];
  T.groups.forEach((G,gi)=>{
    const rank=G.ids.slice().sort((a,b)=>{const x=G.tab[a],y=G.tab[b];return y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf;});
    G.rank=rank;W.push({id:rank[0],g:gi});U.push({id:rank[1],g:gi});
    rank.slice(2).forEach(id=>{T.out[id]=32;});
    rank.forEach((id,k)=>{const c=S.clubs[id],base=(c.tv+c.sp)*(T.id==='CL'?3:CONT[T.id].prize||1.5);c.budget+=Math.round(base*(1+(k<2?0.4:0)));});
  });
  T.stage='ko';
  let pairs=null;
  for(let tr=0;tr<200&&!pairs;tr++){
    const u=shuffle(U.slice()),ok=W.every((w,i)=>u[i].g!==w.g&&S.clubs[u[i].id].cc!==S.clubs[w.id].cc);
    if(ok||tr>=190)pairs=W.map((w,i)=>[u[i].id,w.id]);
  }
  const rd=T.rounds[0];rd.ties=pairs.map(([a,b])=>({a,b,legs:[],w:null}));T.alive=W.concat(U).map(x=>x.id);
  news(`${T.nm}: terminan los grupos. ${rd.nm} sorteados.`,'c');
}
function runGroup(T,md){
  T.groups.forEach((G,gi)=>{G.fx[md].forEach(([h,a],i)=>{
    if(G.tab[h].p>md)return;
    if(S.user!=null&&(h===S.user||a===S.user)){
      if(!S.pend)S.pend={kind:'tn',tid:T.id,g:gi,md,i,h,a,t:S.t,nm:T.nm,rn:`${T.lp?'Fase liga':'Grupo '+'ABCDEFGH'[gi]} · jornada ${md+1}`};else regEv(S.t+1,{tid:T.id,type:'gd',md});
      return;}
    const M=newMatch(h,a,false);runMinutes(M,90);settleGroup(T,G,M);applyLite(M,false);
  });});
  if(!(S.pend&&S.pend.tid===T.id))tryFinishGroup(T,md);
}
function settleGroup(T,G,M){
  const th=G.tab[M.hid],ta=G.tab[M.aid];th.p++;ta.p++;th.gf+=M.hg;th.ga+=M.ag;ta.gf+=M.ag;ta.ga+=M.hg;
  if(M.hg>M.ag){th.w++;ta.l++;th.pts+=3;}else if(M.hg<M.ag){ta.w++;th.l++;ta.pts+=3;}else{th.d++;ta.d++;th.pts++;ta.pts++;}
}
/* ----- eliminatorias ----- */
const aggOf=(tie,id)=>{let g=0;tie.legs.forEach(L=>{if(!L)return;if(L.h===id)g+=L.hg;else if(L.a===id)g+=L.ag;});return g;};
function resolveTie(T,rd,tie,leg,M){
  tie.legs[leg]={h:M.hid,a:M.aid,hg:M.hg,ag:M.ag,et:!!M.et,pen:M.pen||null};
  if(leg<rd.legs-1)return;
  let ga=aggOf(tie,tie.a),gb=aggOf(tie,tie.b);
  if(ga===gb&&seedRule(T,rd)){tie.w=T.teams.indexOf(tie.a)<T.teams.indexOf(tie.b)?tie.a:tie.b;return;}
  if(ga===gb&&!M.et){runMinutes(M,120);M.et=true;tie.legs[leg]={h:M.hid,a:M.aid,hg:M.hg,ag:M.ag,et:true,pen:null};ga=aggOf(tie,tie.a);gb=aggOf(tie,tie.b);}
  if(ga===gb){if(!M.pen)M.pen=penWin(M);tie.legs[leg].pen=M.pen;tie.pen=M.pen;const homeWins=M.pen.h>M.pen.a;tie.w=homeWins?M.hid:M.aid;}
  else tie.w=ga>gb?tie.a:tie.b;
}
function needsDecider(T,rd,tie,leg,M){
  if(leg<rd.legs-1||seedRule(T,rd))return false;
  const ga=aggOf(tie,tie.a)+(M.hid===tie.a?M.hg:M.ag-0)*0,gb=0;
  // goles acumulados incluyendo el partido en curso
  let A=0,B=0;[...tie.legs.filter(Boolean),{h:M.hid,a:M.aid,hg:M.hg,ag:M.ag}].forEach(L=>{if(L.h===tie.a)A+=L.hg;else if(L.a===tie.a)A+=L.ag;if(L.h===tie.b)B+=L.hg;else if(L.a===tie.b)B+=L.ag;});
  return A===B;
}
function runKO(T,r,leg){
  const rd=T.rounds[r];if(!rd.ties){if(T.br)return regEv(S.t+1,{tid:T.id,type:'ko',r,leg});drawKO(T,r);}
  rd.ties.forEach((tie,i)=>{
    if(tie.bye||tie.legs[leg])return;
    const h=leg===0?tie.a:tie.b,a=leg===0?tie.b:tie.a;
    if(S.user!=null&&(h===S.user||a===S.user)){
      if(!S.pend)S.pend={kind:'tn',tid:T.id,r,leg,i,h,a,t:S.t,nm:T.nm,rn:rd.nm+(rd.legs===2?(leg===0?' (ida)':' (vuelta)'):'')};else regEv(S.t+1,{tid:T.id,type:'ko',r,leg});
      return;}
    const M=newMatch(h,a,false);runMinutes(M,90);resolveTie(T,rd,tie,leg,M);applyLite(M,rd.neutral);
  });
  if(!(S.pend&&S.pend.tid===T.id))tryFinishRound(T,r,leg);
}
function tryFinishRound(T,r,leg){
  const rd=T.rounds[r];if(!rd||leg<rd.legs-1||rd.done)return;
  if(rd.ties.some(t=>!t.bye&&t.w==null))return;
  if(rd.done)return;
  rd.done=true;
  const losers=rd.ties.filter(t=>!t.bye).map(t=>t.w===t.a?t.b:t.a);
  losers.forEach(id=>{T.out[id]=rd.m;});
  T.alive=rd.ties.map(t=>t.w);
  const pm=T.kind!=='cont'?[0.25,0.3,0.4,0.55,0.8,1.2,2.0]:[2,3,4,6];
  T.alive.forEach(id=>{const c=S.clubs[id];if(rd.ties.find(t=>t.w===id&&t.bye))return;c.budget+=Math.round((c.tv+c.sp)*(pm[Math.min(r,pm.length-1)]));});
  if(r===T.rounds.length-1){T.champion=T.alive[0];if(T.kind==='po')T.winners=T.alive.slice();T.alive.forEach(id=>{T.out[id]=1;});crown(T);}
  else if(T.br){const nx=T.rounds[r+1];nx.ties=tiesOf(T,r+1);T.alive=nx.ties.flatMap(t=>[t.a,t.b]);}
  else if(T.kind==='cup'||T.rounds[r+1]){T.alive=rd.ties.map(t=>t.w);drawKO(T,r+1);}
}
function crown(T){
  if(T.kind==='po'){
    (T.winners||[T.champion]).forEach(w=>{const c=S.clubs[w],stay=w===T.up||w===T.up2,txt=stay?`${c.name} gana el playoff y conserva la categoría.`:`${c.name} gana el playoff y asciende.`;
      if(w===S.user){(S.celebrate=S.celebrate||[]).push({champ:true,nm:'el playoff',txt});inbox({ty:'info',title:stay?'¡Permanencia!':'¡Ascenso!',body:txt});}
      news(txt,'c');});
    return;
  }
  const c=S.clubs[T.champion];c.budget+=Math.round((c.tv+c.sp)*(T.kind!=='cont'?3:T.id==='CL'||T.id==='MC'?10:5));
  S.hist.tn=S.hist.tn||[];S.hist.tn.push({Y:T.Y,id:T.id,nm:T.nm,champ:c.name,cid:c.id,cal:T.kind==='cont'?!!T.cal:calOf(T.cc)});
  if(T.champion===S.user){(S.celebrate=S.celebrate||[]).push({champ:true,nm:'la '+T.nm,txt:'Tu club levanta el trofeo. La directiva está encantada.'});S.mgr.trophies=(S.mgr.trophies||0)+1;c.rep=Math.min(95,c.rep+(T.kind==='cup'?2:4));c.board=Math.min(100,c.board+(T.kind==='cup'?5:8));S.mgr.rep=Math.min(98,S.mgr.rep+(T.kind==='cup'?2:4));
    inbox({ty:'info',title:`¡Campeón de la ${T.nm}!`,body:`Tu club levanta la ${T.nm}. La directiva está encantada.`});}
  news(`${c.name} gana la ${T.nm} ${seasonLabel(T.Y,T.kind!=='cont'&&calOf(T.cc))}.`,'c');
}
function applyLite(M,neutral){
  [[M.H,M.hid],[M.A,M.aid]].forEach(([L,cid])=>{
    const c=S.clubs[cid],isU=cid===S.user,mult=((c.ins&&c.ins.press)?1.35:1)*(M.et?1.3:1)*(1-sAb(cid,'fit')*0.015);
    L.xi.forEach(x=>{const p=x.p;p.ap++;p.lp=S.t;p.fit=clamp(p.fit-ri(8,14)*mult,15,100);});
    if(isU)L.bench.filter(p=>p.h&&p.age<=21).slice(0,3).forEach(p=>{p.ap++;p.lp=S.t;});
  });
  M.goals.forEach(g=>{const p=S.players[g.pid];if(p)p.gc=(p.gc||0)+1;});
  matchBook(M,false);
  M.inj.forEach(id=>{const p=S.players[id];if(p)p.inj=injuryWeeks(p,p.club===S.user);});
  [...M.H.xi,...M.A.xi].forEach(x=>{delete x.p._hurt;});
  if(!neutral&&!(M.hid===S.user&&S.clubs[M.hid].incRef)){const hc=S.clubs[M.hid],gate=attendance(hc)*hc.price;hc.budget+=gate;if(M.hid===S.user){S.ledger.unshift({t:S.t,k:'gate',v:gate,txt:'Taquilla (copa) vs '+S.clubs[M.aid].name});S.ledger.length=Math.min(S.ledger.length,60);}}
}
function tournDay(){
  const evs=S.ev&&S.ev[S.t];if(!evs)return;
  evs.forEach(e=>{const T=S.tn[e.tid];if(!T)return;if(e.type==='gd')runGroup(T,e.md);else runKO(T,e.r,e.leg);});
}
function commitTournMatch(M){
  const p=S.pend,T=S.tn[p.tid];if(!p||!T)return;
  if(p.g!=null){settleGroup(T,T.groups[p.g],M);applyLite(M,false);}
  else{const rd=T.rounds[p.r],tie=rd.ties[p.i];resolveTie(T,rd,tie,p.leg,M);applyLite(M,rd.neutral);}
  recordStats(M);matchBonus(M);
  const my=M.hid===S.user?M.hg:M.ag,op=M.hid===S.user?M.ag:M.hg,c=userClub();
  if(my>op)c.rep=Math.min(95,c.rep+0.5);
  S.lastRes={h:M.hid,a:M.aid,hg:M.hg,ag:M.ag,t:S.t,sum:matchSummary(M),comp:T.nm};
  news(`${T.nm} · ${p.rn}: ${S.clubs[M.hid].name} ${M.hg}-${M.ag} ${S.clubs[M.aid].name}${M.pen?` (pen. ${M.pen.h}-${M.pen.a})`:M.et?' (prórroga)':''}.`,'c');
  S.pend=null;
  if(p.g!=null)tryFinishGroup(T,p.md);else tryFinishRound(T,p.r,p.leg);
}
/* ----- consulta para la interfaz ----- */
function userTournEvents(){
  const out=[],u=S.user;if(u==null||!S.tn)return out;
  Object.values(S.tn).forEach(T=>{
    if(T.champion!=null)return;
    if(T.kind==='cup'){
      if(T.out[u]!=null)return;
      for(let r=0;r<T.rounds.length;r++){const rd=T.rounds[r];if(rd.done)continue;if(!rd.ties)break;
        const tie=rd.ties.find(x=>x.a===u||x.b===u);
        if(tie&&!tie.bye&&!tie.legs[0])out.push({t:rd.dates[0],kind:'cup',label:`${T.nm} · ${rd.nm}`,h:tie.a,a:tie.b,tid:T.id});
        else if(tie&&tie.bye)out.push({t:rd.dates[0],kind:'cup',label:`${T.nm} · ${rd.nm}: exento`,tid:T.id,bye:true});
        break;}
    }else{
      if(T.stage==='group'){
        if(!T.teams.includes(u))return;
        const G=T.groups.find(g=>g.ids.includes(u));
        G.fx.forEach((md,i)=>{const m=md.find(([h,a])=>h===u||a===u);if(m&&G.tab[u].p<=i&&T.gdates[i]>=S.t-0)out.push({t:T.gdates[i],kind:'cont',label:`${T.nm} · jornada ${i+1}`,h:m[0],a:m[1],tid:T.id});});
      }else if(T.out[u]==null&&T.alive.includes(u)){
        for(let r=0;r<T.rounds.length;r++){const rd=T.rounds[r];if(rd.done)continue;if(!rd.ties)break;
          const tie=rd.ties.find(x=>x.a===u||x.b===u);
          if(tie)rd.dates.forEach((t,leg)=>{if(!tie.legs[leg])out.push({t,kind:T.kind==='cont'?'cont':T.kind,label:`${T.nm} · ${rd.nm}${rd.legs===2?(leg===0?' (ida)':' (vuelta)'):''}`,h:leg===0?tie.a:tie.b,a:leg===0?tie.b:tie.a,tid:T.id});});
          break;}
      }
    }
  });
  return out.filter(e=>e.t>=S.t).sort((a,b)=>a.t-b.t);
}
function userTournStatus(){
  const u=S.user,out=[];if(u==null||!S.tn)return out;
  Object.values(S.tn).forEach(T=>{
    if(T.kind==='cup'){if(T.cc!==userClub().cc)return;
      const o=T.out[u];let st;
      if(T.champion===u)st='Campeón';else if(o!=null){st='Eliminado en '+roundNameBySize(T,o);}else{const rd=T.rounds.find(r=>!r.done);st=rd?`Siguiente: ${rd.nm}`:'En juego';}
      out.push({nm:T.nm,st,ok:o==null,tid:T.id});
    }else if(T.teams.includes(u)){
      let st;
      if(T.kind==='po'&&(T.winners||[]).includes(u))st='Superado';else if(T.champion===u)st='Campeón';
      else if(T.stage==='group'){const G=T.groups.find(g=>g.ids.includes(u)),r=G.ids.slice().sort((a,b)=>G.tab[b].pts-G.tab[a].pts||(G.tab[b].gf-G.tab[b].ga)-(G.tab[a].gf-G.tab[a].ga))[0]===u?1:G.ids.slice().sort((a,b)=>G.tab[b].pts-G.tab[a].pts||(G.tab[b].gf-G.tab[b].ga)-(G.tab[a].gf-G.tab[a].ga)).indexOf(u)+1;st=`${T.lp?'Fase liga':'Grupo '+'ABCDEFGH'[T.groups.indexOf(G)]}: ${r}º (${G.tab[u].pts} pts)`;}
      else if(T.out[u]!=null)st=T.out[u]===32?(T.lp?'Eliminado en la fase liga':'Eliminado en la fase de grupos'):'Eliminado en '+roundNameBySize(T,T.out[u]);
      else st='En eliminatorias';
      out.push({nm:T.nm,st,ok:T.out[u]==null,tid:T.id});
    }
  });
  return out;
}
function roundNameBySize(T,m){const rd=T.rounds.find(r=>r.m===m);return rd?rd.nm.toLowerCase():'la ronda de '+m;}
function cupTarget(){
  const c=userClub(),n=S.clubs.filter(x=>x.cc===c.cc).length,rk=S.clubs.filter(x=>x.cc===c.cc).sort((a,b)=>b.skill-a.skill).findIndex(x=>x.id===c.id)+1;
  const f=rk/n;
  return f<=0.06?{out:4,txt:'Llegar a semifinales de la copa'}:f<=0.18?{out:8,txt:'Llegar a cuartos de final de la copa'}:f<=0.4?{out:16,txt:'Llegar a octavos de final de la copa'}:f<=0.7?{out:32,txt:'Superar al menos dos rondas de copa'}:{out:64,txt:'Ganar al menos un partido de copa'};
}
function userCupOut(){const c=userClub(),T=S.tn&&S.tn['cup:'+c.cc];if(!T)return 99;if(T.champion===c.id)return 1;return T.out[c.id]!=null?T.out[c.id]:99;}
