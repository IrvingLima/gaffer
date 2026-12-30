"use strict";
/* ================= torneos internacionales: clubes de todos los continentes y selecciones ================= */
/* gd = fechas de grupos, ko = rondas [nombre, fechas]; cal = año natural; fx = jornadas de grupo (3 = una vuelta) */
const KO_SA=[['Octavos de final',[[7,15],[7,22]]],['Cuartos de final',[[8,12],[8,19]]],['Semifinales',[[10,21],[10,28]]],['Final',[[11,28]]]];
const KO_EU=[['Cuartos de final',[[3,4],[3,11]]],['Semifinales',[[4,8],[4,15]]],['Final',[[5,20]]]];
const GD_SA=[[3,4],[3,18],[4,8],[4,22],[5,6],[5,27]],GD_EU=[[9,17],[10,1],[10,22],[11,5],[11,26],[12,10]];
Object.assign(CONT,{
  CO:{nm:'Liga Conferencia',q:{ES:2,EN:2,DE:2,IT:2,FR:2,PT:2,NL:2,TR:2,RU:1,BE:2,SC:1,AT:1,CH:1,DK:2,PL:2,GR:2,SE:1,NO:1,CZ:1,HR:1,RS:1,UA:2,RO:1},skip:{},lp:6,gd:[[10,2],[10,23],[11,6],[11,27],[12,11],[12,18]],dow:4,prize:1},
  AS:{nm:'Champions de Asia',q:{JP:3,SA:3,QA:2,KR:3,CN:3,AU:2},skip:{},lp:6,gd:GD_EU,dow:2,prize:2},
  AF:{nm:'Champions de África',q:{MA:6,EG:5,ZA:5},skip:{},lp:6,gd:GD_EU,dow:3,prize:1.6},
  LI:{nm:'Copa Libertadores',q:{BR:7,AR:6,CO:4,CL:4,UY:4,EC:4,PE:3},skip:{},cal:true,gd:GD_SA,ko:KO_SA,dow:3,prize:2.5},
  SU:{nm:'Copa Sudamericana',q:{BR:7,AR:6,CO:4,CL:4,UY:4,EC:4,PE:3},skip:{BR:7,AR:6,CO:4,CL:4,UY:4,EC:4,PE:3},cal:true,gd:GD_SA,ko:KO_SA,dow:4,prize:1.2},
  CC:{nm:'Copa de Campeones Concacaf',q:{MX:8,US:8},skip:{},cal:true,cup:[[[2,4],[2,11]],[[3,4],[3,11]],[[4,8],[4,15]],[[5,31]]],dow:3,prize:1.5},
  LC:{nm:'Leagues Cup',q:{MX:8,US:8},skip:{},cal:true,cup:[[[8,2]],[[8,9]],[[8,16]],[[8,23]]],dow:6,prize:1},
  SE:{nm:'Supercopa de Europa',q:{},skip:{}},
  RS:{nm:'Recopa Sudamericana',q:{},skip:{},cal:true},
  MC:{nm:'Mundial de Clubes',q:{},skip:{},fx:3,every:4,gd:[[6,1],[6,5],[6,9]],ko:[['Octavos de final',[[6,13]]],['Cuartos de final',[[6,17]]],['Semifinales',[[6,21]]],['Final',[[6,25]]]],dow:6,prize:4}
});
/* formato real desde 2024: fase liga de 36, los 8 primeros a octavos y del 9º al 24º un playoff */
CONT.CL.q={ES:5,EN:5,DE:5,IT:5,FR:3,PT:2,NL:2,TR:1,RU:1,BE:1,SC:1,AT:1,CH:1,DK:1,PL:1,GR:1};
CONT.EL.q={ES:4,EN:4,DE:4,IT:4,FR:4,PT:2,NL:2,TR:1,RU:1,BE:1,SC:1,AT:1,CH:1,DK:1,PL:1,GR:1,CZ:1,HR:1,RS:1};
CONT.EL.skip=CONT.CL.q;
for(const cc in CONT.CO.q)CONT.CO.skip[cc]=(CONT.CL.q[cc]||0)+(CONT.EL.q[cc]||0);
Object.assign(CONT.CL,{nm:'Liga de Campeones',lp:8,gd:[[9,17],[10,1],[10,22],[11,5],[11,26],[12,10],[1,21],[1,28]],prize:3});
Object.assign(CONT.EL,{nm:'Liga Europa',lp:8,gd:[[9,18],[10,2],[10,23],[11,6],[11,27],[12,11],[1,22],[1,29]],prize:1.5});
const KO_LP=[[[2,11],[2,18]],[[3,11],[3,18]],[[4,8],[4,15]],[[4,29],[5,6]],[[5,30]]];
const REG_CLUB={EU:['ES','EN','DE','IT','FR','PT','RU','NL','TR','BE','SC','AT','CH','DK','PL','GR','SE','NO','CZ','HR','RS','UA','RO'],SA:['BR','AR','CO','CL','UY','EC','PE'],NA:['MX','US'],AS:['JP','SA','QA','KR','CN','AU'],AF:['MA','EG','ZA']};
const bestOf=(ccs,n,first)=>{
  const top=S.clubs.filter(c=>c.tier===1&&ccs.includes(c.cc)).sort((a,b)=>b.skill-a.skill).map(c=>c.id);
  return [...new Set(first.filter(i=>ccs.includes(S.clubs[i].cc)).concat(top))].slice(0,n);
};
const champsOf=ids=>(S.hist.tn||[]).filter(x=>ids.includes(x.id)).slice().reverse().map(x=>x.cid);
const pairs=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const BR_TAIL=[[['w0','w3'],['w1','w2']],[['w0','w1']]];
const BR_QF=[['w0','w7'],['w1','w6'],['w2','w5'],['w3','w4']];
/* cruces según cuántos clubes entran a la eliminatoria */
const BR={36:[pairs(8,i=>[8+i,23-i]),pairs(8,i=>[i,'w'+(7-i)]),BR_QF,...BR_TAIL],16:[pairs(4,i=>[i,7-i]),...BR_TAIL],
  cup:[pairs(8,i=>[i,15-i]),BR_QF.slice(0,0).concat([['w0','w7'],['w1','w6'],['w2','w5'],['w3','w4']]),...BR_TAIL],one:[[[0,1]]]};
