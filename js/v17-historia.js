"use strict";
/* ================= premios individuales e historial de cada jugador ================= */
/* Todo va en textos cortos para que la partida no engorde:
   p.hh  temporadas  Y|cal|club|liga|pj|g|a|cs|ta|tr|valor(miles)|media|nota x10|mvp|cedido
   p.tras  traspasos   día|de|a|importe|tipo (v venta, l libre, c cesión, f fin de cesión, j cantera)
   p.aw  palmarés    Y|cal|código|ref */
const HV=x=>x==null?'':x,hPon=(p,k,a,max)=>{const l=p[k]?p[k].split(';'):[];l.push(a.map(HV).join('|'));p[k]=(max&&l.length>max?l.slice(-max):l).join(';');};
const hLee=(p,k)=>p[k]?p[k].split(';').map(x=>x.split('|')):[];
const hPremio=(p,Y,cal,cod,ref)=>{if(p)hPon(p,'aw',[Y,cal?1:0,cod,ref],60);};

/* ---------- 1. traspasos y temporadas ---------- */
function hMov(p,de,a,fee,tipo){
  const u=hLee(p,'tras').pop();if(u&&+u[0]===S.t&&+u[2]===(a==null?-1:a))return;
  hPon(p,'tras',[S.t,de==null?-1:de,a==null?-1:a,Math.round(fee||0),tipo],14);
  /* lo jugado hasta hoy queda a nombre del club que deja */
  if(de!=null&&S.clubs[de]&&p.ls&&p.ls.pj&&tipo!=='c'&&tipo!=='f'){const lg=p.ls.lg!=null?p.ls.lg:S.clubs[de].lg;hFila(p,de,lg,userLgY(lg));p.hb={lg,pj:p.ls.pj,g:p.ls.g,a:p.ls.a,cs:p.ls.cs,yc:p.ls.yc,rc:p.ls.rc};}
}
const userLgY=lg=>{const l=S.leagues[lg];return l&&calOf(l.cc)?[l.Y,1]:[S.Y,0];};
function hFila(p,cid,lg,[Y,cal],ced){
  const s=p.ls||{},b=p.hb&&p.hb.lg===lg?p.hb:{},d=k=>(s[k]||0)-(b[k]||0),x=p.ss&&p.club===S.user?p.ss:null;if(d('pj')<1)return;
  hPon(p,'hh',[Y,cal?1:0,cid,lg,d('pj'),d('g'),d('a'),d('cs'),d('yc'),d('rc'),Math.round(valueOf(p)/1e3),p.ovr,x&&x.pj?Math.round(x.rt/x.pj*10):'',x&&x.mvp?x.mvp:'',ced?1:'']);
}
moveTo=(f=>function(p,a,fee){const de=p.club,w=p.where;if(!(w==='first'&&de===a))hMov(p,w==='first'||w==='acad'||w==='loan'?de:null,a,fee,de!=null&&fee>0?'v':'l');return f.apply(this,arguments);})(moveTo);
refillClub=(f=>function(c){const a=new Set(c.players),r=f.apply(this,arguments);c.players.forEach(i=>{if(a.has(i))return;const p=S.players[i];if(p&&p.fa!=null&&!hLee(p,'tras').some(t=>+t[0]===S.t))hMov(p,null,c.id,0,'l');});return r;})(refillClub);
/* tu plantilla: se compara con la última vista para no perder ninguna vía de entrada o salida */
function hBarrido(){
  const c=userClub();if(!c||!S.mgr)return;const B=S.hSet,L=c.players.slice();
  if(!B||B.c!==c.id){S.hSet={c:c.id,l:L};L.forEach(i=>{const p=S.players[i];if(p&&!p.tras&&p.paidAt!=null){const k=S.t;S.t=p.paidAt;try{hPon(p,'tras',[p.paidAt,-1,c.id,Math.round(p.paid||0),p.paid?'v':'l'],14);}finally{S.t=k;}}});return;}
  const a=new Set(B.l),b=new Set(L);if(a.size===b.size&&L.every(i=>a.has(i)))return;
  L.forEach(i=>{if(a.has(i))return;const p=S.players[i];if(!p)return;const u=hLee(p,'tras').pop();if(u&&+u[2]===c.id&&S.t-u[0]<40)return;
    if(p.lo)hMov(p,p.lo.from,c.id,0,'c');else if(p.h&&p.paidAt!==S.t&&!(u&&u[4]==='c'&&+u[1]===c.id))hMov(p,null,c.id,0,'j');else if(u&&u[4]==='c'&&+u[1]===c.id)hMov(p,+u[2],c.id,0,'f');else hMov(p,p.hc!=null?p.hc:null,c.id,p.paidAt!=null&&S.t-p.paidAt<8?p.paid:0,p.paid&&S.t-p.paidAt<8?'v':'l');delete p.hc;});
  B.l.forEach(i=>{if(b.has(i))return;const p=S.players[i];if(!p||p.where==='retired')return;const u=hLee(p,'tras').pop();if(u&&+u[1]===c.id&&S.t-u[0]<8)return;
    if(p.loan){hMov(p,c.id,p.loan.cid,0,'c');return;}
    if(p.club!=null&&p.club!==c.id){const t=(S.tlog||[]).find(x=>x.k==='out'&&x.n===p.name&&S.t-x.t<8);hMov(p,c.id,p.club,t?t.fee:0,u&&u[4]==='c'&&+u[2]===c.id&&!t?'f':t&&t.fee?'v':'l');}
    else if(p.where==='free')hMov(p,c.id,null,0,'l');});
  S.hSet={c:c.id,l:L};
}
save=(f=>function(){try{if(S&&S.user!=null)hBarrido();}catch(e){anotaFallo(e,'historial');}return f.apply(this,arguments);})(save);
/* quien llega por traspaso recuerda de qué club viene */
doSigning=(f=>function(p){if(p.club!=null&&p.club!==S.user)p.hc=p.club;return f.apply(this,arguments);})(doSigning);

