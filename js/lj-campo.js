"use strict";
/* ================= La Jaula · el campo: cada ocasión se juega con el dedo =================
   Simulación (paso) separada del dibujo para poder probarla sin pantalla. Medidas en metros: 40 de ancho, 50 de fondo, portería arriba. */
var LJ={};
(function(){
const W=40,H=50,GX=20,GW=3.66,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),R=Math.random;
const nor=(x,y)=>{const m=Math.hypot(x,y)||1;return [x/m,y/m];},gau=()=>{let u=0;for(let i=0;i<4;i++)u+=R();return (u-2)*1.0;};
/* distancia de un punto a un segmento y en qué parte cae */
function seg(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,t=cl(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1);return {d:Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t),t};}
LJ.seg=seg;
/* ---------- escenas de ataque: [tú, balón con quién, compañeros [x,y,carrera x,y], rivales [x,y], texto] ---------- */
const ESC={
 frontal:{n:'Balón en la frontal',d:'Tienes a la zaga plantada delante.',yo:[20,27],m:[[9,20,8,9],[31,20,33,9],[20,38,20,30]],r:[[20,19],[14,16],[26,16],[17,24]]},
 contra:{n:'Contraataque',d:'Campo abierto y dos atrás. Corre.',yo:[18,45],m:[[32,42,31,12],[6,40,8,14]],r:[[18,27],[25,24],[14,46],[23,48]],v:1},
 banda:{n:'Uno contra uno en la banda',d:'El lateral te espera. El área, vacía.',yo:[35,29],m:[[20,24,19,8],[8,24,12,9]],r:[[33,22],[24,14],[17,14],[25,25]]},
 bandaI:{n:'Encara por la izquierda',d:'Tu banda, su lateral, y poco más.',yo:[5,29],m:[[20,24,21,8],[32,24,28,9]],r:[[7,22],[16,14],[23,14],[15,25]]},
 pared:{n:'De espaldas, con apoyo',d:'Tócala y muévete: el hueco está detrás.',yo:[20,24],m:[[24,31,25,27],[12,22,10,9]],r:[[20,20.5],[13,15],[27,15],[24,26]]},
 centro:{n:'Viene un centro',d:'Llega al punto de caída. Mantén la portería para rematar de primera.',yo:[14,20],b:1,m:[[36,12,36,12],[27,20,28,8]],r:[[17,12],[23,11],[34,9]],aire:1},
 rebote:{n:'Rechace suelto',d:'El balón queda muerto. Quien llegue antes, manda.',yo:[24,24],suelto:[19,17],m:[[10,22,9,12]],r:[[18,11],[25,12],[13,19]]},
 presion:{n:'Robo arriba',d:'Los pillas saliendo. Segundos, no más.',yo:[14,19],m:[[26,22,27,9]],r:[[20,15],[12,11],[27,14]],v:1},
 espacio:{n:'Balón al hueco',d:'Tu compañero la va a soltar. Rompe la línea.',yo:[24,24],b:2,m:[[13,30,14,26],[33,24,33,10]],r:[[17,17],[25,18],[32,18],[14,25]]},
 lejos:{n:'Treinta metros',d:'Nadie sale a taparte. ¿Te atreves?',yo:[21,33],m:[[8,28,9,14],[33,28,31,14]],r:[[20,24],[13,20],[27,20],[23,16]]},
 rodeado:{n:'Tres encima',d:'Te tienen. O eso creen.',yo:[20,22],m:[[5,18,6,8],[34,26,34,12]],r:[[17,20],[23,20],[20,26],[20,13]]},
 linea:{n:'Línea de fondo',d:'Sin ángulo. Alguien llega desde atrás.',yo:[33,9],m:[[22,20,19,9],[12,16,14,7]],r:[[29,8],[21,8],[16,10]]},
 solo:{n:'Solo ante el portero',d:'Lo tienes. No lo pienses demasiado.',yo:[20,30],m:[[34,30,32,14]],r:[[15,33],[25,34]],v:1},
 superior:{n:'Tres contra dos',d:'Sobra uno. Encuéntralo.',yo:[20,33],m:[[7,31,9,11],[33,31,31,11]],r:[[16,20],[24,20]]},
 uno:{n:'Uno contra uno',d:'Él y tú.',yo:[20,38],m:[],r:[[20,25]]}
};
const DEF={
 cobertura:{n:'Te encaran',d:'Que no pase. Ciérrale por dentro y mete el pie cuando dude.',yo:[20,18],bal:[20,36],r:[[8,30,9,10],[32,30,31,10]],m:[[12,16],[28,16]]},
 contraR:{n:'Contra rival',d:'Tres contra dos. Elige bien a quién tapas.',yo:[22,16],bal:[18,42],r:[[31,38,30,10],[7,38,9,11]],m:[[14,18]]},
 filtro:{n:'Buscan el pase filtrado',d:'Lee la línea y córtala.',yo:[20,24],bal:[20,37],r:[[13,22,14,8],[27,22,26,8]],m:[[11,15],[29,15]]},
 bandaR:{n:'Su extremo te mide',d:'No le regales el centro.',yo:[31,17],bal:[34,31],r:[[20,24,20,8],[10,24,12,9]],m:[[20,14],[13,16]]},
 ultimo:{n:'Eres el último',d:'Detrás de ti solo está el portero.',yo:[20,17],bal:[20,40],r:[[30,36,29,12]],m:[]}
};
const ARC={
 lejano:{n:'Disparo lejano',d:'Se mueve. No te adelantes.',t:.95,c:1.2,n2:1},
 mano:{n:'Mano a mano',d:'Está encima. Es un instante.',t:.52,c:.2,n2:1},
 cruzado:{n:'Remate cruzado',d:'Viene al palo largo.',t:.68,c:.6,n2:1},
 doble:{n:'Remate y rechace',d:'La primera no será la última.',t:.7,c:.4,n2:2},
 penal:{n:'Penal',d:'Mira su carrera. Miente un poco.',t:.5,c:0,n2:1,pen:1}
};
Object.assign(LJ,{ESC,DEF,ARC,W,H});

