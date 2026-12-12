"use strict";
/* ================= torneos internacionales: clubes de todos los continentes y selecciones ================= */
/* gd = fechas de grupos, ko = rondas [nombre, fechas]; cal = año natural; fx = jornadas de grupo (3 = una vuelta) */
const KO_SA=[['Cuartos de final',[[8,12],[8,19]]],['Semifinales',[[10,21],[10,28]]],['Final',[[11,28]]]];
const KO_EU=[['Cuartos de final',[[3,4],[3,11]]],['Semifinales',[[4,8],[4,15]]],['Final',[[5,20]]]];
const GD_SA=[[3,4],[3,18],[4,8],[4,22],[5,6],[5,27]],GD_EU=[[9,17],[10,1],[10,22],[11,5],[11,26],[12,10]];
Object.assign(CONT,{
  CO:{nm:'Copa Conferencia',q:{ES:1,EN:1,DE:1,IT:1,FR:1,PT:1,NL:1,TR:1,RU:1,BE:1,SC:1,AT:1,CH:1,DK:1,PL:1,GR:1},skip:{},after:['CL','EL'],gd:GD_EU,ko:KO_EU,dow:4,prize:1},
  AS:{nm:'Copa de Campeones de Asia',q:{JP:6,SA:6,QA:4},skip:{},gd:GD_EU,ko:KO_EU,dow:2,prize:2},
  LI:{nm:'Copa Libertadores de Campeones',q:{BR:8,AR:8},skip:{},cal:true,gd:GD_SA,ko:KO_SA,dow:3,prize:2.5},
  SU:{nm:'Copa Sudamericana',q:{BR:8,AR:8},skip:{BR:8,AR:8},cal:true,gd:GD_SA,ko:KO_SA,dow:4,prize:1.2},
  CC:{nm:'Copa de Campeones de Norteamérica',q:{MX:8,US:8},skip:{},cal:true,gd:[[2,4],[2,11],[2,18],[2,25],[3,4],[3,11]],ko:[['Cuartos de final',[[4,8],[4,15]]],['Semifinales',[[5,6],[5,13]]],['Final',[[5,31]]]],dow:3,prize:1.5},
  MC:{nm:'Mundial de Clubes',q:{},skip:{},fx:3,every:4,gd:[[6,2],[6,6],[6,10]],ko:[['Cuartos de final',[[6,15]]],['Semifinales',[[6,19]]],['Final',[[6,24]]]],dow:6,prize:4}
});
const REG_CLUB={EU:['ES','EN','DE','IT','FR','PT','RU','NL','TR','BE','SC','AT','CH','DK','PL','GR'],SA:['BR','AR'],NA:['MX','US'],AS:['JP','SA','QA']};
const bestOf=(ccs,n,first)=>{
  const top=S.clubs.filter(c=>c.tier===1&&ccs.includes(c.cc)).sort((a,b)=>b.skill-a.skill).map(c=>c.id);
  return [...new Set(first.filter(i=>ccs.includes(S.clubs[i].cc)).concat(top))].slice(0,n);
};
const champsOf=ids=>(S.hist.tn||[]).filter(x=>ids.includes(x.id)).slice().reverse().map(x=>x.cid);
/* Mundial de Clubes: campeones recientes y, hasta completar, los más fuertes de cada continente */
const clubWorldTeams=()=>bestOf(REG_CLUB.EU,8,champsOf(['CL'])).concat(bestOf(REG_CLUB.SA,4,champsOf(['LI'])),bestOf(REG_CLUB.NA,2,champsOf(['CC'])),bestOf(REG_CLUB.AS,2,champsOf(['AS'])));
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
closeCalYear=function(cc){_itCal.apply(this,arguments);createCalCont(cc);};

/* ----- selecciones ----- */
/* [id, nombre, primer año, cada cuántos, mes, día, regiones, equipos] */
const NCUPS=[['WC','Mundial',2030,4,6,11,null,32],['EC','Eurocopa',2028,4,6,10,['EUO','EUE'],16],['CA','Copa América',2028,4,6,14,['SUD'],8],
  ['GC','Copa Oro',2027,2,6,12,['NOR'],8],['AC','Copa de Asia',2027,4,1,8,['ASI'],8],['AF','Copa de África',2027,2,6,20,['AFR'],16]];