/* ---------- 2. premios de cada liga ---------- */
const PREMIOS={MVP:['Mejor jugador','balon','mvp'],BOT:['Máximo goleador','bota','goleador'],ASI:['Máximo asistente','asistente','asistente'],GUA:['Mejor portero','guante','guante'],JOV:['Mejor joven','joven','joven'],XI:['Once ideal','once','once'],MES:['Jugador del mes','mes','mes'],
  BO:['Balón de Oro','balon'],BB:['Bota de Oro','bota'],BJ:['Mejor joven del mundo','joven'],BX:['Once mundial','once'],BG:['Guante de Oro','guante']};
const PREM_IC={asistente:'swap',guante:'shield',once:'users',mes:'star',bota:'bolt',balon:'trophy',joven:'sprout'};
const premioImg=(k,px)=>{const q=PREMIOS[k],r=q&&[q[2],q[1]].map(x=>`premios/${x}.webp`).find(x=>RECURSOS.has(x));return r?recImg(r,px):`<i class="medp" style="width:${px}px;height:${px}px">${ic(PREM_IC[q?q[1]:'']||'star')}</i>`;};
function candidatos(lg,min){
  const T=sortedTable(lg),pos={},n=T.length,o=[];T.forEach((r,i)=>{pos[r.id]=i+1;});
  const med=lg.ids.reduce((s,i)=>s+S.clubs[i].skill,0)/n;
  lg.ids.forEach(id=>S.clubs[id].players.forEach(i=>{const p=S.players[i],s=p&&lsIn(p,lg.id);if(!s||s.pj<min)return;const q=pos[id],eq=q===1?6:q<=3?3.5:q<=n*.4?1.5:0,ga=s.g+s.a*.65;
    o.push({p,s,id,q,mvp:ga*(p.pos==='DEF'?1.25:p.pos==='MID'?1.1:1)+s.cs*.55+(p.pos==='DEF'?s.pj*.13:p.pos==='MID'?s.pj*.1:0)+(p.ovr-med)*.55+eq,xi:(p.ovr-med)*.7+ga*(p.pos==='DEF'?1.1:.8)+s.cs*.6+s.pj*.12+eq});}));
  return o;
}
function premiosDe(lg){
  const jug=Math.max(1,...lg.ids.map(i=>(lg.tab[i]||{}).p||0)),C=candidatos(lg,Math.max(1,Math.round(jug*.4)));if(C.length<20)return null;
  const by=f=>C.slice().sort((a,b)=>f(b)-f(a)),x=(c,v)=>c&&[c.p.id,c.p.name,c.id,v],top=f=>by(f)[0];
  const gk=C.filter(c=>c.p.pos==='GK').sort((a,b)=>b.s.cs-a.s.cs||a.q-b.q||b.p.ovr-a.p.ovr)[0],g=top(c=>c.s.g*100-c.s.pj),a=top(c=>c.s.a*100-c.s.pj),j=C.filter(c=>c.p.age<=21).sort((p,q)=>q.mvp-p.mvp)[0],m=top(c=>c.mvp);
  const xi=[];[['GK',1],['DEF',4],['MID',3],['FWD',3]].forEach(([k,n])=>C.filter(c=>c.p.pos===k).sort((p,q)=>q.xi-p.xi).slice(0,n).forEach(c=>xi.push([c.p.id,c.p.name,c.id,k])));
  return {MVP:x(m,`${m.s.g} G · ${m.s.a} A`),BOT:x(g,g.s.g),ASI:x(a,a.s.a),GUA:gk&&x(gk,gk.s.cs),JOV:j&&x(j,`${j.p.age} años`),xi};
}
leagueClose=(f=>function(sum,sel){
  const uc=userClub(),mia=uc&&sel(uc.cc)?uc.lg:-1,PR={},Yde={};let extra=null;
  S.leagues.forEach(lg=>{if(!sel(lg.cc))return;Yde[lg.id]=userLgY(lg.id);PR[lg.id]=premiosDe(lg);
    lg.ids.forEach(cid=>S.clubs[cid].players.forEach(i=>{const p=S.players[i];if(!p)return;const s=lsIn(p,lg.id);if(s)hFila(p,cid,lg.id,Yde[lg.id],p.lo?1:0);}));});
  if(mia>=0){(S.ac&&S.ac.loans||[]).forEach(i=>{const p=S.players[i];if(p&&p.loan&&p.loan.apps){const q=S.clubs[p.loan.cid];if(q)hPon(p,'hh',[Yde[mia][0],Yde[mia][1],q.id,q.lg,p.loan.apps,p.loan.goals||0,0,0,0,0,Math.round(valueOf(p)/1e3),p.ovr,'','',1]);}});extra=resumenExtra(uc,S.leagues[mia]);}
  const r=f.apply(this,arguments);
  S.hist.lp=S.hist.lp||{};
  Object.keys(PR).forEach(id=>{const A=PR[id],lg=S.leagues[id],[Y,cal]=Yde[id];if(!A)return;const L=S.hist.lp[id]=S.hist.lp[id]||[];
    L.unshift({Y,cal,...A,xi:lg.tier===1||+id===mia?A.xi:undefined});L.length=Math.min(L.length,+id===mia||lg.tier===1?12:5);
    ['MVP','BOT','ASI','GUA','JOV'].forEach(k=>{if(A[k])hPremio(S.players[A[k][0]],Y,cal,k,id);});if(lg.tier<=2||+id===mia)A.xi.forEach(x=>hPremio(S.players[x[0]],Y,cal,'XI',id));
    /* el título de liga, para quienes lo ganaron en el campo */
    if(!(lg.tier===1&&LG_BY_CC[lg.cc].lig)&&lg.ch!=null)S.clubs[lg.ch].players.forEach(i=>hPremio(S.players[i],Y,cal,'TL',id));});
  if(mia>=0&&sum.user){sum.user.x=extra;const A=PR[mia];sum.user.aw=A?{...A}:null;if(A)premiaTuyos(A,S.leagues[mia],uc);}
  /* se guarda entera la historia de los buenos, los tuyos y los premiados; del resto, las últimas temporadas */
  Object.keys(PR).forEach(id=>S.leagues[id].ids.forEach(cid=>S.clubs[cid].players.forEach(i=>{const p=S.players[i];if(!p)return;delete p.hb;if(!p.hh||p.ovr>=74||p.paidAt!=null||p.h||p.hv||cid===S.user||(p.aw&&/MVP|BOT|BO/.test(p.aw)))return;const l=p.hh.split(';');if(l.length>4)p.hh=l.slice(-4).join(';');})));
  return r;})(leagueClose);