/* ---------- partido en miniatura ---------- */
LJ.Jugada=function(cfg){
  const S=this;S.cfg=cfg;S.t=0;S.modo=cfg.modo;S.tags=[];S.ev=[];S.fin=null;S.regs=0;S.pases=0;S.ruta=[];S.apunta=null;S.dedo=false;S.fx={};S.trance=!!cfg.trance;S.pide=0;
  const at=cfg.yo.at,e=cfg.e||(cfg.modo==='ataque'?ESC[cfg.esc]:DEF[cfg.esc]),esp=cfg.espejo&&!['banda','bandaI','bandaR'].includes(cfg.esc),X=x=>(esp?W-x:x)+(cfg.fijo?0:(R()-.5)*2.4),Y=y=>y+(cfg.fijo?0:(R()-.5)*2);
  S.e=e;S.yo=J({eq:'A',yo:true,x:X(e.yo[0]),y:Y(e.yo[1]),num:cfg.yo.num,vm:5.1+at.vel*.041,ctl:at.reg,df:at.def,ps:at.pas,ti:at.tir,ag:9+at.reg*.09});
  if(cfg.modo==='defensa')S.yo.eq='D';
  const niv=cfg.niv||50,mk=(p,eq,i,o)=>J({eq,x:X(p[0]),y:Y(p[1]),tx:p[2]!=null?(esp?W-p[2]:p[2]):null,ty:p[3],num:o.num,n:o.n,vm:4.9+o.niv*.038+(o.vel||0),ctl:o.niv,df:o.niv,ps:o.niv,ti:o.niv,ag:7+o.niv*.06,est:o.est,id:o.id});
  const mi=i=>cfg.mios[i%Math.max(1,cfg.mios.length)]||{num:10+i,niv},ri=i=>cfg.riv[i%Math.max(1,cfg.riv.length)]||{num:2+i,niv};
  if(cfg.modo==='ataque'){
    S.A=[S.yo].concat(e.m.map((p,i)=>mk(p,'A',i,mi(i))));S.D=e.r.slice(0,cfg.nr||9).map((p,i)=>mk(p,'D',i,ri(i)));
    S.b={x:S.yo.x,y:S.yo.y,vx:0,vy:0,z:0,d:S.yo};
    if(e.suelto){S.b={x:X(e.suelto[0]),y:Y(e.suelto[1]),vx:(R()-.5)*3,vy:(R()-.5)*2,z:0,d:null};}
    else if(e.b)S.b={x:S.A[e.b].x,y:S.A[e.b].y,vx:0,vy:0,z:0,d:S.A[e.b]};
    if(e.aire){S.centroT=.9;}
    S.aviso=e.b===2?1.1:0;
  }else{
    S.D=[S.yo].concat(e.m.map((p,i)=>mk(p,'D',i,mi(i))));const c=mk([e.bal[0],e.bal[1]],'A',0,ri(0));S.A=[c].concat(e.r.map((p,i)=>mk(p,'A',i+1,ri(i+1))));S.b={x:c.x,y:c.y,vx:0,vy:0,z:0,d:c};
  }
  S.gk={x:GX,y:1.1,niv:cfg.modo==='ataque'?cfg.gk||niv:cfg.gkm||niv,est:cfg.gkest};
  S.reloj=cfg.reloj||(cfg.modo==='defensa'?11:e.v?9:12);S.reloj0=S.reloj;
};
function J(o){return Object.assign({vx:0,vy:0,cd:0,caido:0,perd:0,fz:0},o);}
const P=LJ.Jugada.prototype;
P.tag=function(t){this.tags.push(t);};P.emit=function(k,o){this.ev.push(Object.assign({k,t:this.t},o));};
P.fx1=function(k){return (this.fx[k]||0)>0;};
/* escala del tiempo: mientras decides, el mundo casi se detiene */
P.escala=function(){if(this.fin)return .5;const lee=.12-(this.cfg.yo.at.men-50)*.0009;if(this.dedo)return cl(lee,.05,.16);if(this.b.d===this.yo&&!this.ruta.length)return .32;if(this.trance)return .72;return 1;};
P.usar=function(id,niv){
  const S=this,y=S.yo,k=1+(niv||1)*.18;S.tag('arma:'+id);S.emit('arma',{id});
  const cerca=(d)=>S.D.concat(S.A).filter(p=>p.eq!==y.eq&&D(p,y)<d);
  switch(id){
    case 'sprint':S.fx.sprint=1.7*k;break;case 'canon':S.fx.canon=6;break;case 'rosca':S.fx.rosca=6;break;case 'fantasma':S.fx.fantasma=1.6*k;break;
    case 'elastica':S.fx.elastica=4*k;break;case 'pared':S.fx.pared=6;break;case 'laser':S.fx.laser=6;break;case 'picada':S.fx.picada=6;break;case 'lectura':S.fx.lectura=4*k;break;
    case 'pausa':S.D.concat(S.A).forEach(p=>{if(p!==y)p.fz=.9*k;});break;case 'choque':cerca(3.4*k).forEach(p=>{const [a,b]=nor(p.x-y.x,p.y-y.y);p.vx=a*9;p.vy=b*9;p.caido=.9;});break;
    case 'iman':S.fx.iman=2.6*k;break;case 'volea':S.fx.volea=7;break;case 'robo':S.fx.robo=2.6*k;break;case 'muralla':S.fx.muralla=3*k;break;
    case 'anticipo':{const b=S.b;let tx=b.x+b.vx*.22,ty=b.y+b.vy*.22;if(b.d&&b.d.eq!==y.eq){tx=b.d.x;ty=b.d.y-1.2;}const d=Math.hypot(tx-y.x,ty-y.y),m=Math.min(d,6*k);if(d>.1){y.x+=(tx-y.x)/d*m;y.y+=(ty-y.y)/d*m;}y.vx=y.vy=0;S.ruta=[];S.fx.robo=.8;break;}
    case 'grito':S.fx.grito=3*k;break;case 'mando':S.fx.mando=5*k;break;case 'eclipse':S.fx.fantasma=1.4*k;S.fx.sprint=1.4*k;S.fx.canon=6;break;
  }
};
P.mover=function(p,tx,ty,vm,dt,ag){
  if(p.fz>0){p.fz-=dt;p.vx*=.8;p.vy*=.8;return;}if(p.caido>0){p.caido-=dt;p.vx*=1-3*dt;p.vy*=1-3*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return;}
  const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);let ux=0,uy=0;if(d>.12){const v=Math.min(vm,d*4);ux=dx/d*v;uy=dy/d*v;}
  let ax=ux-p.vx,ay=uy-p.vy;const m=Math.hypot(ax,ay),mx=(ag||p.ag)*2.1*dt;if(m>mx){ax*=mx/m;ay*=mx/m;}
  p.vx+=ax;p.vy+=ay;p.x=cl(p.x+p.vx*dt,.6,W-.6);p.y=cl(p.y+p.vy*dt,.8,H-.5);
};
/* ¿qué tan bueno sería un disparo desde aquí? */
P.calidad=function(p){const d=Math.hypot(p.x-GX,p.y),ang=Math.abs(Math.atan2(p.x-GX,p.y));let q=cl(1.05-d/27,0,1)*cl(1.25-ang*.75,.15,1);const eq=p.eq==='A'?this.D:this.A;eq.forEach(r=>{const s=seg(r,p,{x:GX,y:0});if(s.d<1&&s.t>.05&&s.t<.8)q*=.62;});return q;};
P.abierto=function(a,b){let m=9;(a.eq==='A'?this.D:this.A).forEach(r=>{if(r.caido>0||r.fz>0)return;const s=seg(r,a,b);if(s.t>.08)m=Math.min(m,s.d+(1-s.t)*0);});return m;};
P.pase=function(de,a,op){
  const S=this,yo=de===S.yo,d0=D(de,a),v=yo?17+de.ps*.07+(S.fx1('laser')?12:0):15+de.ps*.06,t=d0/v,ad=a===S.yo&&S.ruta.length?.9:.75;
  let tx=a.x+a.vx*t*ad,ty=a.y+a.vy*t*ad;if(op&&op.x!=null){tx=op.x;ty=op.y;}
  const er=(yo?(1.15-de.ps*.009):(1.2-de.ps*.0085))*d0*.055;tx+=gau()*er;ty+=gau()*er;const [ux,uy]=nor(tx-de.x,ty-de.y);
  S.b.d=null;S.b.vx=ux*v;S.b.vy=uy*v;S.b.x=de.x+ux*.9;S.b.y=de.y+uy*.9;S.b.z=op&&op.alto?1:0;S.b.de=de;S.b.para=a;S.b.obj={x:tx,y:ty};S.b.laser=yo&&S.fx1('laser');S.b.t=0;S.b.dist=Math.hypot(tx-S.b.x,ty-S.b.y);
  if(yo){S.pases++;S.tag('pase');S.ult=S.t;if(S.fx1('laser'))S.fx.laser=0;
    /* ¿rompió líneas? */
    let e=0;S.D.forEach(r=>{const s=seg(r,de,{x:tx,y:ty});if(s.d<3.2&&s.t>.15&&s.t<.9)e++;});if(e>=2)S.b.filtrado=1;}
  else if(a===S.yo&&S.ult!=null&&S.t-S.ult<2.6&&de.eq===S.yo.eq)S.b.pared=1;
  S.emit('pase',{yo,x:de.x,y:de.y});
};
/* disparo: destino, potencia 0-1.2, curva -1..1 */
P.tiro=function(p,ax,pot,curva){
  const S=this,yo=p===S.yo,d=Math.hypot(p.x-ax,p.y),can=yo&&S.fx1('canon'),ros=yo&&S.fx1('rosca'),pic=yo&&S.fx1('picada')&&d<17,cerca=(p.eq==='A'?S.D:S.A).filter(r=>D(r,p)<2.2&&!(r.caido>0)).length;
  const bien=pot>=.74&&pot<=.98,prim=!!S.primera,ti=p.ti+(S.trance&&yo?12:0);
  let sg=(1.55-ti*.0118)*(.35+d/19)*(bien?.55:1.1)*(1+cerca*.22)*(prim?(S.fx1('volea')?.75:1.18):1)*(can?1.12:1)*(1+Math.hypot(p.vx,p.vy)*.012);if(!yo)sg*=1.25;
  const x=ax+gau()*sg*1.5,alto=pot>1.02?(pot-1.02)*3.2+R()*.5:0,v=(17+13*Math.min(1,pot)+ti*.065)*(can?1.45:1)*(pic?.62:1);
  S.b.d=null;S.tiroA={p,x,alto,v,d,x0:p.x,y0:p.y,t:0,T:d/v,curva:ros?(curva||(p.x<GX?-1:1))*3.4:(curva||0)*1.5,can,ros,pic,prim,yo,pot,bien,cab:!!S.cab};
  if(yo){if(prim)S.tag(S.cab?'cabeza':'primera');if(can)S.tag('canon');if(ros)S.tag('rosca');if(pic)S.tag('picada');if(d>20)S.tag('lejos');if(d<8.5)S.tag('dentro');if(Math.abs(p.x-GX)>8.5&&p.y<11)S.tag('angulo');if(!S.pases&&!S.b.dio)S.tag('solo');if(S.t<4.2)S.tag('rapido');if(bien)S.tag('limpio');if(cerca>=2)S.tag('rodeado');}
  S.ulT=S.tiroA;S.primera=0;S.cab=0;S.apunta=null;S.ruta=[];S.emit('tiro',{x:p.x,y:p.y,yo,can});
};
P.volar=function(dt){
  const S=this,T=S.tiroA;T.t+=dt;const k=Math.min(1,T.t/T.T),cx=Math.sin(k*Math.PI)*T.curva;S.b.x=T.x0+(T.x-T.x0)*k+cx;S.b.y=T.y0*(1-k)+.2*k;S.b.z=T.pic?Math.sin(k*Math.PI)*2.2:.3+Math.sin(k*Math.PI)*.8+T.alto*k;
  const riv=T.p.eq==='A'?S.D:S.A;
  if(!T.libre&&k<.82)for(const r of riv){if(r.caido>0)continue;const q=D(r,S.b),al=r===S.yo&&S.fx1('muralla')?2.3:.95;if(q<al&&!r.blq){r.blq=1;const pb=(T.pic?.12:T.ros?.3:T.can?.4:.72)*(r===S.yo?1.25:1);if(R()<pb){S.tiroA=null;S.b.vx=(R()-.5)*8;S.b.vy=6;if(r===S.yo)S.tag('bloqueo');return S.acaba(r===S.yo?'corteyo':'bloqueo',{r});}}}
  if(k>=1){
    const g=S.gk,off=Math.abs(T.x-GX);
    if(off>GW+.12||T.alto>.75)return S.acaba('fuera');if(off>GW-.13||(T.alto>.45&&T.alto<=.75))return S.acaba('palo');
    /* el portero: reacciona, vuela y llega o no llega */
    const n=g.niv+(S.trance?-8:0)+(g.est==='felino'?7:0),rx=.42-n*.0021+(T.ros?.05:0)+(T.prim?.08:0),tt=Math.max(0,T.T-rx),al=.55+Math.min(2.3,tt*(3.15+n*.0225))+n*.0036,dd=Math.abs(T.x-g.x);
    let pp=dd<al*.72?.95:dd<al?.95-(dd-al*.72)/(al*.28)*.72:.04;if(T.pic)pp*=T.d<13&&g.y>2?.25:.7;if(T.can)pp*=.78;if(T.d<9)pp*=.72;if(!T.bien&&T.pot<.5)pp=Math.max(pp,.86);if(dd>2.3&&T.bien)S.tag('palo');
    if(R()<pp)return S.acaba('parada',{dd});return S.acaba('gol',{p:T.p,d:T.d});
  }
};
P.acaba=function(r,o){
  const S=this;if(S.fin)return;const yo=S.yo;let f=r;
  if(S.modo==='ataque'){if(r==='gol')f=o.p===yo?'gol':S.asis?'asistencia':'golmio';if(r==='corteyo')f='bloqueo';}
  else{if(r==='gol')f='encajado';else if(r==='robo'&&o.r===yo||r==='corteyo')f='corteyo';else if(['robo','bloqueo'].includes(r))f='corte';}
  if(S.regs)S.tags.push(...Array(S.regs).fill('regate'));if(S.trance)S.tag('trance');
  S.fin=Object.assign({},o||{},{quien:o&&o.r,r:f,bruto:r,tags:S.tags,t:S.t});S.emit('fin',{r:f});
};
/* choque entre quien defiende y quien lleva el balón: manda el pie cambiado */
P.duelo=function(def,at){
  const S=this,yoA=at===S.yo,yoD=def===S.yo,va=Math.hypot(at.vx,at.vy),[hx,hy]=nor(at.x-def.x,at.y-def.y),vd=Math.hypot(def.vx,def.vy);
  let p=(yoA?.36:.46)+(def.df-at.ctl)*.0075;const det=va>1.5?(at.vx*(def.x-at.x)+at.vy*(def.y-at.y))/(va*Math.max(.3,D(def,at))):0;
  if(det<-.25)p*=.35;if(vd>2&&(def.vx*hx+def.vy*hy)/vd<.35)p*=.35;if(va<1)p*=1.12;
  if(yoA){if(S.fx1('elastica')){p=0;S.fx.elastica=0;}if(S.fx1('iman'))p*=.4;if(S.trance)p*=.6;if(S.fx1('sprint'))p*=.7;}
  if(yoD){p=p*1.12+.05;if(S.fx1('robo'))p=Math.max(p,.82);if(S.trance)p*=1.3;}
  p*=S.cfg.dif||1;def.cd=.85;
  if(R()<p){S.b.d=null;return S.acaba('robo',{r:def,a:at});}
  def.caido=.55+R()*.35;if(yoA){S.regs++;S.emit('regate',{x:at.x,y:at.y,n:S.regs});}else if(yoD){S.emit('pasado',{x:at.x,y:at.y});}
};
P.paso=function(dt){
  const S=this,b=S.b,y=S.yo;if(S.fin)return;S.t+=dt;S.reloj-=dt;Object.keys(S.fx).forEach(k=>{S.fx[k]-=dt;});
  if(S.reloj<=0&&!S.tiroA)return S.acaba(S.modo==='defensa'?'aguantas':'tiempo');
  S.A.concat(S.D).forEach(p=>{p.cd=Math.max(0,p.cd-dt);});
  /* tú */
  let vy=y.vm*(b.d===y?.9:1)*(S.fx1('sprint')?1.5:1)*(S.trance?1.1:1);
  /* un punto se da por hecho al tocarlo o al estar ya más cerca del siguiente: con trazos rápidos los puntos quedan separados */
  while(S.ruta.length){const q=S.ruta[0],r=S.ruta[1];if(Math.hypot(q.x-y.x,q.y-y.y)<.8||(r&&Math.hypot(r.x-y.x,r.y-y.y)<Math.hypot(r.x-q.x,r.y-q.y)))S.ruta.shift();else break;}
  if(S.ruta.length){const q=S.ruta[Math.min(1,S.ruta.length-1)];S.mover(y,q.x,q.y,S.ruta.length>1?vy:vy,dt,y.ag+(S.ruta.length>2?6:0));}
  else if(b.d!==y&&!b.d&&b.para===y&&b.obj&&!S.dedo)S.mover(y,b.obj.x,b.obj.y,vy,dt);
  else S.mover(y,y.x+y.vx*.12,y.y+y.vy*.12,vy*.5,dt);
  /* compañeros o atacantes rivales sin balón */
  const At=S.A,De=S.D,man=S.fx1('mando')&&S.modo==='ataque'?1.25:1;
  At.forEach(p=>{if(p===y||p===b.d)return;let tx=p.tx!=null?p.tx:p.x,ty=p.ty!=null?p.ty:p.y;if(p.ap){tx=p.ap.x;ty=p.ap.y;}
    if(b.para===p&&b.obj){tx=b.obj.x;ty=b.obj.y;}else if(p.tx!=null&&Math.hypot(tx-p.x,ty-p.y)<1.2){p.tx=cl(p.tx+(R()-.5)*9,4,36);p.ty=cl(p.ty+(R()-.5)*7,5,24);}
    S.mover(p,tx,ty,p.vm*man*(p.yo?1:.92),dt);});
  /* el que la lleva y no eres tú */
  const c=b.d;if(c&&c!==y&&c.eq==='A')S.portador(c,dt);
  if(c&&c!==y&&c.eq==='D'){}
  if(!S.tiroA&&c){b.x=c.x+(c.vx||0)*.06;b.y=c.y-.55;b.z=0;}
  /* defensas */
  const foco=b.d&&b.d.eq==='A'?b.d:(b.para&&b.para.eq==='A'?b.para:null),lento=S.fx1('grito')&&S.modo==='ataque'?.62:1,orden=De.filter(p=>p!==y).sort((p,q)=>D(p,b)-D(q,b));
  const nv=S.cfg.dif||1;
  orden.forEach((p,i)=>{
    const invis=foco===y&&S.fx1('fantasma');let tx,ty,vm=p.vm*lento*(S.modo==='ataque'?.86+.08*nv:.93+.07*nv);
    if(!foco){const dur=S.e.suelto&&!b.de&&S.t<.9;tx=dur?p.x:b.x;ty=dur?p.y:b.y;if(i>1){tx=p.x;ty=p.y;}}
    else if(invis){tx=p.x+p.vx*.5;ty=p.y+p.vy*.5;vm*=.4;}
    else if(i===0||(i===1&&D(p,foco)<7&&p.df>58)){const L=.18+p.df*.004,fx=foco.x+foco.vx*L,fy=foco.y+foco.vy*L,[gx,gy]=nor(GX-fx,0-fy),lj=D(p,foco)>3?1.9:.55;tx=fx+gx*lj;ty=fy+gy*lj;if(p.y>foco.y+1)vm*=1.02;}
    else{/* tapa al atacante libre más peligroso */
      const l=At.filter(a=>a!==foco).sort((a,q)=>(a.y+Math.abs(a.x-GX)*.4)-(q.y+Math.abs(q.x-GX)*.4)),m=l[(i-1)%Math.max(1,l.length)];if(m){const [gx,gy]=nor(GX-m.x,1-m.y);tx=m.x+gx*2.1+(foco.x-m.x)*.12;ty=m.y+gy*2.1;}else{tx=(foco.x+GX)/2;ty=foco.y*.55;}}
    p.ox=(p.ox==null?tx:p.ox)+(tx-(p.ox==null?tx:p.ox))*Math.min(1,dt*(3.2+p.df*.055));p.oy=(p.oy==null?ty:p.oy)+(ty-(p.oy==null?ty:p.oy))*Math.min(1,dt*(3.2+p.df*.055));
    S.mover(p,p.ox,p.oy,vm*(p.est==='rayo'?1.12:1),dt);
    if(b.d&&b.d.eq==='A'&&!S.tiroA&&p.cd<=0&&!(p.caido>0)&&!(p.fz>0)&&!invis&&D(p,b.d)<1.15)S.duelo(p,b.d);
  });
  if(S.fin)return;
  if(y.eq==='D'&&b.d&&b.d.eq==='A'&&y.cd<=0&&!(y.caido>0)&&D(y,b.d)<(S.fx1('robo')?2.1:1.3))S.duelo(y,b.d);
  if(S.fin)return;
  /* portero */
  {const g=S.gk,ox=b.x,oy=Math.max(1,b.y),q=cl(1.1+(oy<14?(14-oy)*.13:0),1,2.9);g.y+=(q-g.y)*dt*3;const px=GX+(ox-GX)*cl(q/oy*1.6,0,.5);g.x+=cl(px-g.x,-3.4*dt,3.4*dt);}
  if(S.tiroA)return S.volar(dt);
  /* balón suelto o en camino */
  if(!b.d){
    b.t=(b.t||0)+dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const f=b.laser?.995:1-.55*dt;b.vx*=f;b.vy*=f;if(b.z>0){const k=b.dist?Math.min(1,(b.t*Math.hypot(b.vx,b.vy))/b.dist):1;b.z=Math.max(.01,Math.sin(Math.min(1,k)*Math.PI)*2.4);if(k>=1)b.z=0;}
    if(b.x<-1||b.x>W+1||b.y<-1||b.y>H+2)return S.acaba('fuera');
    /* rematar de primera */
    if(b.t>.12&&D(y,b)<1.5&&y.eq==='A'&&S.apunta&&S.apunta.x!=null){S.recibe(y);S.primera=1;S.cab=b.z>1||S.e.aire;S.tiro(y,S.apunta.x,S.apunta.pot(),S.apunta.c||0);return;}
    const alt=b.z>1.1;let best=null,bd=9;S.A.concat(S.D).forEach(p=>{if(p.caido>0||p.fz>0||(p===b.de&&b.t<.35))return;const al=p.eq==='D'?(b.laser?.35:.85+p.df*.0035):(p===y&&S.fx1('iman')?2.2:1.15),q=D(p,b);if(alt&&q>.7)return;if(q<al&&q<bd){if(p.eq!==(b.de?b.de.eq:p.eq)&&p!==y&&b.de){if(p.falla===b.de&&b.t-p.fallaT<.4)return;if(R()>(.3+p.df*.0045)*(S.cfg.dif||1)){p.falla=b.de;p.fallaT=b.t;return;}}best=p;bd=q;}});
    if(best)S.recibe(best);
  }
};
P.recibe=function(p){
  const S=this,b=S.b,de=b.de;b.d=p;b.vx=b.vy=0;b.z=0;
  if(p.eq==='D'){b.d=null;return S.acaba('robo',{r:p,corte:!!de});}
  if(p===S.yo){if(b.pared)S.tag('pared');if(de&&de!==S.yo)S.b.dio=1;S.emit('recibes',{x:p.x,y:p.y});S.ruta=[];S.asis=0;}
  else if(de===S.yo){if(b.filtrado){S.tag('filtrado');S.emit('filtrado',{x:p.x,y:p.y});}S.asis=1;p.dec=null;}
  b.de=null;b.para=null;b.pared=0;b.filtrado=0;p.dec=null;
};
/* decide quien lleva el balón: tirar, soltarla o seguir */
P.portador=function(c,dt){
  const S=this,y=S.yo,mio=S.modo==='ataque';
  if(S.cfg.espera){S.mover(c,c.x,c.y,2,dt);if(mio&&S.pide>0){S.pide=0;S.pase(c,y);}return;}
  if(c.dec==null)c.dec=S.e.aire&&S.t<1?S.centroT:S.aviso&&S.t<1.3?S.aviso:mio&&S.fx1('pared')?.05:mio?.45+R()*.4:.5+R()*.6;c.dec-=dt;
  const q=S.calidad(c),ot=S.A.filter(p=>p!==c),pr=S.D.filter(p=>!(p.caido>0)&&!(p.fz>0)).reduce((m,p)=>Math.min(m,D(p,c)),9);
  if(c.dec<=0){
    c.dec=.32+R()*.35;
    if(S.e.aire&&!S.centrado){S.centrado=1;const tx=cl(y.x+(S.ruta.length?S.ruta[S.ruta.length-1].x-y.x:(GX-y.x)*.7),12,28),ty=cl(S.ruta.length?S.ruta[S.ruta.length-1].y:9,5,13);S.pase(c,y,{x:tx,y:ty,alto:1});return;}
    if(mio&&(S.fx1('pared')||(S.aviso&&!S.sol))&&y.y<c.y+8){S.sol=1;S.fx.pared=0;S.pase(c,y,S.ruta.length?{x:y.x+y.vx*.7,y:y.y+y.vy*.7}:null);return;}
    const op=ot.map(p=>{const ab=S.abierto(c,{x:p.x+p.vx*.4,y:p.y+p.vy*.4});return [p,S.calidad(p)+(ab>2?.18:ab>1.2?0:-.6)+(p===y&&mio?.22+(S.pide>0?.5:0):0)-D(c,p)*.004];}).sort((a,b)=>b[1]-a[1])[0];
    if(q>.5||(q>.34&&(pr<2.4||S.reloj<2)&&R()<.7)||(c.y<11&&q>.25)){S.tiro(c,GX+(R()<.5?-1:1)*(1.7+R()*1.5),.72+R()*.32,0);return;}
    if(op&&(op[1]>q+.06||pr<1.9)&&op[1]>.05){S.pide=0;S.pase(c,op[0]);return;}
  }
  /* conduce hacia la portería evitando al más cercano */
  let ax=GX-c.x,ay=3-c.y;[ax,ay]=nor(ax,ay);S.D.forEach(p=>{if(p.caido>0)return;const d=D(p,c);if(d<5.5){const s=(c.x-p.x)>=0?1:-1;ax+=s*(5.5-d)*.24;ay+=.03*(5.5-d);}});[ax,ay]=nor(ax,ay);
  S.mover(c,c.x+ax*5,c.y+ay*5,c.vm*(mio?.8:.88)*(S.fx1('grito')&&!mio?.65:1),dt);
};
/* el pase más sensato desde donde estás: lo usa el botón PASAR */
P.mejorPase=function(){const S=this,y=S.yo;return S.A.filter(p=>p!==y).map(p=>{const ab=S.abierto(y,{x:p.x+p.vx*.4,y:p.y+p.vy*.4});return [p,S.calidad(p)+(ab>1.7?.35:ab>1?0:-.6)];}).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0];};
/* mejor sitio para disparar ahora mismo: lo enseña el trance */
P.hueco=function(){const g=this.gk,l=[-3.1,-2.4,2.4,3.1].map(o=>GX+o);return l.sort((a,b)=>Math.abs(b-g.x)-Math.abs(a-g.x))[0];};
P.entrada=function(){const S=this,y=S.yo,c=S.b.d;if(!c||y.cd>0||y.caido>0)return;const d=D(y,c),[ux,uy]=nor(c.x+c.vx*.2-y.x,c.y+c.vy*.2-y.y),m=Math.min(4.2,d);y.x+=ux*m;y.y+=uy*m;S.ruta=[];y.cd=1.5;S.emit('entrada',{x:y.x,y:y.y});const p=cl((d<4.4?.62:.12)+(y.df-c.ctl)*.008,.05,.92);if(R()<p){S.tag('barrida');S.b.d=null;S.acaba('robo',{r:y});}else y.caido=1.3;};
/* un jugador automático: sirve para simular y para calibrar */
LJ.bot=function(S,hab){
  hab=hab==null?.7:hab;const y=S.yo,b=S.b;
  if(S.modo==='defensa'){const c=b.d;if(c){const [gx,gy]=nor(GX-c.x,-c.y);const x=c.x+c.vx*.3+gx*.6,yy=c.y+c.vy*.3+gy*.6;S.ruta=[{x,y:yy},{x:x+.1,y:yy}];}else if(b.obj)S.ruta=[{x:b.obj.x,y:b.obj.y}];return;}
  if(b.d===y&&!S.tiroA){const q=S.calidad(y),d=Math.hypot(y.x-GX,y.y),pr=S.D.reduce((m,p)=>p.caido>0?m:Math.min(m,D(p,y)),9);
    if((d<17&&q>.36)||(d<23&&q>.24&&pr<2.2)||S.reloj<1.2){S.tiro(y,R()<hab?S.hueco():GX+(R()-.5)*7,R()<hab?.86:.5+R()*.65,0);return;}
    if(pr<2.4&&R()<.5){const m=S.A.filter(p=>p!==y).map(p=>[p,S.calidad(p)+(S.abierto(y,p)>1.6?.2:-.5)]).sort((a,c)=>c[1]-a[1])[0];if(m&&m[1]>q){S.pase(y,m[0]);return;}}
    let ax=GX-y.x,ay=5-y.y;[ax,ay]=nor(ax,ay);S.D.forEach(p=>{const e=D(p,y);if(e<7&&!(p.caido>0)){const s=(y.x-p.x)>=0?1:-1;ax+=s*(7-e)*.3;}});S.ruta=[1,2,3].map(i=>({x:cl(y.x+ax*i*1.6,2,38),y:cl(y.y+ay*i*1.6,2,48)}));
  }else if(b.d!==y){if(!b.d&&b.obj&&b.para===y)S.ruta=[{x:b.obj.x,y:b.obj.y}];else if(!b.d)S.ruta=[{x:b.x+b.vx*.2,y:b.y+b.vy*.2}];else if(S.e.aire)S.ruta=[{x:20,y:9}];else S.ruta=[{x:cl(y.x+(GX-y.x)*.3,2,38),y:Math.max(8,y.y-4)}];
    if(!b.d&&b.para===y&&D(y,b)<4&&R()<hab&&S.calidad(y)>.3)S.apunta={x:S.hueco(),pot:()=>.86};}
};
LJ.auto=function(cfg,hab){const S=new LJ.Jugada(cfg);let n=0,k=0;while(!S.fin&&n++<1200){if(k--<=0){LJ.bot(S,hab);k=8;}S.paso(1/40);}if(!S.fin)S.acaba('tiempo');return S.fin;};