const KO_NAMES={1:'Final',2:'Semifinales',4:'Cuartos de final',8:'Octavos de final'};
function koDates(def,Y,list){let prev=0;const set=leagueDateSet(Object.keys(def.q),1);
  return list.map(([mo,dd],i)=>{const t=Math.max(prev+3,dayOf(def.cal||mo>=7?Y:Y+1,mo,dd));prev=i===list.length-1&&def.q&&mo===5?t:freeDate(t,def.dow||3,set);return prev;});}
/* eliminatorias con cuadro fijo: br = cruces por ronda, dl = fechas por ronda */
function addRounds(T,def,br,dl,playoff){
  const flat=koDates(def,T.Y,dl.flat());let k=0;
  T.br=br.map((ties,r)=>[dl[r].length,ties]);
  br.forEach((ties,r)=>{const dates=dl[r].map(()=>flat[k++]),m=playoff&&r===0?24:ties.length*2;
    T.rounds.push({nm:playoff&&r===0?'Playoff':KO_NAMES[ties.length],m,after:ties.length,legs:dates.length,dates,ties:null,done:false,neutral:dates.length===1&&ties.length===1});
    dates.forEach((t,leg)=>regEv(t,{tid:T.id,type:'ko',r,leg}));});
}
function createBr(id,seeds,br,dl,Y){
  const def=CONT[id],T={id,nm:def.nm,kind:'cont',cal:!!def.cal,Y,teams:seeds.slice(),seeds,alive:seeds.slice(),stage:'ko',groups:[],rounds:[],out:{},champion:null,n:seeds.length};
  addRounds(T,def,br,dl);T.rounds[0].ties=tiesOf(T,0);S.tn[id]=T;return T;
}
/* fase liga: una sola tabla y unas pocas jornadas contra rivales distintos */
function createLP(id,teams,Y){
  const def=CONT[id],n=teams.length,tab={};teams.forEach(i=>{tab[i]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};});
  const set=leagueDateSet(Object.keys(def.q),1);
  const T={id,nm:def.nm,kind:'cont',cal:false,Y,lp:def.lp,teams:teams.slice(),stage:'group',groups:[{ids:teams.slice(),tab,fx:roundRobin(shuffle(teams.slice())).slice(0,def.lp)}],rounds:[],out:{},champion:null,alive:[],n};
  T.gdates=def.gd.map(([mo,dd])=>freeDate(dayOf(mo>=7?Y:Y+1,mo,dd),def.dow,set));
  T.gdates.forEach((t,md)=>regEv(t,{tid:id,type:'gd',md}));
  const br=BR[n]||BR[16];addRounds(T,def,br,n===36?KO_LP:KO_LP.slice(-br.length),n===36);
  S.tn[id]=T;return T;
}
const _itCont=createCont;
createCont=function(id,qual,Y){
  const def=CONT[id];
  if(!def.lp&&!def.cup)return _itCont.apply(this,arguments);
  Y=Y||S.Y;const teams=[];
  LEAGUES.forEach(L=>{const sk=def.skip[L.cc]||0,n=def.q[L.cc]||0;(qual[L.cc]||[]).slice(sk,sk+n).forEach(x=>teams.push(x));});
  if(def.cup){if(teams.length<16)return;return createBr(id,teams.slice(0,16).sort((a,b)=>S.clubs[b].skill-S.clubs[a].skill),BR.cup,def.cup,Y);}
  const n=teams.length>=36?36:teams.length>=16?16:0;if(!n)return;
  return createLP(id,teams.slice(0,n),Y);
};
const _itGroup=tryFinishGroup;
tryFinishGroup=function(T,md){
  if(!T.lp)return _itGroup.apply(this,arguments);
  const G=T.groups[0];
  if(T.stage!=='group'||G.ids.some(i=>G.tab[i].p<T.lp))return;
  const rank=G.ids.slice().sort((a,b)=>{const x=G.tab[a],y=G.tab[b];return y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf;}),cut=T.n===36?24:8;
  G.rank=rank;rank.slice(cut).forEach(id=>{T.out[id]=32;});
  rank.forEach((id,k)=>{const c=S.clubs[id];c.budget+=Math.round((c.tv+c.sp)*CONT[T.id].prize*(k<8?1.4:1));});
  T.seeds=rank;T.stage='ko';T.rounds[0].ties=tiesOf(T,0);T.alive=rank.slice(0,cut);
  news(`${T.nm}: termina la fase liga. ${T.n===36?'Los 8 primeros van a octavos; del 9º al 24º, playoff.':'Los 8 primeros van a cuartos.'}`,'c');
};
/* supercopas: un partido entre los dos últimos campeones */
function superCup(id,a,b,date,Y){
  const x=champsOf([a])[0],y=champsOf([b])[0];if(x==null||y==null||x===y)return;
  createBr(id,[x,y],BR.one,[[date]],Y);
}
const _itBuild=buildTournaments;
buildTournaments=function(){_itBuild.apply(this,arguments);superCup('SE','CL','EL',[8,13],S.Y);};
/* Mundial de Clubes: campeones recientes y, hasta completar, los más fuertes de cada continente */
const clubWorldTeams=()=>bestOf(REG_CLUB.EU,14,champsOf(['CL'])).concat(bestOf(REG_CLUB.SA,6,champsOf(['LI'])),bestOf(REG_CLUB.NA,4,champsOf(['CC'])),bestOf(REG_CLUB.AS,4,champsOf(['AS'])),bestOf(REG_CLUB.AF,4,champsOf(['AF'])));
/* Intercontinental: Asia contra Norteamérica, el ganador contra Sudamérica y la final contra Europa */
function createIC(){
  const seeds=[['EU','CL'],['SA','LI'],['NA','CC'],['AS','AS']].map(([reg,id])=>bestOf(REG_CLUB[reg],1,champsOf([id]))[0]);
  if(seeds.some(x=>x==null))return;
  const T={id:'IC',nm:'Copa Intercontinental',kind:'cont',Y:S.Y,stage:'ko',br:[[1,[[3,2]]],[1,[['w0',1]]],[1,[['w0',0]]]],seeds,teams:seeds.slice(),alive:seeds.slice(2),rounds:[],out:{},champion:null,n:4,groups:[]};
  [['Primera ronda',9],['Semifinales',13],['Final',17]].forEach(([nm,d],r)=>{
    const t=dayOf(S.Y,12,d);T.rounds.push({nm,m:4-r,after:3-r,legs:1,dates:[t],ties:null,done:false,neutral:true});regEv(t,{tid:'IC',type:'ko',r,leg:0});});
  T.rounds[0].ties=tiesOf(T,0);S.tn.IC=T;
}
/* las de año natural se sortean cuando cierran todas sus ligas */
function createCalCont(cc){
  for(const id in CONT){const def=CONT[id];if(!def.cal||!def.q[cc])continue;
    const ys=Object.keys(def.q).map(x=>(S.leagues.find(l=>l.cc===x&&l.tier===1)||{}).Y);
    if(ys.every(y=>y===ys[0])&&!(S.tn[id]&&S.tn[id].Y===ys[0]))createCont(id,S.nextQual,ys[0]);}
}
const _itCal=closeCalYear;
closeCalYear=function(cc){_itCal.apply(this,arguments);createCalCont(cc);
  if(cc==='BR'||cc==='AR'){const y=(S.tn.LI||{}).Y;if(y&&!(S.tn.RS&&S.tn.RS.Y===y)&&(S.hist.tn||[]).some(x=>x.id==='LI'))superCup('RS','LI','SU',[2,20],y);}};