function premiaTuyos(A,lg,c){
  const g={};['MVP','BOT','ASI','GUA','JOV'].forEach(k=>{if(A[k]&&A[k][2]===c.id)(g[A[k][0]]=g[A[k][0]]||[]).push(PREMIOS[k][0].toLowerCase());});A.xi.forEach(x=>{if(x[2]===c.id)(g[x[0]]=g[x[0]]||[]).push('once ideal');});
  const l=Object.entries(g);if(!l.length)return;
  l.forEach(([i,w])=>{const p=S.players[i];if(!p)return;p.hv=1;p.mo=clamp((p.mo==null?70:p.mo)+4+w.length*2,0,100);p.mv=Math.min(1.2,(p.mv||1)*(1+.02*w.length));});
  S.mgr.rep=clamp(S.mgr.rep+Math.min(2,l.length*.5),5,98);
  inbox({ty:'info',title:l.length===1?`${S.players[l[0][0]].name}, premiado en ${lg.nm}`:`${l.length} de los tuyos, premiados en ${lg.nm}`,body:l.map(([i,w])=>`${S.players[i].name}: ${w.join(', ')}`).join('. ')+'.',pid:+l[0][0]});
}
/* copas y torneos: al palmarés de toda la plantilla */
crown=(f=>function(T){const r=f.apply(this,arguments);if(T.kind!=='po'&&T.champion!=null&&S.clubs[T.champion]){const cal=T.kind==='cont'?!!T.cal:!!calOf(T.cc);S.clubs[T.champion].players.forEach(i=>hPremio(S.players[i],T.Y!=null?T.Y:S.Y,cal,T.kind==='lig'?'TA':'TC',T.nm.replace(/[|;]/g,' ')+'~'+T.id));}return r;})(crown);
runGala=(f=>function(){const G=f.apply(this,arguments);if(!G)return G;const P=x=>x&&S.players[x.pid];
  const gk=G.xi.find(x=>x.pos==='GK');if(gk)G.gk=gk;
  hPremio(P(G.top[0]),G.Y,0,'BO');if(G.boot)hPremio(P(G.boot),G.Y,0,'BB');if(G.young)hPremio(P(G.young),G.Y,0,'BJ');if(gk)hPremio(P(gk),G.Y,0,'BG');G.xi.forEach(x=>hPremio(P(x),G.Y,0,'BX'));[G.top[0],G.boot,G.young,...G.xi].forEach(x=>{const p=P(x);if(p)p.hv=1;});return G;})(runGala);