/* fuerza de cada selección: media de sus once mejores, completada con su cantera */
function ntStrength(){
  const by={};for(const k in S.players){const p=S.players[k];if(p.where!=='retired'&&p.age>=18&&p.age<=38)(by[p.nat]=by[p.nat]||[]).push(p.ovr);}
  const out={};NATS.forEach(n=>{const l=(by[n[0]]||[]).sort((a,b)=>b-a).slice(0,11);while(l.length<11)l.push(Math.round(35+n[4]*18));out[n[0]]=l.reduce((a,b)=>a+b,0)/11+(n[4]-1)*8;});
  return out;
}
/* puede haber varios torneos a la vez: S.ncs es una lista */
function ncStart(def){
  const [id,nm,,,,,regs,size]=def,st=ntStrength();
  const cands=NATS.filter(n=>!regs||regs.includes(n[2])).map(n=>[n[0],st[n[0]]+gauss()*3]).sort((a,b)=>b[1]-a[1]);
  const n=Math.min(size,pow2floor(cands.length));
  const C={id,nm,Y:dateOf(S.t).getUTCFullYear(),alive:shuffle(cands.slice(0,n).map(x=>x[0])),st,won:{},next:S.t+3};
  (S.ncs=S.ncs||[]).push(C);
  news(`Empieza ${ncArt(nm)} ${nm} con ${n} selecciones.`,'g');ncRound(C);
}
const ncArt=nm=>nm==='Mundial'?'el':'la';
function ncSim(C,a,b){const d=C.st[a]-C.st[b],x=poisson(1.3*Math.exp(d/20)),y=poisson(1.3*Math.exp(-d/20));return x>y?a:y>x?b:Math.random()<0.5?a:b;}
function ncRound(C){
  const name=roundName(C.alive.length,C.alive.length/2);C.won={};
  for(let i=0;i<C.alive.length;i+=2){
    const a=C.alive[i],b=C.alive[i+1];
    if(S.nt&&(a===S.nt.cc||b===S.nt.cc)){const opp=a===S.nt.cc?b:a;
      S.nt.fix.push({opp,label:`${C.nm} · ${name}`,t:S.t,home:true,cup:`${C.id}:${i}`});
      inbox({ty:'info',title:`${C.nm}: ${name}`,body:`Tu selección juega contra ${NAT[opp].nm}. Juega el partido desde Inicio; si no, se simulará.`});}
    else C.won[i]=ncSim(C,a,b);
  }
}
function ncClose(C){
  if(S.nt)S.nt.fix.filter(f=>f.cup&&f.cup.startsWith(C.id+':')).forEach(f=>{S.nt.fix=S.nt.fix.filter(x=>x!==f);ntAuto(f);});
  const next=[];for(let i=0;i<C.alive.length;i+=2)next.push(C.won[i]||ncSim(C,C.alive[i],C.alive[i+1]));
  C.alive=next;
  if(next.length>1)return ncRound(C);
  const w=next[0];(S.hist.nc=S.hist.nc||[]).push({y:C.Y,nm:C.nm,cc:w});news(`${NAT[w].nm} gana ${ncArt(C.nm)} ${C.nm} ${C.Y}.`,'g');
  if(S.nt&&S.nt.cc===w){S.mgr.trophies=(S.mgr.trophies||0)+1;S.mgr.rep=Math.min(98,S.mgr.rep+6);(S.celebrate=S.celebrate||[]).push({champ:true,nm:C.nm,txt:`${NAT[w].nm} levanta el título contigo en el banquillo.`});}
  S.ncs=S.ncs.filter(x=>x!==C);
}
function ncDay(){
  (S.ncs||[]).slice().forEach(C=>{if(S.t>=C.next){C.next=S.t+3;ncClose(C);}});
  const d=dateOf(S.t),y=d.getUTCFullYear();
  NCUPS.filter(c=>y>=c[2]&&(y-c[2])%c[3]===0&&d.getUTCMonth()+1===c[4]&&d.getUTCDate()===c[5]).forEach(ncStart);
}
const _itDay=dayTick;
dayTick=function(){_itDay.apply(this,arguments);ncDay();};
const _itRec=ntRecord;
ntRecord=function(f,my,op){
  _itRec.apply(this,arguments);
  if(!f.cup||!S.nt)return;
  const [id,i]=f.cup.split(':'),C=(S.ncs||[]).find(x=>x.id===id);
  if(C)C.won[i]=my>op?S.nt.cc:my<op?f.opp:Math.random()<0.5?S.nt.cc:f.opp;
};