/* ----- selecciones: clasificatorias, fase de grupos y eliminatorias ----- */
/* [id, nombre, primer año, cada cuántos, mes, día, regiones, equipos, plazas por zona (null = sin clasificatorias)] */
const EUR_R=['EUO','EUE'];
const NCUPS=[['WC','Mundial',2030,4,6,11,null,48,[[EUR_R,16],[['AFR'],10],[['ASI'],9],[['OCE'],1],[['SUD'],6],[['NOR'],6]]],
  ['EC','Eurocopa',2028,4,6,10,EUR_R,24,[[EUR_R,24]]],['CA','Copa América',2028,4,6,14,['SUD','NOR'],16,null],
  ['GC','Copa Oro',2027,2,6,12,['NOR'],16,[[['NOR'],12]]],['AC','Copa de Asia',2027,4,1,8,['ASI','OCE'],16,[[['ASI','OCE'],16]]],
  ['AF','Copa de África',2027,2,6,20,['AFR'],24,[[['AFR'],24]]]];
/* ventanas FIFA en las que se juegan las clasificatorias */
const NWIN=[[9,4,0],[9,8,0],[10,9,0],[10,13,0],[11,13,0],[11,17,0],[3,21,1],[3,25,1],[6,4,1],[6,8,1]];
/* fuerza de cada selección: media de sus once mejores, completada con su cantera */
function ntStrength(){
  const by={};for(const k in S.players){const p=S.players[k];if(p.where!=='retired'&&p.age>=18&&p.age<=38)(by[p.nat]=by[p.nat]||[]).push(p.ovr);}
  const out={};NATS.forEach(n=>{const l=(by[n[0]]||[]).sort((a,b)=>b-a).slice(0,11);while(l.length<11)l.push(Math.round(35+n[4]*18));out[n[0]]=l.reduce((a,b)=>a+b,0)/11+(n[4]-1)*8;});
  return out;
}
const ncArt=nm=>nm==='Mundial'?'el':'la';
const ncRow=()=>({p:0,gf:0,ga:0,pts:0});
const ncRank=(C,G)=>G.ids.slice().sort((a,b)=>G.tab[b].pts-G.tab[a].pts||(G.tab[b].gf-G.tab[b].ga)-(G.tab[a].gf-G.tab[a].ga)||G.tab[b].gf-G.tab[a].gf||C.st[b]-C.st[a]);
const ncPool=(C,regs)=>NATS.filter(n=>!regs||regs.includes(n[2])).map(n=>n[0]).sort((a,b)=>C.st[b]-C.st[a]);
function ncGroup(ids,legs){
  const tab={};ids.forEach(i=>{tab[i]=ncRow();});
  const l=ids.slice();if(l.length%2)l.push(null);
  let fx=roundRobin(shuffle(l)).map(md=>md.filter(([a,b])=>a!=null&&b!=null));
  if(legs===2)fx=fx.concat(fx.map(md=>md.map(([a,b])=>[b,a])));
  return {ids,tab,fx};
}
function ncNew(id,nm,Y){const C={id,nm,Y,st:ntStrength(),ph:'',groups:[],md:0,ms:[],res:{},next:1e9,dates:[],direct:[],quota:[]};(S.ncs=S.ncs||[]).push(C);return C;}
/* clasificatorias: grupos por zona a ida y vuelta en las ventanas de selecciones */
function ncQualStart(def,Y){
  const [id,nm,,every,mo,dd,,,zones]=def,C=ncNew(id,nm,Y),qy=Y-(every===4?2:1),end=dayOf(Y,mo,dd)-4;
  C.ph='q';
  zones.forEach(([regs,slots])=>{const pool=ncPool(C,regs);
    if(pool.length<=slots){C.direct.push(...pool);return;}
    const ng=regs[0]==='SUD'?1:Math.min(slots,Math.ceil(pool.length/5)),lists=Array.from({length:ng},()=>[]);
    pool.forEach((cc,i)=>{lists[Math.floor(i/ng)%2?ng-1-i%ng:i%ng].push(cc);});
    C.quota.push({from:C.groups.length,ng,slots});lists.forEach(l=>C.groups.push(ncGroup(l,2)));});
  for(let y=qy;y<=Y;y++)NWIN.forEach(([m,d,off])=>{const t=dayOf(y+off,m,d);if(t>S.t&&t<end)C.dates.push(t);});
  if(!C.groups.length){C.field=C.direct;C.ph='wait';return;}
  C.next=C.dates[0];news(`Arrancan las clasificatorias para ${ncArt(nm)} ${nm} ${Y}.`,'g');
}
/* juega (o deja pendiente, si es la tuya) una jornada o ronda */
function ncPlay(C,list,label){
  C.ms=list;C.res={};
  list.forEach(([h,a],i)=>{
    if(S.nt&&(h===S.nt.cc||a===S.nt.cc)){const opp=h===S.nt.cc?a:h;
      S.nt.fix.push({opp,label:`${C.nm} · ${label}`,t:S.t,home:true,cup:`${C.id}:${C.Y}:${i}`});
      inbox({ty:'info',title:`${C.nm}: ${label}`,body:`Tu selección juega contra ${NAT[opp].nm}. Juega el partido desde Inicio; si no, se simulará.`});}
    else{const d=C.st[h]-C.st[a];C.res[i]=[poisson(1.3*Math.exp(d/20)),poisson(1.3*Math.exp(-d/20))];}
  });
}
/* recoge los resultados; devuelve los ganadores (para las eliminatorias) */
function ncCollect(C){
  if(S.nt)S.nt.fix.filter(f=>f.cup&&f.cup.startsWith(C.id+':'+C.Y+':')).forEach(f=>{S.nt.fix=S.nt.fix.filter(x=>x!==f);ntAuto(f);});
  const win=C.ms.map(([h,a,gi],i)=>{
    const d=C.st[h]-C.st[a],[x,y]=C.res[i]||[poisson(1.3*Math.exp(d/20)),poisson(1.3*Math.exp(-d/20))];
    if(gi!=null){const T=C.groups[gi].tab,p=T[h],q=T[a];p.p++;q.p++;p.gf+=x;p.ga+=y;q.gf+=y;q.ga+=x;if(x>y)p.pts+=3;else if(y>x)q.pts+=3;else{p.pts++;q.pts++;}}
    return x>y?h:y>x?a:Math.random()<0.5?h:a;
  });
  C.ms=[];C.res={};return win;
}
const ncRoundOf=C=>C.groups.flatMap((G,gi)=>(G.fx[C.md]||[]).map(([h,a])=>[h,a,gi]));
/* los mejores de los grupos: k por grupo y, si faltan, los mejores del puesto siguiente */
function ncBest(C,groups,slots){
  const ranks=groups.map(G=>ncRank(C,G)),k=Math.floor(slots/groups.length),out=ranks.flatMap(r=>r.slice(0,k));
  const next=ranks.map((r,i)=>({cc:r[k],t:r[k]&&groups[i].tab[r[k]]})).filter(x=>x.cc).sort((a,b)=>b.t.pts-a.t.pts||(b.t.gf-b.t.ga)-(a.t.gf-a.t.ga));
  return out.concat(next.slice(0,slots-out.length).map(x=>x.cc));
}
function ncQualEnd(C){
  C.field=C.direct.concat(C.quota.flatMap(q=>ncBest(C,C.groups.slice(q.from,q.from+q.ng),q.slots)));
  C.ph='wait';C.next=1e9;
  if(S.nt){const mine=C.groups.some(G=>G.ids.includes(S.nt.cc));if(mine){const ok=C.field.includes(S.nt.cc);
    inbox({ty:'info',title:ok?'¡Clasificados!':'Sin clasificación',body:`${NAT[S.nt.cc].nm} ${ok?'jugará':'se queda fuera de'} ${ncArt(C.nm)} ${C.nm} ${C.Y}.`});
    S.mgr.rep=clamp(S.mgr.rep+(ok?2:-2),5,98);}}
}
/* fase final: grupos de cuatro a una vuelta */
function ncFinals(def,Y){
  const [id,nm,,,,,regs,size,zones]=def;
  let C=(S.ncs||[]).find(x=>x.id===id&&x.Y===Y);
  if(C&&C.ph==='q'){if(C.ms.length)ncCollect(C);while(C.md<C.groups.reduce((m,G)=>Math.max(m,G.fx.length),0)){ncPlay(C,ncRoundOf(C),'Clasificación');ncCollect(C);C.md++;}ncQualEnd(C);}
  if(!C)C=ncNew(id,nm,Y);
  let field=C.field;
  if(!field){const top=(r,n)=>ncPool(C,r).map(cc=>[cc,C.st[cc]+gauss()*3]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
    field=zones?zones.flatMap(([r,n])=>top(r,n)):top(['SUD'],10).concat(top(['NOR'],6));}
  field=field.slice().sort((a,b)=>C.st[b]-C.st[a]).slice(0,size);
  const ng=Math.floor(field.length/4),lists=Array.from({length:ng},()=>[]);
  for(let p=0;p<4;p++)shuffle(field.slice(p*ng,(p+1)*ng)).forEach((cc,i)=>lists[i].push(cc));
  Object.assign(C,{ph:'g',groups:lists.map(l=>ncGroup(l,1)),md:0,ms:[],next:S.t});
  news(`Empieza ${ncArt(nm)} ${nm}: ${ng*4} selecciones en ${ng} grupos.`,'g');
}
function ncKoStart(C){
  const ng=C.groups.length;let k=1;while(k<2*ng)k*=2;if(k>3*ng)k/=2;
  const ranks=C.groups.map(G=>ncRank(C,G));
  const order=p=>ranks.map((r,i)=>({cc:r[p],t:C.groups[i].tab[r[p]]})).sort((a,b)=>b.t.pts-a.t.pts||(b.t.gf-b.t.ga)-(a.t.gf-a.t.ga)).map(x=>x.cc);
  const q=order(0).concat(order(1),order(2)).slice(0,k);
  C.alive=[];for(let i=0;i<k/2;i++)C.alive.push(q[i],q[k-1-i]);
  C.ph='k';C.ko=[];
}
function ncKoPlay(C){
  const list=[];for(let i=0;i<C.alive.length;i+=2)list.push([C.alive[i],C.alive[i+1],null]);
  const name=roundName(C.alive.length,C.alive.length/2);C.ko.push({nm:name,ms:list.map(x=>[x[0],x[1]])});ncPlay(C,list,name);
}
function ncStep(C){
  if(C.ph==='q'){
    if(C.ms.length){ncCollect(C);C.md++;}
    const total=C.groups.reduce((m,G)=>Math.max(m,G.fx.length),0);
    if(C.md>=total)return ncQualEnd(C);
    if(S.t<C.dates[C.md]){C.next=C.dates[C.md];return;}
    ncPlay(C,ncRoundOf(C),'Clasificación');C.next=C.dates[C.md+1]||S.t+4;
  }else if(C.ph==='g'){
    if(C.ms.length){ncCollect(C);C.md++;}
    C.next=S.t+4;
    if(C.md<3)ncPlay(C,ncRoundOf(C),`Grupos, jornada ${C.md+1}`);
    else{ncKoStart(C);ncKoPlay(C);}
  }else if(C.ph==='k'){
    const win=ncCollect(C);C.alive=win;C.next=S.t+4;
    if(win.length>1)return ncKoPlay(C);
    const w=win[0];(S.hist.nc=S.hist.nc||[]).push({y:C.Y,nm:C.nm,cc:w});news(`${NAT[w].nm} gana ${ncArt(C.nm)} ${C.nm} ${C.Y}.`,'g');
    if(S.nt&&S.nt.cc===w){S.mgr.trophies=(S.mgr.trophies||0)+1;S.mgr.rep=Math.min(98,S.mgr.rep+6);(S.celebrate=S.celebrate||[]).push({champ:true,nm:C.nm,txt:`${NAT[w].nm} levanta el título contigo en el banquillo.`});}
    C.ph='done';C.champ=w;C.next=1e9;
  }
}
function ncDay(){
  if(S.ncs)S.ncs=S.ncs.filter(x=>x.groups);
  const d=dateOf(S.t),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,dd=d.getUTCDate();
  NCUPS.forEach(def=>{const [id,,first,every,mo,day,,,zones]=def,isEd=Y=>Y>=first&&(Y-first)%every===0;
    const qY=y+(every===4?2:1);
    if(zones&&m===9&&dd===1&&isEd(qY)&&!(S.ncs||[]).some(x=>x.id===id&&x.Y===qY)){S.ncs=(S.ncs||[]).filter(x=>x.id!==id);ncQualStart(def,qY);}
    if(isEd(y)&&m===mo&&dd===day){if(!zones)S.ncs=(S.ncs||[]).filter(x=>x.id!==id);ncFinals(def,y);}});
  (S.ncs||[]).forEach(C=>{if(S.t>=C.next)ncStep(C);});
}
const _itDay=dayTick;
dayTick=function(){_itDay.apply(this,arguments);ncDay();};
const _itRec=ntRecord;
ntRecord=function(f,my,op){
  _itRec.apply(this,arguments);
  if(!f.cup||!S.nt)return;
  const [id,Y,i]=f.cup.split(':'),C=(S.ncs||[]).find(x=>x.id===id&&x.Y===+Y);
  if(C&&C.ms[i])C.res[i]=C.ms[i][0]===S.nt.cc?[my,op]:[op,my];
};
/* ----- pantalla: en Copas, los torneos de selecciones junto a los de clubes ----- */
function ncView(C){
  const mine=S.nt&&S.nt.cc,team=cc=>`<span class="row nw" style="gap:6px">${flag(cc,12)} ${esc(NAT[cc].nm)}</span>`;
  let h=`<div class="panel"><div class="hd"><h2>${esc(C.nm)} ${C.Y}</h2><span class="sub">${C.ph==='q'?'Clasificatorias':C.ph==='wait'?'Clasificados':C.ph==='g'?'Fase de grupos':C.champ?'Campeón: '+esc(NAT[C.champ].nm):'Eliminatorias'}</span></div>`;
  if(C.ko&&C.ko.length)h+=C.ko.slice().reverse().map(r=>`<h3 style="margin-top:14px">${esc(r.nm)}</h3>${r.ms.map(([a,b])=>`<div class="kv ${a===mine||b===mine?'me2':''}">${team(a)}<span class="mute">vs</span>${team(b)}</div>`).join('')}`).join('');
  if(C.ph==='wait')h+=C.field.map(cc=>`<div class="kv">${team(cc)}</div>`).join('');
  else h+=`<div class="grid g2" style="align-items:start;margin-top:10px">${C.groups.map((G,gi)=>[G,gi]).sort((a,b)=>b[0].ids.includes(mine)-a[0].ids.includes(mine)).map(([G,gi])=>`<div><div class="lbl" style="margin-bottom:6px">Grupo ${gi+1}</div><table><tr><th>Selección</th><th class="n">PJ</th><th class="n">DG</th><th class="n">Pts</th></tr>${ncRank(C,G).map(cc=>`<tr class="${cc===mine?'me':''}"><td>${team(cc)}</td><td class="n">${G.tab[cc].p}</td><td class="n">${G.tab[cc].gf-G.tab[cc].ga}</td><td class="n"><b>${G.tab[cc].pts}</b></td></tr>`).join('')}</table></div>`).join('')}</div>`;
  return h+'</div>';
}
if(typeof vCups==='function'){
  const _itV=vCups;
  vCups=function(){
    const list=(S.ncs||[]).filter(x=>x.groups),C=list.find(x=>'nt:'+x.id===UI.f.tn),keep=UI.f.tn;
    if(C)UI.f.tn=null;
    let h=_itV.apply(this,arguments);UI.f.tn=keep;
    const opts=list.map(x=>`<option value="nt:${x.id}" ${x===C?'selected':''}>Selecciones · ${esc(x.nm)} ${x.Y}</option>`).join('');
    if(C){h=h.slice(0,h.indexOf('</select>'));return h.replace(/(<option value="(?!nt:)[^"]*") selected/g,'$1')+opts+'</select>'+ncView(C);}
    return h.replace('</select>',opts+'</select>');
  };
}