/* jugador del mes de tu liga */
function premioMes(){
  const c=userClub();if(!c)return;const lg=leagueOf(c.id),d=dateOf(S.t),m=d.getUTCFullYear()*12+d.getUTCMonth(),foto=()=>{const o={};lg.ids.forEach(i=>S.clubs[i].players.forEach(k=>{const p=S.players[k],s=p&&lsIn(p,lg.id);if(s)o[k]=[s.pj,s.g,s.a,s.cs];}));return o;};
  const M=S.mesB;if(!M||M.lg!==lg.id){S.mesB={lg:lg.id,m,o:foto()};return;}if(M.m===m)return;
  let best=null;lg.ids.forEach(i=>S.clubs[i].players.forEach(k=>{const p=S.players[k],s=p&&lsIn(p,lg.id);if(!s)return;const b=M.o[k]||[0,0,0,0],pj=s.pj-b[0],g=s.g-b[1],a=s.a-b[2],cs=s.cs-b[3];if(pj<2||pj<0)return;const v=(g+a*.65+cs*.8)+(p.ovr-c.skill)*.05+(posOf(i)<=3?.4:0);if(!best||v>best.v)best={p,i,v,g,a,cs,pj};}));
  S.mesB={lg:lg.id,m,o:foto()};if(!best||best.v<1.2)return;
  const nm=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][(M.m%12+12)%12],[Y,cal]=userLgY(lg.id),tx=best.cs>best.g+best.a?`${best.cs} porterías a cero`:`${best.g} goles y ${best.a} asistencias`;
  hPremio(best.p,Y,cal,'MES',nm);(S.hist.mes=S.hist.mes||[]).unshift({m:nm,Y,cal,lg:lg.id,pid:best.p.id,n:best.p.name,cid:best.i,tx});S.hist.mes.length=Math.min(S.hist.mes.length,14);
  if(best.i===c.id){best.p.hv=1;best.p.mo=clamp((best.p.mo==null?70:best.p.mo)+5,0,100);inbox({ty:'info',title:`${best.p.name}, jugador del mes`,body:`Lo eligen el mejor de ${lg.nm} en ${nm}: ${tx} en ${best.pj} partidos.`,pid:best.p.id});}
  else news(`${best.p.name} (${S.clubs[best.i].name}), jugador de ${nm} en ${lg.nm}.`,'g');
}
weeklyTick=(f=>function(){const r=f.apply(this,arguments);if(S.user!=null)try{premioMes();const c=userClub(),L=leagueOf(c.id);if(L.rd){const H=S.posH&&S.posH.lg===L.id&&S.posH.Y===L.Y+'/'+S.Y?S.posH:(S.posH={lg:L.id,Y:L.Y+'/'+S.Y,l:[]});if(H.rd!==L.rd){H.rd=L.rd;H.l.push(posOf(c.id));}}}catch(e){anotaFallo(e,'premios');}return r;})(weeklyTick);

