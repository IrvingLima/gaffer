"use strict";
/* ================= La Jaula · pantalla del campo: dibujo, dedo y golpes de viñeta ================= */
(function(){
const cl=LJ.cl,Y0=2.6;
const SND={on:(()=>{try{return localStorage.getItem('gaffer.jaula.snd')!=='0';}catch(e){return true;}})(),c:null};
LJ.SND=SND;
LJ.son=function(k){if(!SND.on)return;try{const c=SND.c||(SND.c=new (window.AudioContext||window.webkitAudioContext)()),t=c.currentTime,g=c.createGain();g.connect(c.destination);
  const nota=(f,d,v,ty,a)=>{const o=c.createOscillator(),q=c.createGain();o.type=ty||'square';o.frequency.setValueAtTime(f,t+(a||0));q.gain.setValueAtTime(v,t+(a||0));q.gain.exponentialRampToValueAtTime(.001,t+(a||0)+d);o.connect(q);q.connect(g);o.start(t+(a||0));o.stop(t+(a||0)+d);return o;};
  if(k==='tiro')nota(150,.16,.22,'triangle').frequency.exponentialRampToValueAtTime(48,t+.16);else if(k==='pase')nota(330,.06,.06,'triangle');else if(k==='regate')nota(520,.09,.07,'sawtooth').frequency.exponentialRampToValueAtTime(1300,t+.09);
  else if(k==='gol'){[196,247,294,392].forEach((f,i)=>nota(f,.5,.07,'sawtooth',i*.07));}else if(k==='mal')nota(110,.35,.1,'sawtooth').frequency.exponentialRampToValueAtTime(55,t+.35);else if(k==='arma')nota(220,.25,.08,'square').frequency.exponentialRampToValueAtTime(880,t+.22);
  else if(k==='trance'){nota(60,1.1,.2,'sine');nota(880,.9,.03,'sine',.1);}else if(k==='puerta')nota(70,.6,.2,'square').frequency.exponentialRampToValueAtTime(30,t+.6);else if(k==='ok')nota(620,.07,.05,'triangle');}catch(e){}};
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n);}catch(e){}};
const redu=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;