/* ---------- portero ---------- */
LJ.Arco=function(cfg){const S=this,e=ARC[cfg.esc];S.modo='arco';S.cfg=cfg;S.e=e;S.t=0;S.tags=[];S.ev=[];S.n=0;S.fin=null;S.fx={};S.trance=!!cfg.trance;S.mx=0;S.my=0;S.nuevo();};
const A=LJ.Arco.prototype;
A.emit=P.emit;A.tag=P.tag;A.fx1=P.fx1;
A.nuevo=function(){
  const S=this,niv=S.cfg.niv,q=.45+niv*.0052;S.tx=(R()<.5?-1:1)*(1+R()*2.45*Math.min(1,q+.2));S.ty=.35+R()*1.75;const mira=R()<(S.e.pen?.3+niv*.003:.1+niv*.0022);S.pista=mira?-Math.sign(S.tx):Math.sign(S.tx);
  S.esp=S.n?.28:.95+R()*.7;S.v=0;S.T=S.e.t*(1.18-niv*.0042)*(S.n?.92:1);S.cur=(R()-.5)*2*S.e.c;S.sal=null;S.mx=S.n?S.mx*.5:0;S.my=0;
};
A.escala=function(){return this.fin?.5:this.trance?.6:1;};
A.usar=function(id,n){const k=1+n*.15;this.tag('arma:'+id);this.emit('arma',{id});if(id==='vuelo')this.fx.vuelo=5;if(id==='felino')this.fx.felino=5;if(id==='pausa')this.fx.lento=1.1*k;if(id==='lectura')this.fx.lee=4;if(id==='grito')this.fx.susto=5;};
A.lanza=function(x,y){if(this.sal||this.fin)return;this.sal={x:cl(x,-4,4),y:cl(y,0,2.7),t:0};this.emit('vuelo',{});};
A.bola=function(){const k=cl(this.v/this.T,0,1);return {k,x:this.tx*k+Math.sin(k*Math.PI)*this.cur,y:.2+(this.ty-.2)*k+Math.sin(k*Math.PI)*.5};};
A.paso=function(dt){
  const S=this,at=S.cfg.yo.at;if(S.fin)return;if(S.fx1('lento'))dt*=.4;S.t+=dt;Object.keys(S.fx).forEach(k=>{S.fx[k]-=dt;});
  if(S.sal){const d=.40-at.ref*.0022;S.sal.t+=dt;const k=cl(S.sal.t/d,0,1),e=1-(1-k)*(1-k);S.mx=S.sal.x*e;S.my=S.sal.y*e*.8;}
  if(S.esp>0){S.esp-=dt;if(S.esp<=0)S.emit('tiro',{});return;}
  S.v+=dt;if(S.v<S.T)return;
  const al=.62+at.ref*.0062+(S.fx1('vuelo')?.7:0)+(S.trance?.35:0)+(S.fx1('susto')?.25:0),d=Math.hypot(S.tx-S.mx,(S.ty-(S.sal?S.sal.y*Math.min(1,S.sal.t/(.40-at.ref*.0022)):.9))*.75);
  let p=d<al*.75?.97:d<al?.75:d<al*1.35?.14:0;if(S.fx1('felino')&&p<.5&&d<al*1.8)p=.7;
  if(R()<p){S.n++;S.tag(d<al*.45?'segura':'estirada');if(S.n<S.e.n2){S.emit('parada',{});S.nuevo();return;}S.fin={r:'parada',tags:S.tags,t:S.t};S.emit('fin',{r:'parada'});}
  else{S.fin={r:'encajado',tags:S.tags,t:S.t};S.emit('fin',{r:'encajado'});}
};
LJ.autoArco=function(cfg,hab){const S=new LJ.Arco(cfg);let n=0;while(!S.fin&&n++<900){if(!S.sal&&S.esp<=0&&S.v>S.T*.12){if(R()<hab)S.lanza(S.tx+gau()*.35,S.ty+gau()*.25);else S.lanza((R()-.5)*6,R()*2);}S.paso(1/40);}return S.fin||{r:'encajado',tags:[]};};
})();