/* ---------- 3. ficha: pestaña Historial ---------- */
const hClub=(i,px)=>i>=0&&S.clubs[i]?`${crest(S.clubs[i],px||22)}<span class="ellip">${esc(S.clubs[i].name)}</span>`:'<span class="mute">Sin equipo</span>';
function curvaValor(p,R){
  const P=R.map(r=>[+r[0]+(+r[1]?.99:1),+r[10]*1e3,+r[2]]);P.push([yOf(S.t)+(dateOf(S.t).getUTCMonth()+1)/12,valueOf(p),p.club!=null?p.club:-1]);
  const q=P.filter((x,i)=>!i||x[0]>P[i-1][0]);if(q.length<2)return '';const w=340,h=120,x0=q[0][0],x1=q[q.length-1][0],mx=Math.max(...q.map(x=>x[1]),1),X=v=>12+(v-x0)/(x1-x0||1)*(w-24),Y=v=>h-18-(v/mx)*(h-44),top=q.reduce((a,b)=>b[1]>a[1]?b:a);
  const pts=q.map(x=>[X(x[0]),Y(x[1])]);
  return `<svg class="hval" viewBox="0 0 ${w} ${h}" role="img" aria-label="Valor de mercado: ahora ${EUR(valueOf(p))}, máximo ${EUR(top[1])}"><path d="M${pts[0][0]} ${h-16}L${pts.map(x=>x.map(v=>v.toFixed(1)).join(' ')).join('L')}L${pts[pts.length-1][0]} ${h-16}Z" class="ar"/><polyline points="${pts.map(x=>x.map(v=>v.toFixed(1)).join(',')).join(' ')}" class="li"/>${pts.map((x,i)=>`<circle cx="${x[0].toFixed(1)}" cy="${x[1].toFixed(1)}" r="4" style="fill:${S.clubs[q[i][2]]?S.clubs[q[i][2]].c1:'var(--mute)'}"/>`).join('')}<text x="12" y="${h-3}">${Math.floor(q[0][0])}</text><text x="${w-12}" y="${h-3}" text-anchor="end">Hoy</text></svg>`;
}
function filasHist(p){
  const R=hLee(p,'hh').slice();
  /* la temporada en curso, al día */
  if(p.ls&&p.ls.pj&&p.club!=null&&S.clubs[p.club]){const lg=p.ls.lg!=null?p.ls.lg:S.clubs[p.club].lg,b=p.hb&&p.hb.lg===lg?p.hb:{},d=k=>(p.ls[k]||0)-(b[k]||0),[Y,c]=userLgY(lg),x=p.ss&&p.club===S.user?p.ss:null;if(d('pj')>0)R.push([Y,c,p.club,lg,d('pj'),d('g'),d('a'),d('cs'),d('yc'),d('rc'),'',p.ovr,x&&x.pj?Math.round(x.rt/x.pj*10):'',x&&x.mvp||'','','ya']);}
  return R;
}
function histHTML(p){
  const R=filasHist(p),gk=p.pos==='GK',T=hLee(p,'tras').slice().reverse(),A=hLee(p,'aw'),s=k=>R.reduce((a,r)=>a+(+r[k]||0),0),V=curvaValor(p,hLee(p,'hh')),mx=Math.max(valueOf(p),...hLee(p,'hh').map(r=>+r[10]*1e3));
  const G={};A.forEach(a=>{const k=a[2]+(a[2][0]==='T'?'|'+(a[2]==='TL'?a[3]:String(a[3]).split('~')[0]):['BO','BB','BJ','BG','BX','MES'].includes(a[2])?'':'|'+a[3]);(G[k]=G[k]||{a,l:[]}).l.push(a[2]==='MES'?a[3]:seasonLabel(+a[0],+a[1]));});
  const nom=a=>a[2]==='TL'?S.leagues[a[3]]?`Campeón de ${S.leagues[a[3]].nm} (${LG_BY_CC[S.leagues[a[3]].cc].nm})`:'Campeón de liga':a[2][0]==='T'?esc(String(a[3]).split('~')[0]):PREMIOS[a[2]]?PREMIOS[a[2]][0]+(S.leagues[a[3]]&&!['MES','BO','BB','BJ','BG','BX'].includes(a[2])?`, ${S.leagues[a[3]].nm} (${LG_BY_CC[S.leagues[a[3]].cc].nm})`:''):a[2];
  const img=a=>{if(a[2][0]!=='T')return premioImg(a[2],40);const l=S.leagues[a[3]],id=String(a[3]).split('~')[1]||'';return a[2]==='TL'&&l?trofeoImg({k:'liga',id:`liga-${l.cc}-${l.tier}`,cc:l.cc},40):a[2]==='TA'?trofeoImg({k:'liga',id:`liga-${id.split(':')[1]}-1`,cc:id.split(':')[1]},40):/^cup:/.test(id)?trofeoImg({k:'copa',id,cc:id.slice(4)},40):trofeoImg({k:'cont',id},40);};
  const ord=['BO','BB','BG','BJ','BX','TC','TL','TA','MVP','BOT','ASI','GUA','JOV','XI','MES'],PL=Object.values(G).sort((a,b)=>ord.indexOf(a.a[2])-ord.indexOf(b.a[2]));
  const TI={v:'Traspaso',l:'Libre',c:'Cesión',f:'Vuelve de cesión',j:'Sube de la cantera'};
  return `<div class="hist17"><div class="dbar"><div><small>Valor hoy</small><b>${EUR(valueOf(p))}</b></div><div><small>Valor máximo</small><b>${EUR(mx)}</b></div><div><small>Partidos</small><b>${s(4)}</b></div><div><small>${gk?'Porterías a cero':'Goles y asist.'}</small><b>${gk?s(7):`${s(5)} y ${s(6)}`}</b></div></div>
   ${V?`<h3>Valor de mercado</h3>${V}`:''}
   <h3>Palmarés</h3>${PL.length?`<div class="pal17">${PL.map(x=>`<div>${img(x.a)}<span><b>${nom(x.a)}</b><small>${x.l.slice(-6).join(', ')}</small></span>${x.l.length>1?`<em>${x.l.length}</em>`:''}</div>`).join('')}</div>`:'<p class="sub">Todavía sin títulos ni premios.</p>'}
   <h3>Temporadas en liga</h3>${R.length?`<div class="tem17"><div class="th"><span>Club</span><i>PJ</i><i>${gk?'P. 0':'G'}</i><i>${gk?'TA':'A'}</i><i>Nota</i></div>${R.slice().reverse().map(r=>`<div class="${r[15]?'ya':''}" ${S.clubs[r[2]]?`data-act="clubview" data-id="${r[2]}"`:''}><span>${S.clubs[r[2]]?crest(S.clubs[r[2]],28):''}<span><b class="ellip">${S.clubs[r[2]]?esc(S.clubs[r[2]].name):'—'}</b><small class="ellip">${seasonLabel(+r[0],+r[1])}${S.leagues[r[3]]?' · '+S.leagues[r[3]].nm:''}${r[14]?' · cedido':''}${r[15]?' · en curso':''}</small></span></span><i>${r[4]}</i><i>${gk?r[7]:r[5]}</i><i>${gk?r[8]:r[6]}</i><i>${r[12]!==''?(r[12]/10).toFixed(1):'–'}</i></div>`).join('')}<div class="tot"><span>Total</span><i>${s(4)}</i><i>${gk?s(7):s(5)}</i><i>${gk?s(8):s(6)}</i><i></i></div></div>${R.some(r=>r[12]!=='')?'':'<p class="sub">La nota solo se registra con tu equipo.</p>'}`:`<p class="sub">${p.prev&&p.prev.pj?`La temporada pasada jugó ${p.prev.pj} partidos: ${p.prev.g} goles y ${p.prev.a} asistencias. `:''}Su historial se llena desde esta temporada.</p>`}
   <h3>Traspasos</h3>${T.length?`<div class="tra17">${T.map(t=>`<div><small>${fmtD(+t[0])} ${yOf(+t[0])}</small><div><span>${hClub(+t[1])}</span><i aria-hidden="true">→</i><span>${hClub(+t[2])}</span></div><b>${+t[3]?EUR(+t[3]):TI[t[4]]||'Libre'}</b></div>`).join('')}</div>`:'<p class="sub">No ha cambiado de club desde que hay registros.</p>'}</div>`;
}
mPlayer=(f=>function(pid){
  const p=S.players[pid];if(!p)return f.apply(this,arguments);const v=UI.m&&UI.m.type==='player'&&UI.m.v==='h',tabs=`<div class="seg fich17" role="tablist"><button role="tab" aria-selected="${!v}" class="${v?'':'on'}" data-act="pv17" data-v="">Ficha</button><button role="tab" aria-selected="${v}" class="${v?'on':''}" data-act="pv17" data-v="h">Historial</button></div>`;
  const h=f.apply(this,arguments),i=h.indexOf('<div class="grid g2"');if(i<0)return h;
  return v?h.slice(0,i)+tabs+histHTML(p)+'</div></div>':h.slice(0,i)+tabs+h.slice(i);})(mPlayer);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="pv17"]');if(!b||!UI.m)return;e.stopImmediatePropagation();UI.m.v=b.dataset.v;renderModal();const x=document.querySelector('#modalRoot .box');if(x)x.scrollTop=0;},true);