LJ.Campo=function(cv,cfg,fin,op){
  const C=this;C.cv=cv;C.x=cv.getContext('2d');C.cfg=cfg;C.fin=fin;C.op=op||{};C.S=cfg.modo==='arco'?new LJ.Arco(cfg):new LJ.Jugada(cfg);C.n=0;C.pau=!!C.op.pausa;C.est=[];C.lin=[];C.gol=0;C.freno=0;C.flash=0;C.pot0=0;C.ptr=null;C.listo=0;
  C.mide();C.f=t=>C.bucle(t);C.ev=C.eventos();C.id=requestAnimationFrame(C.f);
};
const K=LJ.Campo.prototype;
K.mide=function(){const w=this.cv.clientWidth,d=Math.min(2.5,window.devicePixelRatio||1),r=this.cv.getBoundingClientRect().top+(window.scrollY||0),q=(window.innerHeight||0)-r-(document.querySelector('.pies')?document.querySelector('.pies').offsetHeight:86),h=this.cfg.modo==='arco'?cl(q,w*1.05,w*1.55):cl(q,w*1.2,w*1.72);this.cv.style.height=h+'px';this.cv.width=w*d;this.cv.height=h*d;this.w=w;this.h=h;this.d=d;this.s=w/LJ.W;};
K.mundo=function(e){const r=this.cv.getBoundingClientRect();return {x:(e.clientX-r.left)/this.s,y:(e.clientY-r.top)/this.s-Y0,px:e.clientX-r.left,py:e.clientY-r.top};};
K.quita=function(){cancelAnimationFrame(this.id);this.muerto=1;this.ev.forEach(([el,k,f])=>el.removeEventListener(k,f));};
/* la barra sube y baja: si se te pasa, espera a que vuelva */
K.potencia=function(){const v=(performance.now()-this.pot0)/(LJ.PREF.ritmo===0?1250:950),a=.4,b=1.18;if(v<=b)return v;const q=(v-b)%(2*(b-a));return q<b-a?b-q:a+(q-(b-a));};
/* botones de abajo: tirar (mantener y soltar) y pasar o pedir */
K.tiraIni=function(px){const S=this.S;if(this.pau||S.fin||S.tiroA||S.modo!=='ataque')return;this.pot0=performance.now();const x=S.hueco();this.ptr={k:'tiro',x,x0:x,px};S.dedo=true;S.ptr9='tiro';S.apunta={x,pot:()=>this.potencia()};};
K.tiraMueve=function(px){const p=this.ptr;if(!p||p.k!=='tiro'||p.px==null)return;p.x=cl(p.x0+(px-p.px)/16,16,24);if(this.S.apunta)this.S.apunta.x=p.x;};
K.pasa=function(){const S=this.S;if(this.pau||S.fin||S.tiroA||S.modo!=='ataque')return;if(S.b.d===S.yo){const a=S.mejorPase();if(a)S.pase(S.yo,a);}else{S.pide=1;this.golpe('¡AQUÍ!','reg');}};
K.eventos=function(){
  const C=this,l=[],on=(el,k,f)=>{el.addEventListener(k,f,{passive:false});l.push([el,k,f]);};
  const suelta=C.suelta=()=>{const S=C.S,p=C.ptr;if(!p)return;C.ptr=null;S.dedo=false;S.ptr9='';if(C.pau||S.fin)return;
    if(p.k==='tiro'){const v=C.potencia();if(S.b.d===S.yo)S.tiro(S.yo,p.x,Math.max(.25,v),0);else if(S.apunta){S.apunta.pot=()=>Math.max(.3,v);S.apunta.vence=S.t+1.6;}}
    else if(p.k==='pase'){if(S.b.d===S.yo)S.pase(S.yo,p.a);else S.pide=1;}};
  on(C.cv,'pointerdown',e=>{e.preventDefault();const S=C.S,m=C.mundo(e);if(C.pau||S.fin)return;try{C.cv.setPointerCapture(e.pointerId);}catch(x){}
    if(S.modo==='arco'){const g=C.geo();S.lanza((m.px-g.cx)/g.u,(g.sy-m.py)/g.u);return;}
    if(S.modo==='ataque'&&m.y<3.4&&Math.abs(m.x-20)<10){C.pot0=performance.now();C.ptr={k:'tiro',x:cl(m.x,16,24)};S.dedo=true;S.ptr9='tiro';S.apunta={x:C.ptr.x,pot:()=>C.potencia()};return;}
    if(S.modo==='ataque'){const a=S.A.filter(p=>p!==S.yo).map(p=>[p,Math.hypot(p.x-m.x,p.y-m.y)]).sort((q,w)=>q[1]-w[1])[0];if(a&&a[1]<2.5&&(S.b.d===S.yo||S.b.d===a[0])){C.ptr={k:'pase',a:a[0],x0:m.x,y0:m.y};S.dedo=true;return;}}
    C.ptr={k:'ruta'};S.dedo=true;S.ruta=[{x:cl(m.x,.8,39.2),y:cl(m.y,.9,49)}];});
  on(C.cv,'pointermove',e=>{const S=C.S,p=C.ptr;if(!p||S.fin||C.pau)return;const m=C.mundo(e);
    if(p.k==='tiro'){p.x=cl(m.x,16,24);if(S.apunta)S.apunta.x=p.x;}
    else if(p.k==='pase'){if(Math.hypot(m.x-p.x0,m.y-p.y0)>2.6){C.ptr={k:'ruta'};S.ruta=[{x:m.x,y:m.y}];}}
    else{const u=S.ruta[S.ruta.length-1];if(!u||Math.hypot(u.x-m.x,u.y-m.y)>.7){if(!u)S.ruta=[];S.ruta.push({x:cl(m.x,.8,39.2),y:cl(m.y,.9,49)});if(S.ruta.length>60)S.ruta.shift();}}});
  on(C.cv,'pointerup',suelta);on(C.cv,'pointercancel',suelta);on(window,'resize',()=>C.mide());return l;
};
K.golpe=function(t,cls){if(this.op.golpe)this.op.golpe(t,cls);};
K.bucle=function(t){
  const C=this;if(C.muerto)return;const dr=Math.min(.05,(t-(C.ult||t))/1000);C.ult=t;const S=C.S;
  if(!C.pau){if(C.freno>0)C.freno-=dr;else{let d=dr*S.escala()*LJ.velocidad(S);while(d>0&&!S.fin){const q=Math.min(d,1/60);S.paso(q);d-=q;if(S.apunta&&S.apunta.vence&&S.t>S.apunta.vence)S.apunta=null;}}}
  if(!C.pau&&!S.fin&&C.op.meta&&C.op.meta(S)){S.fin={r:'lec',tags:S.tags};S.emit('fin',{r:'corte'});}
  if(C.op.guia&&!C.pau)C.op.guia(S);
  while(S.ev.length){const e=S.ev.shift();
    if(e.k==='regate'){LJ.son('regate');vib(12);C.golpe(e.n>1?'¡OTRO!':'¡FUERA!','reg');C.freno=redu()?0:.1;C.lin.push({x:e.x,y:e.y,v:.35});}
    else if(e.k==='pasado'){LJ.son('mal');C.golpe('¡SE VA!','malo');}else if(e.k==='tiro'){LJ.son('tiro');vib(18);C.lin.push({x:e.x||20,y:e.y||20,v:.3});if(e.can)C.golpe('¡CAÑÓN!','reg');}else if(e.k==='pase')LJ.son('pase');
    else if(e.k==='filtrado')C.golpe('¡DENTRO!','reg');else if(e.k==='parada'){C.golpe('¡OTRA!','reg');LJ.son('regate');}else if(e.k==='arma'){LJ.son('arma');C.flash=.25;C.golpe(LJ.ARMA[e.id][0],'arma');}
    else if(e.k==='fin'){const b=['gol','asistencia','golmio','corteyo','corte','aguantas'].includes(e.r)||(S.modo==='arco'&&e.r==='parada');LJ.son(e.r==='gol'||e.r==='asistencia'||e.r==='golmio'?'gol':b?'arma':'mal');vib(b?[20,40,60]:40);C.flash=b?.5:.15;C.lin.push({x:S.b?S.b.x:20,y:S.b?S.b.y:3,v:.8});}}
  C.dibuja(dr);
  if(S.fin&&!C.listo){C.listo=1;setTimeout(()=>{if(!C.muerto){C.quita();S.fin.por=LJ.porque(S);C.fin(S.fin);}},redu()?350:850);}
  C.id=requestAnimationFrame(C.f);
};
K.texto=function(s,x,y,px,c,al){const g=this.x;g.font=`${px}px 'Dela Gothic One','Arial Black',sans-serif`;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y);};
K.dibuja=function(dr){
  const C=this,g=C.x,S=C.S,s=C.s;C.n+=dr;g.setTransform(C.d,0,0,C.d,0,0);const tr=S.trance,F=tr?'#f3f0e4':'#0d0f1a',T=tr?'#0d0f1a':'#f3f0e4',AM='#ffd21f';
  g.fillStyle=F;g.fillRect(0,0,C.w,C.h);if(S.modo==='arco')return C.dArco(g,F,T,AM);
  /* trama de puntos: más densa lejos de la portería */
  g.fillStyle=tr?'#0d0f1a18':'#f3f0e41a';for(let j=0;j<36;j++)for(let i=0;i<20;i++){const r=.12+j/36*.5;g.beginPath();g.arc((i+(j%2)*.5)*2*s+s*.5,(j*2+Y0)*s,r*s*.6,0,7);g.fill();}
  const X=x=>x*s,Y=y=>(y+Y0)*s;g.strokeStyle=T;g.globalAlpha=.75;g.lineWidth=1.6;g.strokeRect(X(.3),Y(0),X(39.4),90*s);g.beginPath();g.moveTo(X(.3),Y(53));g.lineTo(X(39.7),Y(53));g.stroke();g.beginPath();g.arc(X(20),Y(53),8*s,0,7);g.stroke();g.strokeRect(X(7),Y(0),X(26),14*s);g.strokeRect(X(13.4),Y(0),X(13.2),5*s);g.beginPath();g.arc(X(20),Y(10),7*s,.88*Math.PI*.33,Math.PI-.88*Math.PI*.33);g.stroke();g.globalAlpha=1;
  /* portería */
  const apu=C.ptr&&C.ptr.k==='tiro';g.fillStyle=S.modo==='defensa'?'#ff4b4b2b':apu?'#ffd21f55':'#ffd21f1f';g.fillRect(X(16.34),0,X(7.32),Y(0));g.strokeStyle=S.modo==='defensa'?'#ff6a5a':AM;g.lineWidth=3;g.beginPath();g.moveTo(X(16.34),Y(0));g.lineTo(X(16.34),3);g.lineTo(X(23.66),3);g.lineTo(X(23.66),Y(0));g.stroke();
  g.lineWidth=.6;g.globalAlpha=.5;for(let i=1;i<10;i++){g.beginPath();g.moveTo(X(16.34+i*.732),3);g.lineTo(X(16.34+i*.732),Y(0));g.stroke();}g.globalAlpha=1;
  /* líneas de velocidad en los impactos */
  C.lin=C.lin.filter(q=>(q.v-=dr)>0);C.lin.forEach(q=>{g.strokeStyle=T;g.globalAlpha=Math.min(1,q.v*3);for(let i=0;i<26;i++){const a=i/26*6.283+(i%3)*.08,r0=(2.6+(i%4)*.8)*s,r1=r0+(3+(i%5)*2.4)*s;g.lineWidth=1+(i%3);g.beginPath();g.moveTo(X(q.x)+Math.cos(a)*r0,Y(q.y)+Math.sin(a)*r0);g.lineTo(X(q.x)+Math.cos(a)*r1,Y(q.y)+Math.sin(a)*r1);g.stroke();}g.globalAlpha=1;});
  const y=S.yo,b=S.b,mia=b.d===y&&!S.fin;
  /* líneas de pase */
  if(mia&&S.modo==='ataque')S.A.forEach(p=>{if(p===y)return;const ab=S.abierto(y,{x:p.x+p.vx*.4,y:p.y+p.vy*.4});g.strokeStyle=ab>1.7?'#63d98f':ab>1?'#ffd21f':'#ff6a5a';g.globalAlpha=S.fx1('lectura')?1:.75;g.setLineDash([6,5]);g.lineWidth=S.fx1('lectura')?3.2:2.2;g.beginPath();g.moveTo(X(y.x),Y(y.y));g.lineTo(X(p.x),Y(p.y));g.stroke();g.setLineDash([]);g.globalAlpha=1;});
  if(S.fx1('lectura'))S.A.concat(S.D).forEach(p=>{if(p===y)return;g.strokeStyle=T;g.globalAlpha=.7;g.lineWidth=2;g.beginPath();g.moveTo(X(p.x),Y(p.y));g.lineTo(X(p.x+p.vx*.8),Y(p.y+p.vy*.8));g.stroke();g.globalAlpha=1;});
  if(S.modo==='defensa'&&S.fx1('lectura')&&b.d)S.A.forEach(p=>{if(p===b.d)return;g.strokeStyle='#ff6a5a';g.setLineDash([3,4]);g.beginPath();g.moveTo(X(b.x),Y(b.y));g.lineTo(X(p.x),Y(p.y));g.stroke();g.setLineDash([]);});
  if(tr&&mia){const h=S.hueco();g.strokeStyle='#d99a00';g.lineWidth=4;g.beginPath();g.moveTo(X(y.x),Y(y.y));g.lineTo(X(h),Y(0));g.stroke();}
  /* tu ruta */
  if(S.ruta.length){g.strokeStyle=AM;g.lineWidth=5;g.lineCap='round';g.lineJoin='round';g.globalAlpha=.85;g.beginPath();g.moveTo(X(y.x),Y(y.y));S.ruta.forEach(q=>g.lineTo(X(q.x),Y(q.y)));g.stroke();g.globalAlpha=1;const u=S.ruta[S.ruta.length-1];g.beginPath();g.arc(X(u.x),Y(u.y),5,0,7);g.fillStyle=AM;g.fill();}
  if(!b.d&&b.obj&&!S.tiroA&&!S.fin){g.strokeStyle=T;g.lineWidth=2;g.beginPath();g.arc(X(b.obj.x),Y(b.obj.y),(1.1+Math.sin(C.n*9)*.25)*s,0,7);g.stroke();}
  /* gente */
  const disco=(p,yo)=>{const mio=S.modo==='defensa'?p.eq==='D':p.eq==='A',r=(yo?1.32:1.12)*s,px=X(p.x),py=Y(p.y),v=Math.hypot(p.vx,p.vy);
    if(v>4.2){g.strokeStyle=yo?AM:T;g.globalAlpha=.4;for(let i=-1;i<2;i++){g.lineWidth=2;const nx=-p.vy/v*i*r*.6,ny=p.vx/v*i*r*.6;g.beginPath();g.moveTo(px+nx-p.vx/v*r,py+ny-p.vy/v*r);g.lineTo(px+nx-p.vx*s*.32,py+ny-p.vy*s*.32);g.stroke();}g.globalAlpha=1;}
    if(p.caido>0)g.globalAlpha=.45;g.beginPath();if(mio||yo||!g.roundRect)g.arc(px,py,r,0,7);else g.roundRect(px-r*.94,py-r*.94,r*1.88,r*1.88,r*.42);g.fillStyle=yo?AM:mio?T:p.id?'#b3261e':'#e5483a';g.fill();g.lineWidth=yo?3:2;g.strokeStyle=yo?(tr?'#0d0f1a':'#fff'):mio?F:p.id?'#ffd21f':'#0d0f1a';g.stroke();
    C.texto(String(p.num||''),px,py+1,(String(p.num||'').length>2?.82:1.05)*s,yo?'#0d0f1a':mio?F:'#fff');
    if(yo&&!S.fin)C.texto('TÚ',px,py+r+10,11,tr?'#0d0f1a':AM);
    if(p.fz>0){g.strokeStyle='#7fd8ff';g.lineWidth=3;g.beginPath();g.arc(px,py,r+4,0,7);g.stroke();}
    if(p.id&&!mio){C.texto(p.n.toUpperCase(),px,py-r-8,10,'#ff6a5a');}else if(p.n&&mio&&!yo){g.globalAlpha=.7;C.texto(p.n,px,py+r+8,9,T);}g.globalAlpha=1;};
  S.D.concat(S.A).filter(p=>p!==y).forEach(p=>disco(p));if(S.fx1('fantasma'))g.globalAlpha=.5;disco(y,1);g.globalAlpha=1;
  if(!S.fin){g.strokeStyle=AM;g.globalAlpha=.5+Math.sin(C.n*6)*.3;g.lineWidth=2;g.beginPath();g.arc(X(y.x),Y(y.y),1.9*s,0,7);g.stroke();g.globalAlpha=1;}
  {const k=S.gk;g.fillStyle=S.modo==='defensa'?T:'#e5483a';g.beginPath();g.roundRect?g.roundRect(X(k.x)-1.5*s,Y(k.y)-.55*s,3*s,1.1*s,.5*s):g.rect(X(k.x)-1.5*s,Y(k.y)-.55*s,3*s,1.1*s);g.fill();}
  /* balón */
  {const z=Math.max(0,b.z||0),r=(.52+z*.13)*s,px=X(b.x),py=Y(b.y-(b.d&&!S.tiroA?.95*(S.modo==='defensa'?-1:1)+(S.modo==='defensa'?-.55:0):0));g.fillStyle='#00000066';g.beginPath();g.ellipse(px+z*2,py+z*5+2,r,r*.6,0,0,7);g.fill();if(S.tiroA){C.est.push([px,py-z*3]);if(C.est.length>12)C.est.shift();g.strokeStyle=T;for(let i=1;i<C.est.length;i++){g.globalAlpha=i/C.est.length*.7;g.lineWidth=i*.6;g.beginPath();g.moveTo(...C.est[i-1]);g.lineTo(...C.est[i]);g.stroke();}g.globalAlpha=1;}
   g.beginPath();g.arc(px,py-z*3,r,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle='#0d0f1a';g.stroke();g.fillStyle='#0d0f1a';g.beginPath();g.arc(px,py-z*3,r*.35,0,7);g.fill();}
  /* rótulos: qué portería es y cómo de bueno es el tiro desde aquí */
  C.texto(S.modo==='defensa'?'TU PORTERÍA':'MARCA AQUÍ',X(S.modo==='defensa'?31.5:31),Y(-1.1),11,S.modo==='defensa'?'#ff6a5a':tr?'#0d0f1a':AM);
  if(mia&&S.modo==='ataque'&&LJ.PREF.guia&&!S.tiroA&&!C.op.marca){const [q,k]=LJ.tiroDesde(S);C.texto(q,X(9),Y(-1.1),11,k==='b'?(tr?'#0a7a3c':'#63d98f'):k==='m'?(tr?'#8a6500':AM):(tr?'#5a5f75':'#a6abc0'));}
  if(C.op.marca&&!S.fin){const m=C.op.marca;g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([7,6]);g.beginPath();g.arc(X(m.x),Y(m.y),(1.8+Math.sin(C.n*5)*.2)*s,0,7);g.stroke();g.setLineDash([]);}
  /* dedo fantasma: enseña el gesto hasta que tocas */
  if(C.op.mano&&!C.ptr&&!S.ruta.length&&!S.fin){const h=C.op.mano(S);if(h){const k=(C.n*.55)%1,e=Math.min(1,k*1.35),x=X(h[0].x+(h[1].x-h[0].x)*e),yy=Y(h[0].y+(h[1].y-h[0].y)*e);g.strokeStyle=AM;g.globalAlpha=.55;g.lineWidth=4;g.setLineDash([2,9]);g.lineCap='round';g.beginPath();g.moveTo(X(h[0].x),Y(h[0].y));g.lineTo(x,yy);g.stroke();g.setLineDash([]);g.globalAlpha=.9;g.fillStyle='#fff';g.beginPath();g.arc(x,yy,11,0,7);g.fill();g.strokeStyle='#0d0f1a';g.lineWidth=3;g.stroke();g.globalAlpha=1;}}
  /* apuntar */
  if(apu&&!S.fin){const v=C.potencia(),bi=v>=.74&&v<=.98,x=X(C.ptr.x);g.strokeStyle=bi?'#ffd21f':v>.98?'#ff6a5a':T;g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();g.moveTo(X(b.x),Y(b.y));g.lineTo(x,Y(0));g.stroke();g.setLineDash([]);g.beginPath();g.arc(x,Y(-1),9,0,7);g.stroke();
    const bx=C.w-26,bh=C.h*.42,by=C.h*.3;g.fillStyle=tr?'#0d0f1a30':'#ffffff22';g.fillRect(bx,by,14,bh);g.fillStyle=AM;g.fillRect(bx,by+bh*(1-.98/1.18),14,bh*(.24/1.18));g.fillStyle=bi?T:v>.98?'#ff6a5a':T;g.fillRect(bx-4,by+bh*(1-v/1.18)-2,22,5);C.texto(bi?'¡YA!':v>.98?'ALTA':'',bx+6,by-14,13,bi?AM:'#ff6a5a');}
  /* tiempo */
  if(S.reloj0<100){g.fillStyle=S.reloj<2.5?'#ff6a5a':AM;g.fillRect(0,C.h-5,C.w*cl(S.reloj/S.reloj0,0,1),5);}
  C.dFlash(g,T,dr);
};
K.dFlash=function(g,T,dr){if(this.flash>0){g.globalAlpha=Math.min(.85,this.flash*1.8);g.fillStyle=T;g.fillRect(0,0,this.w,this.h);g.globalAlpha=1;this.flash-=dr*1.6;}};
K.geo=function(){const u=this.w/9.2;return {u,cx:this.w/2,sy:this.h*.86};};
K.dArco=function(g,F,T,AM){
  const C=this,S=C.S,{u,cx,sy}=C.geo(),gw=3.66*u,gh=2.44*u*1.25;g.fillStyle=S.trance?'#0d0f1a14':'#f3f0e414';for(let j=0;j<22;j++)for(let i=0;i<20;i++){g.beginPath();g.arc((i+(j%2)*.5)*C.w/19,j*C.h/21,1+j*.12,0,7);g.fill();}
  g.strokeStyle=T;g.globalAlpha=.6;g.lineWidth=2;g.beginPath();g.moveTo(0,C.h*.3);g.lineTo(C.w,C.h*.3);g.stroke();g.beginPath();g.moveTo(cx-2.2*u,sy);g.lineTo(cx-1.3*u,C.h*.3);g.moveTo(cx+2.2*u,sy);g.lineTo(cx+1.3*u,C.h*.3);g.stroke();g.globalAlpha=1;
  const Yv=y=>sy-y*u*1.25;g.strokeStyle=AM;g.lineWidth=5;g.strokeRect(cx-gw,sy-gh,gw*2,gh);g.lineWidth=.7;g.globalAlpha=.35;for(let i=1;i<14;i++){g.beginPath();g.moveTo(cx-gw+i*gw/7,sy-gh);g.lineTo(cx-gw+i*gw/7,sy);g.stroke();}for(let i=1;i<6;i++){g.beginPath();g.moveTo(cx-gw,sy-gh+i*gh/6);g.lineTo(cx+gw,sy-gh+i*gh/6);g.stroke();}g.globalAlpha=1;
  /* quien tira y hacia dónde le mira la cadera */
  const sx=cx+(S.e.pen?0:S.tx*-6),fy=C.h*.27;if(!S.fin){g.fillStyle=F;g.strokeStyle='#ff6a5a';g.lineWidth=3;g.beginPath();g.arc(sx,fy,17,0,7);g.fill();g.stroke();C.texto(String(S.cfg.riv&&S.cfg.riv[0]?S.cfg.riv[0].num:9),sx,fy+1,15,T);
    if(S.esp>0&&S.esp<.75||S.fx1('lee')){const d=(S.fx1('lee')?Math.sign(S.tx):S.pista);g.fillStyle=AM;g.beginPath();g.moveTo(sx+d*24,fy-9);g.lineTo(sx+d*42,fy);g.lineTo(sx+d*24,fy+9);g.fill();}}
  if(S.fx1('lee')){g.strokeStyle=AM;g.setLineDash([4,4]);g.lineWidth=2;g.beginPath();g.arc(cx+S.tx*u,Yv(S.ty),u*.55,0,7);g.stroke();g.setLineDash([]);}
  /* tú: dos manos */
  const mx=cx+S.mx*u,my=Yv(S.sal?S.my+.35:.95),in_=S.sal?S.mx*.16:0;g.save();g.translate(mx,my);g.rotate(in_);g.fillStyle=AM;g.strokeStyle='#0d0f1a';g.lineWidth=3;[-1,1].forEach(k=>{g.beginPath();g.arc(k*u*.32,-u*.1,u*.3,0,7);g.fill();g.stroke();});C.texto(String(S.cfg.yo.num),0,u*.42,u*.42,T);g.restore();
  if(S.v>0||S.fin){const q=S.bola(),r=5+q.k*q.k*u*.33,px=sx+(cx+q.x*u-sx)*Math.min(1,q.k*1.02),py=fy+(Yv(q.y)-fy)*q.k;g.strokeStyle=T;g.globalAlpha=.4;for(let i=0;i<5;i++){g.lineWidth=2;g.beginPath();g.moveTo(px+(i-2)*r*.4,py-r);g.lineTo(px+(sx-px)*.25+(i-2)*r*.2,py+(fy-py)*.25);g.stroke();}g.globalAlpha=1;g.fillStyle='#fff';g.strokeStyle='#0d0f1a';g.lineWidth=3;g.beginPath();g.arc(px,py,r,0,7);g.fill();g.stroke();g.fillStyle='#0d0f1a';g.beginPath();g.arc(px,py,r*.35,0,7);g.fill();}
  C.lin=[];C.dFlash(g,T,.016);
};
})();