/* ---------- 4. Liga → Premios ---------- */
const onceHTML=xi=>{const L={GK:[],DEF:[],MID:[],FWD:[]};xi.forEach(x=>L[x[3]].push(x));return `<div class="once17">${['FWD','MID','DEF','GK'].map(k=>`<div>${L[k].map(x=>`<button data-act="player" data-id="${x[0]}" class="${x[2]===S.user?'mio':''}">${S.clubs[x[2]]?crest(S.clubs[x[2]],34):''}<b>${esc(x[1].split(' ').slice(-1)[0])}</b></button>`).join('')}</div>`).join('')}</div>`;};
function podio(A,mini){
  const u={BOT:' goles',ASI:' asistencias',GUA:' a cero'};
  return `<div class="pre17">${['MVP','BOT','ASI','GUA','JOV'].filter(k=>A[k]).map(k=>{const x=A[k];return `<button data-act="player" data-id="${x[0]}" class="${x[2]===S.user?'mio':''}">${premioImg(k,mini?40:52)}<span><small>${PREMIOS[k][0]}</small><b class="ellip">${esc(x[1])}</b><em>${S.clubs[x[2]]?esc(S.clubs[x[2]].name):''}</em></span><i>${x[3]}${u[k]||''}</i></button>`;}).join('')}</div>`;
}
function vPremios(lg){
  const L=(S.hist.lp||{})[lg.id]||[],c=userClub(),jug=Math.max(0,...lg.ids.map(i=>(lg.tab[i]||{}).p||0)),C=jug>=3?candidatos(lg,Math.max(1,Math.round(jug*.4))):[],M=(S.hist.mes||[]).filter(x=>x.lg===lg.id);
  const sel=`<div class="lsfil"><select id="pr_cc" aria-label="País">${LEAGUES.map(l=>`<option value="${l.cc}" ${l.cc===lg.cc?'selected':''}>${l.nm}</option>`).join('')}</select><select id="lgsel" aria-label="División">${S.leagues.filter(l=>l.cc===lg.cc).map(l=>`<option value="${l.id}" ${l.id===lg.id?'selected':''}>${l.nm}</option>`).join('')}</select></div>`;
  const car=(t,f,v,l)=>{const o=(l||C).slice().sort((a,b)=>f(b)-f(a)).slice(0,5).filter(x=>f(x)>0);return o.length?`<h3>${t}</h3>${o.map((x,i)=>`<button class="car17 ${x.id===S.user?'mio':''}" data-act="player" data-id="${x.p.id}"><i>${i+1}</i>${crest(S.clubs[x.id],26)}<b class="ellip">${esc(x.p.name)}</b><em>${v(x)}</em></button>`).join('')}`:'';};
  return sel+(C.length?`<div class="panel"><div class="hd"><h2>La carrera</h2><span class="sub">${jug} jornadas</span></div>${car('Mejor jugador',x=>x.mvp,x=>`${x.s.g} G · ${x.s.a} A`)}${car('Goleador',x=>x.s.g,x=>x.s.g)}${car('Asistente',x=>x.s.a,x=>x.s.a)}${car('Portero',x=>x.s.cs,x=>`${x.s.cs} a cero`,C.filter(x=>x.p.pos==='GK'))}</div>`:'')
   +(L[0]?`<div class="panel"><div class="hd"><h2>Premios ${seasonLabel(L[0].Y,L[0].cal)}</h2><span class="sub">${lg.nm}</span></div>${podio(L[0])}${L[0].xi?`<h3>Once ideal</h3>${onceHTML(L[0].xi)}`:''}</div>`:`<div class="empty">Los premios de ${lg.nm} se entregan al acabar la liga.</div>`)
   +(M.length?`<div class="panel"><div class="hd"><h2>Jugador del mes</h2></div>${M.map(x=>`<button class="car17 ${x.cid===S.user?'mio':''}" data-act="player" data-id="${x.pid}">${S.clubs[x.cid]?crest(S.clubs[x.cid],26):''}<b class="ellip">${esc(x.n)}</b><em>${x.m}</em></button>`).join('')}</div>`:'')
   +(L.length>1?`<div class="panel"><div class="hd"><h2>Años anteriores</h2></div>${L.slice(1).map(A=>`<details class="mas9"><summary>${seasonLabel(A.Y,A.cal)}: ${esc(A.MVP[1])}</summary>${podio(A,1)}</details>`).join('')}</div>`:'')+galaHTML();
}
vLeague=(f=>function(){
  const mio=UI.sub.league==='premios',k=UI.sub.league;if(mio)UI.sub.league='table';let h;try{h=f.apply(this,arguments);}finally{UI.sub.league=k;}
  const b=`<button role="tab" class="${mio?'on':''}" aria-selected="${mio}" data-act="sub" data-g="league" data-v="premios">Premios</button>`,i=h.indexOf('data-v="world"'),j=h.lastIndexOf('<button',i);
  if(i>0)h=h.slice(0,j)+b+h.slice(j);if(!mio)return h;
  const c=userClub(),lg=S.leagues[UI.f.lg!=null?UI.f.lg:c?c.lg:0],e=h.indexOf('</div>',h.indexOf('class="subnav"'))+6;
  return h.slice(0,e).replace('class="on" aria-selected="true" data-act="sub" data-g="league" data-v="table"','class="" aria-selected="false" data-act="sub" data-g="league" data-v="table"')+vPremios(lg);})(vLeague);
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='pr_cc'){UI.f.lg=S.leagues.find(l=>l.cc===t.value&&l.tier===1).id;render();}});

/* ---------- 5. lo que necesita el resumen de la temporada ---------- */
function resumenExtra(c,lg){
  const t=lg.tab[c.id],h=lg.h1&&lg.h1[c.id],q=k=>t[k]+(h?h[k]:0),ini=seasonStartDay(),J=c.players.map(i=>S.players[i]).filter(Boolean),st=p=>p.ls&&(p.ls.lg==null||p.ls.lg===lg.id)?p.ls:{pj:0,g:0,a:0,cs:0},one=(f,v)=>{const p=J.slice().sort((a,b)=>f(b)-f(a))[0];return p&&f(p)>0?{id:p.id,n:p.name,pos:p.pos,v:v(p)}:null;};
  const tl=(S.tlog||[]).filter(x=>x.t>=ini),T=sortedTable(lg);
  return {pj:q('p'),w:q('w'),d:q('d'),l:q('l'),camino:S.posH&&S.posH.lg===lg.id?S.posH.l.slice():[],n:lg.ids.length,
    nota:one(p=>p.ss&&p.ss.pj>=8?p.ss.rt/p.ss.pj:0,p=>(p.ss.rt/p.ss.pj).toFixed(2)),gol:one(p=>st(p).g,p=>st(p).g),asi:one(p=>st(p).a,p=>st(p).a),sube:one(p=>p.ovr-(p.ovr0==null?p.ovr:p.ovr0),p=>'+'+(p.ovr-p.ovr0)),pjm:one(p=>st(p).pj,p=>st(p).pj),
    gas:tl.filter(x=>x.k==='in').reduce((s,x)=>s+x.fee,0),ing:tl.filter(x=>x.k==='out').reduce((s,x)=>s+x.fee,0),alta:tl.filter(x=>x.k==='in').length,baja:tl.filter(x=>x.k==='out').length,bud:c.budget,caja:c.caja||0,valor:squadValue(c),
    tab:T.slice(0,3).concat(T.slice(-3)).map(r=>[r.id,T.indexOf(r)+1,r.pts])};
}
